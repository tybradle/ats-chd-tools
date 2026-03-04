# ATS CHD Tools — Project Status Summary

**Date**: 2026-02-11
**Branch**: `feature/load-calculator`
**Platform**: Tauri + React + TypeScript + SQLite

---

## Modules Overview

| Module | Status | Notes |
|--------|--------|-------|
| BOM Tool | Stable | Existing functionality, no recent changes |
| Load Calculator | v1 Code-Complete | All 10 sprints implemented |
| Parts Library | Overhauled | Virtual scroll, inline editing, electrical import/export |

---

## Load Calculator (v1 Complete)

All sprints (0–9) are implemented and building cleanly. 58 automated tests passing.

| Sprint | Scope | Status |
|--------|-------|--------|
| 0 | Data analysis & architecture | Done |
| 1 | Database foundation (migrations, types, DB client) | Done |
| 2 | Parts foundation (import CSV, search, browse) | Done |
| 3a | Eplan import wizard (XLSX upload, column mapping, templates) | Done |
| 3b | Import matching (exact match algorithm, unmatched workflow) | Done |
| 3c | Import polish (preview step, clipboard paste, DB import wiring) | Done |
| 4 | Table management (locations, voltage tables, locking) | Done |
| 5 | Line item editing (inline cells, overrides, add dialog) | Done |
| 6 | Calculations & validation (watts, amps, BTU, phase balance) | Done |
| 7 | Reports view (heat, loading, balance reports) | Done |
| 8 | Export (clipboard HTML, XLSX, PDF, PNG) | Done |
| 9 | BOM integration polish (link/unlink/sync, project switcher) | Done |

---

## Parts Library — Recent Changes

### Electrical Import/Export (2026-02-11)
- Added `sccr_rating` column to `part_electrical` table (migration 006)
- Fixed `partsElectrical.create()` upsert — now updates ALL fields on conflict (was only amperage/wattage)
- CSV/XLSX export includes 7 electrical columns per voltage type
- CSV/XLSX import maps and upserts electrical data when voltage type column is present
- Import dialog has auto-mapping for electrical field names

### Virtualized Table with Expandable Rows (2026-02-11)
- Replaced 10-row paginated table with `@tanstack/react-virtual` smooth scrolling (handles thousands of parts)
- Click any row to expand an inline detail panel showing all base fields + electrical specs
- All fields editable inline using `EditableCell` component (text, number, select)
- Electrical specs sub-table: add/edit/delete voltage type rows with inline number editing
- Shared `EditableCell` component extracted and reused across Parts and Load Calculator modules
- Search limit raised from 50 to 5000 (virtualizer handles DOM performance)
- Part dialog simplified to create-only (editing is now inline)

### Files Created/Modified
| File | Change |
|------|--------|
| `src-tauri/migrations/006_part_electrical_sccr.sql` | New — adds sccr_rating column |
| `src/components/shared/editable-cell.tsx` | New — shared inline editing component |
| `src/components/parts/part-detail-panel.tsx` | New — expanded row detail panel |
| `src/components/parts/electrical-specs-table.tsx` | New — electrical specs sub-table |
| `src/components/parts/parts-table.tsx` | Rewritten — virtual scroll + expandable rows |
| `src/stores/parts-store.ts` | Extended — electrical cache, lazy-load, inline update |
| `src/lib/db/real-client.ts` | Added getByPartId, deleteByPartAndVoltageType, fixed upsert, raised limit |
| `src/lib/db/mock-client.ts` | Matching changes to real client |
| `src/types/parts.ts` | Added VOLTAGE_TYPES, VoltageType, PartElectrical, PartExportRow |
| `src/lib/parts-export.ts` | Rewritten — 13-column export with electrical data |
| `src/lib/parts-import.ts` | Extended — electrical column mapping and upsert |
| `src/components/parts/parts-import-dialog.tsx` | Added electrical field mapping UI |
| `src/components/parts/parts-export-dialog.tsx` | Updated includes list |
| `src/pages/parts.tsx` | Simplified — removed edit callback |
| `src/components/parts/part-dialog.tsx` | Simplified — create-only |
| `src/components/load-calc/line-item-table.tsx` | Imports shared EditableCell |
| `src/components/parts/__tests__/parts-table.render.test.tsx` | Updated for new interface |

---

## Build & Test Status

- **Build**: Clean (only pre-existing `Uint8Array` type error in `src/lib/load-calc/export.ts:437`)
- **Tests**: 6 test files, 58 tests — all passing
- **Dependencies added**: `@tanstack/react-virtual` (~14KB gzipped)

---

## Outstanding Work

### Needs Real-Data Testing in Tauri
- [ ] End-to-end Load Calculator flow with real Eplan export data
- [ ] Parts import/export with electrical columns
- [ ] Clipboard paste from Excel
- [ ] Export formats (XLSX, PDF, PNG) with real calculation results
- [ ] BOM link/unlink/sync with real BOM packages
- [ ] Match rate verification on typical Eplan export (target: 90%+)

### Deferred (Not Critical for v1)
- [ ] Line item drag-and-drop reorder
- [ ] Unit tests for calculation formulas
- [ ] Import batch metadata tracking

### Known Issues
- `src/lib/load-calc/export.ts(437)` — `Uint8Array<ArrayBufferLike>` not assignable to `BlobPart` (TypeScript type mismatch, does not affect runtime)

---

## Future Enhancements (Post-v1)
- Compare BOM feature (track import changes over time)
- Live SharePoint sync (pending IT approval)
- Visualization/charts for load distribution
- Voltage table configuration templates
- Batch import of multiple Eplan files
- Quoting Tool integration

---

## Key Architecture Decisions
- **Voltage types**: DC, 120VAC_1PH, 230VAC_3PH, 480VAC_3PH, 480VAC_1PH, 600VAC_3PH, LEGACY
- **Utilization**: Stored as 0.0–1.0 ratio, displayed as 0–100%
- **Override fields**: Amperage, wattage, heat dissipation overrides take precedence over part specs
- **Table locking**: Disables all edits and hides action buttons
- **Electrical cache**: Lazy-loaded per part on expand, cleared on search/reload to avoid stale data
- **Inline updates**: Single-part re-fetch after edit to preserve scroll/expand state
