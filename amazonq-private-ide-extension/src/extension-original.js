const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
const { fromNodeProviderChain } = require('@aws-sdk/credential-providers');

class AmazonQExtension {
    constructor(ide) {
        this.ide = ide;
        this.client = null;
        this.chatPanel = null;
        this.outputChannel = null;
        this.statusBarItem = null;
        this.conversationHistory = [];
        this.isInitialized = false;
        
        this.initialize();
    }

    async initialize() {
        try {
            // Create output channel
            this.outputChannel = this.ide.window.createOutputChannel('Amazon Q');
            
            // Create status bar item
            this.statusBarItem = this.ide.window.createStatusBarItem('right', 100);
            this.statusBarItem.text = '$(robot) Amazon Q';
            this.statusBarItem.tooltip = 'Amazon Q Assistant - Click to open chat';
            this.statusBarItem.command = 'amazonq.openChat';
            this.statusBarItem.show();

            // Initialize AWS client
            await this.initializeAWSClient();
            
            // Register commands
            this.registerCommands();
            
            this.ide.window.showInformationMessage('Amazon Q Extension activated successfully!', 'Open Settings', 'Test Connection')
                .then(async (selection) => {
                    if (selection === 'Open Settings') {
                        this.ide.commands.executeCommand('workbench.action.openSettings', 'amazonq');
                    } else if (selection === 'Test Connection') {
                        await this.testConnection();
                    }
                });
                
        } catch (error) {
            console.error('Amazon Q initialization error:', error);
            this.ide.window.showErrorMessage(`Amazon Q initialization failed: ${error.message}`);
        }
    }

    async initializeAWSClient() {
        try {
            const config = this.ide.workspace.getConfiguration('amazonq');
            const region = config.get('awsRegion', 'us-east-1');
            
            this.client = new BedrockRuntimeClient({
                region: region,
                credentials: fromNodeProviderChain({
                    timeout: config.get('timeout', 30000),
                    maxRetries: 3
                })
            });

            this.statusBarItem.text = '$(robot) Amazon Q';
            this.statusBarItem.backgroundColor = undefined;
            
        } catch (error) {
            console.error('Failed to initialize AWS client:', error);
            this.statusBarItem.text = '$(robot) Amazon Q ⚠';
            this.statusBarItem.backgroundColor = 'orange';
            throw error;
        }
    }

    async testConnection() {
        if (!this.client) {
            this.ide.window.showErrorMessage('AWS client not initialized. Please check your configuration.');
            return;
        }

        await this.ide.window.withProgress({
            location: 'notification',
            title: 'Testing Amazon Q connection...',
            cancellable: false
        }, async () => {
            try {
                const config = this.ide.workspace.getConfiguration('amazonq');
                const modelId = config.get('modelId', 'anthropic.claude-3-haiku-20240307-v1:0');
                
                const testCommand = new InvokeModelCommand({
                    modelId: modelId,
                    contentType: 'application/json',
                    accept: 'application/json',
                    body: JSON.stringify({
                        anthropic_version: "bedrock-2023-05-31",
                        max_tokens: 10,
                        messages: [{ 
                            role: "user", 
                            content: "Hello, this is a connection test." 
                        }]
                    })
                });
                
                const response = await this.client.send(testCommand);
                
                this.statusBarItem.text = '$(robot) Amazon Q ✓';
                this.statusBarItem.backgroundColor = 'green';
                this.ide.window.showInformationMessage('Amazon Q connection successful!');
                
            } catch (error) {
                console.error('Connection test failed:', error);
                this.statusBarItem.text = '$(robot) Amazon Q ✗';
                this.statusBarItem.backgroundColor = 'red';
                
                let errorMessage = 'Connection test failed: ';
                if (error.name === 'CredentialsProviderError') {
                    errorMessage += 'AWS credentials not configured. Please set up your AWS credentials.';
                } else if (error.name === 'AccessDeniedException') {
                    errorMessage += 'Access denied. Please check your AWS permissions for Bedrock.';
                } else if (error.name === 'ThrottlingException') {
                    errorMessage += 'Request throttled. Please try again later.';
                } else {
                    errorMessage += error.message;
                }
                
                this.ide.window.showErrorMessage(errorMessage);
            }
        });
    }

