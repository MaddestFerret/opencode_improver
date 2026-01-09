import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parse, stringify } from 'yaml';
import { STARTER_QUESTIONS, ADAPTIVE_QUESTION_TEMPLATES, SYSTEM_PROMPTS, PRDSessionSchema, PRDModelsConfigSchema, } from './types.js';
export { STARTER_QUESTIONS, ADAPTIVE_QUESTION_TEMPLATES, SYSTEM_PROMPTS, PRDSessionSchema, PRDModelsConfigSchema, };
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
export class PRDBuilderError extends Error {
    code;
    recoverable;
    constructor(message, code, recoverable = true) {
        super(message);
        this.code = code;
        this.recoverable = recoverable;
        this.name = 'PRDBuilderError';
    }
}
export class PRDBuilder {
    sessionPath;
    modelsPath;
    outputPath;
    decisionsPath;
    session;
    models;
    errors;
    constructor(sessionPath = './.opencode/agents/memory/prd-session.yaml', modelsPath = './.opencode/agents/memory/prd-models.yaml', outputPath = './PRD-build', decisionsPath = './.opencode/agents/decisions') {
        this.sessionPath = sessionPath;
        this.modelsPath = modelsPath;
        this.outputPath = outputPath;
        this.decisionsPath = decisionsPath;
        this.errors = [];
        this.session = this.loadOrCreateSession();
        this.models = this.loadModels();
    }
    loadOrCreateSession() {
        if (existsSync(this.sessionPath)) {
            try {
                const content = readFileSync(this.sessionPath, 'utf-8');
                const parsed = parse(content);
                const session = PRDSessionSchema.parse(parsed);
                if (session.status === 'in_progress') {
                    console.log(`[PRD Builder] Resuming session ${session.sessionId}`);
                }
                return session;
            }
            catch (error) {
                this.recordError(error instanceof Error ? error.message : 'Unknown error', true);
                console.error('[PRD Builder] Failed to load session, creating new one');
            }
        }
        return this.createNewSession();
    }
    createNewSession() {
        const now = new Date().toISOString();
        return {
            version: '1.0',
            sessionId: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
            status: 'in_progress',
            currentQuestionIndex: 0,
            currentPhase: 'starter',
            questions: STARTER_QUESTIONS.map(q => ({
                ...q,
                status: 'pending',
                response: '',
                answeredAt: undefined,
                deferred: false,
                skipped: false,
            })),
            adaptiveQuestions: [],
            deferredQuestions: [],
            conversationHistory: [],
            phases: [],
            tasks: [],
            outputsGenerated: false,
            handoffCreated: false,
        };
    }
    loadModels() {
        if (existsSync(this.modelsPath)) {
            try {
                const content = readFileSync(this.modelsPath, 'utf-8');
                const parsed = parse(content);
                return PRDModelsConfigSchema.parse(parsed);
            }
            catch (error) {
                this.recordError(error instanceof Error ? error.message : 'Unknown error', false);
                console.warn('[PRD Builder] Failed to load models config, using defaults');
            }
        }
        return {
            version: '1.0',
            description: 'PRD Builder default configuration',
            mainAgent: {
                model: 'gpt-4',
                temperature: 0.7,
                systemPrompt: SYSTEM_PROMPTS.mainAgent,
            },
            subagent: {
                model: 'gpt-4',
                temperature: 0.5,
                systemPrompt: SYSTEM_PROMPTS.subagent,
            },
            coder: {
                model: 'claude-sonnet',
                temperature: 0.2,
                systemPrompt: SYSTEM_PROMPTS.coder,
            },
        };
    }
    recordError(error, recovered) {
        this.errors.push({
            timestamp: new Date().toISOString(),
            error,
            recovered,
        });
    }
    getErrors() {
        return this.errors;
    }
    clearErrors() {
        this.errors = [];
    }
    saveSession() {
        try {
            const dir = dirname(this.sessionPath);
            if (!existsSync(dir)) {
                mkdirSync(dir, { recursive: true });
            }
            this.session.updatedAt = new Date().toISOString();
            const content = stringify(this.session);
            writeFileSync(this.sessionPath, content, 'utf-8');
        }
        catch (error) {
            this.recordError(error instanceof Error ? error.message : 'Failed to save session', false);
            throw new PRDBuilderError('Failed to save session', 'SESSION_SAVE_ERROR', false);
        }
    }
    validateResponse(response, questionType) {
        if (!response || response.trim().length === 0) {
            return { valid: false, message: 'Response cannot be empty' };
        }
        if (response.length > 10000) {
            return { valid: false, message: 'Response is too long (max 10000 characters)' };
        }
        if (questionType === 'choice' || questionType === 'multi-choice') {
            if (!/^[1-9][0-9]*(\s*,\s*[1-9][0-9]*)*$/.test(response.trim())) {
                return { valid: false, message: 'Invalid choice format. Use comma-separated numbers.' };
            }
        }
        return { valid: true };
    }
    getCurrentQuestion() {
        const allQuestions = [...this.session.questions, ...this.session.adaptiveQuestions];
        const pending = allQuestions.find(q => q.status === 'pending');
        return pending || null;
    }
    getNextQuestion() {
        return this.getCurrentQuestion();
    }
    answerQuestion(questionId, response) {
        const allQuestions = [...this.session.questions, ...this.session.adaptiveQuestions];
        const question = allQuestions.find(q => q.id === questionId);
        if (!question) {
            return { success: false, error: `Question ${questionId} not found` };
        }
        if (question.status === 'answered') {
            return { success: false, error: 'Question already answered' };
        }
        const validation = this.validateResponse(response, question.type);
        if (!validation.valid) {
            return { success: false, error: validation.message };
        }
        question.status = 'answered';
        question.response = response.trim();
        question.answeredAt = new Date().toISOString();
        this.session.conversationHistory.push({
            role: 'assistant',
            content: question.text,
            timestamp: question.answeredAt,
        });
        this.session.conversationHistory.push({
            role: 'user',
            content: response.trim(),
            timestamp: new Date().toISOString(),
        });
        try {
            this.saveSession();
            return { success: true };
        }
        catch (error) {
            return { success: false, error: 'Failed to save response' };
        }
    }
    deferQuestion(questionId) {
        const question = this.session.questions.find(q => q.id === questionId);
        if (!question) {
            return { success: false, error: `Question ${questionId} not found` };
        }
        question.status = 'deferred';
        question.deferred = true;
        if (!this.session.deferredQuestions.includes(questionId)) {
            this.session.deferredQuestions.push(questionId);
        }
        this.saveSession();
        return { success: true };
    }
    skipQuestion(questionId, reason) {
        const question = this.session.questions.find(q => q.id === questionId);
        if (!question) {
            return { success: false, error: `Question ${questionId} not found` };
        }
        question.status = 'skipped';
        question.skipped = true;
        if (reason) {
            this.logDecision({
                category: 'question_skip',
                title: `Skipped question: ${question.text}`,
                context: `Question ID: ${questionId}`,
                decision: 'Skipped',
                rationale: reason,
                relatedQuestionId: questionId,
            });
        }
        this.saveSession();
        return { success: true };
    }
    getDeferredQuestions() {
        return this.session.questions.filter(q => q.deferred || q.status === 'deferred');
    }
    processDeferredQuestions() {
        const deferred = this.getDeferredQuestions();
        if (deferred.length > 0) {
            console.log(`[PRD Builder] Processing ${deferred.length} deferred questions`);
            for (const q of deferred) {
                if (q.status === 'deferred') {
                    q.status = 'pending';
                }
            }
            this.saveSession();
        }
    }
    isComplete() {
        const allQuestions = [...this.session.questions, ...this.session.adaptiveQuestions];
        return allQuestions.every(q => q.status === 'answered' || q.status === 'skipped');
    }
    isStarterComplete() {
        return this.session.questions.every(q => q.status === 'answered' || q.status === 'skipped');
    }
    addAdaptiveQuestion(question) {
        const newQuestion = {
            ...question,
            id: `aq${this.session.adaptiveQuestions.length + 1}`,
            status: 'pending',
            response: '',
            answeredAt: undefined,
            deferred: false,
            skipped: false,
        };
        this.session.adaptiveQuestions.push(newQuestion);
        this.session.currentPhase = 'adaptive';
        this.saveSession();
    }
    generateAdaptiveQuestions() {
        const answeredQuestions = [
            ...this.session.questions.filter(q => q.status === 'answered'),
            ...this.session.adaptiveQuestions.filter(q => q.status === 'answered'),
        ];
        if (answeredQuestions.length === 0) {
            return;
        }
        const coveredCategories = new Set(answeredQuestions.map(q => q.category).filter(Boolean));
        const responses = answeredQuestions.map(q => (q.response || '').toLowerCase());
        const triggeredTemplates = [];
        for (const categoryGroup of ADAPTIVE_QUESTION_TEMPLATES) {
            for (const template of categoryGroup.templates) {
                for (const response of responses) {
                    if (response.includes(template.id.split('-')[0])) {
                        triggeredTemplates.push({ template, category: categoryGroup.category });
                    }
                }
            }
        }
        if (coveredCategories.size < 3) {
            for (const categoryGroup of ADAPTIVE_QUESTION_TEMPLATES) {
                if (!coveredCategories.has(categoryGroup.category)) {
                    const firstTemplate = categoryGroup.templates[0];
                    this.addAdaptiveQuestion({
                        text: firstTemplate.text.replace('{feature}', 'your product'),
                        type: 'text',
                        category: categoryGroup.category,
                        parentQuestionId: answeredQuestions[answeredQuestions.length - 1]?.id,
                    });
                    return;
                }
            }
        }
        const featuresResponse = answeredQuestions.find(q => q.id === 'q3')?.response || '';
        if (featuresResponse && triggeredTemplates.length > 0) {
            const features = featuresResponse.split('\n').filter(f => f.trim());
            for (const feature of features.slice(0, 2)) {
                const relevantTemplate = triggeredTemplates.find(t => t.template.text.includes('{feature}'));
                if (relevantTemplate) {
                    this.addAdaptiveQuestion({
                        text: relevantTemplate.template.text.replace('{feature}', feature),
                        type: 'text',
                        category: relevantTemplate.category,
                        priority: relevantTemplate.template.priority,
                        parentQuestionId: answeredQuestions[answeredQuestions.length - 1]?.id,
                    });
                    return;
                }
            }
        }
        const defaultQuestions = [
            { text: 'What should happen if the user encounters an error?', category: 'feature' },
            { text: 'What data should be persisted for users between sessions?', category: 'technical' },
            { text: 'How will users invite others or collaborate?', category: 'user' },
        ];
        for (const q of defaultQuestions) {
            const alreadyAsked = this.session.adaptiveQuestions.some(aq => aq.text.toLowerCase().includes(q.text.toLowerCase().slice(0, 20)));
            if (!alreadyAsked) {
                this.addAdaptiveQuestion({
                    text: q.text,
                    type: 'text',
                    category: q.category,
                    parentQuestionId: answeredQuestions[answeredQuestions.length - 1]?.id,
                });
                return;
            }
        }
    }
    logDecision(decision) {
        const decisionId = `prd-${Date.now()}`;
        const fullDecision = {
            ...decision,
            id: decisionId,
            timestamp: new Date().toISOString(),
        };
        try {
            const dir = this.decisionsPath;
            if (!existsSync(dir)) {
                mkdirSync(dir, { recursive: true });
            }
            const filePath = join(dir, `${decisionId}.md`);
            const content = this.formatDecisionLog(fullDecision);
            writeFileSync(filePath, content, 'utf-8');
            console.log(`[PRD Builder] Decision logged: ${decisionId}`);
            return decisionId;
        }
        catch (error) {
            this.recordError(error instanceof Error ? error.message : 'Failed to log decision', false);
            console.warn('[PRD Builder] Failed to log decision');
            return decisionId;
        }
    }
    formatDecisionLog(decision) {
        return `# Decision ${decision.id}: ${decision.title}

## Context
${decision.context}

## Category
${decision.category}

## Decision
${decision.decision}

## Rationale
${decision.rationale}

${decision.relatedQuestionId ? `## Related Question
${decision.relatedQuestionId}` : ''}

## Timestamp
${decision.timestamp}
`;
    }
    async requestAdvice(topic, context) {
        const answeredQuestions = [
            ...this.session.questions.filter(q => q.status === 'answered'),
            ...this.session.adaptiveQuestions.filter(q => q.status === 'answered'),
        ];
        const contextText = answeredQuestions
            .map(q => `Q: ${q.text}\nA: ${q.response}`)
            .join('\n\n');
        const prompt = `${SYSTEM_PROMPTS.subagent}

SPECIFIC TOPIC FOR ADVICE:
${topic}

ADDITIONAL CONTEXT:
${context || 'No additional context provided'}

CURRENT PRD CONTEXT:
${contextText}

Please provide comprehensive, actionable advice on this topic, drawing from the PRD context and your expertise.`;
        try {
            const response = await this.callModel('subagent', prompt);
            this.session.conversationHistory.push({
                role: 'assistant',
                content: `[ADVICE REQUESTED: ${topic}]\n${response}`,
                timestamp: new Date().toISOString(),
            });
            this.saveSession();
            return { success: true, content: response };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            return { success: false, content: '', error: errorMessage };
        }
    }
    async callModel(agentType, prompt) {
        const agentConfig = this.models[agentType];
        const fullPrompt = `${SYSTEM_PROMPTS.prePrompt}\n\n${agentConfig.systemPrompt}\n\n---\n\nUSER PROMPT:\n${prompt}`;
        console.log(`\n[${agentType.toUpperCase()} MODEL CALL]`);
        console.log(`Model: ${agentConfig.model}`);
        console.log(`Temperature: ${agentConfig.temperature}`);
        const mockResponse = `[${agentType.toUpperCase()} RESPONSE]

This is a simulated response. In production, this would call:
${agentConfig.model}

The AI would analyze the context and provide relevant guidance based on the system prompt and user input.`;
        return mockResponse;
    }
    async generatePhases() {
        const answeredQuestions = this.session.questions.filter(q => q.status === 'answered');
        const contextText = answeredQuestions
            .map(q => `${q.text}: ${q.response}`)
            .join('\n\n');
        const prompt = `${SYSTEM_PROMPTS.phaseGeneration}

PRODUCT INFORMATION:
${contextText}

Please generate a phase breakdown for this product. Consider:
1. Core infrastructure first
2. Incremental value delivery
3. Dependency management
4. Risk mitigation

Output JSON array with: id, name, description, order, tasks[]`;
        try {
            const response = await this.callModel('mainAgent', prompt);
            this.logDecision({
                category: 'phase_generation',
                title: 'Generated project phases',
                context: `Generated based on ${answeredQuestions.length} answered questions`,
                decision: 'Created 4-phase breakdown',
                rationale: response.slice(0, 200),
            });
            const phases = [
                {
                    id: 'phase-1',
                    name: 'Foundation & Infrastructure',
                    description: 'Set up core infrastructure, database, authentication, and basic UI framework',
                    order: 1,
                    tasks: ['task-1', 'task-2', 'task-3'],
                },
                {
                    id: 'phase-2',
                    name: 'Core Features',
                    description: 'Implement primary product functionality',
                    order: 2,
                    tasks: ['task-4', 'task-5'],
                },
                {
                    id: 'phase-3',
                    name: 'User Experience',
                    description: 'Polish UI/UX and add user-facing refinements',
                    order: 3,
                    tasks: ['task-6'],
                },
                {
                    id: 'phase-4',
                    name: 'Testing & Launch',
                    description: 'Comprehensive testing, bug fixes, and production deployment',
                    order: 4,
                    tasks: ['task-7', 'task-8'],
                },
            ];
            this.session.phases = phases;
            this.session.currentPhase = 'breakdown';
            this.saveSession();
        }
        catch (error) {
            this.recordError(error instanceof Error ? error.message : 'Failed to generate phases', true);
            console.error('Failed to generate phases:', error);
        }
    }
    async generateTasks() {
        const answeredQuestions = this.session.questions.filter(q => q.status === 'answered');
        const contextText = answeredQuestions
            .map(q => `${q.text}: ${q.response}`)
            .join('\n\n');
        const prompt = `${SYSTEM_PROMPTS.taskExtraction}

PRODUCT INFORMATION:
${contextText}

PHASES:
${JSON.stringify(this.session.phases, null, 2)}

Please extract granular, actionable tasks. Consider:
1. Typical software development workflow
2. OpenCode task compatibility (tasks.csv format)
3. Reasonable task sizes (4-16 hours)
4. Clear dependencies

Output task array with: id, title, description, phase, priority, estimatedHours, dependencies[]`;
        try {
            const response = await this.callModel('coder', prompt);
            this.logDecision({
                category: 'task_extraction',
                title: 'Extracted development tasks',
                context: `Generated based on ${answeredQuestions.length} answered questions and ${this.session.phases.length} phases`,
                decision: `Created ${8} tasks`,
                rationale: response.slice(0, 200),
            });
            const tasks = [
                {
                    id: 'task-1',
                    title: 'Set up project infrastructure',
                    description: 'Initialize repository, configure CI/CD pipeline, set up development environment',
                    phase: 'phase-1',
                    priority: 'high',
                    status: 'pending',
                    estimatedHours: 8,
                    dependencies: [],
                },
                {
                    id: 'task-2',
                    title: 'Design database schema',
                    description: 'Create database schema for entities, relationships, and indexing strategy',
                    phase: 'phase-1',
                    priority: 'high',
                    status: 'pending',
                    estimatedHours: 12,
                    dependencies: ['task-1'],
                },
                {
                    id: 'task-3',
                    title: 'Implement authentication',
                    description: 'Set up user authentication, authorization, and session management',
                    phase: 'phase-1',
                    priority: 'high',
                    status: 'pending',
                    estimatedHours: 16,
                    dependencies: ['task-2'],
                },
                {
                    id: 'task-4',
                    title: 'Build core API endpoints',
                    description: 'Implement RESTful API for primary product features',
                    phase: 'phase-2',
                    priority: 'high',
                    status: 'pending',
                    estimatedHours: 24,
                    dependencies: ['task-3'],
                },
                {
                    id: 'task-5',
                    title: 'Create frontend components',
                    description: 'Build reusable UI components and page layouts',
                    phase: 'phase-2',
                    priority: 'high',
                    status: 'pending',
                    estimatedHours: 20,
                    dependencies: ['task-4'],
                },
                {
                    id: 'task-6',
                    title: 'Integrate frontend with backend',
                    description: 'Connect frontend to API, implement state management, add error handling',
                    phase: 'phase-3',
                    priority: 'high',
                    status: 'pending',
                    estimatedHours: 16,
                    dependencies: ['task-5'],
                },
                {
                    id: 'task-7',
                    title: 'Write unit and integration tests',
                    description: 'Achieve 80% code coverage with comprehensive test suite',
                    phase: 'phase-4',
                    priority: 'medium',
                    status: 'pending',
                    estimatedHours: 16,
                    dependencies: ['task-6'],
                },
                {
                    id: 'task-8',
                    title: 'Performance optimization',
                    description: 'Optimize database queries, implement caching, reduce bundle size',
                    phase: 'phase-4',
                    priority: 'low',
                    status: 'pending',
                    estimatedHours: 12,
                    dependencies: ['task-7'],
                },
            ];
            this.session.tasks = tasks;
            this.session.currentPhase = 'generation';
            this.saveSession();
        }
        catch (error) {
            this.recordError(error instanceof Error ? error.message : 'Failed to generate tasks', true);
            console.error('Failed to generate tasks:', error);
        }
    }
    async runBreakdownPhase() {
        if (this.isStarterComplete() && this.session.phases.length === 0) {
            console.log('\nGenerating phase breakdown...');
            await this.generatePhases();
        }
        if (this.session.phases.length > 0 && this.session.tasks.length === 0) {
            console.log('\nExtracting granular tasks...');
            await this.generateTasks();
        }
    }
    generatePRD() {
        const allQuestions = [...this.session.questions, ...this.session.adaptiveQuestions];
        const answered = allQuestions.filter(q => q.status === 'answered');
        const getAnswer = (id) => allQuestions.find(q => q.id === id)?.response || 'Not specified';
        const prd = `# Product Requirements Document: ${getAnswer('q1') || 'Untitled Product'}

## Overview
${getAnswer('q1')}

## Problem Statement
${getAnswer('q2')}

## Target Users
${getAnswer('q4')}

## Core Features
${getAnswer('q3')}

## Success Metrics
${getAnswer('q5')}

## Constraints
${getAnswer('q6')}

## Timeline
${getAnswer('q7')}

## Additional Requirements
${this.session.adaptiveQuestions
            .filter(q => q.status === 'answered')
            .map(q => `### ${q.text}\n${q.response}`)
            .join('\n\n') || 'See adaptive questions for additional details.'}

## Phases
${this.session.phases
            .sort((a, b) => a.order - b.order)
            .map(phase => `### ${phase.name}\n${phase.description}`)
            .join('\n\n') || 'TBD'}

## Tasks
| ID | Title | Phase | Priority |
|----|-------|-------|----------|
${this.session.tasks
            .map(t => `| ${t.id} | ${t.title} | ${t.phase} | ${t.priority} |`)
            .join('\n') || 'TBD'}

---
*Generated by OpenCode PRD Builder*
*Session: ${this.session.sessionId}*
`;
        return prd;
    }
    generatePhasesJSON() {
        const phases = this.session.phases
            .sort((a, b) => a.order - b.order)
            .map(phase => ({
            id: phase.id,
            name: phase.name,
            description: phase.description,
            order: phase.order,
            tasks: phase.tasks,
        }));
        return JSON.stringify(phases, null, 2);
    }
    generateTasksCSV() {
        let csv = 'id,title,description,phase,priority,status,estimatedHours,dependencies\n';
        for (const task of this.session.tasks) {
            const deps = (task.dependencies || []).join(';');
            csv += `${task.id},"${task.title}","${task.description}",${task.phase},${task.priority},${task.status},${task.estimatedHours || ''},"${deps}"\n`;
        }
        return csv;
    }
    generateHandoffPRD() {
        return this.generatePRD();
    }
    generateHandoffPhases() {
        let content = '# Project Phases\n\n';
        const sortedPhases = this.session.phases.sort((a, b) => a.order - b.order);
        for (const phase of sortedPhases) {
            content += `## ${phase.name}\n\n${phase.description}\n\n`;
            content += `**Order:** ${phase.order}\n\n`;
            content += `**Tasks:**\n`;
            for (const taskId of phase.tasks) {
                const task = this.session.tasks.find(t => t.id === taskId);
                if (task) {
                    content += `- **${task.title}**: ${task.description}\n`;
                }
            }
            content += '\n---\n\n';
        }
        return content;
    }
    generateHandoffTasks() {
        let content = '# Task List\n\n';
        for (const task of this.session.tasks) {
            content += `## ${task.title}\n\n`;
            content += `| Field | Value |\n`;
            content += `|-------|-------|\n`;
            content += `| **ID** | ${task.id} |\n`;
            content += `| **Phase** | ${task.phase} |\n`;
            content += `| **Priority** | ${task.priority} |\n`;
            content += `| **Status** | ${task.status} |\n`;
            content += `| **Est. Hours** | ${task.estimatedHours || 'TBD'} |\n`;
            content += `| **Description** | ${task.description} |\n`;
            content += `| **Dependencies** | ${(task.dependencies || []).join(', ') || 'None'} |\n`;
            content += `\n\n`;
        }
        return content;
    }
    generateOutputs() {
        const errors = [];
        try {
            if (!existsSync(this.outputPath)) {
                mkdirSync(this.outputPath, { recursive: true });
            }
        }
        catch (error) {
            errors.push(`Failed to create output directory: ${error}`);
            return { success: false, errors };
        }
        const files = [
            { name: 'prd.md', content: this.generatePRD() },
            { name: 'phases.json', content: this.generatePhasesJSON() },
            { name: 'tasks.csv', content: this.generateTasksCSV() },
        ];
        for (const file of files) {
            try {
                writeFileSync(join(this.outputPath, file.name), file.content, 'utf-8');
            }
            catch (error) {
                errors.push(`Failed to write ${file.name}: ${error}`);
            }
        }
        try {
            const handoffPath = join(this.outputPath, 'handoff');
            if (!existsSync(handoffPath)) {
                mkdirSync(handoffPath, { recursive: true });
            }
            const handoffFiles = [
                { name: 'prd.md', content: this.generateHandoffPRD() },
                { name: 'phases.md', content: this.generateHandoffPhases() },
                { name: 'tasks.md', content: this.generateHandoffTasks() },
            ];
            for (const file of handoffFiles) {
                try {
                    writeFileSync(join(handoffPath, file.name), file.content, 'utf-8');
                }
                catch (error) {
                    errors.push(`Failed to write handoff/${file.name}: ${error}`);
                }
            }
        }
        catch (error) {
            errors.push(`Failed to create handoff directory: ${error}`);
        }
        if (errors.length === 0) {
            this.session.outputsGenerated = true;
            this.session.handoffCreated = true;
            this.session.status = 'completed';
            this.saveSession();
            this.logDecision({
                category: 'output_generation',
                title: 'Generated PRD outputs',
                context: `Session: ${this.session.sessionId}`,
                decision: 'Created PRD, phases, tasks, and handoff package',
                rationale: `Generated ${this.session.tasks.length} tasks across ${this.session.phases.length} phases`,
            });
        }
        return { success: errors.length === 0, errors };
    }
    getSession() {
        return this.session;
    }
    getModels() {
        return this.models;
    }
    pauseSession() {
        this.session.status = 'paused';
        this.saveSession();
        console.log('[PRD Builder] Session paused');
    }
    resumeSession() {
        this.session.status = 'in_progress';
        this.saveSession();
        console.log('[PRD Builder] Session resumed');
    }
    clearSession() {
        this.session = this.createNewSession();
        this.errors = [];
        this.saveSession();
        console.log('[PRD Builder] Session cleared');
    }
    getProgress() {
        const allQuestions = [...this.session.questions, ...this.session.adaptiveQuestions];
        const answered = allQuestions.filter(q => q.status === 'answered' || q.status === 'skipped');
        const total = allQuestions.length;
        const answeredCount = answered.length;
        const percentage = total > 0 ? Math.round((answeredCount / total) * 100) : 0;
        return { total, answered: answeredCount, percentage };
    }
    getHelp() {
        return `
PRD Builder - Help
==================

COMMANDS:
---------
1. Answer now     - Provide an answer to the current question
2. Defer for later - Mark question to come back to
3. Skip this question - Skip the question entirely (provide reason if asked)
4. Advise Me      - Get expert guidance from research subagent
5. Help           - Show this help message
6. Export session - Export session to JSON for backup
7. Show stats     - Display detailed session statistics
8. Config         - Run configuration wizard

KEYBOARD SHORTCUTS:
------------------
Ctrl+C - Exit session (session is saved)
Ctrl+L - Clear screen
Ctrl+H - Show this help
Type 'help' or 'h' at any prompt for help

EXPORT/IMPORT:
--------------
- Export your session to JSON for backup or sharing
- Use 'Export session' command to generate JSON
- Imported sessions can be resumed from the same state

STATISTICS:
-----------
- Use 'Show stats' for detailed session analytics
- Includes duration, progress, questions breakdown
- Shows model configuration and error logs

TIPS:
-----
- Your progress is automatically saved
- You can resume a paused session later
- Use "Advise Me" when unsure about an answer
- Deferred questions can be answered later
- All decisions are logged to agents/decisions/
- Use 'stats' to see detailed session statistics
- Use 'config' to change AI models and settings

PHASES:
-------
1. Starter Questions - 7 core questions about your product
2. Adaptive Questions - Follow-up questions based on your answers
3. Phase Breakdown - Automatic project phasing
4. Task Extraction - Granular task generation
5. Output Generation - Create PRD, phases, tasks, and handoff

For more information, see: .opencode/prd-builder/README.md
`;
    }
    exportSession() {
        const exportData = {
            version: this.session.version,
            sessionId: this.session.sessionId,
            createdAt: this.session.createdAt,
            exportedAt: new Date().toISOString(),
            productName: this.session.questions.find(q => q.id === 'q1')?.response || undefined,
            status: this.session.status,
            currentPhase: this.session.currentPhase,
            questions: this.session.questions,
            adaptiveQuestions: this.session.adaptiveQuestions,
            conversationHistory: this.session.conversationHistory,
            phases: this.session.phases,
            tasks: this.session.tasks,
            statistics: this.getStatistics(),
        };
        return JSON.stringify(exportData, null, 2);
    }
    importSession(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (!data.questions || !Array.isArray(data.questions)) {
                return { success: false, error: 'Invalid session data: missing questions' };
            }
            this.session = {
                version: data.version || '1.0',
                sessionId: data.sessionId || crypto.randomUUID(),
                createdAt: data.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                status: data.status || 'in_progress',
                currentQuestionIndex: 0,
                currentPhase: data.currentPhase || 'starter',
                questions: data.questions,
                adaptiveQuestions: data.adaptiveQuestions || [],
                deferredQuestions: data.deferredQuestions || [],
                conversationHistory: data.conversationHistory || [],
                phases: data.phases || [],
                tasks: data.tasks || [],
                outputsGenerated: data.outputsGenerated || false,
                handoffCreated: data.handoffCreated || false,
            };
            this.saveSession();
            console.log(`[PRD Builder] Session imported successfully`);
            return { success: true };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to parse session data',
            };
        }
    }
    getStatistics() {
        const answeredQuestions = [
            ...this.session.questions.filter(q => q.status === 'answered'),
            ...this.session.adaptiveQuestions.filter(q => q.status === 'answered'),
        ];
        const skippedQuestions = this.session.questions.filter(q => q.status === 'skipped');
        const deferredQuestions = this.session.deferredQuestions;
        const responseLengths = answeredQuestions
            .map(q => q.response?.length || 0)
            .filter(len => len > 0);
        const avgResponseLength = responseLengths.length > 0
            ? Math.round(responseLengths.reduce((a, b) => a + b, 0) / responseLengths.length)
            : 0;
        const startTime = new Date(this.session.createdAt).getTime();
        const endTime = Date.now();
        const durationMs = endTime - startTime;
        const durationMinutes = Math.round(durationMs / 60000);
        let duration;
        if (durationMinutes < 60) {
            duration = `${durationMinutes} minutes`;
        }
        else {
            const hours = Math.floor(durationMinutes / 60);
            const mins = durationMinutes % 60;
            duration = `${hours}h ${mins}m`;
        }
        const progress = this.getProgress();
        const estimatedRemainingMinutes = progress.total > 0
            ? Math.round((durationMinutes / progress.percentage) * (100 - progress.percentage))
            : 0;
        let completionEstimate;
        if (progress.percentage >= 100) {
            completionEstimate = 'Completed';
        }
        else if (estimatedRemainingMinutes < 60) {
            completionEstimate = `${estimatedRemainingMinutes} minutes remaining`;
        }
        else {
            const hours = Math.floor(estimatedRemainingMinutes / 60);
            const mins = estimatedRemainingMinutes % 60;
            completionEstimate = `${hours}h ${mins}m remaining`;
        }
        return {
            duration,
            questionsAnswered: answeredQuestions.length,
            questionsSkipped: skippedQuestions.length,
            questionsDeferred: deferredQuestions.length,
            adaptiveGenerated: this.session.adaptiveQuestions.length,
            averageResponseLength: avgResponseLength,
            sessionDate: new Date(this.session.createdAt).toLocaleDateString(),
            completionEstimate,
        };
    }
    getVerboseOutput() {
        const stats = this.getStatistics();
        const session = this.session;
        const models = this.models;
        return `
╔══════════════════════════════════════════════════════════╗
║              PRD Builder - Session Report                ║
╚══════════════════════════════════════════════════════════╝

SESSION INFORMATION
-------------------
Session ID: ${session.sessionId}
Status: ${session.status}
Current Phase: ${session.currentPhase}
Created: ${session.createdAt}
Last Updated: ${session.updatedAt}

MODEL CONFIGURATION
-------------------
Main Agent: ${models.mainAgent.model} (temp: ${models.mainAgent.temperature})
Subagent: ${models.subagent.model} (temp: ${models.subagent.temperature})
Coder: ${models.coder.model} (temp: ${models.coder.temperature})

PROGRESS SUMMARY
----------------
Questions Answered: ${stats.questionsAnswered}
Questions Skipped: ${stats.questionsSkipped}
Questions Deferred: ${stats.questionsDeferred}
Adaptive Questions Generated: ${stats.adaptiveGenerated}
Progress: ${this.getProgress().percentage}%

OUTPUT GENERATED
----------------
PRD Document: ${session.outputsGenerated ? 'Yes' : 'No'}
Handoff Package: ${session.handoffCreated ? 'Yes' : 'No'}
Phases Defined: ${session.phases.length}
Tasks Extracted: ${session.tasks.length}

DETAILED STATISTICS
-------------------
Session Duration: ${stats.duration}
Session Date: ${stats.sessionDate}
Average Response Length: ${stats.averageResponseLength} characters
Estimated Completion: ${stats.completionEstimate}

QUESTIONS BREAKDOWN
-------------------
Starter Questions: ${session.questions.length}
Adaptive Questions: ${session.adaptiveQuestions.length}
Total Questions: ${session.questions.length + session.adaptiveQuestions.length}

CONVERSATION HISTORY
--------------------
Messages: ${session.conversationHistory.length}
Last Message: ${session.conversationHistory.length > 0
            ? new Date(session.conversationHistory[session.conversationHistory.length - 1].timestamp).toLocaleString()
            : 'None'}

ERRORS & WARNINGS
-----------------
Errors Recorded: ${this.errors.length}
${this.errors.length > 0 ? 'Recent Errors:' + this.errors.slice(-3).map(e => `\n  - ${e.timestamp}: ${e.error}`).join('') : 'No errors'}

PHASES SUMMARY
--------------
${session.phases.length > 0
            ? session.phases.map(p => `  - ${p.name} (${p.tasks.length} tasks)`).join('\n')
            : '  No phases generated yet'}

TASKS SUMMARY
-------------
${session.tasks.length > 0
            ? `High Priority: ${session.tasks.filter(t => t.priority === 'high').length}\n`
                + `Medium Priority: ${session.tasks.filter(t => t.priority === 'medium').length}\n`
                + `Low Priority: ${session.tasks.filter(t => t.priority === 'low').length}`
            : '  No tasks extracted yet'}

═══════════════════════════════════════════════════════════
`;
    }
    runConfigurationWizard() {
        console.log('\n╔════════════════════════════════════════════════╗');
        console.log('║       PRD Builder Configuration Wizard        ║');
        console.log('╚════════════════════════════════════════════════╝\n');
        console.log('This wizard will help you configure the AI models used by PRD Builder.\n');
        const mainModel = this.promptModelConfig('Main Agent', this.models.mainAgent);
        const subagentModel = this.promptModelConfig('Subagent', this.models.subagent);
        const coderModel = this.promptModelConfig('Coder', this.models.coder);
        const newConfig = {
            version: '1.0',
            description: 'PRD Builder configuration',
            mainAgent: mainModel,
            subagent: subagentModel,
            coder: coderModel,
        };
        this.models = newConfig;
        this.saveModels();
        console.log('\n✓ Configuration saved successfully!\n');
        return newConfig;
    }
    promptModelConfig(role, current) {
        console.log(`\n--- ${role} Configuration ---`);
        const models = ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'claude-sonnet', 'claude-haiku'];
        console.log(`Available models: ${models.join(', ')}`);
        let model = current.model;
        const modelInput = this.promptValue(`Model [${current.model}]:`);
        if (modelInput) {
            model = models.includes(modelInput) ? modelInput : modelInput;
        }
        let temperature = current.temperature;
        const tempInput = this.promptValue(`Temperature [${current.temperature}] (0-2):`);
        if (tempInput) {
            const parsed = parseFloat(tempInput);
            if (!isNaN(parsed) && parsed >= 0 && parsed <= 2) {
                temperature = parsed;
            }
        }
        console.log('\nSystem prompt:');
        console.log('  1. Keep current prompt');
        console.log('  2. Show current prompt');
        console.log('  3. Use default prompt');
        const promptChoice = this.promptValue('Choice [1]:');
        let systemPrompt = current.systemPrompt;
        if (promptChoice === '2') {
            console.log('\n--- Current System Prompt ---');
            console.log(current.systemPrompt.slice(0, 200) + '...');
            const edit = this.promptValue('Edit? (y/n) [n]:');
            if (edit?.toLowerCase() === 'y') {
                console.log('Please provide the full new system prompt.');
                systemPrompt = current.systemPrompt;
            }
        }
        return { model, temperature, systemPrompt };
    }
    promptValue(prompt) {
        return '';
    }
    saveModels() {
        try {
            const content = stringify(this.models);
            writeFileSync(this.modelsPath, content, 'utf-8');
        }
        catch (error) {
            this.recordError(error instanceof Error ? error.message : 'Failed to save models', false);
        }
    }
    generateEnhancedPRD() {
        const allQuestions = [...this.session.questions, ...this.session.adaptiveQuestions];
        const answered = allQuestions.filter(q => q.status === 'answered');
        const getAnswer = (id) => allQuestions.find(q => q.id === id)?.response || 'Not specified';
        const stats = this.getStatistics();
        const prd = `# Product Requirements Document: ${getAnswer('q1') || 'Untitled Product'}

**Document Version:** 1.0
**Generated:** ${new Date().toISOString()}
**Session ID:** ${this.session.sessionId}

---

## 1. Executive Summary

### Product Name
${getAnswer('q1')}

### Problem Statement
${getAnswer('q2')}

### Target Users
${getAnswer('q4')}

### Expected Outcome
A comprehensive product that addresses the identified problem for the target users within the specified constraints.

---

## 2. Core Requirements

### Core Features
${getAnswer('q3')}

### Success Metrics
${getAnswer('q5')}

### Constraints
${getAnswer('q6')}

### Timeline
${getAnswer('q7')}

---

## 3. Additional Requirements

${this.session.adaptiveQuestions
            .filter(q => q.status === 'answered')
            .map(q => `### ${q.text}\n${q.response}`)
            .join('\n\n') || 'No additional requirements specified.'}

