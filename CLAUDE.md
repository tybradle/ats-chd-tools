# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run tauri:dev        # Start full app (Vite + Tauri, required for DB access)
npm run dev              # Frontend only (no DB — Tauri required for all functionality)
npm run tauri:build      # Build Windows installer
npm run lint             # ESLint
npm run test             # Vitest
npm run db:seed:bom      # Seed BOM test data
npm run db:seed:load-calc-parts  # Seed Load Calc parts
npm run db:reset         # Wipe and recreate DB
npm run version:bump <x.y.z>     # Sync version across all metadata files
```

## Architecture

**Tauri 2.9 (Rust) + React 19 (TypeScript) desktop app for Windows. Offline-first, SQLite database, single user.**

### Modules
- **BOM Tool** — Convert BOMs between CSV/Excel/XML/EPLAN formats, with projects → packages → locations → items hierarchy
- **Parts Library** — Master catalog with FTS5 full-text search
- **Load Calculator** — Electrical heat/load calculations with EPLAN import wizard
- **Glenair** — Part number builder

### Data flow
All SQL lives in [`src/lib/db/real-client.ts`](src/lib/db/real-client.ts), exported via [`src/lib/db/client.ts`](src/lib/db/client.ts). Stores (`src/stores/`) call these helpers; components call stores. Never write SQL outside `src/lib/db/`.

### State management
Zustand stores per domain. Every async action follows the same pattern: `set({ loading: true, error: null })` → try DB call + `set({ data, loading: false })` → catch + `set({ error, loading: false })`. Use `get()` to read current state inside actions. Use optimistic updates (set UI immediately, revert on error by reloading from DB).

### Database schema migrations
Numbered SQL files in [`src-tauri/migrations/`](src-tauri/migrations/) (001–006). Applied automatically on startup via Tauri. Always use `IF NOT EXISTS`, `REFERENCES ... ON DELETE CASCADE`, and `DEFAULT CURRENT_TIMESTAMP`. New schema changes require a new migration file — never modify existing migrations.

### Load Calc domain specifics
- `utilization_pct` stored as `0.0–1.0`; displayed as `0–100%`
- Line items have either `part_id` (master part) or `manual_part_number` (manual entry)
- Override fields (`amperage_override`, `wattage_override`, `heat_dissipation_override`) take precedence over part specs
- Voltage types: `DC`, `120VAC_1PH`, `230VAC_3PH`, `480VAC_3PH`, `480VAC_1PH`, `600VAC_3PH`, `LEGACY`
- Phase assignments: `L1`, `L2`, `L3`, `N`, `UNK`, `null`
- Locking a voltage table disables all edits and hides action buttons

## Key Conventions

**Files/Dirs**: kebab-case (`bom-table.tsx`, `bom-store.ts`). Components: named exports only, no default exports.

**SQL**: Always parameterized — `query<T>("SELECT * FROM parts WHERE id = ?", [id])`. Never interpolate.

**Components**: Hooks at top, early returns for loading/error states, destructure store state at call site.

**Styling**: TailwindCSS 4 + shadcn/ui. Use `cn()` from `@/lib/utils` for conditional classes. Do not modify `src/components/ui/` (shadcn primitives).

**Forms**: React Hook Form + Zod. **Tables**: TanStack Table. **Icons**: lucide-react (`className="w-4 h-4"`). **Toasts**: Sonner (`toast.success(...)`, `toast.error(...)`).

**TypeScript**: Strict mode, no `any` (use `unknown`). Prefer `interface` over `type` for object shapes. Use `Omit<T, ...>` / `Partial<T>` for create/update variants.

**Imports**: `@/` alias for all local imports. Order: React → third-party → `@/` locals → `import type`.

**No `console.log`** in committed code. Use Tauri log plugin or toast notifications.

## What NOT to do

- Do not write Rust Tauri commands unless absolutely necessary — the SQL plugin handles almost everything
- Do not add new UI libraries — use shadcn/ui
- Do not use Redux or React Context for global state — use Zustand
- Do not run the app in browser-only mode (`npm run dev`) expecting DB functionality — Tauri is required
- Do not create a `mock-client.ts` or browser fallback — the app is Tauri-only
- Inline table edits trigger DB writes; debounce high-frequency keystroke handlers (250–500ms)
- Do not plan for or scaffold SQL Server / PostgreSQL migration — the centralized DB roadmap has been cancelled; local SQLite is the permanent architecture
