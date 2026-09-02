/**
 * Platform crypto abstraction.
 *
 * Only the two operations the SDK genuinely needs are exposed. Web (Web
 * Crypto) and Expo (expo-crypto) provide implementations; Core never calls
 * `window.crypto`, `crypto.subtle`, or `expo-crypto` directly.
 */
export interface CryptoProvider {
  /**
   * Returns a string of exactly `length` characters drawn from the
   * RFC 7636 / URL-safe alphabet `[A-Za-z0-9-._~]` using secure randomness.
   * Used for PKCE verifiers, OAuth state, and nonces.
   */
  randomUrlSafeString(length: number): Promise<string>;

  /**
   * SHA-256 hash of `input`, encoded as unpadded base64url.
   *
   * Unpadded base64url is required for the PKCE S256 code challenge
   * (RFC 7636 section 4.2).
   */
  sha256Base64Url(input: string): Promise<string>;
}

/** A generated PKCE pair (code verifier + S256 code challenge). */
export interface PkcePair {
  readonly verifier: string;
  readonly challenge: string;
}
