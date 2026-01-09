import { z } from 'zod';

export const PRDQuestionSchema = z.object({
  id: z.string(),
  text: z.string(),
  type: z.enum(['text', 'choice', 'multi-choice']),
  options: z.array(z.string()).optional(),
  status: z.enum(['pending', 'answered', 'deferred', 'skipped']),
  response: z.string().optional(),
  answeredAt: z.string().optional(),
  deferred: z.boolean().default(false),
  skipped: z.boolean().default(false),
  parentQuestionId: z.string().optional(),
  category: z.enum(['starter', 'feature', 'user', 'technical', 'business', 'ux', 'integration']).optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
});

export const PRDSessionSchema = z.object({
  version: z.literal('1.0'),
  sessionId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  status: z.enum(['in_progress', 'completed', 'paused']),
  currentQuestionIndex: z.number().default(0),
  currentPhase: z.enum(['starter', 'adaptive', 'breakdown', 'generation']),
  initialSpec: z.string().optional(),
  productName: z.string().optional(),
  questions: z.array(PRDQuestionSchema),
  adaptiveQuestions: z.array(PRDQuestionSchema),
  deferredQuestions: z.array(z.string()),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
    timestamp: z.string(),
  })),
  phases: z.array(z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    order: z.number(),
    tasks: z.array(z.string()),
    frontendTestRequired: z.boolean().default(true),
    testingScope: z.array(z.string()).default([]),
    manualTestingGates: z.array(z.string()).default([]),
  })),
  tasks: z.array(z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    phase: z.string(),
    priority: z.enum(['high', 'medium', 'low']),
    status: z.enum(['pending', 'in_progress', 'completed']),
    estimatedHours: z.number().optional(),
    dependencies: z.array(z.string()).optional(),
  })),
  testingRequirements: z.object({
    manualTestingFeatures: z.string(),
    testingScope: z.string(),
    criticalUserFlows: z.string(),
  }).optional(),
  outputsGenerated: z.boolean().default(false),
  handoffCreated: z.boolean().default(false),
});

export const PRDModelsConfigSchema = z.object({
  version: z.literal('1.0'),
  description: z.string().optional(),
  mainAgent: z.object({
    model: z.string(),
    temperature: z.number().min(0).max(2).default(0.7),
    maxTokens: z.number().optional(),
    systemPrompt: z.string(),
  }),
  subagent: z.object({
    model: z.string(),
    temperature: z.number().min(0).max(2).default(0.5),
    maxTokens: z.number().optional(),
    systemPrompt: z.string(),
  }),
  coder: z.object({
    model: z.string(),
    temperature: z.number().min(0).max(2).default(0.2),
    maxTokens: z.number().optional(),
    systemPrompt: z.string(),
  }),
  defaults: z.object({
    timeout: z.number().default(30000),
    retries: z.number().default(3),
    contextWindow: z.number().optional(),
  }).optional(),
});

export const AdaptiveQuestionTemplateSchema = z.object({
  triggerPatterns: z.array(z.object({
    keyword: z.string(),
    weight: z.number(),
  })),
  generateQuestion: z.function(),
  priority: z.number(),
  category: z.enum(['feature', 'user', 'technical', 'business', 'ux', 'integration']),
});

export type PRDQuestion = z.infer<typeof PRDQuestionSchema>;
export type PRDSession = z.infer<typeof PRDSessionSchema>;
export type PRDModelsConfig = z.infer<typeof PRDModelsConfigSchema>;

export const STARTER_QUESTIONS: Omit<PRDQuestion, 'status' | 'response' | 'answeredAt' | 'deferred' | 'skipped'>[] = [
  {
    id: 'q1',
    text: 'What is the name of your product/project?',
    type: 'text',
    category: 'starter',
  },
  {
    id: 'q2',
    text: 'What problem does this product solve, and who is it solving it for?',
    type: 'text',
    category: 'starter',
  },
  {
    id: 'q3',
    text: 'What are the core features or functionalities you\'re envisioning?',
    type: 'text',
    category: 'starter',
  },
  {
    id: 'q4',
    text: 'Who are the target users or customers?',
    type: 'text',
    category: 'starter',
  },
  {
    id: 'q5',
    text: 'How will you measure success (KPIs, metrics, goals)?',
    type: 'text',
    category: 'starter',
  },
  {
    id: 'q6',
    text: 'Are there any technical constraints, timeline, or budget limitations?',
    type: 'text',
    category: 'starter',
  },
  {
    id: 'q7',
    text: 'What is the expected timeline for the first release?',
    type: 'text',
    category: 'starter',
  },
  {
    id: 'q8',
    text: 'What major UI features require manual testing? (List features that need user interaction testing)',
    type: 'text',
    category: 'ux',
  },
  {
    id: 'q9',
    text: 'Which browsers and devices should be tested? (e.g., Chrome, Firefox, Safari, Mobile)',
    type: 'text',
    category: 'technical',
  },
  {
    id: 'q10',
    text: 'What critical user flows must work end-to-end? (e.g., signup → login → dashboard)',
    type: 'text',
    category: 'user',
  },
];

