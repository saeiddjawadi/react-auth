import type { AuthError } from './errors';
import type { Session } from './session';
import type { AuthUser } from './user';

/**
 * The authentication state as a discriminated union on `status`.
 *
 * Consumers (React/Redux) switch on `status` to render the appropriate UI.
 * A session is only present in the `authenticated` / `refreshing` variants.
 */
export type AuthState =
  | { readonly status: 'initializing' }
  | { readonly status: 'unauthenticated' }
  | { readonly status: 'authenticating' }
  | { readonly status: 'refreshing'; readonly session: Session }
  | {
      readonly status: 'authenticated';
      readonly session: Session;
      readonly user: AuthUser | null;
    }
  | { readonly status: 'error'; readonly error: AuthError };

/** Narrowing helper for the `authenticated` variant. */
export function isAuthenticatedState(
  state: AuthState,
): state is Extract<AuthState, { status: 'authenticated' }> {
  return state.status === 'authenticated';
}
