# Bug Tracking Integration Guide

This document describes how bug tracking integrates across all agents in the OpenCode PRD-to-Execution workflow system.

## Overview

The bug tracking system provides centralized bug management across:
- **Super-Builder**: Detects and logs bugs during task execution
- **Super-Continuer**: Identifies bugs during gap analysis
- **Super-Debugger**: Analyzes and resolves tricky bugs

## Directory Structure

```
bugs/
├── bug-list.md              # Master bug list (central source of truth)
├── bug-001.md               # Individual bug analysis files
├── bug-002.md
├── bug-003.md
└── solved/
    ├── bug-001-solved.md    # Resolved bugs with solution details
    └── bug-002-solved.md
```

## Workflow Diagram

```
                    ┌─────────────────┐
                    │   USER INPUT    │
                    │ (bugs or tasks) │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │ SUPER_BUILDER   │
                    │ (During Testing)│
                    └────────┬────────┘
                             │ Detects bugs
                             ↓
                    ┌─────────────────────┐
                    │   bugs/bug-{id}.md  │
                    │   Created & Updated │
                    └──────────┬──────────┘
                               │
                               ↓
                    ┌─────────────────────┐
                    │  bugs/bug-list.md   │
                    │  Master List Updated│
                    └──────────┬──────────┘
                               │
                               ↓
                    ┌─────────────────────┐
                    │ SUPER_CONTINUER     │
                    │ (Gap Analysis)      │
                    └──────────┬──────────┘
                               │ Identifies bugs
                               ↓
                    ┌─────────────────────┐
                    │   Create Bug Files  │
                    │   Update List       │
                    └──────────┬──────────┘
                               │
                               ↓
                    ┌─────────────────────┐
                    │ SUPER_DEBUGGER      │
                    │ Reads bug-list.md   │
                    └──────────┬──────────┘
                               │ Analyzes bugs
                               ↓
                    ┌─────────────────────┐
                    │ Advisory Output     │
                    │ Recommendations     │
                    └──────────┬──────────┘
                               │
                               ↓
                    ┌─────────────────────┐
                    │   User Approval     │
                    └──────────┬──────────┘
                               │
                               ↓
                    ┌─────────────────────┐
                    │ SUPER_BUILDER       │
                    │ Executes Fixes      │
                    └──────────┬──────────┘
                               │
                               ↓
                    ┌─────────────────────┐
                    │ Mark Solved         │
                    │ bugs/solved/        │
                    └─────────────────────┘
```

## Agent Responsibilities

### Super-Builder

**When:** During task execution and testing workflow

**Responsibilities:**
- Detect bugs during test failures, user feedback, edge cases
- Create `bugs/bug-{id}.md` files for each bug discovered
- Update `bugs/bug-list.md` with new bugs
- Track bug severity, task origin, and phase
- Escalate persistent bugs (3+ failed attempts) to Super-Debugger
- Continue task execution even when bugs are found

**Bug Detection Triggers:**
- Same test failure recurring 3+ times
- User feedback indicating bug behavior
- Integration issues between features
- Performance regressions
- Error messages in logs during testing

### Super-Continuer

**When:** During gap analysis and code assessment

**Responsibilities:**
- Scan existing code for bugs during gap detection
- Review git history for regression patterns
- Analyze test results for bug indicators
- Create bug files for all identified issues
- Include bug fix tasks in generated-tasks.csv
- Prioritize bugs by severity (Critical > High > Medium > Low)

**Bug Classification:**
- **Critical**: Blocks core functionality, data loss, security issues
- **High**: Major feature broken, no workaround
- **Medium**: Feature impaired, workaround exists
- **Low**: Cosmetic, edge case, minor inconvenience

### Super-Debugger

**When:** Independent bug analysis sessions

**Responsibilities:**
- Read `bugs/bug-list.md` for pending bugs
- Analyze each bug with subagents (CodeAnalyzer, Git-commit, etc.)
- Generate multiple solution approaches
- Conduct adversarial review and voting
- Present advisory recommendations with trade-offs
- Escalate to human after 5 failed fix attempts

## File Formats

### bugs/bug-list.md (Master List)

```markdown
# Bug List - [Project Name]
**Generated**: [Date]
**Total Bugs**: N
**Pending**: N
**Solved**: N
**Escalated**: N

## Priority Order (User-Approved)

### 1. [Bug Title] - Severity: High
- **ID**: bug-001
- **Brief**: [2-3 sentence summary]
- **Impact**: [Why this matters]
- **Status**: pending|in_progress|solved|escalated

### 2. [Bug Title] - Severity: Medium
...
```

