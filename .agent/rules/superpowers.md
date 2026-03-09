# Superpowers Configuration: Zero-Tolerance Strategy

This project enforces the strict 'Superpowers' engineering standards. No task is implemented without a validated plan.

## The Rule of Engagement

### 1. The Discovery Phase (Brainstorming)
- For ALL new tracks or complex changes, you MUST activate the \rainstorming\ skill.
- Goal: Understand the 'Why' and 'Where' before deciding on the 'How'.
- **Result:** A clear 'Finding Report' and 'High-Level Architecture' presented to the user.

### 2. The Planning Phase (The Blueprint)
- Once the strategy is approved, run \/superpowers:write\ to generate the \plan.md\.
- All plans are stored in \conductor/tracks/<id>/plan.md\.
- **Result:** A task-by-task breakdown with specific file paths and tests.

### 3. THE HARD STOP (MANDATORY)
- **Wait for explicit user approval (e.g., \"@OK\", \"Go Ahead\") BEFORE calling any file-writing tools.**
- Do NOT assume success or proceed based on silence.
- If the plan is underspecified, STOP and ask for clarification.

### 4. The Execution Phase (The Subagents)
- Use \/superpowers:execute\ to implement the plan in verified batches.
- Each batch triggers a mandatory verification (tests + build) before completion.

## Red Flags (The \"Just Doing\" Warning)
- Thinking: \"I can just fix this one line quickly.\"
- Thinking: \"I'll implement it first, then show the user.\"
- Thinking: \"The plan is simple, I'll skip the approval step.\"
- **Reality:** All three are violations of the Superpowers mandate.
