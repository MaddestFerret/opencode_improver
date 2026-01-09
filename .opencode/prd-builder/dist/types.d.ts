import { z } from 'zod';
export declare const PRDQuestionSchema: z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
    type: z.ZodEnum<["text", "choice", "multi-choice"]>;
    options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    status: z.ZodEnum<["pending", "answered", "deferred", "skipped"]>;
    response: z.ZodOptional<z.ZodString>;
    answeredAt: z.ZodOptional<z.ZodString>;
    deferred: z.ZodDefault<z.ZodBoolean>;
    skipped: z.ZodDefault<z.ZodBoolean>;
    parentQuestionId: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodEnum<["starter", "feature", "user", "technical", "business", "ux", "integration"]>>;
    priority: z.ZodOptional<z.ZodEnum<["high", "medium", "low"]>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    text: string;
    type: "text" | "choice" | "multi-choice";
    status: "pending" | "answered" | "deferred" | "skipped";
    deferred: boolean;
    skipped: boolean;
    options?: string[] | undefined;
    response?: string | undefined;
    answeredAt?: string | undefined;
    parentQuestionId?: string | undefined;
    category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
    priority?: "high" | "medium" | "low" | undefined;
}, {
    id: string;
    text: string;
    type: "text" | "choice" | "multi-choice";
    status: "pending" | "answered" | "deferred" | "skipped";
    options?: string[] | undefined;
    deferred?: boolean | undefined;
    skipped?: boolean | undefined;
    response?: string | undefined;
    answeredAt?: string | undefined;
    parentQuestionId?: string | undefined;
    category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
    priority?: "high" | "medium" | "low" | undefined;
}>;
export declare const PRDSessionSchema: z.ZodObject<{
    version: z.ZodLiteral<"1.0">;
    sessionId: z.ZodString;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
    status: z.ZodEnum<["in_progress", "completed", "paused"]>;
    currentQuestionIndex: z.ZodDefault<z.ZodNumber>;
    currentPhase: z.ZodEnum<["starter", "adaptive", "breakdown", "generation"]>;
    initialSpec: z.ZodOptional<z.ZodString>;
    productName: z.ZodOptional<z.ZodString>;
    questions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        type: z.ZodEnum<["text", "choice", "multi-choice"]>;
        options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        status: z.ZodEnum<["pending", "answered", "deferred", "skipped"]>;
        response: z.ZodOptional<z.ZodString>;
        answeredAt: z.ZodOptional<z.ZodString>;
        deferred: z.ZodDefault<z.ZodBoolean>;
        skipped: z.ZodDefault<z.ZodBoolean>;
        parentQuestionId: z.ZodOptional<z.ZodString>;
        category: z.ZodOptional<z.ZodEnum<["starter", "feature", "user", "technical", "business", "ux", "integration"]>>;
        priority: z.ZodOptional<z.ZodEnum<["high", "medium", "low"]>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        text: string;
        type: "text" | "choice" | "multi-choice";
        status: "pending" | "answered" | "deferred" | "skipped";
        deferred: boolean;
        skipped: boolean;
        options?: string[] | undefined;
        response?: string | undefined;
        answeredAt?: string | undefined;
        parentQuestionId?: string | undefined;
        category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
        priority?: "high" | "medium" | "low" | undefined;
    }, {
        id: string;
        text: string;
        type: "text" | "choice" | "multi-choice";
        status: "pending" | "answered" | "deferred" | "skipped";
        options?: string[] | undefined;
        deferred?: boolean | undefined;
        skipped?: boolean | undefined;
        response?: string | undefined;
        answeredAt?: string | undefined;
        parentQuestionId?: string | undefined;
        category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
        priority?: "high" | "medium" | "low" | undefined;
    }>, "many">;
    adaptiveQuestions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        type: z.ZodEnum<["text", "choice", "multi-choice"]>;
        options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        status: z.ZodEnum<["pending", "answered", "deferred", "skipped"]>;
        response: z.ZodOptional<z.ZodString>;
        answeredAt: z.ZodOptional<z.ZodString>;
        deferred: z.ZodDefault<z.ZodBoolean>;
        skipped: z.ZodDefault<z.ZodBoolean>;
        parentQuestionId: z.ZodOptional<z.ZodString>;
        category: z.ZodOptional<z.ZodEnum<["starter", "feature", "user", "technical", "business", "ux", "integration"]>>;
        priority: z.ZodOptional<z.ZodEnum<["high", "medium", "low"]>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        text: string;
        type: "text" | "choice" | "multi-choice";
        status: "pending" | "answered" | "deferred" | "skipped";
        deferred: boolean;
        skipped: boolean;
        options?: string[] | undefined;
        response?: string | undefined;
        answeredAt?: string | undefined;
        parentQuestionId?: string | undefined;
        category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
        priority?: "high" | "medium" | "low" | undefined;
    }, {
        id: string;
        text: string;
        type: "text" | "choice" | "multi-choice";
        status: "pending" | "answered" | "deferred" | "skipped";
        options?: string[] | undefined;
        deferred?: boolean | undefined;
        skipped?: boolean | undefined;
        response?: string | undefined;
        answeredAt?: string | undefined;
        parentQuestionId?: string | undefined;
        category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
        priority?: "high" | "medium" | "low" | undefined;
    }>, "many">;
    deferredQuestions: z.ZodArray<z.ZodString, "many">;
    conversationHistory: z.ZodArray<z.ZodObject<{
        role: z.ZodEnum<["user", "assistant"]>;
        content: z.ZodString;
        timestamp: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        role: "user" | "assistant";
        content: string;
        timestamp: string;
    }, {
        role: "user" | "assistant";
        content: string;
        timestamp: string;
    }>, "many">;
    phases: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        description: z.ZodString;
        order: z.ZodNumber;
        tasks: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        name: string;
        description: string;
        order: number;
        tasks: string[];
    }, {
        id: string;
        name: string;
        description: string;
        order: number;
        tasks: string[];
    }>, "many">;
    tasks: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        description: z.ZodString;
        phase: z.ZodString;
        priority: z.ZodEnum<["high", "medium", "low"]>;
        status: z.ZodEnum<["pending", "in_progress", "completed"]>;
        estimatedHours: z.ZodOptional<z.ZodNumber>;
        dependencies: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        status: "pending" | "in_progress" | "completed";
        priority: "high" | "medium" | "low";
        description: string;
        title: string;
        phase: string;
        estimatedHours?: number | undefined;
        dependencies?: string[] | undefined;
    }, {
        id: string;
        status: "pending" | "in_progress" | "completed";
        priority: "high" | "medium" | "low";
        description: string;
        title: string;
        phase: string;
        estimatedHours?: number | undefined;
        dependencies?: string[] | undefined;
    }>, "many">;
    outputsGenerated: z.ZodDefault<z.ZodBoolean>;
    handoffCreated: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    status: "in_progress" | "completed" | "paused";
    version: "1.0";
    sessionId: string;
    createdAt: string;
    updatedAt: string;
    currentQuestionIndex: number;
    currentPhase: "starter" | "adaptive" | "breakdown" | "generation";
    questions: {
        id: string;
        text: string;
        type: "text" | "choice" | "multi-choice";
        status: "pending" | "answered" | "deferred" | "skipped";
        deferred: boolean;
        skipped: boolean;
        options?: string[] | undefined;
        response?: string | undefined;
        answeredAt?: string | undefined;
        parentQuestionId?: string | undefined;
        category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
        priority?: "high" | "medium" | "low" | undefined;
    }[];
    adaptiveQuestions: {
        id: string;
        text: string;
        type: "text" | "choice" | "multi-choice";
        status: "pending" | "answered" | "deferred" | "skipped";
        deferred: boolean;
        skipped: boolean;
        options?: string[] | undefined;
        response?: string | undefined;
        answeredAt?: string | undefined;
        parentQuestionId?: string | undefined;
        category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
        priority?: "high" | "medium" | "low" | undefined;
    }[];
    deferredQuestions: string[];
    conversationHistory: {
        role: "user" | "assistant";
        content: string;
        timestamp: string;
    }[];
    phases: {
        id: string;
        name: string;
        description: string;
        order: number;
        tasks: string[];
    }[];
    tasks: {
        id: string;
        status: "pending" | "in_progress" | "completed";
        priority: "high" | "medium" | "low";
        description: string;
        title: string;
        phase: string;
        estimatedHours?: number | undefined;
        dependencies?: string[] | undefined;
    }[];
    outputsGenerated: boolean;
    handoffCreated: boolean;
    initialSpec?: string | undefined;
    productName?: string | undefined;
}, {
    status: "in_progress" | "completed" | "paused";
    version: "1.0";
    sessionId: string;
    createdAt: string;
    updatedAt: string;
    currentPhase: "starter" | "adaptive" | "breakdown" | "generation";
    questions: {
        id: string;
        text: string;
        type: "text" | "choice" | "multi-choice";
        status: "pending" | "answered" | "deferred" | "skipped";
        options?: string[] | undefined;
        deferred?: boolean | undefined;
        skipped?: boolean | undefined;
        response?: string | undefined;
        answeredAt?: string | undefined;
        parentQuestionId?: string | undefined;
        category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
        priority?: "high" | "medium" | "low" | undefined;
    }[];
    adaptiveQuestions: {
        id: string;
        text: string;
        type: "text" | "choice" | "multi-choice";
        status: "pending" | "answered" | "deferred" | "skipped";
        options?: string[] | undefined;
        deferred?: boolean | undefined;
        skipped?: boolean | undefined;
        response?: string | undefined;
        answeredAt?: string | undefined;
        parentQuestionId?: string | undefined;
        category?: "starter" | "feature" | "user" | "technical" | "business" | "ux" | "integration" | undefined;
        priority?: "high" | "medium" | "low" | undefined;
    }[];
    deferredQuestions: string[];
    conversationHistory: {
        role: "user" | "assistant";
        content: string;
        timestamp: string;
    }[];
    phases: {
        id: string;
        name: string;
        description: string;
        order: number;
        tasks: string[];
    }[];
    tasks: {
        id: string;
        status: "pending" | "in_progress" | "completed";
        priority: "high" | "medium" | "low";
        description: string;
        title: string;
        phase: string;
        estimatedHours?: number | undefined;
        dependencies?: string[] | undefined;
    }[];
    currentQuestionIndex?: number | undefined;
    initialSpec?: string | undefined;
    productName?: string | undefined;
    outputsGenerated?: boolean | undefined;
    handoffCreated?: boolean | undefined;
}>;
export declare const PRDModelsConfigSchema: z.ZodObject<{
    version: z.ZodLiteral<"1.0">;
    description: z.ZodOptional<z.ZodString>;
    mainAgent: z.ZodObject<{
        model: z.ZodString;
        temperature: z.ZodDefault<z.ZodNumber>;
        maxTokens: z.ZodOptional<z.ZodNumber>;
        systemPrompt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        model: string;
        temperature: number;
        systemPrompt: string;
        maxTokens?: number | undefined;
    }, {
        model: string;
        systemPrompt: string;
        temperature?: number | undefined;
        maxTokens?: number | undefined;
    }>;
    subagent: z.ZodObject<{
        model: z.ZodString;
        temperature: z.ZodDefault<z.ZodNumber>;
        maxTokens: z.ZodOptional<z.ZodNumber>;
        systemPrompt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        model: string;
        temperature: number;
        systemPrompt: string;
        maxTokens?: number | undefined;
    }, {
        model: string;
        systemPrompt: string;
        temperature?: number | undefined;
        maxTokens?: number | undefined;
    }>;
    coder: z.ZodObject<{
        model: z.ZodString;
        temperature: z.ZodDefault<z.ZodNumber>;
        maxTokens: z.ZodOptional<z.ZodNumber>;
        systemPrompt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        model: string;
        temperature: number;
        systemPrompt: string;
        maxTokens?: number | undefined;
    }, {
        model: string;
        systemPrompt: string;
        temperature?: number | undefined;
        maxTokens?: number | undefined;
    }>;
    defaults: z.ZodOptional<z.ZodObject<{
        timeout: z.ZodDefault<z.ZodNumber>;
        retries: z.ZodDefault<z.ZodNumber>;
        contextWindow: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        timeout: number;
        retries: number;
        contextWindow?: number | undefined;
    }, {
        timeout?: number | undefined;
        retries?: number | undefined;
        contextWindow?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    version: "1.0";
    mainAgent: {
        model: string;
        temperature: number;
        systemPrompt: string;
        maxTokens?: number | undefined;
    };
    subagent: {
        model: string;
        temperature: number;
        systemPrompt: string;
        maxTokens?: number | undefined;
    };
    coder: {
        model: string;
        temperature: number;
        systemPrompt: string;
        maxTokens?: number | undefined;
    };
    description?: string | undefined;
    defaults?: {
        timeout: number;
        retries: number;
        contextWindow?: number | undefined;
    } | undefined;
}, {
    version: "1.0";
    mainAgent: {
        model: string;
        systemPrompt: string;
        temperature?: number | undefined;
        maxTokens?: number | undefined;
    };
    subagent: {
        model: string;
        systemPrompt: string;
        temperature?: number | undefined;
        maxTokens?: number | undefined;
    };
    coder: {
        model: string;
        systemPrompt: string;
        temperature?: number | undefined;
        maxTokens?: number | undefined;
    };
    description?: string | undefined;
    defaults?: {
        timeout?: number | undefined;
        retries?: number | undefined;
        contextWindow?: number | undefined;
    } | undefined;
}>;
export declare const AdaptiveQuestionTemplateSchema: z.ZodObject<{
    triggerPatterns: z.ZodArray<z.ZodObject<{
        keyword: z.ZodString;
        weight: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        keyword: string;
        weight: number;
    }, {
        keyword: string;
        weight: number;
    }>, "many">;
    generateQuestion: z.ZodFunction<z.ZodTuple<[], z.ZodUnknown>, z.ZodUnknown>;
    priority: z.ZodNumber;
    category: z.ZodEnum<["feature", "user", "technical", "business", "ux", "integration"]>;
}, "strip", z.ZodTypeAny, {
    category: "feature" | "user" | "technical" | "business" | "ux" | "integration";
    priority: number;
    triggerPatterns: {
        keyword: string;
        weight: number;
    }[];
    generateQuestion: (...args: unknown[]) => unknown;
}, {
    category: "feature" | "user" | "technical" | "business" | "ux" | "integration";
    priority: number;
    triggerPatterns: {
        keyword: string;
        weight: number;
    }[];
    generateQuestion: (...args: unknown[]) => unknown;
}>;
export type PRDQuestion = z.infer<typeof PRDQuestionSchema>;
export type PRDSession = z.infer<typeof PRDSessionSchema>;
export type PRDModelsConfig = z.infer<typeof PRDModelsConfigSchema>;
export declare const STARTER_QUESTIONS: Omit<PRDQuestion, 'status' | 'response' | 'answeredAt' | 'deferred' | 'skipped'>[];
export declare const SYSTEM_PROMPTS: {
    prePrompt: string;
    mainAgent: string;
    subagent: string;
    coder: string;
    adaptiveQuestionGeneration: string;
    phaseGeneration: string;
    taskExtraction: string;
};
export declare const ADAPTIVE_QUESTION_TEMPLATES: ({
    category: "feature";
    templates: {
        id: string;
        text: string;
        priority: string;
    }[];
} | {
    category: "user";
    templates: {
        id: string;
        text: string;
        priority: string;
    }[];
} | {
    category: "technical";
    templates: {
        id: string;
        text: string;
        priority: string;
    }[];
} | {
    category: "business";
    templates: {
        id: string;
        text: string;
        priority: string;
    }[];
} | {
    category: "ux";
    templates: {
        id: string;
        text: string;
        priority: string;
    }[];
} | {
    category: "integration";
    templates: {
        id: string;
        text: string;
        priority: string;
    }[];
})[];
//# sourceMappingURL=types.d.ts.map