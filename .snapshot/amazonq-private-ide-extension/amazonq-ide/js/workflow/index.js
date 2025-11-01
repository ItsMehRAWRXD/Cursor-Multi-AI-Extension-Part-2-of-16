class WorkflowManager {
    constructor(ide) {
        this.ide = ide;
        this.tools = {};
    }

    async init() {
        const VersionControl = require('./versionControl');
        const TaskRunner = require('./taskRunner');
        const SnippetManager = require('./snippetManager');
        const RefactorTools = require('./refactorTools');
        const Linter = require('./linter');
        const TestRunner = require('./testRunner');
        const BuildSystem = require('./buildSystem');
        const DependencyManager = require('./dependencyManager');

        this.tools.versionControl = new VersionControl(this.ide);
        this.tools.taskRunner = new TaskRunner(this.ide);
        this.tools.snippetManager = new SnippetManager(this.ide);
        this.tools.refactorTools = new RefactorTools(this.ide);
        this.tools.linter = new Linter(this.ide);
        this.tools.testRunner = new TestRunner(this.ide);
        this.tools.buildSystem = new BuildSystem(this.ide);
        this.tools.dependencyManager = new DependencyManager(this.ide);

        await Promise.all([
            this.tools.versionControl.init(),
            this.tools.taskRunner.init(),
            this.tools.dependencyManager.loadDependencies(),
            this.tools.testRunner.discoverTests()
        ]);

        this.registerCommands();
    }

    registerCommands() {
        const commands = {
            'git.commit': () => this.tools.versionControl.commit(prompt('Commit message:')),
            'task.run': () => this.tools.taskRunner.showAddTask(),
            'refactor.extract': () => this.tools.refactorTools.extractMethod(this.ide.editorManager.getSelection()),
            'lint.fix': () => this.tools.linter.autoFix(),
            'test.run': () => this.tools.testRunner.runTests(),
            'build.start': () => this.tools.buildSystem.build(),
            'deps.check': () => this.tools.dependencyManager.checkOutdated()
        };

        Object.entries(commands).forEach(([id, handler]) => {
            this.ide.commandPalette?.registerCommand(id, handler);
        });
    }

    getTool(name) {
        return this.tools[name];
    }
}

if (typeof module !== 'undefined') module.exports = WorkflowManager;
