const express = require('express')
const app = express() 
const PORT = 3000


app.use(express.json())

let notes = [
    {id: 1 , title: 'Learn Express routing'}
]

app.get('/health', (req, res) => {
    res.json( {status : 'ok'})
})
// GET => READ 
app.get('/notes', (req, res) => {
    res.json(notes)
})
// POST CREATE
app.post('/notes', (req, res) => {  
    const {title} = req.body

    if (!title) {
        return res.status(400).json({ error : 'title is required'}) // 400 => bad request
    }
    const newNote = {
        id: notes.length + 1, title
    }

    notes.push(newNote)
    res.status(201).json(newNote) // 201 => created 
})

// fetch a single note 
app.get('/notes/:id', (req, res) => { 
    const id = Number(req.params.id)
    const note = notes.find((n) => n.id === id ) 

    if (!note) {
        return res.status(404).json({error : 'not not found'})
    }

    res.json(note)
})

app.delete('/notes/:id', (req, res) => {
    const id = Number(req.params.id)
    const index = notes.findIndex((n) => n.id === id )

    if (index === -1){
        return res.status(404).json({error: 'note 20 not found'})
    }
    const [deleteNote] = notes.splice(index, 1)
    res.json({deleted : deleteNote})
})

app.put('/notes/:id', (req,res) => {
    const id = Number(req.params.id)
    const {title} = req.body

    if(!title){
        return res.status(400).json({error: 'title is required'})
    }
    const note = notes.find((n) => n.id === id)

    if(!note){
        return res.status(404).json({error: 'note not found'})
    }
    note.title = title
    res.json(note)
})

app.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}`)
})