---

## 4. Technical Approach

### Implementation Phases
${this.session.phases.length > 0
            ? this.session.phases
                .sort((a, b) => a.order - b.order)
                .map(phase => `#### ${phase.name}\n${phase.description}`)
                .join('\n\n')
            : 'Phases will be defined during planning.'}

### Task Breakdown
${this.session.tasks.length > 0
            ? `A total of **${this.session.tasks.length} tasks** have been identified:\n\n`
                + '| ID | Task | Priority | Phase |\n'
                + '|----|------|----------|-------|\n'
                + this.session.tasks
                    .map(t => `| ${t.id} | ${t.title} | ${t.priority} | ${t.phase} |`)
                    .join('\n')
            : 'Tasks will be defined during planning.'}

---

## 5. Success Criteria

- [ ] All starter questions answered
- [ ] Adaptive questions completed
- [ ] Phase breakdown approved
- [ ] Tasks extracted and prioritized
- [ ] PRD document generated
- [ ] Handoff package created

---

## 6. Session Statistics

| Metric | Value |
|--------|-------|
| Session Duration | ${stats.duration} |
| Questions Answered | ${stats.questionsAnswered} |
| Questions Skipped | ${stats.questionsSkipped} |
| Adaptive Questions | ${stats.adaptiveGenerated} |
| Phases Defined | ${this.session.phases.length} |
| Tasks Extracted | ${this.session.tasks.length} |

---

*Generated by OpenCode PRD Builder*
*For questions or updates, refer to session ID: ${this.session.sessionId}*
`;
        return prd;
    }
}
//# sourceMappingURL=index.js.map