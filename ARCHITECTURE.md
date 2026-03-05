# Architecture Documentation

## Overview

**ATS CHD Tools** is a unified desktop application platform for the ATS CHD department that replaces multiple Excel-based workflows with a single Tauri desktop app. The application runs 100% offline, is single-user, and targets Windows desktop deployment with a ~15-20MB installer.

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Desktop Framework | Tauri | 2.9 |
| Frontend Framework | React | 19 |
| Language | TypeScript | 5.9 |
| Build Tool | Vite | 7.2 |
| Styling | TailwindCSS | 4.1 |
| UI Components | shadcn/ui | (Radix UI primitives) |
| State Management | Zustand | 5.0 |
| Routing | React Router | 7 |
| Forms | React Hook Form + Zod | 7.69 + 4.2 |
| Tables | TanStack Table | 8.21 |
| Database | SQLite | (via @tauri-apps/plugin-sql) |
| Icons | Lucide React | 0.562 |
| Notifications | Sonner | 2.0 |
| Backend | Rust | 2021 edition |

### Key Dependencies

**Frontend:**
- `@tauri-apps/api`, `@tauri-apps/plugin-sql`, `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`
- `@radix-ui/*` - Headless UI primitives (via shadcn/ui)
- `class-variance-authority`, `clsx`, `tailwind-merge` - Styling utilities
- `xlsx` - Excel file parsing/generation

**Backend:**
- `tauri` - Desktop framework
- `tauri-plugin-sql` - SQLite integration with migrations
- `tauri-plugin-dialog`, `tauri-plugin-fs` - Native file system access
- `tauri-plugin-log` - Logging (dev only)
- `serde`, `serde_json` - Serialization

## Directory Structure

```
ats-chd-tools/
├── src/                          # Frontend React application
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components (DO NOT MODIFY)
│   │   ├── layout/               # App shell and navigation
│   │   ├── bom/                  # BOM module components
│   │   └── load-calc/            # Heat/Load Calc components
│   ├── pages/                    # Route/page components
│   │   ├── home.tsx
│   │   ├── bom.tsx               # BOM projects list
│   │   ├── bom-project.tsx       # BOM project detail
│   │   ├── parts.tsx             # Master catalog
│   │   ├── load-calc.tsx         # Heat/Load Calculator
│   │   └── settings.tsx
│   ├── lib/
│   │   ├── db/
│   │   │   └── client.ts         # Database client, all queries
│   │   ├── load-calc/            # Calculation logic
│   │   ├── csv-parser.ts         # CSV import utilities
│   │   ├── excel-parser.ts       # Excel import utilities
│   │   ├── export-utils.ts       # Export format generators
│   │   └── utils.ts              # cn() utility
│   ├── stores/                   # Zustand state stores
│   │   ├── bom-store.ts          # BOM module state
│   │   ├── parts-store.ts        # Parts Library state
│   │   └── load-calc-project-store.ts # Heat/Load module state
│   ├── types/                    # TypeScript interfaces
│   │   ├── bom.ts
│   │   └── load-calc.ts
│   ├── App.tsx                    # Route configuration
│   ├── main.tsx                   # React entry point
│   └── index.css                  # Tailwind imports
│
├── src-tauri/                    # Rust backend
│   ├── src/
│   │   ├── main.rs               # Binary entry point
│   │   └── lib.rs                # Tauri app setup + migrations
│   ├── migrations/                # SQLite migration files
│   │   ├── 001_initial.sql       # Core schema (parts, manufacturers, etc.)
│   │   ├── 002_bom_tables.sql    # BOM module tables
│   │   └── 005_load_calc_tables.sql # Heat/Load Calculator tables
│   ├── capabilities/
│   │   └── default.json          # Tauri permissions
│   ├── icons/                     # App icons (Windows, macOS, etc.)
│   ├── Cargo.toml                # Rust dependencies
│   ├── tauri.conf.json           # Tauri config (window, bundle, etc.)
│   └── build.rs                  # Build script
│
├── public/                       # Static assets
├── docs/                         # Documentation
│   ├── archive/                  # Legacy and report archives
│   └── architecture/             # Architecture decision records
├── .github/workflows/             # CI/CD
│   └── build-windows.yml
├── package.json
├── tsconfig.json, tsconfig.app.json, tsconfig.node.json
├── vite.config.ts
├── eslint.config.js
├── components.json               # shadcn/ui config
├── AGENTS.md                     # AI agent guidelines
└── README.md
```

## Core Modules