### bugs/bug-{id}.md (Individual Bug)

See `bugs/bug-template.md` for complete format.

## Integration Points

### Between Super-Builder and Super-Debugger

1. Super-Builder detects bug during testing
2. Creates `bugs/bug-{id}.md` with details
3. Updates `bugs/bug-list.md`
4. User switches to Super-Debugger agent
5. Super-Debugger reads `bugs/bug-list.md`
6. Analyzes bugs and provides solutions

### Between Super-Continuer and Super-Debugger

1. Super-Continuer identifies bugs during gap analysis
2. Creates bug files for each issue
3. Includes bug fix tasks in generated-tasks.csv
4. User approves assessment
5. Super-Builder executes bug fixes OR user switches to Super-Debugger

### Between Super-Debugger and Super-Builder

1. Super-Debugger recommends solution
2. User approves
3. Super-Builder implements fix
4. Super-Builder marks bug as solved
5. Moves file to `bugs/solved/bug-{id}-solved.md`

## Best Practices

### Bug Identification

1. **Separate Bugs from Features**
   - Bug: Something that should work but doesn't
   - Feature: Something that doesn't exist yet
   - Document clearly in bug file

2. **Include Reproduction Steps**
   - Precise steps to trigger the bug
   - Expected vs. actual behavior
   - Frequency of occurrence

3. **Contextual Information**
   - Which phase/task introduced the bug
   - Recent changes to related code
   - Relevant error messages/logs

### Bug Prioritization

1. **Impact Assessment**
   - How many users affected
   - Severity of consequences
   - Workaround availability

2. **Effort Estimation**
   - Quick fix (< 1 hour)
   - Moderate fix (1-4 hours)
   - Complex fix (> 4 hours)

3. **Dependency Analysis**
   - Does fixing this bug enable other fixes?
   - Are there dependencies between bugs?

### Bug Resolution

1. **Verification**
   - Write tests to confirm bug is fixed
   - Run regression tests
   - User acceptance testing

2. **Documentation**
   - Document root cause
   - Document fix approach
   - Note prevention strategies

3. **Closure**
   - Mark bug as solved in bug-list.md
   - Move to bugs/solved/ directory
   - Log decision in agents/decisions/

## Example Workflow

### Scenario: User Reports Login Bug

1. **Super-Builder Phase**
   ```
   - User testing reveals login fails for special characters
   - Super-Builder logs bug-001.md
   - Adds to bug-list.md with severity: High
   - Attempts fix 1, 2, 3 times
   - 4th attempt: Escalates to Super-Debugger
   ```

2. **Super-Debugger Phase**
   ```
   - User switches to Super-Debugger
   - Super-Debugger reads bug-list.md
   - Analyzes bug-001.md
   - Spawns CodeAnalyzerAgent, Git-commit analysis
   - Generates 3 solution approaches
   - Conducts voting, presents recommendation
   - User approves solution
   ```

3. **Resolution Phase**
   ```
   - Super-Builder implements fix
   - Creates bug-001-solved.md
   - Moves to bugs/solved/
   - Updates bug-list.md status to solved
   ```

## Troubleshooting

### Bug Not Appearing in Super-Debugger

1. Check `bugs/bug-list.md` exists
2. Verify bug file follows standard format
3. Check bug status is "pending" (not "escalated")
4. Restart OpenCode desktop to refresh agent list

### Duplicate Bug Files

1. Super-Debugger may create duplicates if called multiple times
2. Review bug-list.md for existing entries before creating new
3. Use consistent naming: bug-001, bug-002, etc.

### Bug Not Being Detected

1. Ensure bug meets detection criteria (3+ occurrences, high severity)
2. Check that bug-list.md is being updated
3. Verify agent has write permissions to bugs/ directory

## File Locations Reference

| File | Location | Purpose |
|------|----------|---------|
| Master bug list | `bugs/bug-list.md` | Central tracking |
| Individual bugs | `bugs/bug-{id}.md` | Bug analysis |
| Bug template | `bugs/bug-template.md` | Format reference |
| Solved bugs | `bugs/solved/` | Archive |
| Agent decisions | `agents/decisions/` | Audit trail |
| PRD files | `PRD-build/` | Source of truth |
| Super-Debugger agent | `.opencode/agent/super-debugger.md` | Bug analysis |