    registerCommands() {
        const commands = [
            this.ide.commands.registerCommand('amazonq.askQuestion', () => this.askQuestion()),
            this.ide.commands.registerCommand('amazonq.explainCode', () => this.explainCode()),
            this.ide.commands.registerCommand('amazonq.optimizeCode', () => this.optimizeCode()),
            this.ide.commands.registerCommand('amazonq.debugCode', () => this.debugCode()),
            this.ide.commands.registerCommand('amazonq.generateTests', () => this.generateTests()),
            this.ide.commands.registerCommand('amazonq.addComments', () => this.addComments()),
            this.ide.commands.registerCommand('amazonq.openChat', () => this.openChat()),
            this.ide.commands.registerCommand('amazonq.awsBestPractices', () => this.awsBestPractices()),
            this.ide.commands.registerCommand('amazonq.securityReview', () => this.securityReview())
        ];

        return commands;
    }

    async askQuestion() {
        const question = await this.ide.window.showInputBox({
            prompt: 'What would you like to ask Amazon Q?',
            placeholder: 'e.g., How do I optimize this Lambda function?',
            ignoreFocusOut: true
        });

        if (!question) return;

        await this.sendMessage(question, 'General Question');
    }

    async explainCode() {
        const editor = this.ide.window.activeTextEditor;
        if (!editor) {
            this.ide.window.showErrorMessage('No active editor found');
            return;
        }

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);
        
        if (!selectedText) {
            this.ide.window.showErrorMessage('Please select some code first');
            return;
        }

        const language = editor.document.languageId;
        const context = this.getCodeContext(editor);
        const message = `Please explain this ${language} code in detail, focusing on AWS best practices and potential improvements:\n\n\`\`\`${language}\n${selectedText}\n\`\`\`\n\n${context}`;

