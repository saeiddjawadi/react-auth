/**
 * Base class for every error thrown by the SDK.
 *
 * Subclasses let callers distinguish failure categories, while `cause`
 * preserves the underlying error (AWS SDK, fetch, storage) for debugging
 * without leaking sensitive values into messages.
 */
export class AuthError extends Error {
  constructor(message: string, options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause });
    // new.target.name keeps subclass names correct without per-class boilerplate.
    this.name = new.target.name;
  }
}

/** Configuration was missing or invalid (bad region, missing client id, etc.). */
export class ConfigurationError extends AuthError {}

/** A credential / sign-in / challenge operation failed or was rejected. */
export class AuthenticationError extends AuthError {}

/** An OAuth / OIDC flow failed (state mismatch, missing transaction, etc.). */
export class OAuthError extends AuthError {}

/** Reading or writing persisted authentication data failed. */
export class StorageError extends AuthError {}

/** A network request to Cognito or a token endpoint failed. */
export class NetworkError extends AuthError {}

/** Session lifecycle failure: expiry, invalid refresh, restoration, etc. */
export class SessionError extends AuthError {}

/** Runtime type guard for SDK errors. */
export function isAuthError(value: unknown): value is AuthError {
  return value instanceof AuthError;
}
