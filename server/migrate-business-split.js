import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new sqlite3.Database(join(__dirname, 'moi_tech.db'));

console.log('Starting business field migration...');

db.serialize(() => {
  // Add new columns to Moi_Entries
  db.run(`ALTER TABLE Moi_Entries ADD COLUMN husband_business TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Error adding husband_business column:', err);
    } else {
      console.log('✓ Added husband_business column to Moi_Entries');
    }
  });

  db.run(`ALTER TABLE Moi_Entries ADD COLUMN wife_business TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Error adding wife_business column:', err);
    } else {
      console.log('✓ Added wife_business column to Moi_Entries');
    }
  });

  // Add new columns to Deleted_Entries
  db.run(`ALTER TABLE Deleted_Entries ADD COLUMN husband_business TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Error adding husband_business column to Deleted_Entries:', err);
    } else {
      console.log('✓ Added husband_business column to Deleted_Entries');
    }
  });

  db.run(`ALTER TABLE Deleted_Entries ADD COLUMN wife_business TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Error adding wife_business column to Deleted_Entries:', err);
    } else {
      console.log('✓ Added wife_business column to Deleted_Entries');
    }
  });

  // Migrate existing data: split business field into husband_business and wife_business
  setTimeout(() => {
    db.all(`SELECT id, business FROM Moi_Entries WHERE business IS NOT NULL AND business != ''`, (err, rows) => {
      if (err) {
        console.error('Error reading entries:', err);
        return;
      }

      console.log(`\nMigrating ${rows.length} entries with business data...`);

      rows.forEach((row) => {
        let husbandBusiness = '';
        let wifeBusiness = '';

        if (row.business) {
          // Split by & or /
          const parts = row.business.split(/\s*[&/]\s*/);
          husbandBusiness = parts[0]?.trim() || '';
          wifeBusiness = parts[1]?.trim() || '';
        }

        db.run(
          `UPDATE Moi_Entries SET husband_business = ?, wife_business = ? WHERE id = ?`,
          [husbandBusiness, wifeBusiness, row.id],
          (err) => {
            if (err) {
              console.error(`Error updating entry ${row.id}:`, err);
            } else {
              console.log(`✓ Migrated entry ${row.id}: "${row.business}" → H:"${husbandBusiness}" W:"${wifeBusiness}"`);
            }
          }
        );
      });

      console.log('\n✓ Migration completed!');
      console.log('\nNote: Old "business" column is kept for backward compatibility.');
      console.log('You can manually drop it later if needed: ALTER TABLE Moi_Entries DROP COLUMN business;');
      
      setTimeout(() => {
        db.close();
      }, 1000);
    });
  }, 500);
});
