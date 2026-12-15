# Flicker — Media Guide

A website for finding movies, shows, and books, and seeing what order to
watch or read them in.

## What it does

- Browse and search 43 titles across 6 series, by type and genre
- See top-rated and newest titles, and every series' watch order
- Create an account, log in, and rate titles 1–10 and write reviews
- Your profile shows your reviews — you can edit or delete them there
- A "Road to Doomsday" page with the 15 titles to watch before
  *Avengers: Doomsday* (in theaters Dec 18, 2026), with a checklist

## How it's built

- **Server:** Node.js + Express (`server.js`)
- **Database:** PostgreSQL (`media_guide`, `guide` schema) — see
  `01_create_tables.sql`, `02_create_roles.sql`, `03_seed_tables.sql`
- **Pages:** HTML in `public/`, styled with `public/style.css`,
  JavaScript in `public/site.js`

## Run it

```bash
npm install
node server.js
```

Then open http://localhost:3000

The database must be running first. Set `DATABASE_URL`, or
`DB_PASSWORD` (plus `DB_USER`, `DB_NAME`, `DB_HOST` if different).
