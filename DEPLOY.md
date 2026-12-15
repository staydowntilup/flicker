# Deploy Flicker (permanent, public)

## 1. Database (Neon, free)
1. Sign up at neon.tech, create a project/database.
2. Copy the connection string (starts with postgresql://).
3. In Neon's SQL editor, run sql/01_create_tables.sql, then sql/03_seed_tables_final.sql.
   (Or locally: psql "<connection string>" -f sql/01_create_tables.sql, then the seed file.)

## 2. Code (GitHub)
1. Create a new GitHub repository (public or private).
2. Upload everything in this flicker folder EXCEPT node_modules (there is none in the zip).
   Never upload a .env file, a database backup, or your local Postgres password.

## 3. Server (Render, free)
1. Sign up at render.com, New > Web Service, connect the GitHub repo.
2. Build command: npm install
3. Start command: npm start
4. Environment variables:
   - DATABASE_URL = Neon connection string
   - DB_SCHEMA = guide
   - SESSION_SECRET = any long random string you make up
5. Deploy. Render gives a public URL like https://flicker.onrender.com

## 4. Check it
Open the URL, test Home / Browse / Series / Doomsday, register an account, log in, post a review.
Free tier sleeps when idle: first load after a while can take ~30 seconds.

## Notes
- Re-running the seed file wipes all data, including registered accounts. Run it once.
- Seeded sample members cannot log in (sample password hashes); register your own account.
