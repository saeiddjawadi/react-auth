import type { AuthError } from './errors';
import type { Session } from './session';

/**
 * OAuth/OIDC configuration for Cognito's Hosted UI.
 *
 * Only the Authorization Code + PKCE flow is supported (no implicit flow).
 */
export interface OAuthConfig {
  /** Cognito domain authority, e.g. `https://your-domain.auth.us-east-1.amazoncognito.com`. */
  readonly domain: string;
  /** The exact registered callback / redirect URI. */
  readonly redirectUri: string;
  /** Optional URI to redirect to after signing out of the Hosted UI. */
  readonly signOutRedirectUri?: string;
  /** OIDC scopes; `openid email profile` are used when omitted. */
  readonly scopes?: readonly string[];
}

/**
 * A single in-progress OAuth transaction (state / PKCE / nonce).
 *
 * Persisted in `TransactionStorage` from the start of the flow until the
 * callback is validated, then removed. Never persisted longer than needed.
 */
export interface OAuthTransaction {
  readonly state: string;
  /** PKCE code verifier; must be retained until the token exchange. */
  readonly codeVerifier: string;
  /** OIDC nonce, when the `openid` scope is used. */
  readonly nonce?: string;
  readonly redirectUri: string;
  /** Epoch milliseconds when the transaction was created. */
  readonly createdAt: number;
}

/** Outcome of starting an OAuth authorization request. */
export interface OAuthStartResult {
  /** URL the platform should open in a browser / auth session. */
  readonly authorizationUrl: string;
}

/**
 * Result produced by a platform OAuth adapter once the callback has been
 * handled. `cancelled` covers the user dismissing the flow (e.g. on Expo).
 */
export type OAuthResult =
  | { readonly kind: 'success'; readonly session: Session }
  | { readonly kind: 'cancelled' }
  | { readonly kind: 'error'; readonly error: AuthError };
