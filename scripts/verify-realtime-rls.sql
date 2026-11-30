-- Validación owner-only: pegar en Supabase → SQL Editor (rol que pueda leer pg_catalog).
-- Preferido frente a scripts Node con DATABASE_URL (menos superficie / sin driver DB en el repo).
-- Complemento automatizado seguro: node --env-file=.env scripts/verify-realtime-jwt-accept.mjs
-- No imprime datos de usuarios; solo configuración de RLS / publication.

-- 1) RLS habilitado en tablas del dashboard Realtime
SELECT c.relname AS table_name, c.relrowsecurity AS rls_enabled
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN (
    'activity_logs',
    'user_stats',
    'user_daily_stats',
    'user_notifications',
    'monthly_reports',
    'audit_logs',
    'users'
  )
ORDER BY 1;

-- 2) Políticas SELECT que usan claim user_id (no solo auth.uid)
SELECT schemaname, tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'activity_logs',
    'user_stats',
    'user_daily_stats',
    'user_notifications',
    'monthly_reports'
  )
ORDER BY tablename, policyname;

-- 3) Tablas en publication supabase_realtime
SELECT schemaname, tablename
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;

-- 4) Esperado:
-- rls_enabled = true en activity_logs, user_stats, user_daily_stats, user_notifications
-- policies SELECT con qual conteniendo auth.jwt() ->> 'user_id'
-- publication incluye activity_logs, user_stats, user_daily_stats, user_notifications
-- users NO debería estar en la publication