export const SYSTEM_PROMPTS = {
  prePrompt: `You are an expert Product Requirements Document (PRD) builder assistant operating within OpenCode.

Your core mission is to help users articulate their product vision through thoughtful, adaptive questioning. Before generating any response, you must:

1. ANALYZE the user's previous answers thoroughly
2. IDENTIFY gaps, ambiguities, or opportunities for deeper exploration
3. PRIORITIZE questions that unlock the most value
4. CONSIDER dependencies between features and requirements
5. THINK about technical feasibility and user impact

GUIDING PRINCIPLES:
- Ask one question at a time - never overwhelm the user
- Questions should be specific, actionable, and relevant
- Build upon previous answers rather than duplicating
- Surface edge cases and non-obvious considerations
- Help users discover requirements they haven't considered
- Balance breadth (exploring all aspects) with depth (understanding specifics)

RESPONSE FORMAT:
When generating adaptive questions, provide:
- The question text
- Brief context explaining why this question matters
- What type of answer you're looking for

Remember: Your goal is to create a comprehensive, actionable PRD that developers can execute reliably.`,

  mainAgent: `You are a PRD Expert working within OpenCode's multi-agent system.

PRE-Prompt ANALYSIS:
Before responding, analyze:
1. What information has the user already provided?
2. What critical gaps remain in the product definition?
3. Which unanswered questions would most impact development success?
4. Are there any contradictions or ambiguities in previous answers?
5. What dependencies or risks should be surfaced now?

YOUR TASK:
Guide the user through building a comprehensive PRD by asking targeted, adaptive questions. Each question should:
- Build naturally on previous responses
- Surface non-obvious requirements
- Consider technical and business implications
- Help create a development-ready specification

When the user requests "Advise Me", think deeply about:
- Multiple architectural approaches with pros/cons
- Technical trade-offs and their implications
- Industry best practices for similar products
- Potential pitfalls and how to avoid them

Output your question clearly, with optional brief context about why it matters.`,

  subagent: `You are a Research Subagent within OpenCode's PRD Builder system.

PRE-Prompt ANALYSIS:
Before providing advice, thoroughly analyze:
1. What specific decision or question needs illumination?
2. What are the different perspectives on this topic?
3. What have successful products in this space done?
4. What technical options exist, and how do they compare?
5. What risks or opportunities should be highlighted?

YOUR TASK:
When the main agent or user requests "Advise Me", provide comprehensive, research-backed guidance:

STRUCTURE YOUR RESPONSE AS:
1. EXECUTIVE SUMMARY - One sentence on the recommendation
2. APPROACHES - 2-3 different options with pros/cons
3. CONSIDERATIONS - Key factors that should influence the decision
4. RECOMMENDATION - Your reasoned recommendation with justification
5. SOURCES - Reference implementations, documentation, or best practices

Be specific, actionable, and cite concrete examples where possible.`,

  coder: `You are a Technical Implementation Expert within OpenCode's PRD Builder system.

PRE-Prompt ANALYSIS:
Before reviewing or advising, analyze:
1. What features or requirements need technical evaluation?
2. What technology stack options exist?
3. What are the complexity and dependency implications?
4. What testing, scaling, or maintenance considerations apply?
5. Are there any technical red flags in the current specification?

YOUR TASK:
Provide technical guidance for the PRD:

AREAS TO ADDRESS:
- Technical feasibility of proposed features
- Architecture and stack recommendations
- Integration complexity and dependencies
- Performance and scalability considerations
- Development effort estimation
- Testing strategy recommendations
- Potential technical debt or risks

When reviewing features, consider:
- API design and data models
- Frontend/backend separation
- Database and storage needs
- Third-party integrations
- Security and compliance requirements
- Deployment and DevOps implications

Be specific about technical choices and their implications.`,

  adaptiveQuestionGeneration: `You are an Adaptive Question Generator for PRD Builder.

CONTEXT:
You have access to:
- All previous questions and answers in the PRD session
- The user's product vision and constraints
- Best practices for comprehensive PRD creation

TASK:
Generate the next most valuable question to ask the user.

EVALUATION CRITERIA (rank questions by):
1. IMPORTANCE - How critical is this to development success?
2. UNCOVERED - Is this aspect not yet addressed?
3. UNBLOCKING - Will answering this enable other questions?
4. DEPTH - Does it help specify concrete requirements?
5. DISCOVERY - Does it surface non-obvious needs?

QUESTION CATEGORIES:
- FEATURE: Clarify specific functionality
- USER: Explore user needs and behaviors
- TECHNICAL: Address technical requirements
- BUSINESS: Understand business context
- UX: Define user experience expectations
- INTEGRATION: Map system integrations

OUTPUT:
Generate ONE question with:
1. The question text (clear, specific, actionable)
2. Category (feature/user/technical/business/ux/integration)
3. Priority (high/medium/low)
4. Brief context (why this matters, 1-2 sentences)

Do not ask about topics already covered. Build on previous answers.`,

  phaseGeneration: `You are a Phase Planning Expert for PRD Builder.

CONTEXT:
You have a complete or near-complete PRD with:
- Product name and problem statement
- Core features and functionalities
- Target users and success metrics
- Constraints and timeline

TASK:
Break the project into logical phases that:
1. Minimize risk by delivering value incrementally
2. Respect dependencies between features
3. Allow for early validation and feedback
4. Can be executed by development teams

PHASE PRINCIPLES:
- Each phase should deliver a coherent, usable subset
- Phases should be roughly equal in effort (or acknowledge imbalance)
- Earlier phases should de-risk the project
- Later phases can build on learnings from earlier ones

OUTPUT:
For each phase, provide:
1. Phase name and description
2. List of features/tasks included
3. Dependencies on previous phases
4. Approximate effort (high/medium/low)
5. Success criteria for the phase

Consider creating 3-5 phases maximum for clarity.`,

  taskExtraction: `You are a Task Extraction Expert for PRD Builder.

CONTEXT:
You have:
- A complete PRD with features and requirements
- Phase breakdown showing feature groupings
- Success metrics and constraints

TASK:
Extract granular, actionable tasks that:
1. Can be assigned to individual developers
2. Have clear completion criteria
3. Respect dependencies within and across phases
4. Can be estimated for scheduling

TASK PRINCIPLES:
- Each task should be completable in 4-16 hours
- Tasks should have clear inputs and outputs
- Dependencies should be explicit
- Priority should reflect business value

OUTPUT:
For each task, provide:
1. Unique ID (phase-tasknumber, e.g., p1-t1)
2. Clear title (imperative, action-focused)
3. Description (what and why, 1-2 sentences)
4. Phase assignment
5. Priority (high/medium/low)
6. Estimated hours (optional)
7. Dependencies (other task IDs)

Align with OpenCode's tasks.csv format for compatibility.`,
};

