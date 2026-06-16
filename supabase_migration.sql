-- ============================================================================
-- MOI Tech App — Supabase Database Migration
-- ============================================================================
-- This migration creates the PostgreSQL schema for the MOI Tech application.
-- It converts the original SQLite tables (functions, moi_entries, deleted_entries)
-- into Supabase-compatible tables with Row Level Security (RLS) enabled.
--
-- Run this file in the Supabase SQL Editor.
-- It is re-runnable: tables are dropped (in reverse dependency order) before
-- being recreated.
-- ============================================================================


-- ---------------------------------------------------------------------------
-- 1. Drop existing tables (reverse dependency order)
-- ---------------------------------------------------------------------------
DROP TABLE IF EXISTS deleted_entries;
DROP TABLE IF EXISTS moi_entries;
DROP TABLE IF EXISTS functions;


-- ---------------------------------------------------------------------------
-- 2. Create tables
-- ---------------------------------------------------------------------------

-- Table: functions
CREATE TABLE functions (
    id                BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    function_name     TEXT NOT NULL,
    function_date     TEXT NOT NULL,
    function_owner    TEXT,
    details           TEXT,
    thalaivan_initial TEXT,
    thalaivan_name    TEXT,
    thalaivan_business TEXT,
    thalaivi_initial  TEXT,
    thalaivi_name     TEXT,
    thalaivi_business TEXT,
    hall_name         TEXT,
    village_name      TEXT,
    start_time        TEXT,
    finish_time       TEXT,
    created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Table: moi_entries
CREATE TABLE moi_entries (
    id               BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    initial          TEXT,
    name             TEXT NOT NULL,
    village          TEXT,
    village_initial  TEXT,
    business         TEXT,
    husband_business TEXT,
    wife_business    TEXT,
    relation         TEXT,
    phone            TEXT,
    amount           NUMERIC NOT NULL,
    payment_type     TEXT NOT NULL,
    function_id      BIGINT NOT NULL REFERENCES functions(id) ON DELETE CASCADE,
    created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Table: deleted_entries
CREATE TABLE deleted_entries (
    id               BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    original_id      BIGINT,
    initial          TEXT,
    name             TEXT NOT NULL,
    village          TEXT,
    village_initial  TEXT,
    business         TEXT,
    husband_business TEXT,
    wife_business    TEXT,
    relation         TEXT,
    phone            TEXT,
    amount           NUMERIC NOT NULL,
    payment_type     TEXT NOT NULL,
    function_id      BIGINT NOT NULL REFERENCES functions(id) ON DELETE CASCADE,
    function_name    TEXT,
    created_at       TIMESTAMPTZ,
    deleted_at       TIMESTAMPTZ DEFAULT NOW()
);


-- ---------------------------------------------------------------------------
-- 3. Indexes
-- ---------------------------------------------------------------------------
CREATE INDEX idx_moi_entries_function_id ON moi_entries (function_id);
CREATE INDEX idx_moi_entries_phone       ON moi_entries (phone);
CREATE INDEX idx_moi_entries_name        ON moi_entries (name);
CREATE INDEX idx_moi_entries_village     ON moi_entries (village);
CREATE INDEX idx_deleted_entries_function_id ON deleted_entries (function_id);


-- ---------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ---------------------------------------------------------------------------

-- Enable RLS on every table
ALTER TABLE functions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE moi_entries     ENABLE ROW LEVEL SECURITY;
ALTER TABLE deleted_entries ENABLE ROW LEVEL SECURITY;

-- Permissive policies — allow ALL operations for authenticated and anonymous
-- users. Tighten these once proper auth is wired up.

-- functions
CREATE POLICY "Allow all select on functions"  ON functions FOR SELECT  USING (true);
CREATE POLICY "Allow all insert on functions"  ON functions FOR INSERT  WITH CHECK (true);
CREATE POLICY "Allow all update on functions"  ON functions FOR UPDATE  USING (true) WITH CHECK (true);
CREATE POLICY "Allow all delete on functions"  ON functions FOR DELETE  USING (true);

-- moi_entries
CREATE POLICY "Allow all select on moi_entries"  ON moi_entries FOR SELECT  USING (true);
CREATE POLICY "Allow all insert on moi_entries"  ON moi_entries FOR INSERT  WITH CHECK (true);
CREATE POLICY "Allow all update on moi_entries"  ON moi_entries FOR UPDATE  USING (true) WITH CHECK (true);
CREATE POLICY "Allow all delete on moi_entries"  ON moi_entries FOR DELETE  USING (true);

-- deleted_entries
CREATE POLICY "Allow all select on deleted_entries"  ON deleted_entries FOR SELECT  USING (true);
CREATE POLICY "Allow all insert on deleted_entries"  ON deleted_entries FOR INSERT  WITH CHECK (true);
CREATE POLICY "Allow all update on deleted_entries"  ON deleted_entries FOR UPDATE  USING (true) WITH CHECK (true);
CREATE POLICY "Allow all delete on deleted_entries"  ON deleted_entries FOR DELETE  USING (true);
