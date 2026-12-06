/**
 * Connects your Google Calendar to the website. Run once: pnpm google:connect
 *
 * 1. Opens Google's permission page (you sign in with your Gmail and allow
 *    "see, edit, create and delete calendar events").
 * 2. Google sends you back to a tiny server this script runs on your laptop.
 * 3. The script swaps the one-time code for a REFRESH TOKEN and prints it.
 *    Paste it into .env.local as GOOGLE_REFRESH_TOKEN (and later into Vercel).
 *
 * The refresh token lets the website create calendar events for you without
 * you being there. Treat it like a password.
 */
import http from "node:http";

const clientId = process.env.GOOGLE_CLIENT_ID ?? "";
const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? "";
if (!clientId || !clientSecret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local first.");
  process.exit(1);
}

const PORT = 53682;
const redirectUri = `http://127.0.0.1:${PORT}`;

const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authUrl.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: redirectUri,
  response_type: "code",
  scope: "https://www.googleapis.com/auth/calendar.events",
  access_type: "offline", // ask for a refresh token
  prompt: "consent", // always show the consent screen, so Google always returns one
}).toString();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", redirectUri);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (error || !code) {
    res.end(`Google returned an error: ${error ?? "no code"}. Close this tab and try again.`);
    server.close();
    return;
  }

  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const data = (await response.json()) as { refresh_token?: string; error?: string };

    if (!data.refresh_token) {
      throw new Error(data.error ?? "No refresh token returned");
    }

    res.end("Connected! You can close this tab and go back to VS Code.");
    console.log("\n✓ Connected. Add this line to .env.local:\n");
    console.log(`GOOGLE_REFRESH_TOKEN=${data.refresh_token}\n`);
    console.log("Don't share it or put it in a screenshot.");
  } catch (e) {
    res.end("Something went wrong. Check the terminal in VS Code.");
    console.error("Failed to get the refresh token:", e);
  } finally {
    server.close();
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("\n1. Open this link (Ctrl + click), sign in with the Gmail whose calendar you use:\n");
  console.log(authUrl.toString());
  console.log(
    '\n2. If Google says "Google hasn\'t verified this app": click Advanced → Go to Fit with Simar.',
  );
  console.log("3. Allow access to your calendar events.\n\nWaiting for Google…");
});
