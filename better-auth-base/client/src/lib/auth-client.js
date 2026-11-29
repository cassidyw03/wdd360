import { createAuthClient } from "better-auth/svelte";

// baseURL is the server origin (no /api). Better Auth adds /api/auth itself.
export const authClient = createAuthClient({
  baseURL: import.meta.env.PUBLIC_AUTH_URL || "http://localhost:3000"
});
