/**
 * Code Analysis System - Hidden Power Feature
 * Comprehensive code analysis with ESLint/Prettier integration, real-time error detection,
 * quality metrics, and security vulnerability scanning
 */

class CodeAnalyzer {
    constructor(ide) {
        this.ide = ide;
        this.analysisResults = {
            errors: [],
            warnings: [],
            info: [],
            quality: {},
            security: [],
            metrics: {}
        };
        this.eslintRules = this.getESLintRules();
        this.prettierOptions = this.getPrettierOptions();
        this.securityPatterns = this.getSecurityPatterns();
        this.qualityMetrics = {
            complexity: 0,
            maintainability: 0,
            readability: 0,
            testability: 0,
            technicalDebt: 0
        };
        
        this.initialize();
    }

    initialize() {
        console.log('Code Analyzer initialized - Hidden power feature activated');
        this.setupAnalysisInterface();
        this.startRealTimeAnalysis();
        this.setupEventListeners();
    }

    setupAnalysisInterface() {
        // Create code analysis panel
        const panel = document.createElement('div');
        panel.id = 'code-analysis-panel';
        panel.className = 'code-analysis-panel hidden';
        
        panel.innerHTML = `
            <div class="analysis-header">
                <h3>Code Analysis Dashboard</h3>
                <button class="close-analysis-panel"><i class="fas fa-times"></i></button>
            </div>
            <div class="analysis-tabs">
                <button class="analysis-tab active" data-tab="overview">Overview</button>
                <button class="analysis-tab" data-tab="errors">Errors</button>
                <button class="analysis-tab" data-tab="quality">Quality</button>
                <button class="analysis-tab" data-tab="security">Security</button>
                <button class="analysis-tab" data-tab="metrics">Metrics</button>
            </div>
            <div class="analysis-content">
                <div class="analysis-tab-content active" id="overview-tab">
                    <div class="analysis-overview">
                        <div class="analysis-stats">
                            <div class="stat-card error">
                                <div class="stat-icon">⚠</div>
                                <div class="stat-info">
                                    <div class="stat-number" id="error-count">0</div>
                                    <div class="stat-label">Errors</div>
                                </div>
                            </div>
                            <div class="stat-card warning">
                                <div class="stat-icon">⚡</div>
                                <div class="stat-info">
                                    <div class="stat-number" id="warning-count">0</div>
                                    <div class="stat-label">Warnings</div>
                                </div>
                            </div>
                            <div class="stat-card quality">
                                <div class="stat-icon">📊</div>
                                <div class="stat-info">
                                    <div class="stat-number" id="quality-score">0</div>
                                    <div class="stat-label">Quality Score</div>
                                </div>
                            </div>
                            <div class="stat-card security">
                                <div class="stat-icon">🔒</div>
                                <div class="stat-info">
                                    <div class="stat-number" id="security-issues">0</div>
                                    <div class="stat-label">Security Issues</div>
                                </div>
                            </div>
                        </div>
                        <div class="analysis-actions">
                            <button class="analysis-btn" id="run-full-analysis">
                                <i class="fas fa-play"></i> Run Full Analysis
                            </button>
                            <button class="analysis-btn" id="fix-auto-fixable">
                                <i class="fas fa-magic"></i> Auto-Fix Issues
                            </button>
                            <button class="analysis-btn" id="export-report">
                                <i class="fas fa-download"></i> Export Report
                            </button>
                        </div>
                    </div>
                </div>
                <div class="analysis-tab-content" id="errors-tab">
                    <div class="analysis-section">
                        <h4>Errors & Warnings</h4>
                        <div class="issues-list" id="issues-list">
                            <!-- Issues will be populated here -->
                        </div>
                    </div>
                </div>
                <div class="analysis-tab-content" id="quality-tab">
                    <div class="analysis-section">
                        <h4>Code Quality Metrics</h4>
                        <div class="quality-metrics" id="quality-metrics">
                            <!-- Quality metrics will be populated here -->
                        </div>
                    </div>
                </div>
                <div class="analysis-tab-content" id="security-tab">
                    <div class="analysis-section">
                        <h4>Security Vulnerabilities</h4>
                        <div class="security-issues" id="security-issues-list">
                            <!-- Security issues will be populated here -->
                        </div>
                    </div>
                </div>
                <div class="analysis-tab-content" id="metrics-tab">
                    <div class="analysis-section">
                        <h4>Detailed Metrics</h4>
                        <div class="detailed-metrics" id="detailed-metrics">
                            <!-- Detailed metrics will be populated here -->
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(panel);
        this.setupAnalysisEventListeners();
    }

    setupAnalysisEventListeners() {
        const panel = document.getElementById('code-analysis-panel');
        
        // Close button
        panel.querySelector('.close-analysis-panel').addEventListener('click', () => {
            this.hideAnalysisPanel();
        });

        // Tab switching
        panel.querySelectorAll('.analysis-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchAnalysisTab(e.target.dataset.tab);
            });
        });

        // Action buttons
        panel.querySelector('#run-full-analysis').addEventListener('click', () => {
            this.runFullAnalysis();
        });

        panel.querySelector('#fix-auto-fixable').addEventListener('click', () => {
            this.fixAutoFixableIssues();
        });

        panel.querySelector('#export-report').addEventListener('click', () => {
            this.exportAnalysisReport();
        });
    }

    setupEventListeners() {
        if (this.ide.editor) {
            // Real-time analysis on code changes
            this.ide.editor.on('change', () => {
                this.scheduleAnalysis();
            });
        }
    }

    startRealTimeAnalysis() {
        // Initial analysis
        this.scheduleAnalysis();
        
        // Set up periodic analysis
        setInterval(() => {
            this.analyzeCurrentCode();
        }, 10000); // Every 10 seconds
    }

    scheduleAnalysis() {
        clearTimeout(this.analysisTimeout);
        this.analysisTimeout = setTimeout(() => {
            this.analyzeCurrentCode();
        }, 2000); // Debounce for 2 seconds
    }

    analyzeCurrentCode() {
        if (!this.ide.editor) return;
        
        const code = this.ide.editor.getValue();
        const language = this.detectLanguage();
        
        if (!code.trim()) return;
        
        // Run all analysis types
        this.analysisResults = {
            errors: this.detectErrors(code, language),
            warnings: this.detectWarnings(code, language),
            info: this.detectInfo(code, language),
            quality: this.analyzeQuality(code, language),
            security: this.scanSecurity(code, language),
            metrics: this.calculateMetrics(code, language)
        };
        
        this.updateAnalysisDisplay();
        this.updateStatusBar();
    }

    detectErrors(code, language) {
        const errors = [];
        const lines = code.split('\n');
        
        // Syntax errors
        try {
            if (language === 'javascript') {
                new Function(code);
            }
        } catch (error) {
            errors.push({
                type: 'syntax',
                severity: 'error',
                message: error.message,
                line: this.extractLineNumber(error.message),
                column: this.extractColumnNumber(error.message),
                rule: 'syntax-error'
            });
        }
        
        // ESLint-style errors
        lines.forEach((line, index) => {
            // Missing semicolons
            if (language === 'javascript' && this.eslintRules.semi && !line.trim().endsWith(';') && 
                line.trim() && !line.trim().endsWith('{') && !line.trim().endsWith('}') && 
                !line.trim().startsWith('//') && !line.trim().startsWith('*')) {
                errors.push({
                    type: 'style',
                    severity: 'error',
                    message: 'Missing semicolon',
                    line: index + 1,
                    column: line.length,
                    rule: 'semi',
                    fixable: true
                });
            }
            
            // Unused variables
            const unusedVarMatch = line.match(/(?:const|let|var)\s+(\w+)/);
            if (unusedVarMatch && !this.isVariableUsed(code, unusedVarMatch[1])) {
                errors.push({
                    type: 'unused',
                    severity: 'warning',
                    message: `'${unusedVarMatch[1]}' is defined but never used`,
                    line: index + 1,
                    column: line.indexOf(unusedVarMatch[1]),
                    rule: 'no-unused-vars',
                    fixable: false
                });
            }
        });
        
        return errors;
    }

    detectWarnings(code, language) {
        const warnings = [];
        const lines = code.split('\n');
        
        lines.forEach((line, index) => {
            // Console.log statements
            if (line.includes('console.log') && !line.trim().startsWith('//')) {
                warnings.push({
                    type: 'console',
                    severity: 'warning',
                    message: 'Console.log statement should be removed in production',
                    line: index + 1,
                    column: line.indexOf('console.log'),
                    rule: 'no-console'
                });
            }
            
            // TODO comments
            if (line.includes('TODO') || line.includes('FIXME') || line.includes('HACK')) {
                warnings.push({
                    type: 'todo',
                    severity: 'info',
                    message: `TODO/FIXME comment: ${line.trim()}`,
                    line: index + 1,
                    column: 0,
                    rule: 'no-todo'
                });
            }
            
            // Long lines
            if (line.length > 100) {
                warnings.push({
                    type: 'length',
                    severity: 'warning',
                    message: `Line too long (${line.length} characters, max 100)`,
                    line: index + 1,
                    column: 100,
                    rule: 'max-len'
                });
            }
        });
        
        return warnings;
    }

    detectInfo(code, language) {
        const info = [];
        const lines = code.split('\n');
        
        lines.forEach((line, index) => {
            // JSDoc comments
            if (line.trim().startsWith('/**')) {
                info.push({
                    type: 'documentation',
                    severity: 'info',
                    message: 'JSDoc comment found',
                    line: index + 1,
                    column: 0,
                    rule: 'valid-jsdoc'
                });
            }
            
            // Complex functions
            if (line.includes('function') && this.calculateFunctionComplexity(code, line) > 10) {
                info.push({
                    type: 'complexity',
                    severity: 'info',
                    message: 'Function complexity is high',
                    line: index + 1,
                    column: 0,
                    rule: 'complexity'
                });
            }
        });
        
        return info;
    }

    analyzeQuality(code, language) {
        const quality = {
            maintainability: this.calculateMaintainabilityIndex(code),
            readability: this.calculateReadabilityIndex(code),
            testability: this.calculateTestabilityIndex(code),
            complexity: this.calculateCyclomaticComplexity(code),
            technicalDebt: this.calculateTechnicalDebt(code)
        };
        
        // Overall quality score (0-100)
        quality.score = Math.round(
            (quality.maintainability + quality.readability + quality.testability) / 3
        );
        
        return quality;
    }

    scanSecurity(code, language) {
        const security = [];
        const lines = code.split('\n');
        
        lines.forEach((line, index) => {
            // Check for security patterns
            this.securityPatterns.forEach(pattern => {
                if (pattern.pattern.test(line)) {
                    security.push({
                        type: 'security',
                        severity: pattern.severity,
                        message: pattern.message,
                        line: index + 1,
                        column: line.indexOf(pattern.pattern.source),
                        rule: pattern.rule,
                        cwe: pattern.cwe,
                        fix: pattern.fix
                    });
                }
            });
        });
        
        return security;
    }

    calculateMetrics(code, language) {
        const metrics = {
            linesOfCode: code.split('\n').length,
            linesOfComments: this.countCommentLines(code),
            functions: this.countFunctions(code),
            classes: this.countClasses(code),
            variables: this.countVariables(code),
            complexity: this.calculateCyclomaticComplexity(code),
            depth: this.calculateNestingDepth(code),
            duplication: this.calculateDuplication(code)
        };
        
        return metrics;
    }

    // Helper methods for analysis
    getESLintRules() {
        return {
            semi: true,
            quotes: 'single',
            indent: 2,
            'no-console': true,
            'no-unused-vars': true,
            'max-len': 100,
            'complexity': 10,
            'no-todo': false
        };
    }

    getPrettierOptions() {
        return {
            semi: true,
            singleQuote: true,
            tabWidth: 2,
            trailingComma: 'es5',
            printWidth: 100,
            bracketSpacing: true,
            arrowParens: 'avoid'
        };
    }

    getSecurityPatterns() {
        return [
            {
                pattern: /eval\s*\(/,
                severity: 'error',
                message: 'Use of eval() is dangerous and should be avoided',
                rule: 'no-eval',
                cwe: 'CWE-95',
                fix: 'Use JSON.parse() or Function constructor instead'
            },
            {
                pattern: /innerHTML\s*=/,
                severity: 'warning',
                message: 'innerHTML can lead to XSS vulnerabilities',
                rule: 'no-innerhtml',
                cwe: 'CWE-79',
                fix: 'Use textContent or createElement instead'
            },
            {
                pattern: /document\.write\s*\(/,
                severity: 'warning',
                message: 'document.write() can cause security issues',
                rule: 'no-document-write',
                cwe: 'CWE-79',
                fix: 'Use DOM manipulation methods instead'
            },
            {
                pattern: /password.*=.*['"]\w+['"]/,
                severity: 'error',
                message: 'Hardcoded password detected',
                rule: 'no-hardcoded-password',
                cwe: 'CWE-798',
                fix: 'Use environment variables or secure configuration'
            },
            {
                pattern: /\.sql.*\+.*\$\{/,
                severity: 'error',
                message: 'SQL injection vulnerability detected',
                rule: 'no-sql-injection',
                cwe: 'CWE-89',
                fix: 'Use parameterized queries or prepared statements'
            },
            {
                pattern: /localStorage\.setItem.*password/,
                severity: 'warning',
                message: 'Sensitive data stored in localStorage',
                rule: 'no-sensitive-storage',
                cwe: 'CWE-312',
                fix: 'Use secure storage or encryption'
            }
        ];
    }

    calculateMaintainabilityIndex(code) {
        const lines = code.split('\n').length;
        const complexity = this.calculateCyclomaticComplexity(code);
        const comments = this.countCommentLines(code);
        
        // Simplified maintainability index (0-100)
        let score = 100;
        score -= Math.min(complexity * 2, 40); // Complexity penalty
        score += Math.min(comments / lines * 50, 20); // Comment bonus
        score -= Math.min(lines / 100, 30); // Size penalty
        
        return Math.max(0, Math.min(100, Math.round(score)));
    }

    calculateReadabilityIndex(code) {
        const lines = code.split('\n');
        let score = 100;
        
        lines.forEach(line => {
            // Long lines penalty
            if (line.length > 100) score -= 2;
            
            // Deep nesting penalty
            const indent = line.match(/^(\s*)/)[1].length;
            if (indent > 20) score -= 3;
            
            // Complex expressions penalty
            if (line.includes('&&') && line.includes('||')) score -= 1;
        });
        
        return Math.max(0, Math.min(100, score));
    }

    calculateTestabilityIndex(code) {
        const functions = this.countFunctions(code);
        const classes = this.countClasses(code);
        const complexity = this.calculateCyclomaticComplexity(code);
        
        let score = 100;
        
        // Functions should be small and simple
        if (functions > 0) {
            const avgComplexity = complexity / functions;
            score -= Math.min(avgComplexity * 5, 40);
        }
        
        // Classes should not be too complex
        if (classes > 0) {
            score -= Math.min(classes * 10, 30);
        }
        
        return Math.max(0, Math.min(100, score));
    }

    calculateCyclomaticComplexity(code) {
        const complexity = (code.match(/if|for|while|switch|catch|\?|&&|\|\|/g) || []).length;
        return complexity + 1; // Base complexity
    }

    calculateTechnicalDebt(code) {
        const lines = code.split('\n').length;
        const complexity = this.calculateCyclomaticComplexity(code);
        const todos = (code.match(/TODO|FIXME|HACK/gi) || []).length;
        
        // Simplified technical debt calculation
        return Math.round((complexity * 0.5 + todos * 2 + lines * 0.1) * 10);
    }

    countFunctions(code) {
        return (code.match(/function\s+\w+|const\s+\w+\s*=\s*(?:async\s+)?\(/g) || []).length;
    }

    countClasses(code) {
        return (code.match(/class\s+\w+/g) || []).length;
    }

    countVariables(code) {
        return (code.match(/(?:const|let|var)\s+\w+/g) || []).length;
    }

    countCommentLines(code) {
        const lines = code.split('\n');
        return lines.filter(line => 
            line.trim().startsWith('//') || 
            line.trim().startsWith('/*') || 
            line.trim().startsWith('*')
        ).length;
    }

    calculateNestingDepth(code) {
        let maxDepth = 0;
        let currentDepth = 0;
        
        for (const char of code) {
            if (char === '{') {
                currentDepth++;
                maxDepth = Math.max(maxDepth, currentDepth);
            } else if (char === '}') {
                currentDepth--;
            }
        }
        
        return maxDepth;
    }

    calculateDuplication(code) {
        // Simplified duplication detection
        const lines = code.split('\n').map(line => line.trim()).filter(line => line.length > 10);
        const uniqueLines = new Set(lines);
        
        return Math.round(((lines.length - uniqueLines.size) / lines.length) * 100);
    }

    calculateFunctionComplexity(code, functionLine) {
        // Simplified function complexity calculation
        const functionStart = code.indexOf(functionLine);
        const functionCode = code.substring(functionStart);
        const functionEnd = functionCode.indexOf('}');
        const funcCode = functionCode.substring(0, functionEnd);
        
        return (funcCode.match(/if|for|while|switch|catch|\?/g) || []).length + 1;
    }

    isVariableUsed(code, variableName) {
        const regex = new RegExp(`\\b${variableName}\\b`, 'g');
        const matches = code.match(regex) || [];
        return matches.length > 1; // More than just the declaration
    }

    extractLineNumber(errorMessage) {
        const match = errorMessage.match(/line (\d+)/);
        return match ? parseInt(match[1]) : 1;
    }

    extractColumnNumber(errorMessage) {
        const match = errorMessage.match(/column (\d+)/);
        return match ? parseInt(match[1]) : 0;
    }

    detectLanguage() {
        if (!this.ide.editor) return 'javascript';
        
        const mode = this.ide.editor.getOption('mode');
        if (typeof mode === 'string') {
            return mode;
        }
        
        return 'javascript';
    }

    // UI Methods
    switchAnalysisTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.analysis-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        
        // Update tab content
        document.querySelectorAll('.analysis-tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });
        
        // Update content based on tab
        switch (tabName) {
            case 'overview':
                this.updateOverviewTab();
                break;
            case 'errors':
                this.updateErrorsTab();
                break;
            case 'quality':
                this.updateQualityTab();
                break;
            case 'security':
                this.updateSecurityTab();
                break;
            case 'metrics':
                this.updateMetricsTab();
                break;
        }
    }

    updateOverviewTab() {
        document.getElementById('error-count').textContent = this.analysisResults.errors.length;
        document.getElementById('warning-count').textContent = this.analysisResults.warnings.length;
        document.getElementById('quality-score').textContent = this.analysisResults.quality.score || 0;
        document.getElementById('security-issues').textContent = this.analysisResults.security.length;
    }

    updateErrorsTab() {
        const container = document.getElementById('issues-list');
        container.innerHTML = '';
        
        const allIssues = [
            ...this.analysisResults.errors.map(issue => ({ ...issue, category: 'error' })),
            ...this.analysisResults.warnings.map(issue => ({ ...issue, category: 'warning' })),
            ...this.analysisResults.info.map(issue => ({ ...issue, category: 'info' }))
        ];
        
        allIssues.forEach(issue => {
            const issueElement = this.createIssueElement(issue);
            container.appendChild(issueElement);
        });
    }

    updateQualityTab() {
        const container = document.getElementById('quality-metrics');
        const quality = this.analysisResults.quality;
        
        container.innerHTML = `
            <div class="quality-grid">
                <div class="quality-item">
                    <div class="quality-label">Maintainability</div>
                    <div class="quality-bar">
                        <div class="quality-fill" style="width: ${quality.maintainability}%"></div>
                    </div>
                    <div class="quality-value">${quality.maintainability}%</div>
                </div>
                <div class="quality-item">
                    <div class="quality-label">Readability</div>
                    <div class="quality-bar">
                        <div class="quality-fill" style="width: ${quality.readability}%"></div>
                    </div>
                    <div class="quality-value">${quality.readability}%</div>
                </div>
                <div class="quality-item">
                    <div class="quality-label">Testability</div>
                    <div class="quality-bar">
                        <div class="quality-fill" style="width: ${quality.testability}%"></div>
                    </div>
                    <div class="quality-value">${quality.testability}%</div>
                </div>
                <div class="quality-item">
                    <div class="quality-label">Technical Debt</div>
                    <div class="quality-bar">
                        <div class="quality-fill debt" style="width: ${Math.min(quality.technicalDebt, 100)}%"></div>
                    </div>
                    <div class="quality-value">${quality.technicalDebt}</div>
                </div>
            </div>
        `;
    }

    updateSecurityTab() {
        const container = document.getElementById('security-issues-list');
        container.innerHTML = '';
        
        if (this.analysisResults.security.length === 0) {
            container.innerHTML = '<div class="no-issues">No security issues found</div>';
            return;
        }
        
        this.analysisResults.security.forEach(issue => {
            const issueElement = this.createSecurityIssueElement(issue);
            container.appendChild(issueElement);
        });
    }

    updateMetricsTab() {
        const container = document.getElementById('detailed-metrics');
        const metrics = this.analysisResults.metrics;
        
        container.innerHTML = `
            <div class="metrics-grid">
                <div class="metric-item">
                    <div class="metric-label">Lines of Code</div>
                    <div class="metric-value">${metrics.linesOfCode}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Lines of Comments</div>
                    <div class="metric-value">${metrics.linesOfComments}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Functions</div>
                    <div class="metric-value">${metrics.functions}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Classes</div>
                    <div class="metric-value">${metrics.classes}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Variables</div>
                    <div class="metric-value">${metrics.variables}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Complexity</div>
                    <div class="metric-value">${metrics.complexity}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Max Nesting Depth</div>
                    <div class="metric-value">${metrics.depth}</div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Duplication %</div>
                    <div class="metric-value">${metrics.duplication}%</div>
                </div>
            </div>
        `;
    }

    createIssueElement(issue) {
        const element = document.createElement('div');
        element.className = `issue-item ${issue.category}`;
        
        element.innerHTML = `
            <div class="issue-header">
                <span class="issue-severity ${issue.severity}">${issue.severity}</span>
                <span class="issue-rule">${issue.rule}</span>
                <span class="issue-location">Line ${issue.line}, Col ${issue.column}</span>
            </div>
            <div class="issue-message">${issue.message}</div>
            ${issue.fixable ? '<div class="issue-fixable">Auto-fixable</div>' : ''}
        `;
        
        element.addEventListener('click', () => {
            this.navigateToIssue(issue);
        });
        
        return element;
    }

    createSecurityIssueElement(issue) {
        const element = document.createElement('div');
        element.className = `security-issue ${issue.severity}`;
        
        element.innerHTML = `
            <div class="security-header">
                <span class="security-severity ${issue.severity}">${issue.severity}</span>
                <span class="security-cwe">CWE-${issue.cwe}</span>
            </div>
            <div class="security-message">${issue.message}</div>
            <div class="security-fix">Fix: ${issue.fix}</div>
            <div class="security-location">Line ${issue.line}, Column ${issue.column}</div>
        `;
        
        return element;
    }

    navigateToIssue(issue) {
        if (this.ide.editor && issue.line) {
            this.ide.editor.setCursor(issue.line - 1, issue.column || 0);
            this.ide.editor.focus();
        }
    }

    updateAnalysisDisplay() {
        this.updateOverviewTab();
    }

    updateStatusBar() {
        // Update status bar with analysis results
        const errorCount = this.analysisResults.errors.length;
        const warningCount = this.analysisResults.warnings.length;
        const securityCount = this.analysisResults.security.length;
        
        // This would update the IDE's status bar
        if (this.ide.statusbar) {
            this.ide.statusbar.updateAnalysisStatus(errorCount, warningCount, securityCount);
        }
    }

    // Public API methods
    runFullAnalysis() {
        this.ide.showInfo('Running full code analysis...');
        this.analyzeCurrentCode();
        this.ide.showSuccess('Code analysis completed');
    }

    fixAutoFixableIssues() {
        const fixableIssues = this.analysisResults.errors.filter(issue => issue.fixable);
        let fixedCount = 0;
        
        fixableIssues.forEach(issue => {
            if (this.applyFix(issue)) {
                fixedCount++;
            }
        });
        
        this.ide.showSuccess(`Fixed ${fixedCount} issues automatically`);
        this.analyzeCurrentCode(); // Re-analyze after fixes
    }

    applyFix(issue) {
        // Apply automatic fixes
        if (issue.rule === 'semi') {
            // Add semicolon
            const line = this.ide.editor.getLine(issue.line - 1);
            this.ide.editor.setLine(issue.line - 1, line + ';');
            return true;
        }
        
        return false;
    }

    exportAnalysisReport() {
        const report = {
            timestamp: new Date().toISOString(),
            file: this.ide.activeTab ? this.ide.activeTab.filePath : 'current-file',
            results: this.analysisResults
        };
        
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `code-analysis-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.ide.showSuccess('Analysis report exported successfully');
    }

    toggleAnalysisPanel() {
        const panel = document.getElementById('code-analysis-panel');
        if (panel.classList.contains('hidden')) {
            this.showAnalysisPanel();
        } else {
            this.hideAnalysisPanel();
        }
    }

    showAnalysisPanel() {
        const panel = document.getElementById('code-analysis-panel');
        panel.classList.remove('hidden');
        this.runFullAnalysis();
    }

    hideAnalysisPanel() {
        const panel = document.getElementById('code-analysis-panel');
        panel.classList.add('hidden');
    }

    // Getters for external access
    getAnalysisResults() {
        return this.analysisResults;
    }

    getQualityScore() {
        return this.analysisResults.quality.score || 0;
    }

    getSecurityIssues() {
        return this.analysisResults.security;
    }

    getErrorCount() {
        return this.analysisResults.errors.length;
    }

    getWarningCount() {
        return this.analysisResults.warnings.length;
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CodeAnalyzer;
}
