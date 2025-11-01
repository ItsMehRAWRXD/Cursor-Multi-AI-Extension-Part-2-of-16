class CodebaseIndexer {
    constructor() {
        this.index = new Map();
        this.symbols = new Map();
    }

    async indexFile(path, content) {
        const tokens = this.tokenize(content);
        const symbols = this.extractSymbols(content);
        
        this.index.set(path, {
            tokens,
            symbols,
            lines: content.split('\n').length,
            size: content.length
        });

        symbols.forEach(symbol => {
            if (!this.symbols.has(symbol.name)) {
                this.symbols.set(symbol.name, []);
            }
            this.symbols.get(symbol.name).push({ path, ...symbol });
        });
    }

    tokenize(content) {
        return content.split(/\s+/).filter(t => t.length > 2);
    }

    extractSymbols(content) {
        const symbols = [];
        const functionRegex = /(?:function|const|let|var)\s+(\w+)\s*[=\(]/g;
        const classRegex = /class\s+(\w+)/g;
        
        let match;
        while ((match = functionRegex.exec(content)) !== null) {
            symbols.push({ name: match[1], type: 'function', line: this.getLineNumber(content, match.index) });
        }
        while ((match = classRegex.exec(content)) !== null) {
            symbols.push({ name: match[1], type: 'class', line: this.getLineNumber(content, match.index) });
        }
        
        return symbols;
    }

    getLineNumber(content, index) {
        return content.substring(0, index).split('\n').length;
    }

    search(query) {
        const results = [];
        for (const [path, data] of this.index) {
            if (data.tokens.some(t => t.includes(query))) {
                results.push({ path, matches: data.symbols.filter(s => s.name.includes(query)) });
            }
        }
        return results;
    }

    findSymbol(name) {
        return this.symbols.get(name) || [];
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CodebaseIndexer;
}
