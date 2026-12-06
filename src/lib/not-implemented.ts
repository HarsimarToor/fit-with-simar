/**
 * Placeholder for API routes that later parts will build.
 * Answers every request with "501 Not Implemented" so the app still builds.
 */
export function notImplemented() {
  return Response.json({ error: "Not implemented yet" }, { status: 501 });
}
