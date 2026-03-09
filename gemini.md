# Gemini Workspace Context

## 🚨 MANDATORY STARTUP WORKFLOW 🚨
**EVERY session, task, or coding sprint MUST start by querying the Megamemory Knowledge Graph.**
Before beginning any research, planning, or codebase modifications, you must run `mcp_megamemory_list_roots` or `mcp_megamemory_understand` to retrieve the current architecture, modules, and paradigms to firmly ground yourself in the project.

## Project Overview
**Name**: ATS CHD Tools
**Description**: Unified desktop platform to replace Excel workflows for the ATS CHD department. The application is a single-user, offline Windows desktop app built with Tauri.
**Current Focus**: Phase 2 - Testing Infrastructure, EPLAN Export, Heat/Load Calculation, and Quoting modules.

## Technology Stack
- **Framework**: React 19 + TypeScript 5.9
- **Build Tool**: Vite 7
- **Desktop/Native**: Tauri 2.9 (Rust)
- **Styling**: TailwindCSS 4, shadcn/ui
- **State Management**: Zustand 5
- **Form Handling**: react-hook-form + zod
- **Database**: SQLite (via @tauri-apps/plugin-sql)
- **Routing**: react-router-dom 7

## Project Structure
- `.prd/`: Product Requirements Documents and active sprint planning.
- `docs/`: Project documentation and architecture decisions.
- `openspec/`: Project specifications and change tracking.
- `src/`: Frontend source code (React components, pages, lib).
- `src-tauri/`: Backend source code (Rust, Tauri configuration).
- `src-tauri/migrations/`: Database migration files.
- `src/lib/db/client.ts`: Centralized database query logic.

## Key Modules
1. **BOM Converter**: Import, manage, and export Bill of Materials (Complete). Supports Excel, EPLAN XML, and JSON.
2. **Parts Library**: Library for managing and searching parts (Complete).
3. **Glenair Builder**: Configurator for Glenair Series 80 connectors (Complete).
4. **Heat/Load Calculation**: Thermal and load calculation workflows (Active).
5. **Quoting**: Pricing, cost estimation, and quote generation (Active).

## Development Commands
- `npm run dev`: Start frontend dev server.
- `npm run tauri:dev`: Start Tauri dev environment.
- `npm run tauri:build`: Build for production.
- `npm run version:bump`: Synchronize versions across app metadata (Usage: `npm run version:bump 0.1.2`).
- `npm run db:reset`: Reset database.
- `npm run db:seed:bom`: Seed BOM test data.

## Deployment
- **Target**: Windows Desktop
- **Environment**: Offline, Single-user