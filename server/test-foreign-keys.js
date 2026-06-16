import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'moi_tech.db'));

console.log('Testing Foreign Key Constraints...\n');

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON', (err) => {
  if (err) {
    console.error('Error enabling foreign keys:', err);
    return;
  }
  
  console.log('✓ Foreign keys enabled');
  
  // Check if foreign keys are enabled
  db.get('PRAGMA foreign_keys', (err, row) => {
    if (err) {
      console.error('Error checking foreign keys:', err);
      return;
    }
    
    console.log('Foreign keys status:', row);
    
    // Get all functions
    db.all('SELECT id, function_name FROM Functions LIMIT 5', (err, functions) => {
      if (err) {
        console.error('Error getting functions:', err);
        return;
      }
      
      console.log('\nFunctions in database:');
      functions.forEach(f => {
        console.log(`  - ID: ${f.id}, Name: ${f.function_name}`);
      });
      
      // For each function, count entries
      if (functions.length > 0) {
        console.log('\nEntry counts per function:');
        let completed = 0;
        
        functions.forEach(func => {
          db.get('SELECT COUNT(*) as count FROM Moi_Entries WHERE function_id = ?', [func.id], (err, row) => {
            if (err) {
              console.error(`Error counting entries for function ${func.id}:`, err);
            } else {
              console.log(`  - Function ${func.id} (${func.function_name}): ${row.count} entries`);
            }
            
            completed++;
            if (completed === functions.length) {
              console.log('\n✓ Test complete');
              db.close();
            }
          });
        });
      } else {
        console.log('\nNo functions found in database');
        db.close();
      }
    });
  });
});
