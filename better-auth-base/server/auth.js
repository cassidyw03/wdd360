import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

import { client } from "./database.js";

const db = client.db(process.env.DATABASE_NAME || "better-auth");

export const auth = betterAuth({
  baseURL: process.env.SERVER_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true
  },
  trustedOrigins: [process.env.CLIENT_URL || "http://localhost:4321"]
});
