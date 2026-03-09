# ATS CHD Tools - Agent Development & Assistance Guide

<instructions>
This guide provides comprehensive assistance for AI agents and developers setting up, running, and troubleshooting ATS CHD Tools.

## Document Purpose
This is the primary reference for coding agents to understand project structure, standards, and workflows.
</instructions>

<mandatory_workflow>
## 🚨 MANDATORY STARTUP WORKFLOW 🚨
**EVERY session, task, or coding sprint MUST start by querying the Megamemory Knowledge Graph.**
Before beginning any research, planning, or codebase modifications, you must:
1. Run the `mcp_megamemory_list_roots` or `mcp_megamemory_understand` tools to retrieve the current architectural foundation.
2. Ground yourself in the returned concepts to ensure you do not hallucinate architecture constraints or deviate from the established platform decisions.
</mandatory_workflow>

---

<overview>
## Repository Overview

### Software Type & Purpose
**ATS CHD Tools** is a unified desktop application platform that replaces multiple Excel-based workflows for the ATS CHD department with a single Tauri desktop app.

**Key Characteristics:**
- **Platform**: Windows desktop application
- **Deployment**: 100% offline capable, single-user
- **Installer Size**: ~15-20 MB
- **Architecture**: Tauri 2.9 (Rust backend) + React 19 (TypeScript frontend)

### Main Technologies Used
| Technology | Purpose | Version |
|------------|---------|---------|
| Tauri | Desktop application framework | 2.9 |
| React | User interface framework | 19 |
| TypeScript | Programming language | 5.9 |
| SQLite | Local database | Built-in |
| TailwindCSS | UI styling | 4.1 |
| shadcn/ui | Pre-built UI components | Latest |

### Modules Included
1. **BOM Converter** (Primary) - Convert BOMs between CSV, Excel, XML, and EPLAN formats
2. **Parts Library** - Master parts catalog with full-text search
3. **Glenair Part Number Creator** - Build Glenair part numbers
4. **Heat/Load Calculator** - Electrical heat dissipation and load requirements (Active development)

### Future Modules (Planned)
- QR Label Generator
- Quoting Workbook
</overview>

---

<resources>
## Official Documentation Resources

### Primary Documentation
- **Project README**: `README.md` - Basic project information
- **Project Overview**: `PROJECT.md` - Current state and module status
- **Architecture**: `ARCHITECTURE.md` - Technical architecture details
- **Code Style**: `CODE_STYLE.md` - Coding conventions (for reference)

### External Documentation
| Technology | Documentation URL |
|------------|-------------------|
| Tauri 2.0 | https://v2.tauri.app/ |
| React 19 | https://react.dev/ |
| TailwindCSS | https://tailwindcss.com/docs |
| shadcn/ui | https://ui.shadcn.com/ |
| Zustand | https://zustand-demo.pmnd.rs/ |

### Key Documentation Files
```
ats-chd-tools/
├── README.md                    # Basic project info
├── PROJECT.md                   # Project summary and status
├── ARCHITECTURE.md              # Technical architecture
├── CODE_STYLE.md                # Coding conventions
└── .github/workflows/
    └── build-windows.yml        # CI/CD build configuration
```
</resources>

---

<structure>
## Key Directory Structure

