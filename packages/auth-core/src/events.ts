import type { AuthError } from './errors';
import type { AuthUser } from './user';

/**
 * Lifecycle events emitted by the SDK.
 *
 * These are signals: they intentionally carry no tokens. Consumers that need
 * the full state read it from the SDK instance; keeping credentials out of
 * events avoids accidentally logging or persisting them via subscribers.
 */
export type AuthEvent =
  | { readonly type: 'signedIn' }
  | { readonly type: 'signedOut' }
  | { readonly type: 'sessionRestored' }
  | { readonly type: 'sessionRefreshed' }
  | { readonly type: 'tokenExpired' }
  | { readonly type: 'userUpdated'; readonly user: AuthUser }
  | { readonly type: 'authenticationError'; readonly error: AuthError };

export type AuthEventListener = (event: AuthEvent) => void;

/** Minimal subscription surface exposed to React / Redux integrations. */
export interface AuthEventBus {
  /** Subscribes to all events; returns an unsubscribe function. */
  subscribe(listener: AuthEventListener): () => void;
}
