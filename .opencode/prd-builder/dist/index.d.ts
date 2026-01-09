import { PRDSession, PRDModelsConfig, PRDQuestion, STARTER_QUESTIONS, ADAPTIVE_QUESTION_TEMPLATES, SYSTEM_PROMPTS, PRDSessionSchema, PRDModelsConfigSchema } from './types.js';
export { PRDSession, PRDModelsConfig, PRDQuestion, STARTER_QUESTIONS, ADAPTIVE_QUESTION_TEMPLATES, SYSTEM_PROMPTS, PRDSessionSchema, PRDModelsConfigSchema, };
export interface SubagentResult {
    success: boolean;
    content: string;
    error?: string;
}
export interface PhaseDefinition {
    id: string;
    name: string;
    description: string;
    order: number;
    tasks: string[];
}
export interface TaskDefinition {
    id: string;
    title: string;
    description: string;
    phase: string;
    priority: 'high' | 'medium' | 'low';
    status: 'pending' | 'in_progress' | 'completed';
    estimatedHours?: number;
    dependencies: string[];
}
export interface DecisionLog {
    id: string;
    timestamp: string;
    category: string;
    title: string;
    context: string;
    decision: string;
    rationale: string;
    relatedQuestionId?: string;
}
export declare class PRDBuilderError extends Error {
    code: string;
    recoverable: boolean;
    constructor(message: string, code: string, recoverable?: boolean);
}
export declare class PRDBuilder {
    private sessionPath;
    private modelsPath;
    private outputPath;
    private decisionsPath;
    private session;
    private models;
    private errors;
    constructor(sessionPath?: string, modelsPath?: string, outputPath?: string, decisionsPath?: string);
    private loadOrCreateSession;
    private createNewSession;
    private loadModels;
    private recordError;
    getErrors(): Array<{
        timestamp: string;
        error: string;
        recovered: boolean;
    }>;
    clearErrors(): void;
    saveSession(): void;
    validateResponse(response: string, questionType: string): {
        valid: boolean;
        message?: string;
    };
    getCurrentQuestion(): PRDQuestion | null;
    getNextQuestion(): PRDQuestion | null;
    answerQuestion(questionId: string, response: string): {
        success: boolean;
        error?: string;
    };
    deferQuestion(questionId: string): {
        success: boolean;
        error?: string;
    };
    skipQuestion(questionId: string, reason?: string): {
        success: boolean;
        error?: string;
    };
    getDeferredQuestions(): PRDQuestion[];
    processDeferredQuestions(): void;
    isComplete(): boolean;
    isStarterComplete(): boolean;
    addAdaptiveQuestion(question: Omit<PRDQuestion, 'id' | 'status' | 'response' | 'answeredAt' | 'deferred' | 'skipped'>): void;
    generateAdaptiveQuestions(): void;
    logDecision(decision: Omit<DecisionLog, 'id' | 'timestamp'>): string;
    private formatDecisionLog;
    requestAdvice(topic: string, context?: string): Promise<SubagentResult>;
    callModel(agentType: 'mainAgent' | 'subagent' | 'coder', prompt: string): Promise<string>;
    generatePhases(): Promise<void>;
    generateTasks(): Promise<void>;
    runBreakdownPhase(): Promise<void>;
    generatePRD(): string;
    generatePhasesJSON(): string;
    generateTasksCSV(): string;
    generateHandoffPRD(): string;
    generateHandoffPhases(): string;
    generateHandoffTasks(): string;
    generateOutputs(): {
        success: boolean;
        errors?: string[];
    };
    getSession(): PRDSession;
    getModels(): PRDModelsConfig;
    pauseSession(): void;
    resumeSession(): void;
    clearSession(): void;
    getProgress(): {
        total: number;
        answered: number;
        percentage: number;
    };
    getHelp(): string;
    exportSession(): string;
    importSession(jsonData: string): {
        success: boolean;
        error?: string;
    };
    getStatistics(): {
        duration: string;
        questionsAnswered: number;
        questionsSkipped: number;
        questionsDeferred: number;
        adaptiveGenerated: number;
        averageResponseLength: number;
        sessionDate: string;
        completionEstimate: string;
    };
    getVerboseOutput(): string;
    runConfigurationWizard(): PRDModelsConfig;
    private promptModelConfig;
    private promptValue;
    private saveModels;
    generateEnhancedPRD(): string;
}
//# sourceMappingURL=index.d.ts.map