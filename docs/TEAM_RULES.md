# Team Rules (agreed at kickoff)

## Business rules
- Booking statuses: `requested`, `confirmed`, `done`, `cancelled` (`lib/rules.js`).
- A booking can be cancelled only while `requested` or `confirmed`.
- `total` = package price + (extra hours x package price / package hours), via `calcTotal()`.
- Dashboard **income** = `SUM(total)` of bookings whose status is not `cancelled`.
- Dashboard **upcoming sessions** = bookings with `session_date >= CURDATE()` and status `requested` or `confirmed`.
- Dashboard **bookings this month** = bookings whose `created_at` is in the current month (any status).
- Package categories: `weddings`, `products`, `portraits` (column `packages.category`).
- Deleting a **photographer** with packages is blocked (`409`). Admin must delete or move packages first.
- Deleting a **package** keeps its bookings: `bookings.package_id` becomes `NULL`, and `bookings.package_name` keeps the name for display. (This is needed for rehearsal step 6.)
- A booking row stores a `package_name` snapshot, so always read the name from `bookings.package_name`.
- Cross-feature data comes from SQL `JOIN`s in your own route, never from another member's endpoint.

## Ownership
| Member | Router | Pages (`public/`) | JS (`public/js/`) |
|---|---|---|---|
| 1 | `routes/packages.js` | `home`, `packages`, `package-details`, `admin/packages` | `home`, `packages`, `package-details`, `admin-packages` |
| 2 | `routes/bookings.js` | `book`, `my-bookings`, `admin/bookings` | `book`, `my-bookings`, `admin-bookings` |
| 3 | `routes/photographers.js` | `photographers`, `admin/photographers` | `photographers`, `admin-photographers` |
| 4 | `routes/messages.js` | `about`, `admin/messages` | `about`, `admin-messages` |
| 5 | `routes/stats.js`, `routes/portfolio.js` | `admin/dashboard`, `portfolio`, `admin/portfolio` | `admin-dashboard`, `portfolio`, `admin-portfolio` |

Shared files, **frozen after kickoff** (change only by team agreement): `server.js`, `db.js`, `schema.sql`, `lib/rules.js`, `public/js/api.js`, `public/js/layout.js`, `public/css/style.css`, `docs/API_CONTRACT.md`.
`public/css/style.css` is also shared: if you need a new shared style, ask the team and add it together.

Page-specific CSS goes in a `<style>` block in your own page.

## Git rules
- Kickoff is committed to `main` together, then everyone pulls.
- One branch per member: `member-1-packages`, `member-2-bookings`, `member-3-photographers`, `member-4-messages`, `member-5-stats-portfolio`.
- Edit **only the files you own** (table above). Commit small and often, with clear messages.
- Never commit `.env` or `node_modules/`.
- Day 7: merge all branches into `main` together, run the full app, fix integration bugs.
