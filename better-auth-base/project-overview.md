# Project Overview: Better Auth Base

A small notes app split into two separate projects that run at the same time:

| Folder    | What it is                         | Runs on (dev)            | Start with  |
| --------- | ---------------------------------- | ------------------------ | ----------- |
| `client/` | Astro 5 site with Svelte 5 islands | http://localhost:4321 \* | `pnpm dev`  |
| `server/` | Express 5 REST API + MongoDB       | http://localhost:3000    | `pnpm dev`  |

\* Astro's default is 4321, but it bumps to 4322, 4323, ... if that port is taken. See "Gotchas" below.

Right now **anyone can read and write every note**. The point of the assignment is to add Better Auth so users sign up / log in and only see their own notes.

---

## How the pieces fit together

```
Browser
  │
  │  page request (/ or /notes)
  ▼
Astro client (client/)
  Layout.astro ── Header.svelte (nav, client:load)
  notes.astro  ── Notes.svelte  (client:load)
                     │
                     │  fetch(`${PUBLIC_BACKEND_URL}/notes`)   GET / POST, JSON
                     ▼
Express server (server/index.js)
  cors → express.json() → routes
     /health          → { status }
     GET  /api/notes  → all notes, newest first
     POST /api/notes  → insert { content, createdAt }
                     │
                     ▼
MongoDB Atlas (server/database.js)
  database: DATABASE_NAME (default "better-auth")
  collection: notes
```

Astro renders the pages. The Svelte components are "islands" (`client:load`), so they run in the browser and talk to the Express server directly with `fetch`. Astro itself never talks to the database.

---

## Client (`client/`)

| File                            | Job                                                                                                                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `astro.config.mjs`              | Adds the Svelte integration. Nothing else, so it's a static site (no SSR adapter).                                                                                    |
| `.env.sample`                   | `PUBLIC_BACKEND_URL=http://localhost:3000/api`. The `PUBLIC_` prefix makes it readable in browser code through `import.meta.env`.                                      |
| `src/layouts/Layout.astro`      | HTML shell. Renders `<Header client:load />` and a `<slot />` for page content. Doesn't take a `title` prop yet, even though `notes.astro` passes one.                 |
| `src/components/Header.svelte`  | Nav bar with Home and Notes links. Imports `onMount` but doesn't use it yet, so it's set up for showing the logged-in user / sign-out button later.                     |
| `src/components/Notes.svelte`   | The actual app. Svelte 5 runes (`$state`) for `notes`, `newNote`, `loading`, `error`. `fetchNotes()` runs in `onMount`; `addNote()` POSTs and adds the new note to the top. |
| `src/pages/index.astro`         | Home page. Still the Astro starter `Welcome.astro` screen.                                                                                                            |
| `src/pages/notes.astro`         | Notes page. Wraps `Notes.svelte` in the layout.                                                                                                                       |
| `src/components/Welcome.astro`  | Starter template leftover. Safe to replace.                                                                                                                           |

## Server (`server/`)

| File          | Job                                                                                                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`| ES modules (`"type": "module"`). `pnpm dev` runs `node --watch --env-file=.env index.js`, so env vars come from `.env` with no `dotenv` package. Note that `pnpm start` does **not** load `.env`. |
| `database.js` | One shared `MongoClient`. `initializeDatabase()` connects (exits the process on failure), `getDatabase()` returns the `db`, `closeDatabase()` closes it on shutdown.                        |
| `index.js`    | Awaits the DB connection at the top level, then sets up CORS (`origin: CLIENT_URL`, `credentials: true`), `express.json()`, `/health`, and the two notes routes. Closes the DB on Ctrl+C.   |
| `.env.sample` | `DATABASE_URL`, `DATABASE_NAME`, `JWT_SECRET`, `PORT`, `SERVER_URL`, `CLIENT_URL`.                                                                                                          |

### Data shape (`notes` collection)

```js
{ _id: ObjectId, content: string, createdAt: string /* ISO date */ }
```

There's no `userId` yet. That's the field auth will add.

---

## Where Better Auth goes

**Server**
1. `pnpm add better-auth` in `server/`.
2. New file `server/auth.js` that creates the `auth` instance with the MongoDB adapter, using the same `db` from `database.js`, and turns on email + password.
3. In `index.js`, mount the Better Auth handler on `/api/auth/*` **before** `app.use(express.json())`, because Better Auth reads the raw request body itself.
4. Add middleware that gets the session from the request headers and returns 401 if there isn't one. Put it on both `/api/notes` routes.
5. Save `userId` on new notes, and filter `GET /api/notes` by the logged-in user's id.
6. Env vars: Better Auth wants a secret and its base URL (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`). The existing `JWT_SECRET` and `SERVER_URL` can be swapped or reused for those.

**Client**
1. `pnpm add better-auth` in `client/`.
2. New file like `src/lib/auth-client.js` with `createAuthClient` from `better-auth/svelte`, pointed at the server (`http://localhost:3000`, **not** the `/api` URL).
3. Sign up / sign in pages or components (for example `src/pages/login.astro` + a `Login.svelte`).
4. `Header.svelte`: show the user's name and a sign-out button when there's a session, and a log in link when there isn't.
5. `Notes.svelte`: add `credentials: "include"` to both `fetch` calls so the session cookie gets sent, and handle a 401 (send them to log in).

Better Auth will make its own collections in the same database (`user`, `session`, `account`, `verification`).

---

## Gotchas found while reading

- **Port mismatch (CORS).** Server CORS allows `CLIENT_URL` (sample says `4323`, fallback is `4321`). The root README says the client is on `4322`, and Astro defaults to `4321`. If `CLIENT_URL` doesn't exactly match the port Astro prints, every fetch fails with a CORS error. Check the Astro terminal and set `CLIENT_URL` to match.
- **`note.id` doesn't exist.** `Notes.svelte` keys the list with `(note.id)`, but Mongo gives `_id`. Every key ends up `undefined`, and Svelte 5 throws a duplicate key error once there are two or more notes. Use `note._id`.
- **README paths are off.** It says `cd better-auth/server`, but the folder is `better-auth-base/`.
- **Layout ignores `title`.** `notes.astro` passes `title="Notes"`, but the layout hard-codes `<title>Better-Auth demo</title>`.
- **`pnpm start` won't see `.env`.** Only `dev` has `--env-file=.env`.
- **OneDrive.** This lives in OneDrive. OneDrive messed up `node_modules` in team-worldwide before. If installs or builds act weird, move the folder somewhere like `C:\Users\cassi\code\`.
- `.env` and `node_modules/` are already ignored by `wdd360/.gitignore`, so secrets won't get committed. `.DS_Store` is **not** ignored.
