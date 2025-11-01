class StatusBar {
    constructor(ide) {
        this.ide = ide;
        this.initialize();
    }

    initialize() {
        this.update();
    }

    update() {
        this.updateCursorPosition();
        this.updateLanguage();
        this.updateFileInfo();
    }

    updateCursorPosition() {
        if (!this.ide.editor) return;
        
        const cursor = this.ide.editor.getCursor();
        const el = document.getElementById('cursor-position');
        if (el) {
            el.textContent = `Ln ${cursor.line + 1}, Col ${cursor.ch + 1}`;
        }
    }

    updateLanguage() {
        if (!this.ide.activeTab) return;
        
        const tabData = this.ide.openTabs.get(this.ide.activeTab);
        if (!tabData) return;
        
        const ext = tabData.filePath.split('.').pop();
        const el = document.getElementById('language-mode');
        if (el) {
            el.textContent = this.ide.getLanguageName(ext);
        }
    }

    updateFileInfo() {
        if (!this.ide.activeTab) return;
        
        const tabData = this.ide.openTabs.get(this.ide.activeTab);
        if (!tabData) return;
        
        const el = document.getElementById('file-info');
        if (el) {
            el.textContent = tabData.fileName;
        }
    }
}
