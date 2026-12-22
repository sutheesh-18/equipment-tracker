# Equipment Tracker

Add, edit, delete and list equipment, with live updates across browser tabs.

**Stack:** Node.js, Express, SQLite (built into Node), WebSockets (`ws`), plain HTML/CSS/JS.

## Run
With Docker: `docker compose up --build`
Without Docker (Node 24+): `npm install && npm start`

Open http://localhost:3000 and log in with `admin` / `admin123`
(change with `APP_USER` and `APP_PASSWORD`).

## API
All `/api/equipment` routes need a login cookie.

| Method | Path | Body | Result |
|---|---|---|---|
| POST | /api/login | username, password | 204, 401 |
| POST | /api/logout | | 204 |
| GET | /api/equipment | | 200 list |
| POST | /api/equipment | name, type, status | 201, 400 |
| PUT | /api/equipment/:id | name, type, status | 200, 400, 404 |
| DELETE | /api/equipment/:id | | 204, 404 |

## Database
`equipment(id, name, type, status, updated_at)`. `status` is one of `available`,
`in_use`, `maintenance`, `retired`, enforced by the API and a CHECK constraint.

## Design decisions
- After any change the server sends `changed` over `/ws` and each tab refetches.
  This keeps one source of truth, and tabs resync after reconnecting.
- SQLite needs no separate database server.
- The WebSocket only accepts logged-in users.

## Limitations
One shared account, sessions held in memory, no HTTPS, no automated tests.

## Test live updates
Open two tabs, change a status in one, and watch the other.
