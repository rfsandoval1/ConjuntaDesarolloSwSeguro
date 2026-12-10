#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname products --set=app_password="$PRODUCTS_DB_PASSWORD" <<'SQL'
CREATE ROLE products_app LOGIN PASSWORD :'app_password';
GRANT CONNECT ON DATABASE products TO products_app;
GRANT USAGE ON SCHEMA public TO products_app;
GRANT SELECT, INSERT, UPDATE ON TABLE products TO products_app;
SQL