### 1. BOM Translation (Complete)
Primary module for converting Bills of Materials between formats (CSV, Excel, XML, EPLAN). Organized by Job Project → Package hierarchy. Features inline editing with TanStack Table and linkage to the master Parts Library.

### 2. Parts Library (Complete)
Master parts catalog with full-text search (SQLite FTS5). Tracks manufacturers, hierarchical categories, and electrical specifications. Shared across all modules for part lookups.

### 3. Heat/Load Calculator (v1 Complete)
Electrical calculation module supporting granular phase assignments and real-time reactive calculations. Features location-aware EPLAN imports and "Smart Routing" for multi-enclosure projects.

### 4. Quoting (Active)
Pricing, cost estimation, and quote generation workflow currently in development.

## Technical Patterns

### State Management Pattern
- **Global state**: Domain-scoped Zustand stores (e.g., `bom-store`, `load-calc-project-store`).
- **Async actions**: Store methods handle loading/error states and optimistic updates.

### Database Access Pattern
- **Centralized Client**: All queries reside in `src/lib/db/client.ts`.
- **Environment Aware**: Application detects Tauri environment and uses the SQL plugin for SQLite access.
- **Migration Strategy**: SQLite migrations are versioned in `src-tauri/migrations/` and run automatically on app startup.

### Component Pattern
- Functional components with React 19.
- shadcn/ui for consistent UI primitives.
- TanStack Table for complex data grids.

## Critical Architecture Pitfalls & Technical Debt

### 1. Database Transaction Reliability
- **Issue**: `@tauri-apps/plugin-sql` uses a connection pool; separate `db.execute()` calls may run on different connections. Manual `BEGIN/COMMIT` via JS is unreliable.
- **Guideline**: Prefer single-statement atomic writes (e.g., multi-row INSERT batching) or implement complex transactions via Rust commands using `sqlx::Transaction`.

### 2. Centralized SQL Access
- **Status**: Ongoing effort to move all ad-hoc SQL from components (e.g., `part-search-dialog.tsx`) into the centralized `src/lib/db/client.ts`.
- **Goal**: Ensure all queries are audited, optimized, and FTS-backed.

### 3. Environment Parity (Browser vs. Tauri)
- **Issue**: The Mock DB in browser mode does not execute real SQL. Components using raw SQL will return empty results in the browser.
- **Guideline**: Gate browser mode as "UI-only demo" and prioritize Tauri-mode for functional testing.

### 4. Performance: High-Frequency Writes
- **Issue**: Inline edits in `bom-table.tsx` trigger DB writes on every keystroke.
- **Optimization**: Implement debouncing (250-500ms) or "commit-on-blur" patterns for table inputs.

### 5. Deployment Safety
- **DevTools**: Automatically opened in debug builds (`#[cfg(debug_assertions)]`). Ensure production builds are used for distribution.
- **Vite HMR**: Currently configured with a hard-coded host (`ui.tybrad.org`). Should be moved to environment variables for multi-dev support.


## Build & Deploy

### Development Workflow

```bash
# Frontend only (for UI work)
# NOW SUPPORTS: Browser Mode with Mock DB
npm run dev

# Full app (frontend + backend)
npm run tauri:dev
```

### Production Build

```bash
npm run tauri:build
```

**Output**: `src-tauri/target/release/bundle/`
- Windows: `.msi` and `.exe` (NSIS installer)
- Installer size target: ~15-20MB

### CI/CD

**GitHub Actions** (`.github/workflows/build-windows.yml`):
- Builds Windows installers on push
- Runs on Windows runner

## Design Patterns & Conventions

### State Management Pattern
- **Global state**: Zustand stores (domain-scoped, e.g., `bom-store`)
- **Local state**: React useState for UI-only state
- **Async actions**: Store methods handle loading/error states

### Database Access Pattern
- All queries in `src/lib/db/client.ts`
- Namespaced by domain (manufacturers, parts, bomProjects, etc.)
- Parameterized queries only (security)
- Type-safe with TypeScript interfaces

### Component Pattern
- Functional components only
- Composition over inheritance
- Small, focused components
- shadcn/ui for base primitives

### Error Handling
- Store actions catch errors, set error state
- Toast notifications for user feedback
- Optimistic updates with revert on error (e.g., item edits)

### Type Safety
- TypeScript strict mode
- Interfaces for all data models
- Zod for runtime validation (forms)
- Generic query helpers

## Notes

- **Single-user**: No authentication, no multi-user support
- **Offline-first**: No network required, all data local
- **Windows-focused**: Primary target, but Tauri supports multi-platform
- **Solo developer**: Optimize for maintainability over cleverness
- **Maintainability**: Explicit over implicit, simple over complex
