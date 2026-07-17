-- ============================================
-- BOM Item Snapshots Migration
-- Version: 7
-- Purpose: Point-in-time snapshots of bom_items per location, taken before
--          any destructive location-level operation (import append/replace,
--          restore), to support undo. Not a full audit trail (see BOM-06).
-- ============================================

CREATE TABLE IF NOT EXISTS bom_item_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location_id INTEGER NOT NULL REFERENCES bom_locations(id) ON DELETE CASCADE,
    project_id INTEGER NOT NULL REFERENCES bom_packages(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    snapshot_data TEXT NOT NULL,           -- JSON array of bom_items rows (all cols except id)
    item_count INTEGER NOT NULL DEFAULT 0, -- denormalized for cheap display in history list
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bom_item_snapshots_location ON bom_item_snapshots(location_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bom_item_snapshots_project ON bom_item_snapshots(project_id);
