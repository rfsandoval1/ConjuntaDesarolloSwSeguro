-- Ejecutar contra la base orders con psql y ON_ERROR_STOP=1.
-- Cada intento inválido debe disparar exactamente la restricción esperada.
DO $$
BEGIN
  BEGIN
    INSERT INTO orders(user_id,subtotal,total) VALUES (NULL,1.00,1.00);
    RAISE EXCEPTION 'FALLO: se aceptó user_id NULL';
  EXCEPTION WHEN not_null_violation THEN
    RAISE NOTICE 'OK: NOT NULL rechazó user_id NULL';
  END;

  BEGIN
    INSERT INTO orders(user_id,subtotal,total)
    VALUES ('10000000-0000-4000-8000-000000000001',0.00,0.00);
    RAISE EXCEPTION 'FALLO: se aceptó un subtotal no positivo';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'OK: CHECK rechazó un subtotal no positivo';
  END;

  BEGIN
    INSERT INTO order_items(order_id,product_id,product_name,unit_price,quantity,line_total)
    VALUES ('30000000-0000-4000-8000-000000000099','20000000-0000-4000-8000-000000000001','Prueba FK',1.00,1,1.00);
    RAISE EXCEPTION 'FALLO: se aceptó un order_id inexistente';
  EXCEPTION WHEN foreign_key_violation THEN
    RAISE NOTICE 'OK: FK rechazó un order_id inexistente';
  END;
END $$;
