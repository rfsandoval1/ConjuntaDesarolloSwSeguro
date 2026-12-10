-- Ejecutar: docker compose exec -T orders-db psql -v ON_ERROR_STOP=1 -U secureshop -d orders < scripts/check-db-rollback.sql
-- El bloque interno actúa como savepoint. Un ítem inválido revierte también la orden.
DO $$
DECLARE
  before_count BIGINT;
  after_count BIGINT;
  created_id UUID;
BEGIN
  SELECT count(*) INTO before_count FROM orders;
  BEGIN
    INSERT INTO orders(user_id, subtotal, total)
    VALUES ('10000000-0000-4000-8000-000000000001', 1.00, 1.00)
    RETURNING id INTO created_id;

    INSERT INTO order_items(order_id, product_id, product_name, unit_price, quantity, line_total)
    VALUES (created_id, gen_random_uuid(), 'fallo deliberado', 1.00, 0, 0.00);
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
  SELECT count(*) INTO after_count FROM orders;
  IF after_count <> before_count THEN
    RAISE EXCEPTION 'La transacción dejó una orden parcial';
  END IF;
  RAISE NOTICE 'OK: la orden parcial fue revertida';
END $$;
