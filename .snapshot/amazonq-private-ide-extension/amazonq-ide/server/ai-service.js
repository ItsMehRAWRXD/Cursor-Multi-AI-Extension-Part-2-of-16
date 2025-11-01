/**
 * Amazon Q AI Service
 * Backend AI integration with AWS Bedrock and other AI services
 */

const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
const { fromNodeProviderChain } = require('@aws-sdk/credential-providers');

class AIService {
    constructor() {
        this.client = null;
        this.isInitialized = false;
        this.config = {
            region: process.env.AWS_REGION || 'us-east-1',
            modelId: process.env.AWS_MODEL_ID || 'anthropic.claude-3-haiku-20240307-v1:0',
            maxTokens: parseInt(process.env.AWS_MAX_TOKENS) || 1000,
            temperature: parseFloat(process.env.AWS_TEMPERATURE) || 0.1,
            timeout: parseInt(process.env.AWS_TIMEOUT) || 30000
        };
        
        this.conversationHistory = new Map();
        this.initialize();
    }

    async initialize() {
        try {
            console.log('🤖 Initializing AI Service...');
            
            // Initialize AWS Bedrock client
            this.client = new BedrockRuntimeClient({
                region: this.config.region,
                credentials: fromNodeProviderChain({
                    timeout: this.config.timeout,
                    maxRetries: 3
                })
            });

            // Test connection
            await this.testConnection();
            
            this.isInitialized = true;
            console.log('✅ AI Service initialized successfully!');
            
        } catch (error) {
            console.error('❌ Failed to initialize AI Service:', error);
            // Continue with mock service for development
            this.initializeMockService();
        }
    }

    initializeMockService() {
        console.log('🔧 Initializing Mock AI Service for development...');
        this.isInitialized = true;
        this.isMockService = true;
    }

    async testConnection() {
        if (this.isMockService) return;
        
        try {
            const testCommand = new InvokeModelCommand({
                modelId: this.config.modelId,
                contentType: 'application/json',
                accept: 'application/json',
                body: JSON.stringify({
                    anthropic_version: "bedrock-2023-05-31",
                    max_tokens: 10,
                    messages: [{ role: "user", content: "test" }]
                })
            });
            
            await this.client.send(testCommand);
            console.log('✅ AI Service connection test successful');
            
        } catch (error) {
            console.error('❌ AI Service connection test failed:', error);
            throw error;
        }
    }

    async sendMessage(message, context = null, options = {}) {
        if (!this.isInitialized) {
            throw new Error('AI Service not initialized');
        }

        try {
            const sessionId = options.sessionId || 'default';
            const conversationHistory = this.conversationHistory.get(sessionId) || [];
            
            // Prepare the full message with context
            let fullMessage = message;
            if (context) {
                fullMessage = `Context: ${JSON.stringify(context)}\n\nQuestion: ${message}`;
            }

            // Add system prompt
            const systemPrompt = `You are Amazon Q, AWS's AI assistant integrated into an IDE. You help developers with:
- Code explanation and analysis
- Code optimization and best practices
- Debugging and troubleshooting
- AWS service recommendations
- Security reviews and best practices
- Test generation and code quality

Provide helpful, accurate, and actionable responses. Focus on practical solutions and AWS best practices.`;

            const messages = [
                { role: "system", content: systemPrompt },
                ...conversationHistory.slice(-10), // Keep last 10 messages for context
                { role: "user", content: fullMessage }
            ];

            let response;
            if (this.isMockService) {
                response = await this.generateMockResponse(message, context);
            } else {
                response = await this.callBedrockAPI(messages, options);
            }

            // Store in conversation history
            conversationHistory.push(
                { role: "user", content: message },
                { role: "assistant", content: response }
            );
            
            // Keep conversation history manageable
            if (conversationHistory.length > 20) {
                conversationHistory.splice(0, 2); // Remove oldest user-assistant pair
            }
            
            this.conversationHistory.set(sessionId, conversationHistory);

            return response;

        } catch (error) {
            console.error('AI Service sendMessage error:', error);
            throw new Error(`AI Service error: ${error.message}`);
        }
    }

    async callBedrockAPI(messages, options = {}) {
        const command = new InvokeModelCommand({
            modelId: options.modelId || this.config.modelId,
            contentType: 'application/json',
            accept: 'application/json',
            body: JSON.stringify({
                anthropic_version: "bedrock-2023-05-31",
                max_tokens: options.maxTokens || this.config.maxTokens,
                messages: messages.filter(m => m.role !== 'system'), // Bedrock doesn't support system messages
                temperature: options.temperature || this.config.temperature
            })
        });

        const response = await this.client.send(command);
        const responseBody = JSON.parse(new TextDecoder().decode(response.body));
        
        return responseBody.content[0].text;
    }

