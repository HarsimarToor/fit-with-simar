import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";

/** The signed-in admin, or null. Use in API routes, which answer 401 instead of redirecting. */
export async function getAdminUser() {
  const result = await getAuth().api.getSession({ headers: await headers() });
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!result || !adminEmail || result.user.email.toLowerCase() !== adminEmail) return null;
  return result.user;
}

/**
 * Call at the top of every admin page and every admin action.
 * Reads the login cookie, checks the session in the database, and sends
 * anyone who isn't you to the sign-in page.
 */
export async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) redirect("/admin/sign-in");
  return user;
}
