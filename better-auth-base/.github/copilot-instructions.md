# Copilot Instructions

## Project

Notes app being converted to use **Better Auth** for authentication. This is a class assignment (WDD 360), so explain changes briefly and prefer small, readable steps over clever abstractions.

Two independent packages, each with its own `package.json`, `.env`, and `pnpm` install:

- `client/`: Astro 5 (static, no SSR adapter) + Svelte 5 islands. Plain JavaScript in `.svelte` files (no `lang="ts"`).
- `server/`: Express 5 + official `mongodb` driver (no Mongoose). ES modules, plain JavaScript.

See `project-overview.md` for the full walkthrough.

## Conventions

### General
- Package manager is **pnpm**. Never suggest npm or yarn commands.
- ES module syntax everywhere (`import` / `export`). No `require`.
- Don't add new dependencies unless they're needed for the task. Ask first if one seems useful.
- Never hard-code secrets or connection strings. New config goes in `.env` **and** `.env.sample` (with a placeholder value).

### Server (`server/`)
- Env vars are loaded with `node --env-file=.env` (see `dev` script). Don't add `dotenv`.
- Get the database with `getDatabase()` from `database.js`. Don't create another `MongoClient`.
- Route handlers use `async` + `try/catch`, log with `console.error`, and return JSON errors: `res.status(code).json({ error: "message" })`.
- Express 5: async errors are caught automatically, and wildcard routes need a named splat (e.g. `/api/auth/*splat`), not a bare `*`.
- App routes live under `/api`. `/health` stays public.

### Client (`client/`)
- Svelte 5 **runes**: `$state`, `$derived`, `$effect`, `$props`. Don't use legacy `export let` or `$:`.
- Event attributes are lowercase (`onsubmit={...}`, `onclick={...}`), not `on:submit`.
- Interactive Svelte components are used in `.astro` pages with `client:load`.
- The backend URL comes from `import.meta.env.PUBLIC_BACKEND_URL` (already includes `/api`).
- Every `fetch` to the server must include `credentials: "include"` once auth exists.
- Component-scoped `<style>` blocks. No CSS framework.

## Better Auth integration

- Server auth instance goes in `server/auth.js`, using the MongoDB adapter (`better-auth/adapters/mongodb`) with the existing `db` from `database.js`. Enable `emailAndPassword`.
- Mount the handler in `index.js` with `toNodeHandler(auth)` from `better-auth/node` on `/api/auth/*splat`, **before** `app.use(express.json())`.
- Protect routes with middleware that calls `auth.api.getSession({ headers: fromNodeHeaders(req.headers) })`, returns 401 when there's no session, and puts `session.user` on `req`.
- Notes are per-user: save `userId: req.user.id` on insert and filter by it on read.
- Client auth goes in `client/src/lib/auth-client.js` with `createAuthClient` from `better-auth/svelte`. Its `baseURL` is the server origin (`http://localhost:3000`), not `PUBLIC_BACKEND_URL`.
- CORS `origin` must exactly match the port the Astro dev server is actually running on, and `credentials: true` must stay on. Better Auth's `trustedOrigins` needs the same client URL.
- If unsure about a Better Auth API, say so and point to https://www.better-auth.com/docs rather than guessing.

## Current state

- Better Auth is implemented: `server/auth.js`, `requireAuth` middleware in `server/index.js`, `client/src/lib/auth-client.js`, `AuthForm.svelte` on `/login`, and session-aware `Header.svelte`.
- MongoDB documents use `_id`, not `id`. Key Svelte `{#each}` blocks with `note._id`.
- Client env has `PUBLIC_AUTH_URL` (server origin) for the auth client. Server env has `BETTER_AUTH_SECRET`.
