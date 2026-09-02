import type { OAuthTransaction } from './oauth';
import type { Session } from './session';

/**
 * Persists long-lived authentication data (the session / tokens).
 *
 * Web and Expo provide concrete implementations (localStorage vs.
 * expo-secure-store). Core never touches platform storage directly.
 */
export interface TokenStorage {
  save(session: Session): Promise<void>;
  read(): Promise<Session | null>;
  clear(): Promise<void>;
}

/**
 * Persists short-lived OAuth transactions (state, PKCE verifier, nonce).
 *
 * Kept separate from `TokenStorage` so temporary OAuth values are never
 * treated as durable session data and are cleaned up after the callback.
 */
export interface TransactionStorage {
  save(transaction: OAuthTransaction): Promise<void>;
  read(): Promise<OAuthTransaction | null>;
  clear(): Promise<void>;
}
