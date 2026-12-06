# MMD 302 Requirements Checklist

Tick each item as the team finishes it. "Kickoff" means the scaffold already covers it.

## Front end
- [ ] At least 5 to 6 pages linked by one navbar (kickoff: 14 page stubs, navbar in `layout.js`)
- [x] Head, meta, title, favicon on every page (kickoff)
- [ ] Headings, lists, tables, images, links and at least one form (each member, in their pages)
- [x] External CSS and JS only (kickoff structure; keep it that way)
- [x] Consistent theme, hover effects with transitions or animation (kickoff: `style.css`)
- [ ] Flexbox or Grid layout in every page (each member)
- [ ] Validation on every form with on-page error messages, no alerts (each member)
- [ ] All data via `fetch`: GET lists, POST forms, PUT/PATCH edits, DELETE buttons, no reload (each member)
- [ ] Details page reads `?id=` (Member 1: `package-details.html?id=3`)
- [ ] Success or error message after every action (each member)

## User and admin sides
- [ ] User: browse, search, details, booking form, "my bookings", contact form (Members 1, 2, 4)
- [ ] Admin: dashboard with statistics, add/edit/delete pages for all data, change status (Members 1 to 5)
- [x] Admin has its own navbar, and no admin link in the user navbar (kickoff)
- [ ] Messages: contact form saves them, admin reads and deletes (Member 4)

## Back end
- [x] Express with `package.json` and nodemon, serves the front end from one address (kickoff)
- [ ] Full CRUD for the two main resources (packages and bookings) plus the extra endpoint (`/stats`)
- [x] Middleware: request logger (kickoff)
- [ ] Correct status codes (200, 201, 400, 404); unknown route returns 404 "Route not found" (handler in kickoff, Member 5 checks)
- [ ] Every endpoint tested in Postman and saved in `postman/collection.json` (collection started, extend as needed)

## Database
- [x] Tables with primary keys and foreign keys (kickoff)
- [x] At least 5 sample rows in every table (kickoff)
- [ ] All endpoints read and write the database (each member)

## GitHub and submission
- [ ] One repository with commits from all members over the project period
- [ ] README with team members, what each built, and how to run (template in `README.md`: fill in the names)
- [ ] Postman collection and database file inside the repository
- [ ] Full discussion scenario works from one address: add data from a form, see it, edit it, delete it
