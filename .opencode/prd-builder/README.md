# PRD Builder for OpenCode

An interactive Product Requirements Document (PRD) builder that integrates with OpenCode's multi-agent workflow.

## Features

### Phase 1 (Completed)
- **Interactive Q&A**: One-question-at-a-time interface for building PRDs
- **Session Persistence**: Resume sessions anytime via `prd-session.yaml`
- **Model Configuration**: Customizable models for main agent, subagents, and coders
- **Multiple Outputs**: Generates PRD, phases, and task files in various formats
- **Handoff Package**: Creates a complete handoff folder for build teams

### Phase 2 (Current)
- **Adaptive Question Generation**: Follow-up questions based on your answers
- **"Advise Me" Feature**: Spawn research subagents for expert guidance
- **Phase Breakdown**: Auto-generate project phases from PRD
- **Task Extraction**: Granular, actionable tasks aligned with tasks.csv
- **Pre-Prompting System**: AI agents analyze context before responding

## Installation

```bash
cd .opencode/prd-builder
npm install
npm run build
```

## Usage

### Interactive Mode

```bash
node dist/cli.js
```

### OpenCode Command

```bash
opencode run prd
```

## Configuration

### Model Configuration (`agents/memory/prd-models.yaml`)

Configure models for different agent types:

```yaml
main_agent:
  model: gpt-4
  temperature: 0.7
  system_prompt: |
    You are an expert PRD builder...

subagent:
  model: gpt-4
  temperature: 0.5
  system_prompt: |
    You are a research subagent...

coder:
  model: claude-sonnet
  temperature: 0.2
  system_prompt: |
    You are a technical implementation expert...
```

### Session State (`agents/memory/prd-session.yaml`)

Session state is automatically persisted and can be resumed later.

## Output Structure

```
PRD-build/
├── prd.md           # Main PRD document
├── phases.json      # Phase breakdown (JSON)
├── tasks.csv        # Tasks in CSV format
└── handoff/
    ├── prd.md       # PRD for handoff
    ├── phases.md    # Phases for handoff
    └── tasks.md     # Tasks for handoff
```

## Workflow

### Phase 1: Starter Questions
Answer 7 core questions about your product:
1. Product name
2. Problem statement
3. Core features
4. Target users
5. Success metrics
6. Constraints
7. Timeline

### Phase 2: Adaptive Questions
OpenCode analyzes your answers and generates targeted follow-up questions:
- Feature-specific questions (error handling, offline support)
- User experience considerations
- Technical requirements
- Business context
- Integration needs

### Phase 3: Phase Breakdown
Automatic project phasing based on:
- Dependency analysis
- Risk mitigation
- Incremental value delivery
- Typical software development workflow

### Phase 4: Task Extraction
Granular tasks with:
- Clear titles and descriptions
- Phase assignment
- Priority levels
- Estimated hours
- Dependencies

### Phase 5: Output Generation
All files written to `PRD-build/`:
- Main PRD (Markdown)
- Phases (JSON)
- Tasks (CSV)
- Handoff package (Markdown)

## Commands

### During Q&A
- `answer now`: Provide an answer to the current question
- `defer for later`: Mark question to come back to
- `skip this question`: Skip the question entirely
- `advise me`: Get expert guidance from research subagent

### Session Management
- Sessions are automatically saved
- Can be resumed if interrupted
- Progress bar shows completion status

## Pre-Prompting System

PRD Builder uses sophisticated pre-prompting for all AI agents:

### Main Agent
Before responding, analyzes:
- User's previous answers
- Critical gaps in product definition
- High-impact unanswered questions
- Dependencies and risks

### Subagent (Advise Me)
Before providing advice, researches:
- Different approaches with pros/cons
- Technical trade-offs
- Industry best practices
- Reference implementations

### Coder Agent
Before reviewing, evaluates:
- Technical feasibility
- Architecture recommendations
- Integration complexity
- Performance considerations

## Question Categories

Questions are tagged with categories for adaptive generation:

- **feature**: Specific functionality clarification
- **user**: User needs and behaviors
- **technical**: Technical requirements
- **business**: Business context
- **ux**: User experience expectations
- **integration**: System integrations

## Phase 2 Architecture

```
PRD Builder
├── CLI Interface
├── PRDBuilder Class
│   ├── Session Management
│   ├── Question Engine
│   ├── Adaptive Generator
│   ├── Subagent Spawner
│   └── Output Generator
├── Type Definitions
│   ├── PRDQuestion
│   ├── PRDSession
│   └── PRDModelsConfig
└── System Prompts
    ├── Pre-Prompt
    ├── Main Agent
    ├── Subagent
    ├── Coder
    ├── Adaptive Generator
    └── Phase/Task Extractors
```

## Roadmap

- **Phase 1**: Core Q&A engine ✓
- **Phase 2**: Adaptive questioning + task breakdown ✓ (current)
- **Phase 3**: Integration with planning command
- **Phase 4**: Polish and error handling
- **Phase 5**: Multi-session support

## File Structure

```
.opencode/
├── commands/
│   └── prd.yaml              # PRD command definition
├── agents/memory/
│   ├── prd-models.yaml       # Model configuration
│   └── prd-session.yaml      # Session persistence
└── prd-builder/
    ├── package.json          # NPM package
    ├── tsconfig.json         # TypeScript config
    ├── README.md             # This file
    └── src/
        ├── types.ts          # Type definitions + prompts
        ├── index.ts          # PRDBuilder class
        └── cli.ts            # Interactive CLI
```

## Next Steps

To continue development:
1. Install dependencies: `npm install`
2. Build: `npm run build`
3. Test: `node dist/cli.js`
4. Integrate with OpenCode SDK for real AI model calls
