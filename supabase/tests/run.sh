#!/usr/bin/env bash
# Usage: DATABASE_URL=postgres://.../empty_db ./supabase/tests/run.sh
set -euo pipefail
d="$(cd "$(dirname "$0")" && pwd)"
psql "$DATABASE_URL" -q -v ON_ERROR_STOP=1 -f "$d/shim.sql" -f "$d/../migrations/0001_foundation.sql" -f "$d/../migrations/0002_ai_payments.sql" -f "$d/../migrations/0003_images_publish.sql" -f "$d/../migrations/0004_free_and_delivery.sql"
psql "$DATABASE_URL" -q -o /dev/null -f "$d/rls.sql" -f "$d/rls2.sql"
