const express = require('express')
const db = require('./db');
const app = express() 
const PORT = 3000

function parseNoteId(rawId) {
  if (!/^\d+$/.test(rawId)) {
    return null;
  }

  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function normalizeTitle(title) {
  if (typeof title !== 'string') {
    return null;
  }

  const trimmed = title.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function escapeLike(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}


app.use(express.json())

// let notes = [
//     {id: 1 , title: 'Learn Express routing'}
// ]

app.get('/health', (req, res) => {
    res.json( {status : 'ok'})
})
// // GET => READ 
// app.get('/notes', (req, res) => {
//     res.json(notes)
// })
// // POST CREATE
// app.post('/notes', (req, res) => {  
//     const {title} = req.body

//     if (!title) {
//         return res.status(400).json({ error : 'title is required'}) // 400 => bad request
//     }
//     const newNote = {
//         id: notes.length + 1, title
//     }

//     notes.push(newNote)
//     res.status(201).json(newNote) // 201 => created 
// })

// // fetch a single note 
// app.get('/notes/:id', (req, res) => { 
//     const id = Number(req.params.id)
//     const note = notes.find((n) => n.id === id ) 

//     if (!note) {
//         return res.status(404).json({error : 'not not found'})
//     }

//     res.json(note)
// })

// app.delete('/notes/:id', (req, res) => {
//     const id = Number(req.params.id)
//     const index = notes.findIndex((n) => n.id === id )

//     if (index === -1){
//         return res.status(404).json({error: 'note 20 not found'})
//     }
//     const [deleteNote] = notes.splice(index, 1)
//     res.json({deleted : deleteNote})
// })

// app.put('/notes/:id', (req,res) => {
//     const id = Number(req.params.id)
//     const {title} = req.body

//     if(!title){
//         return res.status(400).json({error: 'title is required'})
//     }
//     const note = notes.find((n) => n.id === id)

//     if(!note){
//         return res.status(404).json({error: 'note not found'})
//     }
//     note.title = title
//     res.json(note)
// })

// app.get('/notes', (req, res) => {
//   const rows = db.prepare('SELECT id, title FROM notes ORDER BY id ASC').all();
//   res.json(rows);
// });
app.get('/notes', (req, res) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  if (rawQuery.length > 0) {
    const notes = db
      .prepare('SELECT id, title FROM notes WHERE title LIKE ? ESCAPE \'\\\' ORDER BY id ASC')
      .all(`%${escapeLike(rawQuery)}%`);
    return res.json(notes);
  }

  const notes = db.prepare('SELECT id, title FROM notes ORDER BY id ASC').all();
  res.json(notes);
});

app.get('/notes/:id', (req, res) => {
  const id = parseNoteId(req.params.id) //Number(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'invalid note id' });
  }
  const note = db.prepare('SELECT id, title FROM notes WHERE id = ?').get(id);

  if (!note) {
    return res.status(404).json({ error: 'note not found' });
  }

  res.json(note);
});

app.post('/notes', (req, res) => {
  const title  = normalizeTitle(req.body?.title) //req.body;

  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }

  const info = db.prepare('INSERT INTO notes (title) VALUES (?)').run(title);
  const newNote = db
    .prepare('SELECT id, title FROM notes WHERE id = ?')
    .get(info.lastInsertRowid); //lastInsertRowid for new ID's 

  res.status(201).json(newNote);
});

app.put('/notes/:id', (req, res) => {
  const id = parseNoteId(req.params.id) //Number(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'invalid note id' });
  }
  const { title } = normalizeTitle(req.body?.title) //req.body;

  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }

  const info = db
    .prepare('UPDATE notes SET title = ? WHERE id = ?')
    .run(title, id);

  if (info.changes === 0) {  // changes to check if any row was actually updated.
    return res.status(404).json({ error: 'note not found' });
  }

  const updatedNote = db
    .prepare('SELECT id, title FROM notes WHERE id = ?')
    .get(id);

  res.json(updatedNote);
});

app.delete('/notes/:id', (req, res) => {
  const id = parseNoteId(req.params.id) //Number(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'invalid note id' });
  }
  const note = db.prepare('SELECT id, title FROM notes WHERE id = ?').get(id);

  if (!note) {
    return res.status(404).json({ error: 'note not found' });
  }
  db.prepare('DELETE FROM notes WHERE id = ?').run(id);
  res.json({ deleted: note });
});

app.use((err, req, res , next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'invalid JSON body'})
    }

    console.error(err)
    res.status(500).json({ error: 'internal server error'})
})

// get() runs for SELECT and run() runs for INSERT UPDATE DELETE 
app.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}`)
})