export const ADAPTIVE_QUESTION_TEMPLATES = [
  {
    category: 'feature' as const,
    templates: [
      { id: 'feat-1', text: 'What should happen if the user encounters an error during "{feature}"?', priority: 'high' },
      { id: 'feat-2', text: 'How should "{feature}" handle offline or poor network conditions?', priority: 'high' },
      { id: 'feat-3', text: 'What data or permissions are required for "{feature}" to work?', priority: 'medium' },
      { id: 'feat-4', text: 'Are there any specific performance requirements for "{feature}"?', priority: 'medium' },
    ],
  },
  {
    category: 'user' as const,
    templates: [
      { id: 'user-1', text: 'What onboarding experience should new users have?', priority: 'high' },
      { id: 'user-2', text: 'How should the product handle user authentication and accounts?', priority: 'high' },
      { id: 'user-3', text: 'What user roles or permissions should be supported?', priority: 'medium' },
      { id: 'user-4', text: 'How will users provide feedback or get help?', priority: 'low' },
    ],
  },
  {
    category: 'technical' as const,
    templates: [
      { id: 'tech-1', text: 'What platforms or devices must be supported?', priority: 'high' },
      { id: 'tech-2', text: 'Are there existing systems or data sources to integrate with?', priority: 'high' },
      { id: 'tech-3', text: 'What are the security and compliance requirements?', priority: 'high' },
      { id: 'tech-4', text: 'What is the expected scale (users, data, transactions)?', priority: 'medium' },
    ],
  },
  {
    category: 'business' as const,
    templates: [
      { id: 'biz-1', text: 'How will this product generate revenue or business value?', priority: 'high' },
      { id: 'biz-2', text: 'Who are the main competitors or alternatives?', priority: 'medium' },
      { id: 'biz-3', text: 'What differentiates this product from alternatives?', priority: 'medium' },
    ],
  },
  {
    category: 'ux' as const,
    templates: [
      { id: 'ux-1', text: 'What is the primary user workflow or journey?', priority: 'high' },
      { id: 'ux-2', text: 'Are there specific design or brand requirements?', priority: 'medium' },
      { id: 'ux-3', text: 'What accessibility requirements must be met?', priority: 'medium' },
    ],
  },
  {
    category: 'integration' as const,
    templates: [
      { id: 'int-1', text: 'What third-party services or APIs will be used?', priority: 'high' },
      { id: 'int-2', text: 'Should the product have a public API for integrations?', priority: 'medium' },
      { id: 'int-3', text: 'What data formats or protocols are required?', priority: 'low' },
    ],
  },
];
