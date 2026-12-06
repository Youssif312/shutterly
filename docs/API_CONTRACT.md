# API Contract

Every member builds **exactly** these URLs, bodies and response shapes. Front-end code relies on them, so a change needs the whole team's agreement.

## Conventions

- JSON in, JSON out. Field names are `snake_case`, identical to the DB columns.
- Dates: `YYYY-MM-DD`. Money: numbers (e.g. `3000`).
- Success: `200` (GET, PUT, PATCH, DELETE) or `201` (POST).
- Errors always look like: `{ "error": "Readable message", "details": ["optional", "list"] }`
  - `400` validation, `404` not found, `409` conflict, `500` server error.
  - Unknown route: `404 { "error": "Route not found" }` (already in `server.js`).
- DELETE success: `{ "message": "<Thing> deleted" }`.

## Shared object shapes

**Package**
```json
{ "id": 1, "photographer_id": 1, "photographer_name": "Omar Hassan", "name": "Classic Wedding Day",
  "description": "...", "category": "weddings", "price": 8000, "hours": 8, "image_url": "https://..." }
```
**Booking**
```json
{ "id": 1, "booking_number": "BK-00001", "package_id": 1, "package_name": "Classic Wedding Day",
  "customer_name": "Mona Ibrahim", "phone": "01012345678", "email": "mona@example.com",
  "session_date": "2026-12-15", "extra_hours": 2, "location": "Cairo, Nile Hall",
  "total": 10000, "status": "confirmed", "created_at": "2026-12-03 10:00:00" }
```
**Photographer** `{ "id", "name", "bio", "email", "phone", "photo_url" }`
**Message** `{ "id", "name", "email", "message", "is_read": 0|1, "created_at" }`
**Portfolio image** `{ "id", "photographer_id", "photographer_name", "image_url", "category" }`

---

## Member 1: Packages (`routes/packages.js`)

| Method & URL | Body / query | Response |
|---|---|---|
| `GET /packages` | `?category=&min_price=&max_price=&search=` (all optional; `search` matches name/description) | `[Package]` |
| `GET /packages/form-options` | none | `{ "photographers": [{id, name}], "categories": ["weddings","products","portraits"] }` |
| `GET /packages/:id` | none | `Package` or `404` |
| `POST /packages` | `{ photographer_id, name, description, category, price, hours, image_url }` | `201 Package` |
| `PUT /packages/:id` | same body as POST | `Package` |
| `DELETE /packages/:id` | none | `{ message }` (bookings are kept, see rules) |

Validation: name required; category in list; price > 0; hours >= 1; photographer must exist.

## Member 2: Bookings (`routes/bookings.js`)

| Method & URL | Body / query | Response |
|---|---|---|
| `GET /bookings` | `?search=` (partial match on phone or email) `&status=` | `[Booking]`, newest first |
| `GET /bookings/package-options` | none | `[{ id, name, price, hours }]` |
| `GET /bookings/:id` | none | `Booking` or `404` |
| `POST /bookings` | `{ customer_name, phone, email (optional), package_id, session_date, extra_hours, location }` | `201 { id, booking_number, total, status: "requested", message: "Booking created" }` |
| `PATCH /bookings/:id/status` | `{ status }` | updated `Booking` |
| `DELETE /bookings/:id` | none | `{ message }` |

Validation on POST: name and location required; phone 11 digits starting `01`; `session_date` at least 2 days ahead; `extra_hours` 0 to 5; package must exist. Use helpers in `lib/rules.js`.
`booking_number` = `BK-` + id padded to 5 digits (`UPDATE` right after `INSERT`).
`PATCH` rule: status must be one of the 4 valid values; changing to `cancelled` is allowed only when the current status is `requested` or `confirmed`, otherwise `409`.

## Member 3: Photographers (`routes/photographers.js`)

| Method & URL | Body | Response |
|---|---|---|
| `GET /photographers` | none | `[Photographer]` |
| `GET /photographers/:id/packages` | none | `[Package]` (empty array if none; `404` if photographer missing) |
| `POST /photographers` | `{ name, bio, email, phone, photo_url }` | `201 Photographer` |
| `PUT /photographers/:id` | same as POST | `Photographer` |
| `DELETE /photographers/:id` | none | `{ message }`, or `409 { error: "Photographer has packages" }` |

Validation: name required; email format if provided.

## Member 4: Messages (`routes/messages.js`)

| Method & URL | Body / query | Response |
|---|---|---|
| `GET /messages` | `?unread=1` optional | `[Message]`, newest first |
| `POST /messages` | `{ name, email, message }` | `201 { id, message: "Message sent" }` |
| `PATCH /messages/:id` | none (marks as read) | updated `Message` |
| `DELETE /messages/:id` | none | `{ message }` |

Validation: name, valid email and message are all required.

## Member 5: Stats and Portfolio (`routes/stats.js`, `routes/portfolio.js`)

| Method & URL | Body / query | Response |
|---|---|---|
| `GET /stats` | none | `{ photographers_count, bookings_this_month, upcoming_sessions, income, latest_bookings: [Booking x5] }` |
| `GET /portfolio` | `?category=` optional | `[Portfolio image]` |
| `GET /portfolio/form-options` | none | `{ "photographers": [{id, name}], "categories": [...] }` |
| `POST /portfolio` | `{ photographer_id, image_url, category }` | `201 Portfolio image` |
| `DELETE /portfolio/:id` | none | `{ message }` |

Definitions: see "Agreed rules" in `docs/TEAM_RULES.md` (income, upcoming, this month).
