class TerminalPanel {
    constructor(terminalManager) {
        this.terminalManager = terminalManager;
        this.setupUI();
    }

    setupUI() {
        const container = document.getElementById('terminal-container');
        if (!container) return;

        const toolbar = document.createElement('div');
        toolbar.className = 'terminal-toolbar';
        toolbar.innerHTML = `
            <button onclick="terminalPanel.newTerminal()">New Terminal</button>
            <button onclick="terminalPanel.splitTerminal()">Split Terminal</button>
            <select id="shell-select" onchange="terminalPanel.changeShell(this.value)">
                <option value="powershell">PowerShell</option>
                <option value="cmd">CMD</option>
                <option value="bash">Bash</option>
                <option value="zsh">Zsh</option>
            </select>
        `;

        container.insertBefore(toolbar, container.firstChild);
    }

    newTerminal() {
        const shell = document.getElementById('shell-select').value;
        this.terminalManager.createTerminal(shell);
    }

    splitTerminal() {
        this.terminalManager.splitTerminal();
    }

    changeShell(shell) {
        this.terminalManager.changeShell(shell);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = TerminalPanel;
}
