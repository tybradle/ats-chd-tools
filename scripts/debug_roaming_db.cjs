const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(process.env.APPDATA, 'com.ats.chd-tools', 'ats-chd-tools.db');
console.log("Inspecting database at:", dbPath);

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  console.log("\n--- Migration Status ---");
  db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
    if (err) {
      console.error("Error listing tables:", err.message);
      return;
    }
    const tableNames = tables.map(t => t.name);
    console.log("Tables found:", tableNames.join(", "));

    if (tableNames.includes('__tauri_migrations')) {
      db.all("SELECT version, description FROM __tauri_migrations ORDER BY version", (err, rows) => {
        if (err) console.error(err.message);
        else rows.forEach(row => console.log(`v${row.version}: ${row.description}`));
      });
    } else {
      console.log("No migration tracker table found. This database might be empty or migrations failed.");
    }
    
    db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='load_calc_projects'", (err, row) => {
        console.log("\nTable 'load_calc_projects':", row ? "EXISTS" : "MISSING");
        db.close();
    });
  });
});
