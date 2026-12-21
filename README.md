# Shutterly (Project 25)

**Idea:** a photography studio booking website. Visitors browse photographers and packages, book a session, follow their bookings, view a portfolio and send messages. The admin manages everything from a dashboard.

**Stack:** HTML, CSS, JavaScript (front end) and Node.js, Express, MySQL (back end). The Express server also serves the pages, so everything runs from one address.

## Team members and roles

| Member | Name | What they built |
|---|---|---|
| 1 | _Youssef Abdalla_ | Packages API, Home, Packages, Package details, Admin: Manage packages |
| 2 | _Shahd Alsahar_ | Bookings API, Book a session, My bookings, Admin: Manage bookings |
| 3 | _Youssef Badr_ | Photographers API, Photographers page, Admin: Manage photographers |
| 4 | _Sohila Esmail_ | Messages API, About & contact, Admin: Messages |
| 5 | _Omar Tarek_ | Stats API, Portfolio API, Admin: Dashboard, Portfolio gallery, Admin: Manage portfolio |

## How to run

1. Start **Apache and MySQL** in the XAMPP control panel.
2. Create the database: import `database/schema.sql` in phpMyAdmin, or run `mysql -u root -p < database/schema.sql` (it drops and recreates the `photo_studio` database with sample data, so you can re-run it to reset).
3. Install and configure the back end:
   ```bash
   cd backend
   npm install
   cp .env.example .env     # XAMPP default: user root, empty password
   npm run dev              # uses nodemon; or: npm start
   ```
4. Open **http://localhost:3000** (user side).
5. Admin side: **http://localhost:3000/admin/dashboard.html** (not linked from the user navbar).

## Project structure

```
team_XX_shutterly/
├── frontend/   user pages, admin/ (dashboard + management pages), css/, js/, images/
├── backend/    package.json, index.js (server, middleware, routers), db.js, routes/, lib/rules.js
├── database/   schema.sql (tables + sample data)
├── postman/    collection.json (+ environment.json for localhost:3000)
├── docs/       API_CONTRACT.md, TEAM_RULES.md, REQUIREMENTS_CHECKLIST.md (team working notes)
└── README.md
```

## Testing the API

Import `postman/collection.json` and `postman/environment.json` in Postman, select the **Project 25 - Local** environment, and run each member's folder.
