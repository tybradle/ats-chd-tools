# ATS CHD Tools

ATS CHD Tools is a unified desktop application platform for the ATS CHD department that replaces multiple Excel-based workflows with a single Tauri desktop app.

## Project Summary
- **Purpose**: Unified desktop platform to replace Excel workflows for the ATS CHD department.
- **Milestone**: BOM Converter, Heat/Load Calculation, and Quoting (Active)
- **Stack**: React 19, TypeScript 5.9, Tauri 2.9, SQLite, TailwindCSS 4, Zustand 5, shadcn/ui.

## Key Facts
- **Memory: Project**: ATS CHD Tools - Unified desktop platform for ATS CHD department to replace Excel workflows.
- **Memory: Stack**: React 19, TypeScript, Tauri 2.9, SQLite (@tauri-apps/plugin-sql), Zustand, TailwindCSS 4, shadcn/ui.
- **Memory: Deployment**: Windows desktop, 100% offline, single-user, ~15-20MB installer.
- **Memory: Modules**: BOM Converter (core), Parts Library (shared), Heat/Load Calculation (active), Quoting (active).

- **Memory: Patterns**: All DB queries in `src/lib/db/client.ts`, Zustand for global state, functional components.

## Current State
- [x] Initial project scaffold with Tauri 2.9
- [x] Database schema and migrations (001-005)
- [x] BOM Converter module (Complete)
- [x] Parts Library module (Complete)
- [x] Heat/Load Calculation (Active - Phase 2)
- [ ] Quoting Module (Active - Phase 2)
- [ ] QR Label Generator (Future)

## Recent Activity
- 2026-03-09: Renamed BOM Translation to BOM Converter, fixed export bugs, and added unified versioning script.
- 2026-03-05: Documentation consolidation and workspace cleanup.

