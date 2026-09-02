/**
 * The token set returned by Cognito (or an OAuth provider).
 *
 * Only the access token is guaranteed to be present; the ID and refresh
 * tokens depend on the configured scopes and flow.
 */
export interface AuthTokens {
  readonly accessToken: string;
  /** OpenID Connect ID token (present when the `openid` scope is used). */
  readonly idToken?: string;
  /** Refresh token (not returned by every flow). */
  readonly refreshToken?: string;
  /** Seconds until the access token expires, as reported by the issuer. */
  readonly expiresIn?: number;
  /** Epoch milliseconds at which the token set was obtained locally. */
  readonly issuedAt?: number;
}
