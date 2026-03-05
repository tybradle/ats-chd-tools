const sqlite3 = require('sqlite3').verbose();

const dbPath = 'C:\\Users\\tybradley\\AppData\\Local\\com.ats.chd-tools\\ats-chd-tools.db';
console.log("Database path:", dbPath);

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  console.log("\n--- Existing Tables ---");
  db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
    if (err) {
      console.error("Error querying tables:", err.message);
    } else {
      const tableNames = rows.map(r => r.name);
      console.log(tableNames.join(", "));
      
      if (tableNames.includes('__tauri_migrations')) {
         console.log("\n--- Migration Status ---");
         db.all("SELECT version, description FROM __tauri_migrations ORDER BY version", (err, mRows) => {
           if (err) console.error(err.message);
           else mRows.forEach(row => console.log(`v${row.version}: ${row.description}`));
         });
      } else {
          console.log("\n[WARNING] __tauri_migrations table not found!");
      }
    }
    
    // Check if table exists manually
    db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='load_calc_projects'", (err, row) => {
        console.log("\nDirect Check 'load_calc_projects':", row ? "EXISTS" : "MISSING");
        db.close();
    });
  });
});
