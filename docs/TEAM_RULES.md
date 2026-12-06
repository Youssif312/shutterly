# Team Rules (agreed at kickoff)

## Business rules
- Booking statuses: `requested`, `confirmed`, `done`, `cancelled` (`backend/lib/rules.js`).
- A booking can be cancelled only while `requested` or `confirmed`.
- `total` = package price + (extra hours x package price / package hours), via `calcTotal()`.
- Dashboard **income** = `SUM(total)` of bookings whose status is not `cancelled`.
- Dashboard **upcoming sessions** = bookings with `session_date >= CURDATE()` and status `requested` or `confirmed`.
- Dashboard **bookings this month** = bookings whose `created_at` is in the current month (any status).
- Package categories: `weddings`, `products`, `portraits` (column `packages.category`).
- Deleting a **photographer** with packages is blocked (`409`). Admin must delete or move packages first.
- Deleting a **package** keeps its bookings: `bookings.package_id` becomes `NULL`, and `bookings.package_name` keeps the name for display. (Needed for rehearsal step 6.)
- Always read a booking's package name from `bookings.package_name`.
- Cross-feature data comes from SQL `JOIN`s in your own route, never from another member's endpoint.

## Course requirements every member must follow
- **External CSS and JS only.** No inline `style=""`, no `<style>` blocks, no inline scripts. Page CSS goes in your own `frontend/css/<page>.css`, page JS in `frontend/js/<page>.js`.
- **No `alert()`.** Validation errors and success/error messages are shown on the page with `showMessage()` (the `<div id="message">` is already in every page).
- **No hard-coded data** in HTML or JS arrays: every list, table and details page loads from the API with `fetch`, and the page updates without reloading.
- Validate every form before sending (empty fields, email format, phone, dates, number ranges).
- Use Flexbox or Grid for layout and keep the shared theme (`frontend/css/style.css`).
- The **admin link must not appear** in the user navbar (already handled in `layout.js`).

## Ownership
| Member | Router (`backend/routes/`) | Pages (`frontend/`) | JS and CSS (`frontend/js/`, `frontend/css/`) |
|---|---|---|---|
| 1 | `packages.js` | `index`, `packages`, `package-details`, `admin/packages` | `home`, `packages`, `package-details`, `admin-packages` |
| 2 | `bookings.js` | `book`, `my-bookings`, `admin/bookings` | `book`, `my-bookings`, `admin-bookings` |
| 3 | `photographers.js` | `photographers`, `admin/photographers` | `photographers`, `admin-photographers` |
| 4 | `messages.js` | `about`, `admin/messages` | `about`, `admin-messages` |
| 5 | `stats.js`, `portfolio.js` | `admin/dashboard`, `portfolio`, `admin/portfolio` | `admin-dashboard`, `portfolio`, `admin-portfolio` |

Each page's JS and CSS files share its name (e.g. `home.js` and `home.css` belong to `index.html`).

**Shared files, frozen after kickoff** (change only by team agreement): `backend/index.js`, `backend/db.js`, `backend/lib/rules.js`, `database/schema.sql`, `frontend/js/api.js`, `frontend/js/layout.js`, `frontend/css/style.css`, `docs/API_CONTRACT.md`.

## Git rules
- Kickoff is committed to `main` together, then everyone pulls.
- One branch per member: `member-1-packages`, `member-2-bookings`, `member-3-photographers`, `member-4-messages`, `member-5-stats-portfolio`.
- Edit **only the files you own**. Commit small and often: the grade needs commits from **every** member over the whole project period.
- Never commit `.env` or `node_modules/`.
- Day 7: merge all branches into `main` together, run the full app, fix integration bugs.

## Discussion tips
- Each student is graded alone on explaining the code and on a small live change. Everyone should understand the shared scaffold (`index.js`, `db.js`, `api.js`, `layout.js`) and their own feature in full.
- Write your own code and be able to explain every line; code you cannot explain gets zero.
