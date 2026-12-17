#!/bin/sh
set -e

echo "Running database migrations..."
node scripts/migrate.js

if [ "$DEMO_MODE" = "true" ]; then
  echo "Demo mode enabled — seeding database..."
  node scripts/seed.js
fi

exec node server.js
