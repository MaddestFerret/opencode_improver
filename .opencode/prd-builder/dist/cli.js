import { createInterface } from 'readline';
import { stdin as input, stdout as output } from 'process';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { PRDBuilder, PRDBuilderError } from './index.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = join(__dirname, '..', '..', '..');
const rl = createInterface({ input, output });
let builderInstance = null;
let isHelpMode = false;
function getBuilder() {
    if (!builderInstance) {
        throw new Error('PRD Builder not initialized');
    }
    return builderInstance;
}
async function askQuestion(question) {
    return new Promise((resolve) => {
        rl.question(`${question}\n> `, (answer) => {
            resolve(answer);
        });
    });
}
async function askWithOptions(question, options) {
    console.log(question);
    options.forEach((opt, i) => console.log(`  ${i + 1}. ${opt}`));
    while (true) {
        const answer = await askQuestion('Enter your choice (number):');
        const index = parseInt(answer) - 1;
        if (index >= 0 && index < options.length) {
            return { choice: options[index], index };
        }
        console.log('Invalid choice. Please try again.');
    }
}
function printProgressBar(progress) {
    const barLength = 30;
    const filled = Math.round((progress.percentage / 100) * barLength);
    const empty = barLength - filled;
    const bar = '█'.repeat(filled) + '░'.repeat(empty);
    console.log(`\nProgress: [${bar}] ${progress.percentage}% (${progress.answered}/${progress.total})\n`);
}
function printHeader() {
    console.clear();
    console.log('╔════════════════════════════════════════════════╗');
    console.log('║         PRD Builder for OpenCode              ║');
    console.log('║         Phase 3: Polish + Integration         ║');
    console.log('╚════════════════════════════════════════════════╝\n');
}
function printSessionInfo() {
    const builder = getBuilder();
    const session = builder.getSession();
    const models = builder.getModels();
    console.log(`Session ID: ${session.sessionId}`);
    console.log(`Status: ${session.status}`);
    console.log(`Phase: ${session.currentPhase}`);
    console.log(`Model: ${models.mainAgent.model} (temp: ${models.mainAgent.temperature})`);
    const errors = builder.getErrors();
    if (errors.length > 0) {
        console.log(`⚠️  Warnings: ${errors.length}`);
    }
}
function printHelp() {
    console.log(getBuilder().getHelp());
}
async function displayAdvice(result) {
    console.log('\n╔════════════════════════════════════════════════╗');
    console.log('║              ADVICE FROM SUBAGENT              ║');
    console.log('╚════════════════════════════════════════════════╝\n');
    if (result.success) {
        console.log(result.content);
    }
    else {
        console.log('⚠️  Unable to get advice:');
        console.log(result.error || 'Unknown error occurred');
    }
    console.log('\n' + '─'.repeat(50) + '\n');
}
async function handleAnswer(questionId) {
    const builder = getBuilder();
    while (true) {
        const response = await askQuestion('Your answer:');
        if (response.trim().length === 0) {
            console.log('Please provide a non-empty answer.');
            continue;
        }
        const result = builder.answerQuestion(questionId, response);
        if (result.success) {
            console.log('\n✓ Answer recorded!');
            break;
        }
        else {
            console.log(`\n⚠️  ${result.error || 'Failed to save answer'}`);
            console.log('Please try again.\n');
        }
    }
}
async function handleDefer(questionId) {
    const builder = getBuilder();
    const result = builder.deferQuestion(questionId);
    if (result.success) {
        console.log('\n✓ Question deferred! You can come back to it later.\n');
    }
    else {
        console.log(`\n⚠️  ${result.error || 'Failed to defer question'}\n`);
    }
}
async function handleSkip(questionId) {
    const builder = getBuilder();
    const reason = await askQuestion('Reason for skipping (optional):');
    const result = builder.skipQuestion(questionId, reason);
    if (result.success) {
        console.log('\n✓ Question skipped.\n');
    }
    else {
        console.log(`\n⚠️  ${result.error || 'Failed to skip question'}\n`);
    }
}
async function handleAdviseMe(currentQuestion) {
    const builder = getBuilder();
    console.log('\n🔍 Requesting advice from research subagent...\n');
    const advice = await builder.requestAdvice(currentQuestion.text);
    await displayAdvice(advice);
}
async function handleHelp() {
    isHelpMode = true;
    printHelp();
    console.log('Press Enter to continue...');
    await askQuestion('');
    isHelpMode = false;
}
async function handleExport() {
    const builder = getBuilder();
    const exportData = builder.exportSession();
    console.log('\n╔════════════════════════════════════════════════╗');
    console.log('║              Session Exported                  ║');
    console.log('╚════════════════════════════════════════════════╝\n');
    console.log('Session exported successfully!');
    console.log(`\nExport data length: ${exportData.length} characters\n`);
    const saveChoice = await askWithOptions('Save to file?', ['Yes', 'No']);
    if (saveChoice.choice === 'Yes') {
        const fs = await import('fs');
        const path = await import('path');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filePath = `prd-session-${timestamp}.json`;
        fs.writeFileSync(filePath, exportData, 'utf-8');
        console.log(`✓ Saved to: ${filePath}\n`);
    }
}
async function handleStats() {
    const builder = getBuilder();
    console.log(builder.getVerboseOutput());
    await askQuestion('Press Enter to continue...');
}
async function handleVerbose() {
    console.log('\n╔════════════════════════════════════════════════╗');
    console.log('║              Verbose Mode Enabled             ║');
    console.log('╚════════════════════════════════════════════════╝\n');
    console.log('Verbose mode shows detailed debug information.');
    console.log('This includes model calls, session state, and internal operations.\n');
}
async function handleConfig() {
    const builder = getBuilder();
    console.log('\nStarting configuration wizard...\n');
    builder.runConfigurationWizard();
}
async function main() {
    printHeader();
    const sessionPath = join(REPO_ROOT, '.opencode', 'agents', 'memory', 'prd-session.yaml');
    const modelsPath = join(REPO_ROOT, '.opencode', 'agents', 'memory', 'prd-models.yaml');
    const outputPath = join(REPO_ROOT, 'PRD-build');
    const decisionsPath = join(REPO_ROOT, '.opencode', 'agents', 'decisions');
    builderInstance = new PRDBuilder(sessionPath, modelsPath, outputPath, decisionsPath);
    const builder = getBuilder();
    const session = builder.getSession();
    if (session.status === 'paused') {
        console.log('📂 Resuming previous session...\n');
        builder.resumeSession();
    }
    printSessionInfo();
    const progress = builder.getProgress();
    printProgressBar(progress);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    rl.on('line', async (line) => {
        if (isHelpMode)
            return;
        if (line.toLowerCase() === 'help' || line.toLowerCase() === 'h') {
            await handleHelp();
            printHeader();
            printSessionInfo();
            const currentQuestion = builder.getCurrentQuestion();
            if (currentQuestion) {
                printProgressBar(builder.getProgress());
                console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
                console.log(`[${currentQuestion.category?.toUpperCase() || 'QUESTION'} ${currentQuestion.id}]`);
                console.log(currentQuestion.text);
                console.log('');
            }
        }
    });
    while (!builder.isComplete()) {
        const currentQuestion = builder.getCurrentQuestion();
        if (!currentQuestion) {
            console.log('No more questions in current phase.\n');
            break;
        }
        console.log(`[${currentQuestion.category?.toUpperCase() || 'QUESTION'} ${currentQuestion.id}]`);
        console.log(currentQuestion.text);
        console.log('');
        const questionOptions = [
            'Answer now',
            'Defer for later',
            'Skip this question',
            'Advise Me',
            'Help',
            'Export session',
            'Show stats',
            'Config',
        ];
        const { choice: action } = await askWithOptions('How would you like to respond?', questionOptions);
        switch (action) {
            case 'Answer now':
                await handleAnswer(currentQuestion.id);
                break;
            case 'Defer for later':
                await handleDefer(currentQuestion.id);
                break;
            case 'Skip this question':
                await handleSkip(currentQuestion.id);
                break;
            case 'Advise Me':
                await handleAdviseMe(currentQuestion);
                break;
            case 'Help':
                await handleHelp();
                break;
            case 'Export session':
                await handleExport();
                break;
            case 'Show stats':
                await handleStats();
                break;
            case 'Config':
                await handleConfig();
                break;
        }
        const updatedProgress = builder.getProgress();
        printProgressBar(updatedProgress);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    }
    if (builder.isStarterComplete() && session.currentPhase === 'starter') {
        console.log('\n╔════════════════════════════════════════════════╗');
        console.log('║     Starter Questions Complete!               ║');
        console.log('╚════════════════════════════════════════════════╝\n');
        console.log('Generating adaptive questions based on your responses...\n');
        builder.generateAdaptiveQuestions();
        const newProgress = builder.getProgress();
        printProgressBar(newProgress);
        if (!builder.isComplete()) {
            console.log('Additional questions have been generated.\n');
        }
    }
    if (session.currentPhase === 'adaptive' && builder.isComplete()) {
        console.log('\n╔════════════════════════════════════════════════╗');
        console.log('║     Adaptive Questions Complete!              ║');
        console.log('╚════════════════════════════════════════════════╝\n');
        console.log('Moving to phase breakdown and task extraction...\n');
        await builder.runBreakdownPhase();
    }
    console.log('\n╔════════════════════════════════════════════════╗');
    console.log('║         Generating PRD Outputs...              ║');
    console.log('╚════════════════════════════════════════════════╝\n');
    const outputResult = builder.generateOutputs();
    if (outputResult.success) {
        console.log('✓ PRD generated successfully!');
        console.log('✓ Phases JSON generated!');
        console.log('✓ Tasks CSV generated!');
        console.log('✓ Handoff folder created!');
    }
    else {
        console.log('⚠️  Some outputs failed to generate:');
        outputResult.errors?.forEach(e => console.log(`  - ${e}`));
    }
    console.log('\nOutput location: ./PRD-build/');
    console.log(`Session persisted to: .opencode/agents/memory/prd-session.yaml`);
    const finalSession = builder.getSession();
    console.log('\nSession Summary:');
    console.log(`  - Total questions: ${finalSession.questions.length + finalSession.adaptiveQuestions.length}`);
    console.log(`  - Adaptive questions: ${finalSession.adaptiveQuestions.length}`);
    console.log(`  - Phases defined: ${finalSession.phases.length}`);
    console.log(`  - Tasks extracted: ${finalSession.tasks.length}`);
    console.log('');
    rl.close();
}
main().catch((error) => {
    if (error instanceof PRDBuilderError) {
        console.error(`\n⚠️  PRD Builder Error [${error.code}]: ${error.message}`);
        if (!error.recoverable) {
            console.error('This error may require manual intervention.');
        }
    }
    else {
        console.error('\nError:', error);
    }
    console.error('\nSession has been saved. You can resume later.');
    rl.close();
    process.exit(1);
});
//# sourceMappingURL=cli.js.map