        await this.sendMessage(message, 'Code Explanation');
    }

    async optimizeCode() {
        const editor = this.ide.window.activeTextEditor;
        if (!editor) return;

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);
        if (!selectedText) return;

        const language = editor.document.languageId;
        const context = this.getCodeContext(editor);
        const message = `Please optimize this ${language} code for better performance, readability, and AWS best practices:\n\n\`\`\`${language}\n${selectedText}\n\`\`\`\n\n${context}`;

        await this.sendMessage(message, 'Code Optimization');
    }

    async debugCode() {
        const editor = this.ide.window.activeTextEditor;
        if (!editor) return;

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);
        if (!selectedText) return;

        const language = editor.document.languageId;
        const context = this.getCodeContext(editor);
        const message = `Please help me debug this ${language} code. Look for potential bugs, errors, security issues, and AWS-related problems:\n\n\`\`\`${language}\n${selectedText}\n\`\`\`\n\n${context}`;

        await this.sendMessage(message, 'Code Debugging');
    }

    async generateTests() {
        const editor = this.ide.window.activeTextEditor;
        if (!editor) return;

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);
        if (!selectedText) return;

        const language = editor.document.languageId;
        const context = this.getCodeContext(editor);
        const message = `Please generate comprehensive unit tests for this ${language} code, including edge cases and AWS service mocking:\n\n\`\`\`${language}\n${selectedText}\n\`\`\`\n\n${context}`;

        await this.sendMessage(message, 'Test Generation');
    }

    async addComments() {
        const editor = this.ide.window.activeTextEditor;
        if (!editor) return;

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);
        if (!selectedText) return;

        const language = editor.document.languageId;
        const context = this.getCodeContext(editor);
        const message = `Please add comprehensive comments to this ${language} code, explaining AWS services, parameters, and business logic:\n\n\`\`\`${language}\n${selectedText}\n\`\`\`\n\n${context}`;

        await this.sendMessage(message, 'Add Comments');
    }

    async awsBestPractices() {
        const editor = this.ide.window.activeTextEditor;
        if (!editor) {
            this.ide.window.showErrorMessage('No active editor found');
            return;
        }

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);
        if (!selectedText) {
            this.ide.window.showErrorMessage('Please select some code first');
            return;
        }

        const language = editor.document.languageId;
        const context = this.getCodeContext(editor);
        const message = `Please review this ${language} code for AWS best practices, security considerations, cost optimization, and architectural recommendations:\n\n\`\`\`${language}\n${selectedText}\n\`\`\`\n\n${context}`;

        await this.sendMessage(message, 'AWS Best Practices Review');
    }

    async securityReview() {
        const editor = this.ide.window.activeTextEditor;
        if (!editor) {
            this.ide.window.showErrorMessage('No active editor found');
            return;
        }

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);
        if (!selectedText) {
            this.ide.window.showErrorMessage('Please select some code first');
            return;
        }

        const language = editor.document.languageId;
        const context = this.getCodeContext(editor);
        const message = `Please perform a security review of this ${language} code, focusing on AWS security best practices, IAM policies, encryption, and potential vulnerabilities:\n\n\`\`\`${language}\n${selectedText}\n\`\`\`\n\n${context}`;

        await this.sendMessage(message, 'Security Review');
    }

    getCodeContext(editor) {
        const config = this.ide.workspace.getConfiguration('amazonq');
        if (!config.get('includeContext', true)) {
            return '';
        }

        const document = editor.document;
        const fileName = document.fileName;
        const language = document.languageId;
        const totalLines = document.lineCount;
        
        return `File: ${fileName}\nLanguage: ${language}\nLines: ${totalLines}`;
    }

    async sendMessage(message, title = 'Amazon Q') {
        if (!this.client) {
            this.ide.window.showErrorMessage('Amazon Q is not properly initialized. Please check your AWS configuration.');
            return;
        }

        await this.ide.window.withProgress({
            location: 'notification',
            title: `${title} is thinking...`,
            cancellable: false
        }, async () => {
            try {
                const config = this.ide.workspace.getConfiguration('amazonq');
                const maxTokens = config.get('maxTokens', 2000);
                const temperature = config.get('temperature', 0.1);
                const modelId = config.get('modelId', 'anthropic.claude-3-haiku-20240307-v1:0');

                const command = new InvokeModelCommand({
                    modelId: modelId,
                    contentType: 'application/json',
                    accept: 'application/json',
                    body: JSON.stringify({
                        anthropic_version: "bedrock-2023-05-31",
                        max_tokens: maxTokens,
                        temperature: temperature,
                        messages: [
                            {
                                role: "user",
                                content: `You are Amazon Q, AWS's AI assistant. Provide helpful, accurate information about AWS services, best practices, and development guidance. Focus on practical solutions and AWS-specific recommendations. Here's the question: ${message}`
                            }
                        ]
                    })
                });

                const response = await this.client.send(command);
                const responseBody = JSON.parse(new TextDecoder().decode(response.body));
                const answer = responseBody.content[0].text;

                // Add to conversation history
                this.conversationHistory.push({
                    question: message,
                    answer: answer,
                    timestamp: new Date().toISOString(),
                    title: title
                });

                // Show response
                this.showResponse(title, message, answer);

                // Log to output channel
                this.outputChannel.appendLine(`\n=== ${title} ===`);
                this.outputChannel.appendLine(`Q: ${message}`);
                this.outputChannel.appendLine(`A: ${answer}`);
                this.outputChannel.appendLine('='.repeat(50));

                // Update status
                this.statusBarItem.text = '$(robot) Amazon Q ✓';
                this.statusBarItem.backgroundColor = 'green';

            } catch (error) {
                console.error('Amazon Q error:', error);
                
                let errorMessage = `Amazon Q error: `;
                if (error.name === 'ThrottlingException') {
                    errorMessage += 'Request throttled. Please try again in a moment.';
                } else if (error.name === 'ValidationException') {
                    errorMessage += 'Invalid request format. Please check your input.';
                } else if (error.name === 'AccessDeniedException') {
                    errorMessage += 'Access denied. Please check your AWS permissions.';
                } else if (error.name === 'InternalServerError') {
                    errorMessage += 'Internal server error. Please try again later.';
                } else {
                    errorMessage += error.message;
                }
                
                this.ide.window.showErrorMessage(errorMessage);
                this.statusBarItem.text = '$(robot) Amazon Q ✗';
                this.statusBarItem.backgroundColor = 'red';
            }
        });
    }

    showResponse(title, question, response) {
        // Create a new document with the response
        this.ide.workspace.openTextDocument({
            content: `# ${title}\n\n## Question:\n${question}\n\n## Amazon Q Response:\n${response}\n\n---\n*Generated by Amazon Q Extension*`,
            language: 'markdown'
        }).then(doc => {
            this.ide.window.showTextDocument(doc, 'beside');
        });
    }

    openChat() {
        if (this.chatPanel) {
            this.chatPanel.reveal();
            return;
        }

        this.chatPanel = this.ide.window.createWebviewPanel(
            'amazonqChat',
            'Amazon Q Chat',
            'beside',
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: []
            }
        );

        this.chatPanel.webview.html = this.getChatHTML();
        
        // Handle messages from webview
        this.chatPanel.webview.onDidReceiveMessage(async (message) => {
            switch (message.command) {
                case 'sendMessage':
                    await this.sendMessage(message.text, 'Chat');
                    this.updateChatHistory();
                    break;
                case 'clearHistory':
                    this.conversationHistory = [];
                    this.updateChatHistory();
                    break;
            }
        });

        this.chatPanel.onDidDispose(() => {
            this.chatPanel = null;
        });

        // Load conversation history
        this.updateChatHistory();
    }

    updateChatHistory() {
        if (this.chatPanel) {
            this.chatPanel.webview.postMessage({
                command: 'updateHistory',
                history: this.conversationHistory
            });
        }
    }

    getChatHTML() {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Amazon Q Chat</title>
                <style>
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                        margin: 0;
                        padding: 0;
                        background: var(--vscode-editor-background);
                        color: var(--vscode-editor-foreground);
                        height: 100vh;
                        display: flex;
                        flex-direction: column;
                    }
                    .header {
                        background: var(--vscode-panel-background);
                        border-bottom: 1px solid var(--vscode-panel-border);
                        padding: 10px 20px;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    }
                    .header h2 {
                        margin: 0;
                        color: var(--vscode-textLink-foreground);
                    }
                    .status {
                        font-size: 0.8em;
                        opacity: 0.7;
                    }
                    .chat-container {
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        overflow: hidden;
                    }
                    .chat-history {
                        flex: 1;
                        overflow-y: auto;
                        padding: 20px;
                        display: flex;
                        flex-direction: column;
                        gap: 15px;
                    }
                    .chat-message {
                        max-width: 80%;
                        padding: 12px 16px;
                        border-radius: 12px;
                        word-wrap: break-word;
                    }
                    .user-message {
                        background: var(--vscode-button-background);
                        color: var(--vscode-button-foreground);
                        align-self: flex-end;
                        border-bottom-right-radius: 4px;
                    }
                    .ai-message {
                        background: var(--vscode-panel-background);
                        border: 1px solid var(--vscode-panel-border);
                        align-self: flex-start;
                        border-bottom-left-radius: 4px;
                        border-left: 3px solid #ff9900;
                    }
                    .chat-input-container {
                        padding: 20px;
                        border-top: 1px solid var(--vscode-panel-border);
                        background: var(--vscode-panel-background);
                    }
                    .input-row {
                        display: flex;
                        gap: 10px;
                        align-items: flex-end;
                    }
                    #chatInput {
                        flex: 1;
                        padding: 12px;
                        background: var(--vscode-input-background);
                        color: var(--vscode-input-foreground);
                        border: 1px solid var(--vscode-input-border);
                        border-radius: 6px;
                        resize: vertical;
                        min-height: 40px;
                        max-height: 120px;
                        font-family: inherit;
                    }
                    #chatInput:focus {
                        outline: none;
                        border-color: var(--vscode-focusBorder);
                    }
                    .button-group {
                        display: flex;
                        gap: 8px;
                    }
                    button {
                        padding: 8px 16px;
                        background: var(--vscode-button-background);
                        color: var(--vscode-button-foreground);
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 0.9em;
                    }
                    button:hover {
                        background: var(--vscode-button-hoverBackground);
                    }
                    button:disabled {
                        opacity: 0.5;
                        cursor: not-allowed;
                    }
                    .timestamp {
                        font-size: 0.75em;
                        opacity: 0.6;
                        margin-bottom: 4px;
                    }
                    .message-content {
                        line-height: 1.5;
                    }
                    .message-content pre {
                        background: var(--vscode-textCodeBlock-background);
                        padding: 8px;
                        border-radius: 4px;
                        overflow-x: auto;
                        margin: 8px 0;
                    }
                    .message-content code {
                        background: var(--vscode-textCodeBlock-background);
                        padding: 2px 4px;
                        border-radius: 2px;
                        font-size: 0.9em;
                    }
                    .empty-state {
                        text-align: center;
                        color: var(--vscode-descriptionForeground);
                        margin-top: 50px;
                    }
                    .empty-state h3 {
                        color: var(--vscode-textLink-foreground);
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>Amazon Q Assistant</h2>
                    <div class="status">AWS Bedrock Integration</div>
                </div>
                
                <div class="chat-container">
                    <div id="chatHistory" class="chat-history">
                        <div class="empty-state">
                            <h3>Welcome to Amazon Q!</h3>
                            <p>Ask me about AWS services, code optimization, best practices, or anything development-related.</p>
                            <p>Try: "How do I optimize this Lambda function?" or "Explain this code"</p>
                        </div>
                    </div>
                    
                    <div class="chat-input-container">
                        <div class="input-row">
                            <textarea id="chatInput" placeholder="Ask Amazon Q about AWS services, code, or best practices..." rows="2"></textarea>
                            <div class="button-group">
                                <button id="sendButton">Send</button>
                                <button id="clearButton">Clear</button>
                            </div>
                        </div>
                    </div>
                </div>

                <script>
                    const vscode = acquireVsCodeApi();
                    const chatInput = document.getElementById('chatInput');
                    const sendButton = document.getElementById('sendButton');
                    const clearButton = document.getElementById('clearButton');
                    const chatHistory = document.getElementById('chatHistory');

                    sendButton.addEventListener('click', sendMessage);
                    clearButton.addEventListener('click', clearHistory);
                    
                    chatInput.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                        }
                    });

                    function sendMessage() {
                        const message = chatInput.value.trim();
                        if (!message) return;

                        // Add user message to chat
                        addMessageToChat('user', message);
                        
                        // Send to extension
                        vscode.postMessage({
                            command: 'sendMessage',
                            text: message
                        });

                        chatInput.value = '';
                        chatInput.style.height = 'auto';
                        
                        // Disable send button temporarily
                        sendButton.disabled = true;
                        sendButton.textContent = 'Sending...';
                        
                        setTimeout(() => {
                            sendButton.disabled = false;
                            sendButton.textContent = 'Send';
                        }, 2000);
                    }

                    function clearHistory() {
                        vscode.postMessage({
                            command: 'clearHistory'
                        });
                    }

                    function addMessageToChat(sender, content) {
                        // Remove empty state if it exists
                        const emptyState = chatHistory.querySelector('.empty-state');
                        if (emptyState) {
                            emptyState.remove();
                        }
                        
                        const messageDiv = document.createElement('div');
                        messageDiv.className = \`chat-message \${sender}-message\`;
                        
                        const timestamp = new Date().toLocaleTimeString();
                        const formattedContent = content
                            .replace(/\\n/g, '<br>')
                            .replace(/```([\\s\\S]*?)```/g, '<pre>$1</pre>')
                            .replace(/`([^`]+)`/g, '<code>$1</code>');
                            
                        messageDiv.innerHTML = \`
                            <div class="timestamp">\${sender === 'user' ? 'You' : 'Amazon Q'} - \${timestamp}</div>
                            <div class="message-content">\${formattedContent}</div>
                        \`;
                        
                        chatHistory.appendChild(messageDiv);
                        chatHistory.scrollTop = chatHistory.scrollHeight;
                    }

                    // Listen for messages from extension
                    window.addEventListener('message', event => {
                        const message = event.data;
                        switch (message.command) {
                            case 'updateHistory':
                                chatHistory.innerHTML = '';
                                if (message.history.length === 0) {
                                    chatHistory.innerHTML = \`
                                        <div class="empty-state">
                                            <h3>Welcome to Amazon Q!</h3>
                                            <p>Ask me about AWS services, code optimization, best practices, or anything development-related.</p>
                                        </div>
                                    \`;
                                } else {
                                    message.history.forEach(item => {
                                        addMessageToChat('user', item.question);
                                        addMessageToChat('ai', item.answer);
                                    });
                                }
                                break;
                        }
                    });

                    // Auto-resize textarea
                    chatInput.addEventListener('input', () => {
                        chatInput.style.height = 'auto';
                        chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
                    });
                </script>
            </body>
            </html>
        `;
    }

    dispose() {
        if (this.outputChannel) {
            this.outputChannel.dispose();
        }
        if (this.statusBarItem) {
            this.statusBarItem.dispose();
        }
        if (this.chatPanel) {
            this.chatPanel.dispose();
        }
    }
}

// Extension activation function
function activate(context) {
    console.log('Amazon Q Extension is now active!');
    
    const extension = new AmazonQExtension(context.ide);
    
    context.subscriptions.push(extension);
    
    return {
        extension: extension
    };
}

function deactivate() {
    console.log('Amazon Q Extension deactivated');
}

module.exports = {
    activate,
    deactivate
};
