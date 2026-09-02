// Public API of @voquisreactauth/auth-core.
//
// Only these symbols are part of the package contract. Internal modules are
// not exported so consumers cannot reach implementation details.

// Errors (runtime values)
export {
  AuthError,
  AuthenticationError,
  ConfigurationError,
  NetworkError,
  OAuthError,
  SessionError,
  StorageError,
  isAuthError,
} from './errors';

// Types
export type { CognitoAuthConfig } from './config';
export type { AuthTokens } from './tokens';
export type { Session } from './session';
export type { AuthUser, UserAttributes } from './user';
export type {
  AuthChallenge,
  ChallengeName,
  CodeDeliveryDetails,
  CodeDeliveryResult,
  SignInResult,
  SignUpResult,
} from './results';
export type { OAuthConfig, OAuthResult, OAuthStartResult, OAuthTransaction } from './oauth';
export type { AuthState } from './state';
export type { AuthEvent, AuthEventBus, AuthEventListener } from './events';
export type { TokenStorage, TransactionStorage } from './storage';
export type { CryptoProvider, PkcePair } from './crypto';

// Runtime helpers
export { isAuthenticatedState } from './state';
