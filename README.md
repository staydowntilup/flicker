# Flicker

Flicker tells you where to start a series. It shows the order to watch or
read in. It marks the titles you can skip.

Live site: https://flickerguide.com

## Features

- Browse and search 218 titles in 14 series. Filter by type and genre.
- See the viewing order for each series. Optional titles carry a note.
- Create an account. Rate titles from 1 to 10. Write reviews.
- Edit or delete your reviews from your profile.
- Track the 15 titles to watch before *Avengers: Doomsday*. The film
  opens on December 18, 2026.

## Stack

- **Server:** Node.js and Express. The entry point is `server.js`.
- **Database:** PostgreSQL. The schema is `guide`.
- **Pages:** HTML files in `public/`. Styles are in `public/style.css`.
  Shared JavaScript is in `public/site.js`.

## Run it locally

You need a running PostgreSQL database.

1. Create the tables. Run `sql/01_create_tables.sql`.
2. Load the data. Run `sql/03_seed_tables_final.sql`.
3. Install the dependencies and start the server.

```bash
npm install
DB_NAME=your_db DB_SCHEMA=guide DB_PASSWORD=your_password node server.js
```

4. Open http://localhost:3000.

## Environment variables

Set `DATABASE_URL` for a hosted database. For a local database, set
`DB_PASSWORD`. Set `DB_USER`, `DB_NAME`, and `DB_HOST` only if they differ
from the defaults. Set `DB_SCHEMA=guide`. Set `SESSION_SECRET` to a long
random value in production.
