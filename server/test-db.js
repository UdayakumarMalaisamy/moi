import db from './db.js';

// Check if Deleted_Entries table exists
db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, tables) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Tables in database:', tables);
  }
  
  // Check Deleted_Entries schema
  db.all("PRAGMA table_info(Deleted_Entries)", [], (err, columns) => {
    if (err) {
      console.error('Error checking Deleted_Entries:', err);
    } else {
      console.log('Deleted_Entries columns:', columns);
    }
    
    // Check if there are any deleted entries
    db.all("SELECT * FROM Deleted_Entries", [], (err, rows) => {
      if (err) {
        console.error('Error fetching deleted entries:', err);
      } else {
        console.log('Deleted entries count:', rows.length);
        console.log('Deleted entries:', rows);
      }
      db.close();
    });
  });
});
