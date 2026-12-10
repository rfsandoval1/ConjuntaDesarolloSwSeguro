# SecureShop

Proyecto académico de microservicios para Usuarios, Productos y Órdenes. Node.js 22, PostgreSQL 16 y Docker Compose. El API Gateway es el único puerto publicado por Compose (`8080`); cada microservicio tiene su base separada.

## Integrantes

| Integrante | Aportes |
|---|---|
| **Dennison Chalacan** | Pruebas del API Gateway y de los microservicios de Productos y Usuarios. |
| **Fernando Sandoval** | Microservicio de Órdenes, bases de datos y pruebas de integración. |
| **Ambos** | Documentación, análisis STRIDE y coordinación de la entrega. |

## Requisitos

- Docker Desktop con Docker Compose v2.
- Node.js 22 o superior para ejecutar las pruebas locales.

## Arranque desde cero

```powershell
Copy-Item .env.example .env
# En .env, cambiar secretos y contraseñas de BD por valores propios.
docker compose up --build -d
docker compose ps
docker compose run --rm seed
```

El seed de demostración crea usuarios, productos y una orden coherente con sus ítems y se puede ejecutar repetidamente. Los scripts separados por servicio están en `scripts/seeds/`; el servicio efímero `seed` ejecuta los tres en orden y solo se conecta a la red interna de datos. Para ejecutar uno individualmente:

```powershell
docker compose run --rm --entrypoint node seed scripts/seeds/users.js
docker compose run --rm --entrypoint node seed scripts/seeds/products.js
docker compose run --rm --entrypoint node seed scripts/seeds/orders.js
```

Cambia las contraseñas de ejemplo fuera del entorno local. Cada aplicación usa un rol PostgreSQL distinto con permisos limitados a su propia base; la cuenta admin solo se usa para inicialización/seed.

Comprueba el Gateway en `http://localhost:8080/health`. Detén los servicios con `docker compose down`. Para borrar también los datos persistidos, usa `docker compose down -v`.

## Operaciones HTTP

Todas las rutas se publican mediante el Gateway. Las rutas protegidas usan `Authorization: Bearer <token>`.

### Login y catálogo

```http
POST /auth/login
Content-Type: application/json
{"email":"cliente@demo.local","password":"Customer-demo-2026!"}
```

```http
GET /products
GET /products/20000000-0000-4000-8000-000000000001
```

### Crear una orden

```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json
{"items":[{"productId":"20000000-0000-4000-8000-000000000001","quantity":2}]}
```

Respuesta esperada (`201 Created`, con valores calculados por el servidor):

```json
{"order":{"id":"<uuid>","user_id":"10000000-0000-4000-8000-000000000001","status":"created","subtotal":99.8,"total":99.8,"items":[{"productId":"20000000-0000-4000-8000-000000000001","name":"Audífonos seguros","unitPrice":49.9,"quantity":2,"lineTotal":99.8}]}}
```

El precio, subtotal y total los calcula el servidor. El servicio copia nombre y precio unitario a `order_items` para conservar el valor aplicado. Si una referencia de producto no existe, el stock es insuficiente o una dependencia no responde, no se crea una orden parcial.

### Consultar órdenes

```http
GET /orders
GET /orders/<uuid>
Authorization: Bearer <token>
```

Un usuario solo ve sus órdenes; el rol admin puede consultar todas. Un usuario de demostración puede crearse en `POST /users` con `email`, `name` y contraseña de al menos 12 caracteres. La creación pública siempre asigna el rol `customer`.

Para crear un producto se requiere token admin:

```http
POST /products
Authorization: Bearer <token-admin>
Content-Type: application/json
{"name":"Producto nuevo","description":"Descripción","price":15.25,"stock":12}
```

## Seguridad y pruebas

- Matriz con 18 escenarios STRIDE, CWE, mitigación y prueba esperada: [docs/STRIDE.md](docs/STRIDE.md).
- Ejecute `npm test` para las pruebas de validación de entrada y firma JWT.
- Después de `docker compose run --rm seed`, ejecute `npm install`, `npm test` y `SECURESHOP_INTEGRATION=1 npm test -- tests/integration.test.js` (PowerShell: `$env:SECURESHOP_INTEGRATION='1'; npm test -- tests/integration.test.js`) para comprobar autorización, entrada inválida y ciclo de vida de orden.
- GitHub Actions ejecuta `npm ci` y `npm test` en cada push y pull request. Las pruebas de integración requieren además el stack levantado y se ejecutan localmente con el comando de arriba.
- El script `scripts/check-db-constraints.sql` prueba directamente restricciones `NOT NULL`, `CHECK` y FK; `scripts/check-db-rollback.sql` comprueba que una violación no deje una orden parcial. Ejecutar ambos después del seed con:

  ```powershell
  Get-Content -Raw scripts/check-db-constraints.sql | docker compose exec -T orders-db psql -v ON_ERROR_STOP=1 -U secureshop -d orders
  Get-Content -Raw scripts/check-db-rollback.sql | docker compose exec -T orders-db psql -v ON_ERROR_STOP=1 -U secureshop -d orders
  ```
- Constraints SQL: claves primarias, FK orden-ítems, `NOT NULL`, `CHECK` y unicidad de email.
- Orden e ítems se insertan en una transacción PostgreSQL; errores revierten todos los cambios.
- El servicio debe estar arriba para las pruebas de integración. Las pruebas verifican que las peticiones sin permiso o con datos inválidos no cambien el número de órdenes, y que un usuario no consulte una orden de otro usuario.

Los tests automatizados unitarios no reemplazan las pruebas de integración contra Docker. Antes de entregar, levanten el stack, creen una orden y prueben errores 401/403/400/422, el aislamiento entre usuarios y el rechazo de constraints.

## Configuración y alcance

Copie `.env.example` a `.env`; el archivo real se ignora con Git. No subir credenciales ni datos de usuarios reales. Para un despliegue accesible desde Internet, añada TLS en el punto de entrada, gestión de secretos, migraciones/versionado, y almacenamiento/auditoría adecuados. El rate limit actual es en memoria por instancia y sirve como control demostrativo local.

La entrega solicita un repositorio público único. Este directorio contiene el código y los pasos reproducibles; aún debe publicarse en la cuenta Git elegida por el equipo.
