import type { Session } from './session';

/**
 * A challenge Cognito may return during sign-in when more steps are required
 * (MFA, a new password, etc.) before a session can be issued.
 */
export type ChallengeName =
  | 'SMS_MFA'
  | 'SOFTWARE_TOKEN_MFA'
  | 'SELECT_MFA_TYPE'
  | 'MFA_SETUP'
  | 'NEW_PASSWORD_REQUIRED'
  | 'CUSTOM_CHALLENGE'
  // Allow additional challenge names issued by Cognito in the future.
  | (string & {});

export interface AuthChallenge {
  readonly name: ChallengeName;
  /** Opaque Cognito session token required by RespondToAuthChallenge. */
  readonly sessionToken: string;
  /** Challenge parameters returned by Cognito (delivery medium, etc.). */
  readonly parameters: Readonly<Record<string, string>>;
}

/**
 * Result of `signIn`.
 *
 * A `challenge` result means authentication is not finished and must be
 * completed (e.g. answering an MFA challenge) before a session exists.
 */
export type SignInResult =
  | { readonly kind: 'success'; readonly session: Session }
  | { readonly kind: 'challenge'; readonly challenge: AuthChallenge };

/** Where Cognito sent a verification code. */
export interface CodeDeliveryDetails {
  readonly destination?: string;
  readonly deliveryMedium: 'EMAIL' | 'SMS' | 'UNKNOWN';
  readonly attributeName?: string;
}

/** Result of `signUp`. An account may require confirmation before sign-in. */
export interface SignUpResult {
  readonly userSub: string;
  /** True when the account is already confirmed (no code required). */
  readonly userConfirmed: boolean;
  readonly codeDelivery?: CodeDeliveryDetails;
}

/** Result of resending a confirmation / password-reset code. */
export interface CodeDeliveryResult {
  readonly codeDelivery: CodeDeliveryDetails;
}
