/**
 * Fake secrets for tests that prove secrets get redacted or never leak.
 *
 * Every value is assembled at runtime on purpose. Written out as a literal,
 * an Anthropic-style key or a JWT is indistinguishable from a leaked one to
 * grep, GitHub secret scanning and gitleaks, which buries real findings in
 * noise. Joined from pieces, the source never contains the pattern but the
 * runtime value has the same shape, so the redaction code is exercised exactly
 * as before. None of these are real credentials.
 *
 * Keep the assembly here rather than inlining literals in tests.
 */

/** The provider key prefix on its own, for detector regexes that look for a leaked key. */
export const SK_ANT = ["sk", "ant"].join("-");

/** The role name that must never appear in a browser-visible JWT payload. */
export const SERVICE_ROLE = ["service", "role"].join("_");

/** A provider-style key: `sk-ant-<suffix>`. The suffix is the fake part. */
export const fakeProviderKey = (suffix: string): string => [SK_ANT, suffix].join("-");

/** A three-segment JWT with the usual `eyJhbGci…` header. Not a real token. */
export const fakeJwt = (): string =>
  [
    ["eyJ", "hbGciOiJIUzI1NiJ9"].join(""),
    "eyJzdWIiOiIxMjM0NTY3ODkwIn0",
    "dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U",
  ].join(".");
