# Phase: {{PHASE_NAME}}

## Overview
**Phase ID**: {{PHASE_ID}}
**Order**: {{PHASE_ORDER}}
**Description**: {{PHASE_DESCRIPTION}}

## Goals
- {{GOAL_1}}
- {{GOAL_2}}
- {{GOAL_3}}

## Success Criteria
- [ ] {{CRITERION_1}}
- [ ] {{CRITERION_2}}
- [ ] {{CRITERION_3}}

## Tasks
| Task ID | Title | Priority | Status |
|---------|-------|----------|--------|
| {{TASK_ID}} | {{TASK_TITLE}} | {{PRIORITY}} | {{STATUS}} |

## Testing Requirements

### Frontend Testing Required
{{FRONTEND_TEST_REQUIRED}} (Yes/No)

### Testing Scope
**Browsers**: {{BROWSERS}}
**Devices**: {{DEVICES}}

### Manual Testing Gates
The following tasks require manual frontend testing:
{{MANUAL_TESTING_GATES}}

### Critical User Flows to Test
{{CRITICAL_FLOWS}}

### Regression Testing
After implementing each task, users must verify:
1. New feature works as specified
2. All previously implemented features still work

## Dependencies
- {{DEPENDENCY_1}}
- {{DEPENDENCY_2}}

## Technical Notes
{{TECHNICAL_NOTES}}

## Estimated Effort
{{EFFORT_ESTIMATE}}

## Artifacts Generated
- `backend-tests.md` - Backend test plan
- `frontend-instructions.md` - User testing guide
- `dev-log.md` - Implementation decisions
- `testing/task-{N}/` - Per-task testing results

## Phase Progress

| Task | Backend Tests | Manual Testing | Status |
|------|---------------|----------------|--------|
| {{TASK_ID}} | {{STATUS}} | {{STATUS}} | {{STATUS}} |

---
*Template: phases-template.md*
