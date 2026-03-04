# Implementation Plan: Load Calculator Excel Alignment

## Phase 0: Core Engine Hardening (Completed)
- [x] Task: Expand Phase Assignment Types [checkpoint: verified]
    - [x] Update `PhaseAssignment` in `src/types/load-calc.ts` to include: `L1-L2`, `L2-L3`, `L3-L1`, `L1-N`, `L2-N`, `L3-N`, `L1-L2-L3`.
- [x] Task: Update Calculation Logic [checkpoint: verified]
    - [x] Update `calculatePhaseLoading` in `src/lib/load-calc/calculations.ts` to distribute loads across phases based on assignment.
    - [x] Update unit tests in `src/lib/load-calc/__tests__/calculations.test.ts` to verify new distribution logic.
- [x] Task: Conductor - User Manual Verification 'Phase 0: Core Logic' (Protocol in workflow.md) [x]

## Phase 1: Live UI & Enclosure Totals (Completed)
- [x] Task: Implement Reactive Calculations [checkpoint: verified]
    - [x] Update `useLoadCalcProjectStore` to trigger `validateAndCalculate` on line item updates (with debouncing).
- [x] Task: Enclosure Summary View [checkpoint: verified]
    - [x] Add summary header/panel to `ProjectView` that aggregates Watts/BTU across all tables in the current location.
- [x] Task: Conductor - User Manual Verification 'Phase 1: Live UI' (Protocol in workflow.md) [x]

## Phase 2: Smart Multi-Enclosure Import (Completed)
- [x] Task: Location-Aware Parsing [checkpoint: verified]
    - [x] Update `load-calc-import-store.ts` to extract and group rows by "Mounting Location" (Enclosure).
- [x] Task: Voltage-Aware Matching [checkpoint: verified]
    - [x] Update `matching.ts` to check `part_electrical` specs against the target voltage table type.
    - [x] Flag parts that exist in the library but lack specs for the requested voltage.
- [x] Task: Pivot-Style Import Preview [checkpoint: verified]
    - [x] Implement a grouped summary in `ImportPreviewStep` showing counts per Enclosure and Voltage Type.
    - [x] Support "Smart Routing" where items are automatically queued for their respective tables. [checkpoint: verified]
- [x] Task: Conductor - User Manual Verification 'Phase 2: Smart Import' (Protocol in workflow.md) [x]

