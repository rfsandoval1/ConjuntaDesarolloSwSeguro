# Análisis STRIDE de Órdenes

## Alcance, activos y confianza

El servicio de Órdenes recibe `POST /orders` y consultas `GET /orders` a través del API Gateway. Valida el JWT HS256, consulta al servicio de Usuarios para confirmar la identidad y al de Productos para verificar referencias, disponibilidad y precio. Persiste órdenes e ítems en PostgreSQL de Órdenes dentro de una transacción. Los activos son identidad/rol, identificadores de usuario y producto, precios, cantidades, total, órdenes, credenciales y registros operativos. Las dependencias son Gateway, Usuarios, Productos y la base de datos de Órdenes.

Los límites de confianza están entre cliente y Gateway (red no confiable); Gateway y cada servicio (red interna, pero solicitud aún autenticada); Órdenes y Usuarios/Productos (datos remotos tratados como no confiables); aplicación y cada base de datos (cuentas separadas); y la configuración/secrets (fuera del repositorio). TLS se requiere al publicar fuera de la máquina local. La red `data` de Compose es interna y las bases no publican puertos.

## Matriz de amenazas y controles

| ID | Categoría STRIDE | Activo u operación | Escenario e impacto | CWE y justificación | Control de mitigación | Evidencia de implementación | Prueba y resultado esperado |
|---|---|---|---|---|---|---|---|
| S-01 | Suplantación | Sesión del cliente | Robo/falsificación de token para crear órdenes ajenas. | CWE-287: autenticación incorrecta permite aceptar identidad falsa. | JWT HMAC con expiración y firma constante; secreto externo. | `shared/security.js`, `apps/orders/server.js` | Token alterado: 401; token válido: identidad verificada. |
| S-02 | Suplantación | Login | Adivinar credenciales débiles o enumerar cuentas. | CWE-521: requisitos débiles de contraseña facilitan ataques de adivinación. | Contraseña scrypt con salt único, mínimo de 12 caracteres y respuesta genérica. | `apps/users/server.js`, `db/users.sql` | Login inválido devuelve respuesta genérica 401. |
| S-03 | Suplantación | Llamada de identidad | Reutilizar un `user_id` enviado por el cliente. | CWE-639: acceso a otro objeto al controlar un identificador. | El propietario se deriva del `sub` del token; perfil validado con Users. | `apps/orders/server.js` | No se acepta `userId` en el cuerpo; dueño viene del token. |
| T-01 | Manipulación | Cantidad y producto | Cambiar cantidad/IDs para precio negativo o total manipulado. | CWE-20: datos externos sin validación suficiente. | Validar UUID, entero positivo, límite de 50 ítems y cantidad máxima. | `shared/validation.js` | Carga inválida: 400 antes de consultar o insertar. |
| T-02 | Manipulación | Precio y total | Alterar precios o total en el navegador. | CWE-472: estado sensible controlado por cliente. | El cliente solo envía producto/cantidad; precio viene de Productos y total se calcula en servidor con centavos. | `apps/orders/server.js` | Precio/total del cuerpo no se usan; se guarda snapshot del servicio. |
| T-03 | Manipulación | Persistencia SQL | Inyección SQL por campos o IDs. | CWE-89: concatenación SQL ejecutable. | Consultas parametrizadas y restricciones de columnas. | `apps/orders/server.js`, `db/orders.sql` | Payload como texto se guarda/valida como dato; no altera SQL. |
| R-01 | Repudio | Creación de orden | Una parte niega haber creado o modificado una orden. | CWE-778: falta de eventos de auditoría suficientes. | `created_at`, ID correlacionable y logs estructurados de petición/errores sin secretos. | `db/orders.sql`, `shared/http.js` | Crear orden permite recuperar ID, actor y fecha. |
| R-02 | Repudio | Solicitudes | No se puede asociar un error al request que lo originó. | CWE-778: ausencia de registro auditable. | `x-request-id` generado o acotado y propagado por Gateway y servicios. | `shared/http.js`, `apps/gateway/server.js` | Respuesta incluye ID de correlación. |
| R-03 | Repudio | Creación de orden | El actor niega una creación y no hay evento que relacione actor, orden y solicitud. | CWE-778: faltan eventos de auditoría suficientes para reconstruir la acción. | Registrar evento de creación con ID de solicitud, orden y usuario, sin incluir credenciales, tokens ni contenido sensible. | `apps/orders/server.js`, `shared/http.js` | La creación devuelve ID y fecha; el log `order.created` incluye `requestId`, `orderId` y `userId`. |
| I-01 | Divulgación | Órdenes | Un cliente lista órdenes de otro usuario. | CWE-200: exposición de información sensible. | Filtrado por `user_id`; admin separado por rol. | `apps/orders/server.js` | Cliente solo obtiene sus órdenes. |
| I-02 | Divulgación | Login y perfil | Respuestas exponen hashes o detalles de cuenta. | CWE-201: información sensible incluida en respuesta. | Proyección explícita de columnas públicas; hash nunca serializado. | `apps/users/server.js` | Respuesta de login/perfil no contiene `password_hash`. |
| I-03 | Divulgación | Transporte/secretos | Token o credencial filtrada por logs o repositorio. | CWE-532: datos sensibles escritos en registros. | Logs no registran headers/cuerpo; `.env` ignorado, `.env.example` ficticio; TLS para despliegue. | `shared/http.js`, `.gitignore`, `.env.example` | Inspección de logs no muestra token ni contraseña. |
| D-01 | Denegación de servicio | Gateway | Inundación de solicitudes a servicios. | CWE-770: recursos asignados sin límite. | Límite fijo de 120 peticiones/minuto por IP. | `apps/gateway/server.js` | Exceso responde 429. |
| D-02 | Denegación de servicio | Cuerpo HTTP | Cuerpo JSON enorme consume memoria. | CWE-400: consumo no controlado de recursos. | Límite 64 KiB al leer cuerpos. | `shared/http.js` | Cuerpo >64 KiB responde 413. |
| D-03 | Denegación de servicio | Dependencias | Users/Products quedan lentos y bloquean órdenes. | CWE-400: dependencia remota sin presupuesto acotado. | Timeout 2.5 s por llamada y timeout de DB de 5 s; error 503 controlado. | `apps/orders/server.js`, `shared/db.js` | Servicio no disponible: falla rápido, sin guardar orden. |
| E-01 | Elevación de privilegios | Catálogo | Cliente crea/edita productos o lista usuarios. | CWE-862: operación sensible sin autorización. | Rol `admin` obligatorio en escritura/listado de usuarios. | `apps/products/server.js`, `apps/users/server.js` | Cliente recibe 403; admin puede ejecutar operación. |
| E-02 | Elevación de privilegios | JWT | Token con algoritmo débil o claims modificados eleva rol. | CWE-345: validación insuficiente de autenticidad. | Solo HS256; firma HMAC verificada y claims expiran en una hora. | `shared/security.js` | Firma manipulada y token expirado son rechazados. |
| E-03 | Elevación de privilegios | Infraestructura | Compromiso de servicio salta a DB u otros datos. | CWE-250: ejecución con privilegio innecesario. | Usuario `node`, filesystem read-only, sin capabilities; red de datos aislada, puerto DB no publicado. | `apps/*/Dockerfile`, `compose.yaml` | Inspección de Compose muestra mínimos privilegios y DB interna. |

## Principios aplicados

- **Zero Trust:** cada servicio vuelve a verificar JWT y rol; Orders confirma identidad con Users, no confía solo en la red interna.
- **Mínimo privilegio:** la aplicación conecta a su propia base; cada contenedor corre como `node`, sin capacidades y con filesystem de solo lectura.
- **Shift Left:** `npm test` ejecuta pruebas automatizadas de validación y firma de tokens; Compose incluye checks de salud y esquema.
- **Defensa en profundidad:** límites de entrada, autorización, consultas parametrizadas, constraints y transacción en la base.

## Referencias

- [Microsoft STRIDE](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats)
- [MITRE CWE](https://cwe.mitre.org/)
- [NIST SP 800-207 Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
- [NIST SP 800-218 Secure Software Development Framework](https://csrc.nist.gov/pubs/sp/800/218/final)
