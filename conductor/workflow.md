# Project Workflow

## Guiding Principles

1. **Knowledge-First Grounding:** Always consult the project's Megamemory (Knowledge Graph) before modifying code.
2. **Architectural Persistence:** Record all significant structural changes back to the Knowledge Graph.
3. **The Plan is the Source of Truth:** All work must be tracked in `plan.md`
4. **The Tech Stack is Deliberate:** Changes to the tech stack must be documented in `tech-stack.md` *before* implementation
5. **Test-Driven Development:** Write unit tests before implementing functionality
6. **High Code Coverage:** Aim for >80% code coverage for all modules
7. **User Experience First:** Every decision should prioritize user experience
8. **Non-Interactive & CI-Aware:** Prefer non-interactive commands. Use `CI=true` for watch-mode tools (tests, linters) to ensure single execution.

## The Track Lifecycle

### 1. Research & Grounding
For every new or resumed track, the agent MUST:
- **Project-Based Tracks (Full-Stack):** Execute `understand --query "[Track Description]"` to identify relevant concepts, files, and architectural "why".
- **Specialized Domain Tracks (Excel/VBA, EPLAN, Copilot):** Execute `cortex_understand --query "[Topic]"` or activate domain-specific skills (e.g., `excel-coach`) for targeted assistance.
- **Validate Assumptions:** Use `read_file` or `grep_search` to verify the code matches the Knowledge Graph's summary.

### 2. Strategy & Planning
- Draft the `plan.md` based on the grounded context.
- Identify downstream dependencies by tracing `edges` in the Knowledge Graph.
- Define a "Verification Protocol" for each phase (tests + manual checks).

### 3. Execution (Iterative Task Workflow)

All tasks follow a strict lifecycle:

1. **Select Task:** Choose the next available task from `plan.md` in sequential order
2. **Mark In Progress:** Before beginning work, edit `plan.md` and change the task from `[ ]` to `[~]`
3. **Write Failing Tests (Red Phase):** Write tests that fail as expected.
4. **Implement to Pass Tests (Green Phase):** Write the minimum code to pass tests.
5. **Refactor (Optional):** Improve code quality while maintaining passing tests.
6. **Verify Coverage:** Target >80% coverage for new code.
7. **Commit Code Changes:** Perform the commit with a clear message.
8. **Attach Task Summary with Git Notes:** Use `git notes` to attach a detailed summary to the commit.
9. **Update Plan:** Mark task as `[x]` and record the commit SHA.

### 4. Persistence & Closure
Before marking a track as complete, the agent MUST:
- **Update Megamemory:** Call `create_concept` or `update_concept` to record new features, patterns, or architectural decisions.
- **Link Progress:** Associate the new concept with the Track ID.
- **User Verification:** Execute the final 'User Manual Verification' task.

## Phase Completion Verification and Checkpointing Protocol

**Trigger:** This protocol is executed immediately after a task is completed that also concludes a phase in `plan.md`.

1.  **Announce Protocol Start:** Inform the user that the phase is complete.
2.  **Ensure Test Coverage:** Verify and create tests for all changed code files.
3.  **Execute Automated Tests:** Run the test suite and debug any failures.
4.  **Manual Verification Plan:** Propose a step-by-step plan for the user to verify the changes.
5.  **Await Explicit User Feedback:** Do not proceed without an explicit "yes" or confirmation.
6.  **Create Checkpoint Commit:** Stage changes and commit with a checkpoint message.
7.  **Attach Auditable Verification Report:** Use `git notes` to attach the report to the checkpoint commit.
8.  **Record Phase Checkpoint SHA:** Update `plan.md` with the checkpoint SHA.

## Quality Gates

A task MUST NOT be marked as complete `[x]` until the following Quality Gate commands pass without errors:

1.  **Type Safety**: `npx tsc --noEmit` (Must have 0 TypeScript errors)
2.  **Code Style**: `npm run lint` (Must have 0 linting violations)
3.  **Logic Verification**: `npm test` (All relevant unit tests must pass)
4.  **Production Readiness**: `npm run build` (Verified at the end of each Phase)

If any command fails, the agent MUST resolve the errors before proceeding.

## Commit Guidelines

### Message Format
```
<type>(<scope>): <description>
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `test`: Adding missing tests
- `chore`: Maintenance tasks