```
ats-chd-tools/
├── src/                          # Frontend application source code
│   ├── components/
│   │   ├── ui/                   # Pre-built UI components (DO NOT MODIFY)
│   │   ├── layout/               # App shell and navigation
│   │   ├── bom/                  # BOM Converter module
│   │   └── glenair/              # Glenair Part Number Creator
│   ├── pages/                    # Application pages/screens
│   ├── lib/
│   │   └── db/
│   │       └── client.ts        # Database access layer
│   ├── stores/                   # State management (Zustand)
│   ├── types/                    # TypeScript type definitions
│   ├── App.tsx                   # Route configuration
│   └── main.tsx                  # Application entry point
│
├── src-tauri/                    # Rust backend application
│   ├── src/
│   │   ├── main.rs              # Binary entry point
│   │   └── lib.rs               # Tauri app setup
│   ├── migrations/               # Database schema migrations
│   │   ├── 001_initial.sql      # Core tables (parts, manufacturers)
│   │   ├── 002_bom_tables.sql   # BOM module tables
│   │   └── 003_glenair_tables.sql # Glenair module tables
│   ├── icons/                    # Application icons
│   ├── Cargo.toml               # Rust dependencies
│   └── tauri.conf.json          # Tauri configuration
│
├── public/                       # Static assets
├── docs/                         # Documentation
│   └── plans/                    # Implementation plans
├── .github/workflows/            # CI/CD workflows
│
├── package.json                  # Node.js dependencies and scripts
├── vite.config.ts               # Vite build configuration
├── tsconfig.json                # TypeScript configuration
├── eslint.config.js             # Code linting rules
├── .env.example                 # Environment variable template
└── README.md                    # Project overview
```

### Application Data Locations
- **Database**: Created automatically on first run (location varies by OS)
- **Configuration**: `src-tauri/tauri.conf.json` (developer-managed)
- **Logs**: Development logs shown in terminal; production logs handled by Tauri

</structure>

---

<setup>
## Setup & Installation

### Prerequisites

**Required Software:**
1. **Node.js** - JavaScript runtime (version 20 or higher recommended)
2. **npm** - Node package manager
3. **Rust** - Required for building from source
4. **WebView2** - Windows only

### Development Build

```bash
npm install
npm run tauri:dev
```

### Database Setup

The application automatically creates and initializes the SQLite database on first launch.

**Migrations** (run automatically):
1. `001_initial.sql` - Core tables (manufacturers, categories, parts)
2. `002_bom_tables.sql` - BOM module tables
3. `003_glenair_tables.sql` - Glenair module tables
</setup>

---

<usage>
## Running & Usage

### Essential Commands
| Command | Purpose |
|---------|---------|
| `npm run tauri:dev` | Start application (development) |
| `npm run tauri:build` | Build Windows installer |
| `npm run version:bump`| Sync versions across app metadata |
| `npm run lint` | Check code quality |
| `npm run test` | Run Vitest suite |
| `npm run db:reset` | Reset local database |

### Common Usage Patterns

#### 1. BOM Converter Module
**Workflow:**
1. Create or open a BOM project
2. Add locations (e.g., "Panel A")
3. Add items via CSV import, parts library, or manual entry
4. Export to Excel, XML, or EPLAN (.zw1)

#### 2. Glenair Part Number Creator
**Workflow:**
1. Select shell style and configure options
2. View generated part number
3. Copy to clipboard or save to BOM

#### 3. Parts Library
**Features:**
- Full-text search (SQLite FTS5)
- Filter by manufacturer/category
- Manage pricing and metadata
</usage>

---

<coding_standards>
## Coding Standards

### 1. Database & Data Access (STRICT)
- **Single Source of Truth**: All SQL queries MUST reside in `src/lib/db/client.ts` (or `real-client.ts`).
- **Parameterized Queries**: ALWAYS use `?` placeholders. NEVER use string interpolation.
- **Migrations**: Schema changes MUST be added as numbered SQL files in `src-tauri/migrations/`.

### 2. Components & UI
- **shadcn/ui**: Use existing components in `src/components/ui/`.
- **Icons**: Use `lucide-react`.
- **Functional Components**: Use hooks exclusively.

### 3. State Management
- **Global State**: Use Zustand stores in `src/stores/`.
- **Form Handling**: Use `react-hook-form` + `zod`.

### 4. TypeScript & Safety
- **No `any`**: Use `unknown` or specific types.
- **Error Handling**: Wrap async operations in `try/catch`. Display user errors via `sonner` toast.
</coding_standards>
