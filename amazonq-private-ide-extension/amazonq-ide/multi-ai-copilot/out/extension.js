"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = exports.MultiAICopilot = void 0;
const vscode = __importStar(require("vscode"));
const kimi_auth_1 = require("./providers/kimi-auth");
const gemini_auth_1 = require("./providers/gemini-auth");
const claude_auth_1 = require("./providers/claude-auth");
const cursor_auth_1 = require("./providers/cursor-auth");
class MultiAICopilot {
    constructor(context) {
        this.kimiAuth = new kimi_auth_1.KimiAuth(context);
        this.geminiAuth = new gemini_auth_1.GeminiAuth(context);
        this.claudeAuth = new claude_auth_1.ClaudeAuth(context);
        this.cursorAuth = new cursor_auth_1.CursorAuth(context);
        this.currentProvider = vscode.workspace.getConfiguration('multi-ai-copilot').get('defaultProvider', 'kimi');
    }
    getAuth(provider) {
        switch (provider) {
            case 'kimi': return this.kimiAuth;
            case 'gemini': return this.geminiAuth;
            case 'claude': return this.claudeAuth;
            case 'cursor': return this.cursorAuth;
        }
    }
    async switchProvider() {
        const provider = await vscode.window.showQuickPick(['kimi', 'gemini', 'claude', 'cursor'], { placeHolder: 'Select AI provider' });
        if (provider) {
            this.currentProvider = provider;
            await vscode.workspace.getConfiguration('multi-ai-copilot').update('defaultProvider', provider, vscode.ConfigurationTarget.Global);
            await vscode.window.showInformationMessage(`Switched to ${provider.toUpperCase()}`);
        }
    }
    async login(provider) {
        const targetProvider = provider || this.currentProvider;
        const auth = this.getAuth(targetProvider);
        await auth.login();
    }
    async logout(provider) {
        const targetProvider = provider || this.currentProvider;
        const auth = this.getAuth(targetProvider);
        await auth.logout();
        await vscode.window.showInformationMessage(`Logged out from ${targetProvider.toUpperCase()}`);
    }
    async askAI() {
        const question = await vscode.window.showInputBox({
            prompt: `Ask ${this.currentProvider.toUpperCase()}`,
            placeHolder: 'Enter your question...'
        });
        if (!question)
            return;
        await this.processRequest(question);
    }
    async explainCode() {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            await vscode.window.showWarningMessage('No active editor');
            return;
        }
        const selection = editor.selection;
        const text = editor.document.getText(selection.isEmpty ? undefined : selection);
        if (!text) {
            await vscode.window.showWarningMessage('No code selected');
            return;
        }
        const language = editor.document.languageId;
        const prompt = `Explain this ${language} code:\n\n${text}`;
        await this.processRequest(prompt);
    }
    async optimizeCode() {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            await vscode.window.showWarningMessage('No active editor');
            return;
        }
        const selection = editor.selection;
        const text = editor.document.getText(selection.isEmpty ? undefined : selection);
        if (!text) {
            await vscode.window.showWarningMessage('No code selected');
            return;
        }
        const language = editor.document.languageId;
        const prompt = `Optimize this ${language} code:\n\n${text}`;
        await this.processRequest(prompt);
    }
    async generateCode() {
        const description = await vscode.window.showInputBox({
            prompt: 'Describe the code to generate',
            placeHolder: 'e.g., Create a function to sort an array'
        });
        if (!description)
            return;
        const editor = vscode.window.activeTextEditor;
        const language = editor ? editor.document.languageId : 'javascript';
        const prompt = `Generate ${language} code: ${description}`;
        await this.processRequest(prompt);
    }
    async processRequest(prompt) {
        await vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: `${this.currentProvider.toUpperCase()} is thinking...`,
            cancellable: false
        }, async () => {
            try {
                const auth = this.getAuth(this.currentProvider);
                const response = await auth.sendMessage(prompt);
                const doc = await vscode.workspace.openTextDocument({
                    content: `${this.currentProvider.toUpperCase()} Response:\n\n${response}\n\n---\nPrompt: ${prompt}`,
                    language: 'markdown'
                });
                await vscode.window.showTextDocument(doc);
            }
            catch (error) {
                await vscode.window.showErrorMessage(`Error: ${error.message}`);
            }
        });
    }
}
exports.MultiAICopilot = MultiAICopilot;
function activate(context) {
    const copilot = new MultiAICopilot(context);
    context.subscriptions.push(vscode.commands.registerCommand('multi-ai-copilot.switchProvider', () => copilot.switchProvider()), vscode.commands.registerCommand('multi-ai-copilot.login', () => copilot.login()), vscode.commands.registerCommand('multi-ai-copilot.logout', () => copilot.logout()), vscode.commands.registerCommand('multi-ai-copilot.askAI', () => copilot.askAI()), vscode.commands.registerCommand('multi-ai-copilot.explainCode', () => copilot.explainCode()), vscode.commands.registerCommand('multi-ai-copilot.optimizeCode', () => copilot.optimizeCode()), vscode.commands.registerCommand('multi-ai-copilot.generateCode', () => copilot.generateCode()), vscode.commands.registerCommand('multi-ai-copilot.loginKimi', () => copilot.login('kimi')), vscode.commands.registerCommand('multi-ai-copilot.loginGemini', () => copilot.login('gemini')), vscode.commands.registerCommand('multi-ai-copilot.loginClaude', () => copilot.login('claude')), vscode.commands.registerCommand('multi-ai-copilot.loginCursor', () => copilot.login('cursor')));
    const config = vscode.workspace.getConfiguration('multi-ai-copilot');
    const defaultProvider = config.get('defaultProvider', 'kimi');
    vscode.window.showInformationMessage(`Multi-AI Copilot ready! Current: ${defaultProvider.toUpperCase()}`, 'Switch Provider', 'Login').then(selection => {
        if (selection === 'Switch Provider') {
            copilot.switchProvider();
        }
        else if (selection === 'Login') {
            copilot.login();
        }
    });
}
exports.activate = activate;
function deactivate() { }
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map