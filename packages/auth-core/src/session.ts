import type { AuthTokens } from './tokens';

/**
 * An authenticated session: the current token set.
 *
 * This is the smallest unit persisted by `TokenStorage` and restored on app
 * startup. User profile data is intentionally not part of a session; it is
 * fetched and exposed separately as an {@link AuthUser}.
 */
export interface Session {
  readonly tokens: AuthTokens;
}
