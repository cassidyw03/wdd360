# Better Auth + Astro + Express Setup

This covers the Better Auth setup in the `better-auth-base` folder.

## Quickstart

1. Open the `better-auth-base` directory in VSCode. Find the `.env.sample` in each directory.
2. Rename the files to `.env`
3. Find your MongoDB Atlas connection string and place it into the `.env` in the server directory.
4. From two terminals:

```bash
cd better-auth-base/server
pnpm install
pnpm dev
```

```bash
cd better-auth-base/client
pnpm install
pnpm dev
```

5. Visit:

- Client: http://localhost:4321
- Server: http://localhost:3000
- Health check: http://localhost:3000/health

6. Click **Log In**, choose **Sign up**, and create an account. You'll be sent to the Notes page.
7. Add a note and refresh to make sure it saves. Log out and confirm the Notes page asks you to log in. Each user only sees their own notes.
