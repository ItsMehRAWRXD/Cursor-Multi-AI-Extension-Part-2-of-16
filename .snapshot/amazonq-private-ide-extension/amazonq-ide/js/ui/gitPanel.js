class GitPanel {
    constructor() {
        this.container = null;
        this.statusView = null;
        this.diffView = null;
        this.historyView = null;
        this.currentFile = null;
    }

    initialize(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.render();
        this.loadStatus();
    }

    render() {
        this.container.innerHTML = `
            <div class="git-panel">
                <div class="git-toolbar">
                    <button id="git-refresh" class="btn-icon" title="Refresh">Refresh</button>
                    <button id="git-commit" class="btn-icon" title="Commit">Commit</button>
                    <button id="git-branches" class="btn-icon" title="Branches">Branches</button>
                    <button id="git-history" class="btn-icon" title="History">History</button>
                </div>
                <div class="git-content">
                    <div id="git-status" class="git-section"></div>
                    <div id="git-diff" class="git-section hidden"></div>
                    <div id="git-history-view" class="git-section hidden"></div>
                </div>
            </div>
        `;

        this.statusView = document.getElementById('git-status');
        this.diffView = document.getElementById('git-diff');
        this.historyView = document.getElementById('git-history-view');

        this.attachEvents();
    }

    attachEvents() {
        document.getElementById('git-refresh')?.addEventListener('click', () => this.loadStatus());
        document.getElementById('git-commit')?.addEventListener('click', () => this.showCommitDialog());
        document.getElementById('git-branches')?.addEventListener('click', () => this.showBranches());
        document.getElementById('git-history')?.addEventListener('click', () => this.showHistory());
    }

    async loadStatus() {
        const response = await fetch('/api/git/status');
        const status = await response.json();
        this.renderStatus(status);
    }

    renderStatus(status) {
        this.statusView.innerHTML = `
            <div class="git-branch">Branch: ${status.branch}</div>
            <div class="git-changes">
                <h4>Changes</h4>
                ${this.renderFileList(status.modified, 'modified')}
                ${this.renderFileList(status.staged, 'staged')}
                ${this.renderFileList(status.conflicts, 'conflict')}
            </div>
        `;
    }

    renderFileList(files, type) {
        if (!files || files.length === 0) return '';
        return `
            <div class="file-list ${type}">
                <h5>${type.toUpperCase()}</h5>
                ${files.map(file => `
                    <div class="file-item" data-file="${file}" data-type="${type}">
                        <span class="file-name">${file}</span>
                        <div class="file-actions">
                            ${type === 'modified' ? '<button class="btn-stage">Stage</button>' : ''}
                            ${type === 'staged' ? '<button class="btn-unstage">Unstage</button>' : ''}
                            ${type === 'conflict' ? '<button class="btn-resolve">Resolve</button>' : ''}
                            <button class="btn-diff">Diff</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    async showDiff(filePath) {
        const response = await fetch(`/api/git/diff/${filePath}`);
        const diff = await response.json();
        
        this.diffView.classList.remove('hidden');
        this.diffView.innerHTML = `
            <div class="diff-header">
                <h4>${diff.file}</h4>
                <span class="diff-stats">+${diff.additions} -${diff.deletions}</span>
            </div>
            <div class="diff-content">
                ${diff.changes.map(change => `
                    <div class="diff-line ${change.type}">
                        <span class="line-number">${change.line || ''}</span>
                        <span class="line-content">${change.content || ''}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    showCommitDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'git-dialog';
        dialog.innerHTML = `
            <div class="dialog-content">
                <h3>Commit Changes</h3>
                <input type="text" id="commit-author" placeholder="Author" value="User">
                <textarea id="commit-message" placeholder="Commit message" rows="4"></textarea>
                <div class="dialog-actions">
                    <button id="commit-confirm" class="btn-primary">Commit</button>
                    <button id="commit-cancel" class="btn-secondary">Cancel</button>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);

        document.getElementById('commit-confirm').addEventListener('click', async () => {
            const message = document.getElementById('commit-message').value;
            const author = document.getElementById('commit-author').value;
            await this.commit(message, author);
            dialog.remove();
        });

        document.getElementById('commit-cancel').addEventListener('click', () => dialog.remove());
    }

    async commit(message, author) {
        const response = await fetch('/api/git/commit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, author })
        });
        const result = await response.json();
        if (result.success) {
            this.loadStatus();
        }
    }

    async showBranches() {
        const response = await fetch('/api/git/branches');
        const data = await response.json();
        
        const dialog = document.createElement('div');
        dialog.className = 'git-dialog';
        dialog.innerHTML = `
            <div class="dialog-content">
                <h3>Branches</h3>
                <div class="branch-list">
                    ${data.branches.map(branch => `
                        <div class="branch-item ${branch.current ? 'current' : ''}">
                            <span>${branch.name}</span>
                            ${!branch.current ? `<button class="btn-switch" data-branch="${branch.name}">Switch</button>` : ''}
                            ${!branch.current ? `<button class="btn-delete" data-branch="${branch.name}">Delete</button>` : ''}
                        </div>
                    `).join('')}
                </div>
                <input type="text" id="new-branch-name" placeholder="New branch name">
                <button id="create-branch" class="btn-primary">Create Branch</button>
                <button id="close-branches" class="btn-secondary">Close</button>
            </div>
        `;
        document.body.appendChild(dialog);

        dialog.querySelectorAll('.btn-switch').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                await this.switchBranch(e.target.dataset.branch);
                dialog.remove();
            });
        });

        dialog.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                await this.deleteBranch(e.target.dataset.branch);
                dialog.remove();
            });
        });

        document.getElementById('create-branch').addEventListener('click', async () => {
            const name = document.getElementById('new-branch-name').value;
            await this.createBranch(name);
            dialog.remove();
        });

        document.getElementById('close-branches').addEventListener('click', () => dialog.remove());
    }

    async createBranch(name) {
        await fetch('/api/git/branch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, action: 'create' })
        });
        this.loadStatus();
    }

    async switchBranch(name) {
        await fetch('/api/git/branch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, action: 'switch' })
        });
        this.loadStatus();
    }

    async deleteBranch(name) {
        await fetch('/api/git/branch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, action: 'delete' })
        });
    }

    async showHistory() {
        const response = await fetch('/api/git/history?limit=50');
        const data = await response.json();
        
        this.historyView.classList.remove('hidden');
        this.historyView.innerHTML = `
            <h4>Commit History</h4>
            <div class="commit-list">
                ${data.commits.map(commit => `
                    <div class="commit-item">
                        <div class="commit-header">
                            <span class="commit-id">${commit.id}</span>
                            <span class="commit-author">${commit.author}</span>
                        </div>
                        <div class="commit-message">${commit.message}</div>
                        <div class="commit-meta">
                            <span class="commit-branch">${commit.branch}</span>
                            <span class="commit-date">${new Date(commit.timestamp).toLocaleString()}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    async stageFile(file) {
        await fetch('/api/git/stage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ file })
        });
        this.loadStatus();
    }

    async unstageFile(file) {
        await fetch('/api/git/unstage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ file })
        });
        this.loadStatus();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = GitPanel;
}
