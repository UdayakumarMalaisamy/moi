import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'moi_tech.db'));

console.log('Starting database migration...');

// Add new columns to Functions table if they don't exist
const columnsToAdd = [
  'thalaivan_initial TEXT',
  'thalaivan_name TEXT',
  'thalaivan_business TEXT',
  'thalaivi_initial TEXT',
  'thalaivi_name TEXT',
  'thalaivi_business TEXT',
  'hall_name TEXT',
  'village_name TEXT',
  'start_time TEXT',
  'finish_time TEXT'
];

// Check which columns exist
db.all("PRAGMA table_info(Functions)", [], (err, columns) => {
  if (err) {
    console.error('Error checking table structure:', err);
    db.close();
    return;
  }

  const existingColumns = columns.map(col => col.name);
  console.log('Existing columns:', existingColumns);

  // Add missing columns
  let addedCount = 0;
  columnsToAdd.forEach((columnDef) => {
    const columnName = columnDef.split(' ')[0];
    
    if (!existingColumns.includes(columnName)) {
      db.run(`ALTER TABLE Functions ADD COLUMN ${columnDef}`, (err) => {
        if (err) {
          console.error(`Error adding column ${columnName}:`, err);
        } else {
          console.log(`✓ Added column: ${columnName}`);
          addedCount++;
        }
        
        // Close database after last column
        if (addedCount === columnsToAdd.length) {
          console.log('\nMigration completed successfully!');
          db.close();
        }
      });
    } else {
      console.log(`- Column ${columnName} already exists`);
    }
  });

  // If no columns need to be added
  if (addedCount === 0 && columnsToAdd.every(def => existingColumns.includes(def.split(' ')[0]))) {
    console.log('\nAll columns already exist. No migration needed.');
    db.close();
  }
});
