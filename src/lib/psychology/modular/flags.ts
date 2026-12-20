/**
 * Development-only feature flag for the experimental modular psychometric
 * architecture (`IPIP-50`, `IPIP-NEO-120`, specialized modules).
 *
 * Strictly disabled in production builds so customers never see unfinished
 * or unverified module tracks.
 */
export function isModularExperimentalEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  return (
    env.NODE_ENV !== "production" &&
    env.NEXT_PUBLIC_PSYPHER_MODULAR_EXPERIMENTAL === "true"
  );
}
