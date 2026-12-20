# notes-api

A minimal Node.js + Express REST API for managing notes in memory.

## Endpoints

- `GET /health` — Health check
- `GET /notes` — List all notes
- `GET /notes/:id` — Get a single note by ID
- `POST /notes` — Create a note (`{ "title": "..." }`)
- `PUT /notes/:id` — Update a note (`{ "title": "..." }`)
- `DELETE /notes/:id` — Delete a note by ID

## Run locally

```bash
npm install
node server.js
```