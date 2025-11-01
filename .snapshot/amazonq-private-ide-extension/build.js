const fs = require('fs');
const path = require('path');

// Files to include in the extension package
const filesToCopy = [
    'extension.json',
    'src/extension.js',
    'package.json',
    'README.md',
    'LICENSE'
];

const dirsToCopy = [
    'assets/'
];

console.log('Building Amazon Q Extension...');

// Create dist directory
if (!fs.existsSync('dist')) {
    fs.mkdirSync('dist');
}

// Copy files
filesToCopy.forEach(file => {
    const srcPath = path.join(__dirname, file);
    const destPath = path.join(__dirname, 'dist', file);
    
    if (fs.existsSync(srcPath)) {
        // Ensure destination directory exists
        const destDir = path.dirname(destPath);
        if (!fs.existsSync(destDir)) {
            fs.mkdirSync(destDir, { recursive: true });
        }
        
        fs.copyFileSync(srcPath, destPath);
        console.log(`✓ Copied: ${file}`);
    } else {
        console.log(`⚠ Skipped (not found): ${file}`);
    }
});

// Copy directories
dirsToCopy.forEach(dir => {
    const srcPath = path.join(__dirname, dir);
    const destPath = path.join(__dirname, 'dist', dir);
    
    if (fs.existsSync(srcPath)) {
        fs.cpSync(srcPath, destPath, { recursive: true });
        console.log(`✓ Copied directory: ${dir}`);
    } else {
        console.log(`⚠ Skipped (not found): ${dir}`);
    }
});

// Create .vscodeignore file
const vscodeignore = `node_modules/
*.vsix
dist/
build.js
package.js
test.js
.git/
.gitignore
*.log
.DS_Store
Thumbs.db`;

fs.writeFileSync(path.join(__dirname, 'dist', '.vscodeignore'), vscodeignore);
console.log('✓ Created: .vscodeignore');

console.log('\n🎉 Build complete! Extension ready in dist/ folder');
console.log('\nNext steps:');
console.log('1. Upload the dist/ folder to your IDE marketplace');
console.log('2. Or install locally through your IDE\'s extension manager');
console.log('3. Configure AWS credentials in your IDE settings');
