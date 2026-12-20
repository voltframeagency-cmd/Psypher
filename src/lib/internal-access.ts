/**
 * Server-side gate for internal Psypher QA and diagnostic tools.
 * Disabled by default in production builds unless explicitly opted in via
 * `PSYPHER_ENABLE_INTERNAL_TOOLS=true` in an authorized internal environment.
 */
export function isInternalToolAuthorized(
  env: Record<string, string | undefined> = process.env
): boolean {
  return (
    env.NODE_ENV !== "production" ||
    env.PSYPHER_ENABLE_INTERNAL_TOOLS === "true"
  );
}
