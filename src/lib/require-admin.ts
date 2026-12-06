import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";

/**
 * Call at the top of every admin page and every admin action.
 * Reads the login cookie, checks the session in the database, and sends
 * anyone who isn't you to the sign-in page.
 */
export async function requireAdmin() {
  const result = await getAuth().api.getSession({ headers: await headers() });
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();

  if (!result || !adminEmail || result.user.email.toLowerCase() !== adminEmail) {
    redirect("/admin/sign-in");
  }
  return result.user;
}
