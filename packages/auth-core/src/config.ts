import type { OAuthConfig } from './oauth';

/**
 * Strongly typed SDK configuration for AWS Cognito.
 *
 * Only values needed by every flow are required. `oauth` is only necessary
 * when using the OAuth / Hosted UI flow.
 */
export interface CognitoAuthConfig {
  /** AWS region of the user pool, e.g. `us-east-1`. */
  readonly region: string;
  /** Cognito user pool id, e.g. `us-east-1_AbCdEf123`. */
  readonly userPoolId: string;
  /** Public app client id used by this client (never a client secret). */
  readonly userPoolClientId: string;
  /** OAuth / Hosted UI settings; required only for OAuth flows. */
  readonly oauth?: OAuthConfig;
}
