import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { count } from "drizzle-orm";
import { getDb } from "@/db";
import { account, session, user, verification } from "@/db/schema";

/**
 * Better Auth: email + password login for the admin, with sessions stored in
 * your database and an HttpOnly cookie in your browser.
 *
 * Only ONE account can ever exist: the email in ADMIN_EMAIL, created once with
 * `pnpm admin:create`. Every other sign-up is refused (see the hook below).
 *
 * Created lazily, like the database, so `next build` never needs the secrets.
 */
function createAuth() {
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
    session: {
      expiresIn: 60 * 60 * 24 * 30, // stay logged in for 30 days…
      updateAge: 60 * 60 * 24, // …extended each day you use it
    },
    databaseHooks: {
      user: {
        create: {
          before: async (newUser) => {
            const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
            const [{ total }] = await getDb().select({ total: count() }).from(user);
            if (!adminEmail || newUser.email.toLowerCase() !== adminEmail || total > 0) {
              throw new APIError("FORBIDDEN", { message: "Sign-ups are closed." });
            }
            return { data: newUser };
          },
        },
      },
    },
    // Lets server code set the login cookie (must be the last plugin).
    plugins: [nextCookies()],
  });
}

type Auth = ReturnType<typeof createAuth>;
const globalForAuth = globalThis as unknown as { auth?: Auth };

export function getAuth(): Auth {
  globalForAuth.auth ??= createAuth();
  return globalForAuth.auth;
}
