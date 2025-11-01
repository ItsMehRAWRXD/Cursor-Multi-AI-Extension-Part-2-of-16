class DebugManager {
    constructor(ide) {
        this.ide = ide;
        this.breakpoints = new Map();
        this.debugSession = null;
        this.isDebugging = false;
    }

    async startDebug(filePath, config = {}) {
        this.isDebugging = true;
        this.debugSession = {
            file: filePath,
            config,
            variables: new Map(),
            callStack: [],
            currentLine: 0
        };

        const response = await fetch('/api/debug/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ file: filePath, config })
        });

        const result = await response.json();
        this.updateDebugUI(result);
        return result;
    }

    async stopDebug() {
        if (!this.isDebugging) return;

        await fetch('/api/debug/stop', { method: 'POST' });
        this.isDebugging = false;
        this.debugSession = null;
        this.clearDebugUI();
    }

    toggleBreakpoint(filePath, line) {
        const key = `${filePath}:${line}`;
        
        if (this.breakpoints.has(key)) {
            this.breakpoints.delete(key);
            this.removeBreakpointMarker(filePath, line);
        } else {
            this.breakpoints.set(key, { filePath, line, enabled: true });
            this.addBreakpointMarker(filePath, line);
        }

        this.syncBreakpoints();
    }

    async syncBreakpoints() {
        const breakpointList = Array.from(this.breakpoints.values());
        
        await fetch('/api/debug/breakpoints', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ breakpoints: breakpointList })
        });
    }

    addBreakpointMarker(filePath, line) {
        const editor = this.ide.editorManager?.getActiveEditor();
        if (!editor) return;

        const decorations = editor.deltaDecorations([], [{
            range: new monaco.Range(line, 1, line, 1),
            options: {
                isWholeLine: true,
                className: 'breakpoint-line',
                glyphMarginClassName: 'breakpoint-glyph'
            }
        }]);

        this.breakpoints.get(`${filePath}:${line}`).decorations = decorations;
    }

    removeBreakpointMarker(filePath, line) {
        const editor = this.ide.editorManager?.getActiveEditor();
        if (!editor) return;

        const breakpoint = this.breakpoints.get(`${filePath}:${line}`);
        if (breakpoint?.decorations) {
            editor.deltaDecorations(breakpoint.decorations, []);
        }
    }

    async stepOver() {
        if (!this.isDebugging) return;

        const response = await fetch('/api/debug/step', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'over' })
        });

        const result = await response.json();
        this.updateDebugUI(result);
    }

    async stepInto() {
        if (!this.isDebugging) return;

        const response = await fetch('/api/debug/step', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'into' })
        });

        const result = await response.json();
        this.updateDebugUI(result);
    }

    async stepOut() {
        if (!this.isDebugging) return;

        const response = await fetch('/api/debug/step', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'out' })
        });

        const result = await response.json();
        this.updateDebugUI(result);
    }

    async continue() {
        if (!this.isDebugging) return;

        const response = await fetch('/api/debug/continue', { method: 'POST' });
        const result = await response.json();
        this.updateDebugUI(result);
    }

    updateDebugUI(debugInfo) {
        this.updateVariables(debugInfo.variables);
        this.updateCallStack(debugInfo.callStack);
        this.highlightCurrentLine(debugInfo.currentLine);
    }

    updateVariables(variables) {
        const container = document.getElementById('debug-variables');
        if (!container) return;

        container.innerHTML = variables.map(v => `
            <div class="variable-item">
                <span class="variable-name">${v.name}</span>
                <span class="variable-value">${v.value}</span>
            </div>
        `).join('');
    }

    updateCallStack(callStack) {
        const container = document.getElementById('debug-callstack');
        if (!container) return;

        container.innerHTML = callStack.map((frame, index) => `
            <div class="callstack-frame" data-index="${index}">
                <span class="frame-function">${frame.function}</span>
                <span class="frame-location">${frame.file}:${frame.line}</span>
            </div>
        `).join('');
    }

    highlightCurrentLine(line) {
        const editor = this.ide.editorManager?.getActiveEditor();
        if (!editor) return;

        editor.deltaDecorations([], [{
            range: new monaco.Range(line, 1, line, 1),
            options: {
                isWholeLine: true,
                className: 'current-debug-line'
            }
        }]);
    }

    clearDebugUI() {
        const variables = document.getElementById('debug-variables');
        const callStack = document.getElementById('debug-callstack');
        
        if (variables) variables.innerHTML = '';
        if (callStack) callStack.innerHTML = '';
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DebugManager;
}
