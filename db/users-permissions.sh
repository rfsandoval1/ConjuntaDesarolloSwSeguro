#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname users --set=app_password="$USERS_DB_PASSWORD" <<'SQL'
CREATE ROLE users_app LOGIN PASSWORD :'app_password';
GRANT CONNECT ON DATABASE users TO users_app;
GRANT USAGE ON SCHEMA public TO users_app;
GRANT SELECT, INSERT, UPDATE ON TABLE users TO users_app;
SQL
