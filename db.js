const Database = require('better-sqlite3')

const db = new Database('notes.db')

db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL
    )
`)
const count = db.prepare('SELECT COUNT(*) AS total FROM notes').get()
if(count.total === 0 ){
    db.prepare('INSERT INTO notes (title) VALUES (?)').run('Learn express')
}

module.exports = db ;