# Centralized Database Roadmap

## Overview
Currently, ATS CHD Tools operates as an offline, single-user desktop application using a local SQLite database (`ats-chd-tools.db`). The long-term roadmap involves centralizing this data to allow multiple users to share a master Parts Library and Job Projects.

To achieve this without the overhead of building and hosting a full web server/API, the application will transition to a **"Fat Client / Centralized DB"** architecture.

## Architecture: Fat Client + Centralized DB

### How It Works
1. **The Application:** Remains a compiled Windows desktop executable (Tauri + React).
2. **The Database:** Moves from a local SQLite file to an internal network database instance (Microsoft SQL Server or PostgreSQL) hosted by ATS IT.
3. **The Connection:** The Tauri Rust backend connects directly to the network database using `tauri-plugin-sql` (which natively supports Postgres and MySQL/MSSQL).

### Preventing Network Lag (The "Eplan Problem")
Legacy tools like Eplan suffer from network lag because the UI is tightly coupled to the database (every click queries the server). ATS CHD Tools avoids this entirely:
* **In-Memory Caching:** When a project is opened, a single network query fetches the data. The data is loaded into the local RAM (via Zustand stores).
* **Zero-Latency Editing:** The user interacts purely with the local RAM cache. All calculations, part additions, and UI updates happen instantly without touching the network.
* **Asynchronous Saving:** Network queries only occur during explicit "Save" or "Load" events, which happen in the background.

## Transition Plan

### 1. The IT Request
When the Proof of Principle (PoP) is successful, submit the following request to IT to provision the database:

> **Subject:** Request for Internal Database Instance for ATS CHD Tools
>
> Hi IT Team,
>
> I am developing an internal desktop application (ATS CHD Tools) to replace our department's current Excel-based workflows for Load Calculations and BOM translation. 
> 
> The application is a compiled Windows executable. Currently, it uses a local SQLite file, but we are ready to centralize the data so our team can share master part lists and project numbers. 
>
> I do not need a web server or application hosting. I only need a basic database instance on the internal network that the desktop clients can connect to directly.
>
> **Requirements:**
> *   **Database Engine:** Microsoft SQL Server (preferred) or PostgreSQL.
> *   **Database Name:** `ats_chd_tools`
> *   **Storage:** < 5 GB (Text data only, no file storage).
> *   **Compute:** Very low (Less than 10 concurrent users, fetching data on open/save only; no constant polling).
> *   **Network:** Must be accessible internally over the corporate network/VPN by users in the CHD department.
> *   **Authentication:** Windows Authentication (Active Directory group) or standard SQL service account.
>
> Could you let me know what the standard process is for provisioning this, and if you have a preferred SQL engine for internal tools?

### 2. Code Implementation
Once the connection string is provided (e.g., `postgres://user:pass@internal-server/chd_tools`):
1. Update `src-tauri/src/lib.rs` to initialize `tauri-plugin-sql` with the new driver and connection string.
2. Ensure migrations (currently written for SQLite) are compatible with the new SQL dialect (minor syntax adjustments may be required for auto-incrementing IDs).
3. The frontend React code (`src/lib/db/real-client.ts`) remains largely unchanged, as the Tauri plugin abstracts the underlying database engine.