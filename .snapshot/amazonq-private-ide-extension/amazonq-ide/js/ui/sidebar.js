class Sidebar {
    constructor(ide) {
        this.ide = ide;
        this.initialize();
    }

    initialize() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const tabs = document.querySelectorAll('.sidebar-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchTab(tab.dataset.tab);
            });
        });
    }

    switchTab(tabName) {
        document.querySelectorAll('.sidebar-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === tabName);
        });
        
        document.querySelectorAll('.sidebar-panel').forEach(p => {
            p.classList.toggle('active', p.id === `${tabName}-panel`);
        });
    }

    renderFileTree(files) {
        const container = document.getElementById('file-tree');
        if (!container) return;
        
        container.innerHTML = '';
        files.forEach(file => {
            const el = this.createFileElement(file);
            container.appendChild(el);
        });
    }

    createFileElement(file) {
        const el = document.createElement('div');
        el.className = `file-item ${file.type}`;
        el.dataset.path = file.path;
        
        const icon = file.type === 'directory' ? 'fa-folder' : 'fa-file';
        el.innerHTML = `<i class="fas ${icon}"></i><span>${file.name}</span>`;
        
        el.addEventListener('click', () => {
            if (file.type === 'file') {
                this.ide.fileManager.openFile(file);
            }
        });
        
        return el;
    }
}