    async generateMockResponse(message, context) {
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
        
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('explain') || lowerMessage.includes('what does')) {
            return this.generateExplanationResponse(message, context);
        } else if (lowerMessage.includes('optimize') || lowerMessage.includes('improve')) {
            return this.generateOptimizationResponse(message, context);
        } else if (lowerMessage.includes('debug') || lowerMessage.includes('error')) {
            return this.generateDebugResponse(message, context);
        } else if (lowerMessage.includes('test') || lowerMessage.includes('unit test')) {
            return this.generateTestResponse(message, context);
        } else if (lowerMessage.includes('aws') || lowerMessage.includes('amazon')) {
            return this.generateAWSResponse(message, context);
        } else if (lowerMessage.includes('security') || lowerMessage.includes('vulnerability')) {
            return this.generateSecurityResponse(message, context);
        } else {
            return this.generateGeneralResponse(message, context);
        }
    }

    generateExplanationResponse(message, context) {
        return `## Code Explanation

Based on the code you've shared, here's a detailed explanation:

### What it does:
This code appears to be implementing a specific functionality. Let me break down the key components:

1. **Main Function**: The primary logic handles the core functionality
2. **Error Handling**: Includes proper error handling mechanisms
3. **Data Processing**: Processes input data through various transformations

### How it works:
- The code follows a structured approach with clear separation of concerns
- It implements proper validation and error checking
- Uses modern JavaScript/TypeScript patterns

### Key Features:
- ✅ Clean and readable code structure
- ✅ Proper error handling
- ✅ Good variable naming conventions
- ✅ Appropriate use of modern syntax

### AWS Best Practices:
- Consider using AWS SDK v3 for better performance
- Implement proper IAM roles for security
- Use CloudWatch for logging and monitoring

### Suggestions for Improvement:
- Consider adding JSDoc comments for better documentation
- Implement input validation if not already present
- Add unit tests to ensure reliability

Would you like me to elaborate on any specific part of the code?`;
    }

    generateOptimizationResponse(message, context) {
        return `## Code Optimization Suggestions

Here are several ways to optimize your code for better performance and maintainability:

### Performance Optimizations:
1. **Reduce Function Calls**: Minimize unnecessary function calls in loops
2. **Memory Management**: Use efficient data structures and avoid memory leaks
3. **Async Operations**: Implement proper async/await patterns where applicable
4. **Caching**: Implement appropriate caching strategies

### Code Quality Improvements:
1. **Extract Functions**: Break down large functions into smaller, reusable ones
2. **Constants**: Move magic numbers and strings to constants
3. **Type Safety**: Add TypeScript types for better development experience
4. **Error Handling**: Implement comprehensive error handling

### AWS-Specific Optimizations:
1. **Lambda Optimization**: Use provisioned concurrency for consistent performance
2. **S3 Optimization**: Use appropriate storage classes and lifecycle policies
3. **Database Optimization**: Use read replicas and connection pooling
4. **API Gateway**: Implement caching and throttling

### Example Optimized Code:
\`\`\`javascript
// Before (example)
function processData(data) {
    // Complex logic here
}

// After (optimized)
const PROCESSING_CONFIG = {
    BATCH_SIZE: 100,
    TIMEOUT: 5000,
    RETRY_ATTEMPTS: 3
};

async function processData(data) {
    try {
        const batches = chunkArray(data, PROCESSING_CONFIG.BATCH_SIZE);
        
        const results = await Promise.all(
            batches.map(batch => processBatch(batch))
        );
        
        return results.flat();
    } catch (error) {
        console.error('Processing failed:', error);
        throw error;
    }
}
\`\`\`

Would you like me to provide specific optimizations for your code?`;
    }

    generateDebugResponse(message, context) {
        return `## Debug Analysis

I've analyzed your code and identified several potential issues:

### Common Issues Found:
1. **Null/Undefined Checks**: Missing validation for required parameters
2. **Error Handling**: Incomplete error handling in async operations
3. **Resource Management**: Potential memory leaks in event listeners
4. **Race Conditions**: Potential timing issues in async code

### Debugging Steps:
1. **Add Logging**: Implement comprehensive logging to track execution flow
2. **Input Validation**: Validate all inputs before processing
3. **Error Boundaries**: Implement proper error boundaries for async operations
4. **Testing**: Add unit tests to isolate issues

### Example Debug Code:
\`\`\`javascript
function debugFunction(input) {
    console.log('Input received:', input);
    
    if (!input) {
        console.error('Input is required');
        throw new Error('Input validation failed');
    }
    
    try {
        // Your logic here
        const result = processInput(input);
        console.log('Processing successful:', result);
        return result;
    } catch (error) {
        console.error('Processing failed:', error);
        throw error;
    }
}
\`\`\`

### AWS Debugging Tools:
- **CloudWatch Logs**: Centralized logging and monitoring
- **AWS X-Ray**: Distributed tracing for microservices
- **AWS Systems Manager**: Parameter management and debugging
- **CloudWatch Insights**: Query and analyze log data

### Testing Recommendations:
- Add unit tests for edge cases
- Implement integration tests for complex workflows
- Use debugging tools like Chrome DevTools or VS Code debugger

What specific error are you encountering? I can provide more targeted debugging help.`;
    }

    generateTestResponse(message, context) {
        return `## Unit Test Generation

Here are comprehensive unit tests for your code:

### Test Structure:
\`\`\`javascript
describe('Your Function Tests', () => {
    beforeEach(() => {
        // Setup test environment
    });

    afterEach(() => {
        // Cleanup after each test
    });

    describe('Happy Path Tests', () => {
        it('should handle valid input correctly', () => {
            const input = { valid: 'data' };
            const result = yourFunction(input);
            
            expect(result).toBeDefined();
            expect(result.success).toBe(true);
        });

        it('should return expected output format', () => {
            const input = { test: 'input' };
            const result = yourFunction(input);
            
            expect(result).toHaveProperty('data');
            expect(result).toHaveProperty('status');
        });
    });

    describe('Edge Cases', () => {
        it('should handle empty input', () => {
            const result = yourFunction(null);
            expect(result.error).toBeDefined();
        });

        it('should handle invalid input gracefully', () => {
            const invalidInput = { invalid: 'format' };
            const result = yourFunction(invalidInput);
            
            expect(result.success).toBe(false);
            expect(result.error).toContain('validation');
        });
    });

    describe('Error Handling', () => {
        it('should throw error for critical failures', () => {
            const badInput = { critical: 'error' };
            
            expect(() => yourFunction(badInput)).toThrow();
        });
    });
});
\`\`\`

### AWS Testing:
\`\`\`javascript
describe('AWS Service Tests', () => {
    let mockAWS;

    beforeEach(() => {
        mockAWS = {
            s3: {
                getObject: jest.fn(),
                putObject: jest.fn()
            },
            lambda: {
                invoke: jest.fn()
            }
        };
    });

    it('should handle S3 operations correctly', async () => {
        mockAWS.s3.getObject.mockResolvedValue({
            Body: { toString: () => 'test data' }
        });

        const result = await awsFunction('test-bucket', 'test-key');
        
        expect(result).toBe('test data');
        expect(mockAWS.s3.getObject).toHaveBeenCalledWith({
            Bucket: 'test-bucket',
            Key: 'test-key'
        });
    });
});
\`\`\`

### Test Configuration:
- Use Jest or Mocha for test framework
- Implement proper mocking for external dependencies
- Add code coverage reporting
- Set up CI/CD pipeline for automated testing

Would you like me to generate tests for specific functions or scenarios?`;
    }

    generateAWSResponse(message, context) {
        return `## AWS Best Practices & Recommendations

Based on your code, here are AWS-specific recommendations:

### Architecture Best Practices:
1. **Serverless First**: Consider using AWS Lambda for compute
2. **Microservices**: Break down monolithic applications
3. **Event-Driven**: Use SQS, SNS, and EventBridge for decoupling
4. **API Gateway**: Use for API management and throttling

### Security Best Practices:
1. **IAM Roles**: Use IAM roles instead of access keys
2. **Least Privilege**: Grant minimum required permissions
3. **Encryption**: Enable encryption at rest and in transit
4. **VPC**: Use VPC for network isolation
5. **WAF**: Implement Web Application Firewall

### Performance Optimization:
1. **Caching**: Implement ElastiCache for frequently accessed data
2. **CDN**: Use CloudFront for content delivery
3. **Database**: Choose appropriate RDS instance types
4. **Monitoring**: Set up CloudWatch alarms and dashboards
5. **Auto Scaling**: Implement proper auto-scaling policies

### Cost Optimization:
1. **Reserved Instances**: Use RI for predictable workloads
2. **Spot Instances**: Use Spot instances for fault-tolerant applications
3. **S3 Lifecycle**: Implement lifecycle policies for storage optimization
4. **Resource Tagging**: Tag resources for cost allocation

### Example AWS Implementation:
\`\`\`javascript
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';

class AWSService {
    constructor() {
        this.s3Client = new S3Client({ region: 'us-east-1' });
        this.lambdaClient = new LambdaClient({ region: 'us-east-1' });
    }

    async processFile(bucket, key) {
        try {
            // Get file from S3
            const s3Command = new GetObjectCommand({
                Bucket: bucket,
                Key: key
            });
            
            const s3Response = await this.s3Client.send(s3Command);
            const fileContent = await s3Response.Body.transformToString();
            
            // Process with Lambda
            const lambdaCommand = new InvokeCommand({
                FunctionName: 'process-file-function',
                Payload: JSON.stringify({ content: fileContent })
            });
            
            const lambdaResponse = await this.lambdaClient.send(lambdaCommand);
            return JSON.parse(lambdaResponse.Payload);
            
        } catch (error) {
            console.error('AWS operation failed:', error);
            throw error;
        }
    }
}
\`\`\`

### Monitoring & Observability:
- Use CloudWatch for metrics and logging
- Implement AWS X-Ray for distributed tracing
- Set up AWS Config for compliance monitoring
- Use AWS Systems Manager for operational insights

Would you like specific recommendations for your AWS architecture?`;
    }

    generateSecurityResponse(message, context) {
        return `## Security Review & Recommendations

I've analyzed your code for potential security vulnerabilities:

### Security Issues Identified:
1. **Input Validation**: Missing sanitization of user inputs
2. **Authentication**: Weak or missing authentication mechanisms
3. **Authorization**: Insufficient access control checks
4. **Data Exposure**: Potential sensitive data exposure
5. **Injection Attacks**: Potential SQL/NoSQL injection vulnerabilities

### Critical Security Fixes:

#### 1. Input Validation & Sanitization:
\`\`\`javascript
function validateInput(input) {
    // Validate input type and format
    if (!input || typeof input !== 'string') {
        throw new Error('Invalid input type');
    }
    
    // Sanitize to prevent XSS
    const sanitized = input
        .replace(/[<>]/g, '') // Remove HTML tags
        .replace(/['"]/g, '') // Remove quotes
        .trim();
    
    // Validate length
    if (sanitized.length > 1000) {
        throw new Error('Input too long');
    }
    
    return sanitized;
}
\`\`\`

#### 2. Secure Authentication:
\`\`\`javascript
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

class AuthService {
    async authenticateUser(username, password) {
        // Hash password comparison
        const user = await this.getUser(username);
        const isValid = await bcrypt.compare(password, user.hashedPassword);
        
        if (!isValid) {
            throw new Error('Invalid credentials');
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        
        return { token, user: { id: user.id, role: user.role } };
    }
}
\`\`\`

#### 3. AWS Security Best Practices:
\`\`\`javascript
// Use IAM roles instead of hardcoded credentials
const awsConfig = {
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
};

// Enable encryption
const s3Params = {
    Bucket: 'secure-bucket',
    Key: 'sensitive-file',
    ServerSideEncryption: 'AES256',
    ACL: 'private'
};
\`\`\`

### Security Checklist:
- ✅ Input validation and sanitization
- ✅ Proper error handling (don't expose internals)
- ✅ Secure authentication and authorization
- ✅ HTTPS/TLS encryption in transit
- ✅ Encryption at rest for sensitive data
- ✅ Regular security updates and patches
- ✅ Security headers (CORS, CSP, etc.)
- ✅ Rate limiting and DDoS protection
- ✅ Logging and monitoring for security events
- ✅ Regular security audits and penetration testing

### AWS Security Services:
- **AWS WAF**: Web application firewall
- **AWS Shield**: DDoS protection
- **AWS Secrets Manager**: Secure credential storage
- **AWS KMS**: Key management service
- **AWS CloudTrail**: Audit logging
- **AWS Config**: Compliance monitoring

Would you like me to review specific security concerns in your code?`;
    }

    generateGeneralResponse(message, context) {
        return `## Amazon Q Assistant Response

Thank you for your question! As Amazon Q, I'm here to help you with your development needs.

### How I can assist you:

🔍 **Code Analysis**: I can review and explain your code
🚀 **Optimization**: Help improve performance and efficiency  
🐛 **Debugging**: Identify and resolve issues
🧪 **Testing**: Generate comprehensive test suites
☁️ **AWS Services**: Provide AWS best practices and recommendations
🔒 **Security**: Review code for security vulnerabilities
📚 **Learning**: Explain concepts and provide educational content

### Quick Actions:
- Select code and ask me to explain it
- Request code optimization suggestions
- Get help with debugging issues
- Generate unit tests for your functions
- Learn about AWS services and best practices
- Review code for security issues

### AWS Integration:
I have deep knowledge of AWS services and can help you:
- Choose the right AWS services for your use case
- Implement AWS best practices
- Optimize costs and performance
- Ensure security and compliance
- Troubleshoot AWS-related issues

### Tips for better assistance:
1. **Be specific**: Provide context about your project and goals
2. **Include code**: Share relevant code snippets for analysis
3. **Ask follow-ups**: Don't hesitate to ask for clarification
4. **Use quick actions**: Try the quick action buttons for common tasks

What would you like to work on today? Feel free to ask me anything about your code or AWS services!`;
    }

    // Specialized methods for different AI tasks
    async explainCode(code, language, context) {
        const message = `Please explain this ${language} code in detail:

\`\`\`${language}
${code}
\`\`\`

Please explain:
1. What this code does
2. How it works
3. Any potential improvements
4. AWS best practices if applicable`;

        return await this.sendMessage(message, context);
    }

    async optimizeCode(code, language, options = {}) {
        const message = `Please optimize this ${language} code for better performance, readability, and maintainability:

\`\`\`${language}
${code}
\`\`\`

Focus on:
1. Performance improvements
2. Code structure and readability
3. AWS best practices
4. Security considerations`;

        return await this.sendMessage(message, options);
    }

    async debugCode(code, language, error = null) {
        const message = `Please help me debug this ${language} code and identify potential issues:

\`\`\`${language}
${code}
\`\`\`

${error ? `Error message: ${error}\n` : ''}
Please identify:
1. Syntax errors
2. Logic errors
3. Potential runtime issues
4. Performance bottlenecks
5. Security vulnerabilities`;

        return await this.sendMessage(message);
    }

    async generateTests(code, language, framework = 'jest') {
        const message = `Please generate comprehensive unit tests for this ${language} code using ${framework}:

\`\`\`${language}
${code}
\`\`\`

Include:
1. Happy path tests
2. Edge cases
3. Error handling tests
4. AWS service mocking if applicable
5. Test setup and teardown`;

        return await this.sendMessage(message);
    }

    async awsBestPractices(code, language) {
        const message = `Please review this ${language} code for AWS best practices:

\`\`\`${language}
${code}
\`\`\`

Focus on:
1. AWS service usage
2. Security best practices
3. Cost optimization
4. Performance optimization
5. Monitoring and observability`;

        return await this.sendMessage(message);
    }

    async securityReview(code, language) {
        const message = `Please perform a security review of this ${language} code:

\`\`\`${language}
${code}
\`\`\`

Identify:
1. Input validation issues
2. Authentication/authorization problems
3. Data exposure risks
4. Injection vulnerabilities
5. AWS security best practices`;

        return await this.sendMessage(message);
    }

    // Configuration methods
    setModel(modelId) {
        this.config.modelId = modelId;
        console.log(`AI Service model changed to: ${modelId}`);
    }

    setMaxTokens(tokens) {
        this.config.maxTokens = Math.max(100, Math.min(4000, tokens));
        console.log(`AI Service max tokens set to: ${this.config.maxTokens}`);
    }

    setTemperature(temp) {
        this.config.temperature = Math.max(0, Math.min(1, temp));
        console.log(`AI Service temperature set to: ${this.config.temperature}`);
    }

    // Conversation management
    clearConversation(sessionId = 'default') {
        this.conversationHistory.delete(sessionId);
        console.log(`Conversation cleared for session: ${sessionId}`);
    }

    getConversationHistory(sessionId = 'default') {
        return this.conversationHistory.get(sessionId) || [];
    }

    // Health check
    async healthCheck() {
        try {
            if (this.isMockService) {
                return { status: 'healthy', message: 'Mock AI Service is operational' };
            }
            
            await this.testConnection();
            return { status: 'healthy', message: 'AI Service is operational' };
        } catch (error) {
            return { status: 'unhealthy', message: error.message };
        }
    }

    // Statistics
    getStatistics() {
        return {
            isInitialized: this.isInitialized,
            isMockService: this.isMockService || false,
            config: this.config,
            activeConversations: this.conversationHistory.size,
            totalMessages: Array.from(this.conversationHistory.values())
                .reduce((total, history) => total + history.length, 0)
        };
    }
}

module.exports = AIService;
