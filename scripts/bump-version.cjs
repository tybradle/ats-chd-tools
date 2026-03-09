const fs = require('fs');
const path = require('path');

const newVersion = process.argv[2];

if (!newVersion) {
  console.error('Usage: node scripts/bump-version.cjs <new-version>');
  process.exit(1);
}

// Semantic Versioning regex (simple)
if (!/^\d+\.\d+\.\d+$/.test(newVersion)) {
  console.error('Error: Version must be in x.y.z format (e.g., 0.1.2)');
  process.exit(1);
}

const filesToUpdate = [
  { name: 'package.json', path: path.join(__dirname, '../package.json') },
  { name: 'tauri.conf.json', path: path.join(__dirname, '../src-tauri/tauri.conf.json') },
  { name: 'update.json', path: path.join(__dirname, '../update.json') }
];

filesToUpdate.forEach(file => {
  try {
    if (!fs.existsSync(file.path)) {
      console.warn(`Warning: ${file.name} not found at ${file.path}, skipping.`);
      return;
    }

    const content = JSON.parse(fs.readFileSync(file.path, 'utf8'));
    const oldVersion = content.version;
    content.version = newVersion;
    
    fs.writeFileSync(file.path, JSON.stringify(content, null, 2) + '\n');
    console.log(`✅ Updated ${file.name}: ${oldVersion} -> ${newVersion}`);
  } catch (err) {
    console.error(`❌ Error updating ${file.name}:`, err.message);
  }
});

console.log('\nVersion bump complete! Don\'t forget to commit these changes.');
