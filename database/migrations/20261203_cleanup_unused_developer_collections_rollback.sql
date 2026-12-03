-- Rollback guidance:
-- To restore the retired developer portal tables, RPCs, and stats references, re-apply:
--   1. database/migrations/20261109_community_hub.sql (tables + RPCs)
--   2. database/migrations/20261109_community_stats.sql (original get_community_stats)
--   3. database/migrations/20261119_fix_notification_trigger_returns.sql (developer trigger)
-- No other platform tables or user records are altered by this migration.
SELECT 1;
