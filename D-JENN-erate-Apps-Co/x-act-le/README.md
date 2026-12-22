# X ACT LE (`x-act-le`)

Mobile shell web app: React front end, Node server, SQLite database. Version 0.1.0.

## What it does

- Phone-shaped shell with a tenant picker.
- Create and delete tenants (name, plan).
- Add and remove members inside a tenant (name, email, role).
- Server checks names, emails, roles and duplicates.
- Members are scoped by tenant: a delete for one tenant cannot touch another tenant's member.

## Run

```bash
cd x-act-le
npm install
npm run build      # builds the React shell into dist/
npm start          # server on http://localhost:3000
```

Development with hot reload:

```bash
npm run dev        # API on 8787, Vite on 5173 with /api proxy
```

Set `PORT` to change the server port (default 3000).

From the repo preview hub (`node tools/hub/server.mjs`): the shell is open at `/apps/x-act-le/` and the hub starts this API for you on `127.0.0.1:8787` and proxies `/apps/x-act-le/api/...`. The UI calls `api/...` relative paths so one build works at the root and under the hub.

## API

| Method | Path | Use |
| --- | --- | --- |
| GET | `/api/tenants` | List tenants with member counts |
| POST | `/api/tenants` | Create a tenant `{ name, plan }` |
| GET | `/api/tenants/:id` | Tenant with its members |
| DELETE | `/api/tenants/:id` | Delete a tenant and its members |
| POST | `/api/tenants/:id/members` | Add a member `{ name, email, role }` |
| DELETE | `/api/tenants/:id/members/:memberId` | Remove a member from that tenant |

Plans: `starter`, `pro`. Roles: `owner`, `admin`, `member`.

## Data

SQLite file: `data/xactle.db` (created on first start, ignored by git).
The server seeds two tenants (Northwind, Solo Dev) when the table is empty.
Tables: `tenants`, `members`; deleting a tenant removes its members.

## Files

- `src/App.jsx` - shell UI
- `src/index.css` - minimal styling
- `server/index.js` - HTTP server, API routes, static files, SQLite
- `scripts/dev.mjs` - runs API and Vite together
- `vite.config.js`, `index.html` - Vite setup
- `data/` - local database (not committed)
