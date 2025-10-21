const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'news.db');
console.log('SQLite DB Path:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Successfully connected to SQLite database');
    db.run(`
      CREATE TABLE IF NOT EXISTS articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        url TEXT NOT NULL,
        published_date TEXT NOT NULL,
        imageUrl TEXT
      )
    `, (err) => {
      if (err) {
        console.error('Failed to create table:', err);
      } else {
        console.log('Table created or already exists');
        db.run(`
          ALTER TABLE articles ADD COLUMN imageUrl TEXT
        `, (err) => {
          if (err && !err.message.includes('duplicate column name')) {
            console.error('Failed to add imageUrl column:', err);
          } else {
            console.log('imageUrl column added or already exists');
          }
        });
      }
    });
  }
});

module.exports = db;
