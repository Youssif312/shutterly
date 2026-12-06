# Project 25: Photo Studio

Photography studio booking system (Node.js + Express + MySQL + plain HTML/CSS/JS).

## Setup (every member, once)
```bash
npm install
cp .env.example .env        # then put your MySQL password in .env
mysql -u root -p < schema.sql   # creates DB "photo_studio" with seed data (re-run any time to reset)
npm run dev                 # http://localhost:3000
```

## Where things are
- `docs/API_CONTRACT.md`: exact endpoints and response shapes.
- `docs/TEAM_RULES.md`: business rules, file ownership and Git rules.
- `routes/`: one router per feature. `lib/rules.js`: shared constants and helpers.
- `public/`: pages. Every page loads `api.js` (fetch helper) and `layout.js` (navbar and footer).

## Test your endpoints
Use Postman against `http://localhost:3000`, with the seed data from `schema.sql`.
