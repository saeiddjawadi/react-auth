/** User attributes as a map of attribute name to value. */
export type UserAttributes = Readonly<Record<string, string>>;

/** A Cognito user as exposed by the SDK. */
export interface AuthUser {
  readonly username: string;
  /** The user's stable `sub` identifier. */
  readonly sub: string;
  readonly attributes: UserAttributes;
}
