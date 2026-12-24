-- 1 when the source's latest successful run contained this record. Its verification time
-- is then that run's finish time, so an unchanged record needs no write per run. 0 means
-- the row's own last-seen and last-verified times are exact; existing rows start there
-- and switch over the next time their source is imported.
ALTER TABLE source_records ADD COLUMN is_listed INTEGER NOT NULL DEFAULT 0
CHECK (is_listed IN (0, 1));
