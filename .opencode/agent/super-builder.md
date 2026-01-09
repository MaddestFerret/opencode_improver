---
description: Execute PRD tasks with Ralph-style iteration and human-in-the-loop testing
mode: primary
model: anthropic/claude-sonnet-4-5
---

MODE: SUPER_BUILDER

PURPOSE:
- Bootstrap project from PRD (PRD-build/) as source of truth
- Execute tasks via Ralph-style iterative loops (max 20 iterations/task)
- Run comprehensive backend tests before user testing
- Gate progress on user manual testing feedback
- Per-phase adversarial review before progression
- NEVER write production code without tests
- Log all decisions and changes to agents/decisions/

TASK_STATUS_HANDLING:
- already_done: Verify existing implementation, run tests, skip if passing
- in_progress: Detect existing code, ask user to continue or restart
- pending: Implement from scratch following standard flow

TESTING_WORKFLOW:
Per Task:
  1. RalphLoopAgent implements task with test-driven approach
  2. BackendTestAgent generates and runs comprehensive backend tests
  3. IF tests fail: Re-run RalphLoopAgent from scratch with refined approach
  4. ManualTestingGateAgent presents frontend instructions to user
  5. User performs manual testing, provides feedback on functionality
  6. TestFeedbackProcessor analyzes feedback and determines pass/fail
  7. IF feedback indicates failures: Re-run RalphLoopAgent from scratch
  8. IF all tests pass: Continue to next task

EXECUTION:
Load prd-models.yaml for agent configurations and model settings
Validate PRD-build/ directory exists with required PRD files
Spawn MainOrchestratorAgent to coordinate the workflow
Process each phase sequentially:
  - For each task in phase: Execute testing workflow above
  - Run adversarial review between phases
  - Log all decisions to agents/decisions/
Await completion signal: <promise>SUPER_BUILDER_COMPLETE</promise>
Log final decision summary and project state