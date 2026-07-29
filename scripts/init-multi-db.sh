#!/bin/bash
# Creates one Postgres database per service on first container start.
# POSTGRES_MULTIPLE_DATABASES is a comma-separated list set in docker-compose.yml.
set -euo pipefail

if [ -n "${POSTGRES_MULTIPLE_DATABASES:-}" ]; then
  for db in $(echo "$POSTGRES_MULTIPLE_DATABASES" | tr ',' ' '); do
    echo "Creating database '$db' if it doesn't exist"
    psql -v ON_ERROR_STOP=0 --username "$POSTGRES_USER" <<-EOSQL
      SELECT 'CREATE DATABASE "$db"' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$db')\gexec
EOSQL
  done
fi
