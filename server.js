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

app.get('/notes', (req, res) => {
    res.json(notes)
})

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

app.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}`)
})