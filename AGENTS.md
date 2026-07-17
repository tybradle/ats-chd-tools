# AGENTS.md

## Startup Gate (required)
- Before touching code, query Megamemory (`megamemory:list_roots` or `megamemory:understand`) and ground decisions in returned concepts.

## Commands You Actually Need
- `npm run tauri:dev` = real app mode (Vite + Tauri). Use this for anything that touches DB, file dialogs, or Tauri APIs.
- `npm run dev` = frontend-only UI mode; DB-backed features are not reliable here.
- `npm run lint`, `npm run test`, `npm run build` are the practical verification trio (`build` runs `tsc -b` + Vite build).
- Focused tests: `npm run test -- src/path/to/file.test.ts`.
- `npm run db:reset` deletes the app DB and relies on app restart to re-run migrations.
- `npm run version:bump <x.y.z>` updates `package.json` and `src-tauri/tauri.conf.json` together. No in-app updater exists; builds are distributed and installed manually during beta.

## Architecture Truths (verify against code)
- App is Tauri-first: DB layer is `src/lib/db/real-client.ts`, re-exported by `src/lib/db/client.ts`; no mock DB fallback.
- SQL plugin entrypoint is `Database.load("sqlite:ats-chd-tools.db")` in `src/lib/db/real-client.ts`.
- Tauri migrations are registered in Rust at `src-tauri/src/lib.rs` (currently versions 1-6).
- Frontend entry is `src/main.tsx`; routes are in `src/App.tsx`; shell is `src/components/layout/root-layout.tsx`.
- Navigation currently exposes Home, BOM Converter, Parts Library, Load Calculator, Settings (Glenair route exists but is hidden from sidebar nav).

## DB + Migration Gotchas (easy to get wrong)
- DB reset path on Windows is `%APPDATA%\\com.ats.chd-tools\\ats-chd-tools.db` (Roaming), not LocalAppData.
- Do not edit old migration files after release; add a new numbered SQL migration in `src-tauri/migrations/` and wire it in `src-tauri/src/lib.rs`.
- Migration SQL is embedded via `include_str!`; if migration edits are not picked up, force a Rust rebuild/restart.
- Keep SQL centralized in `src/lib/db/real-client.ts` and parameterized (`?` placeholders only).

## Editing Conventions That Matter Here
- Do not modify `src/components/ui/` directly (shadcn primitives).
- Use Zustand stores in `src/stores/` for async data flow and user-facing error toasts (`sonner`).
- Use `@/` imports (alias to `src`).
- BOM inline edits currently call store updates on keystroke in `src/components/bom/bom-table.tsx`; avoid adding more high-frequency write paths without debounce/commit strategy.

## Tests and Tooling Notes
- Vitest uses `jsdom` with setup at `src/test/setup.ts`.
- ESLint ignores build outputs (`dist`, `src-tauri/target/**`, `tauri-codegen-assets/**`).
- No repo CI workflow is currently present in `.github/workflows`; do local verification before handing off.
