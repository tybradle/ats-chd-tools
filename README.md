# ATS CHD Tools

Unified desktop platform for the ATS CHD department to replace Excel-based engineering workflows.

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript 5.9, TailwindCSS 4, shadcn/ui
- **Desktop**: Tauri 2.9 (Rust)
- **Database**: SQLite (via tauri-apps/plugin-sql)
- **State Management**: Zustand 5

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [Rust](https://www.rust-lang.org/tools/install)
- [WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) (Windows only)

### Development

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Start development environment**:
    ```bash
    npm run tauri:dev
    ```

3.  **Seed test data** (optional):
    ```bash
    npm run db:seed:bom
    ```

## 📦 Versioning & Releases

To keep version metadata in sync across `package.json` and `tauri.conf.json`, use the built-in versioning tool:

```powershell
# Syntax: npm run version:bump <x.y.z>
npm run version:bump 0.1.2
```

This script ensures the compiled Tauri app and the frontend report the same version number. During beta, new builds are distributed and installed manually — there is no in-app update check.

## 🏗 Project Structure

- `src/`: React frontend (components, stores, pages, lib)
- `src-tauri/`: Rust backend and Tauri configuration
- `docs/`: Technical documentation and architecture decisions
- `conductor/`: Product requirements and track planning

## 🔧 Useful Commands

- `npm run lint`: Run ESLint checks
- `npm run test`: Run Vitest suite
- `npm run build`: Build production frontend
- `npm run tauri:build`: Build production Windows installer
- `npm run db:reset`: Wipe and re-initialize the local database
