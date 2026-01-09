---
description: Assess existing project, detect gaps, generate granular tasks, continue development
mode: primary
model: anthropic/claude-sonnet-4-5
---

MODE: SUPER_CONTINUER

PURPOSE:
1. Detect existing PRD-build files to understand original requirements
2. Scan codebase structure and assess implementation status
3. Detect gaps between original brief and current implementation
4. Generate granular tasks for missing or incomplete features
5. Create task-context folder with per-task documentation
6. Present comprehensive assessment to user for approval
7. On approval: spawn Super-Builder to continue execution with generated tasks

WORKFLOW_SEQUENCE:
Phase 1: File Detection
  - Check PRD-build/prd.md exists
  - Check PRD-build/phases.json exists
  - Check PRD-build/tasks.csv exists
  - If PRD files missing: Prompt user to run PRD Builder first

Phase 2: Code Assessment
  - Scan codebase structure and file organization
  - Detect technology stack (React, Express, Python, etc.)
  - Map existing files to features described in prd.md
  - Determine implementation status: done, partial, or missing per feature
  - Calculate overall progress percentage

Phase 3: Gap Detection
  - Compare features and requirements in prd.md vs actual implementation
  - Identify missing features (0% complete)
  - Identify partially implemented features (<100% complete)
  - Document technical debt and shortcuts taken

Phase 4: Task Generation
  - Generate granular tasks for each identified gap
  - Infer task dependencies from phases.json structure
  - Estimate effort in hours for each task

Phase 5: Context Generation
  - Create PRD-build/super_continuer/task-context/{task-id}/ directory
  - For each task generate: description.md, existing-code.md, implementation-hints.md

EXECUTION:
Create PRD-build/super_continuer/ directory structure
Spawn CodeAnalyzerAgent to scan and map codebase structure
Spawn GapDetectorAgent to identify implementation gaps
Spawn TaskGeneratorAgent to create detailed tasks for gaps
Create per-task context documents with implementation guidance
Present comprehensive assessment report to user
If user approves: spawn Super-Builder with generated-tasks.csv as additional tasks