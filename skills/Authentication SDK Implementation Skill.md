# Authentication SDK Implementation Skill

## Role

You are implementing a production-quality, cross-platform TypeScript authentication SDK.

The SDK must support:

- React Web
- Expo / React Native
- AWS Cognito User Pools
- OAuth 2.0
- OpenID Connect
- Authorization Code + PKCE
- Platform-specific authentication flows
- Platform-specific secure storage
- Session restoration and token refresh
- Optional React integration
- Optional Redux Toolkit integration

The SDK will be published as npm packages and must be designed as a reusable library rather than as application-specific authentication code.

---

# 1. Primary Goals

Prioritize the following, in this order:

1. Correctness
2. Security
3. Readability
4. Maintainability
5. Testability
6. Simplicity
7. Good developer experience
8. Bundle efficiency and tree-shaking

Do not optimize for architectural sophistication.

The goal is:

> Simple architecture + Clear boundaries + Small cohesive modules + Explicit dependencies + Useful comments + Strong typing + Good tests

Avoid:

> Many abstractions + Many patterns + Deep inheritance + Hidden behavior + Clever code

---

# 2. Mandatory Technology Stack

The following technologies/libraries are mandatory unless a genuine technical incompatibility is discovered.

## Core tooling

- TypeScript
- pnpm
- Vitest
- standard `fetch`

## AWS Cognito

Use:

- `@aws-sdk/client-cognito-identity-provider`

This package is responsible for direct Cognito User Pool API operations such as:

- Sign up
- Confirm sign up
- Resend confirmation code
- Sign in
- Sign out where applicable
- Password reset
- Password confirmation
- Password change
- User information
- User attributes
- MFA-related Cognito operations where required

Do not use AWS Amplify.

## Web OAuth / OIDC

Use:

- `oidc-client-ts`

`auth-web` is responsible for integrating the platform-neutral authentication engine with browser OAuth/OIDC functionality.

Use Authorization Code + PKCE.

Do not implement a custom OAuth/OIDC client if `oidc-client-ts` provides the required functionality.

## Expo

Use:

- `expo-auth-session`
- `expo-secure-store`
- `expo-crypto`

Responsibilities:

### `expo-auth-session`

Browser-based OAuth authentication and redirect handling.

### `expo-secure-store`

Secure persistence of sensitive authentication data on supported native platforms.

### `expo-crypto`

Cryptographic/random functionality required by the Expo adapter.

Do not implement custom cryptographic primitives.

## React

Use:

- `react`

Only `auth-react` may depend on React.

## Redux

Use:

- `@reduxjs/toolkit`

Only `auth-redux` may depend on Redux Toolkit.

Redux is optional for application developers and must not be required by Core.

---

# 3. Package Architecture

Use this monorepo structure:

```text
@voquisreactauth/auth-core
@voquisreactauth/auth-react
@voquisreactauth/auth-web
@voquisreactauth/auth-expo
@voquisreactauth/auth-redux
```

Architecture:

```text
                    APPLICATION
                         │
             ┌───────────┴───────────┐
             │                       │
          React                  Optional Redux
             │                       │
             └───────────┬───────────┘
                         │
                    AUTH CORE
                         │
        ┌────────────────┼────────────────┐
        │                │                │
     Cognito          OAuth            Session
        │             Interface        Manager
        │                │                │
        └────────────────┼────────────────┘
                         │
                 Platform Adapters
                         │
          ┌──────────────┴──────────────┐
          │                             │
        WEB                           EXPO
          │                             │
   Web OAuth                       AuthSession
   Web Storage                    SecureStore
   Web Crypto                    Expo Crypto
          │                             │
          └──────────────┬──────────────┘
                         │
                   AWS COGNITO
```

---

# 4. Package Responsibilities

## `auth-core`

Contains all platform-independent authentication logic.

Responsibilities include:

- Cognito API interaction
- Authentication operations
- Token lifecycle
- Session lifecycle
- OAuth abstractions
- PKCE abstractions
- State/nonce handling abstractions
- Storage abstractions
- HTTP abstraction
- Crypto abstraction
- Authentication state
- Events
- Error normalization
- Session restoration
- Token refresh
- Concurrent refresh protection

Core must be usable without React, React Native, Expo, browser APIs, or Redux.

---

## `auth-web`

Contains browser-specific functionality.

Responsibilities:

- Web OAuth/OIDC integration
- `oidc-client-ts`
- Browser redirect handling
- Web storage implementation
- Web crypto implementation
- Web-specific callback handling
- Browser-specific OAuth configuration

This package may depend on:

- `auth-core`
- `oidc-client-ts`

It must not move browser-specific logic into Core.

---

## `auth-expo`

Contains Expo-specific functionality.

Responsibilities:

- Expo OAuth authentication
- `expo-auth-session`
- Secure storage
- `expo-secure-store`
- Crypto integration
- `expo-crypto`
- Expo redirect handling
- Native/browser authentication flow integration

This package may depend on:

- `auth-core`
- `expo-auth-session`
- `expo-secure-store`
- `expo-crypto`

---

## `auth-react`

React integration only.

Responsibilities may include:

- React provider
- React hooks
- React context
- React-specific subscriptions
- Convenient access to authentication state

Do not duplicate authentication logic here.

React components/hooks must delegate to Core.

---

## `auth-redux`

Optional Redux Toolkit integration.

Responsibilities:

- Redux slice
- Redux selectors
- Redux actions/thunks where genuinely useful
- Synchronization with Core authentication state

Do not move authentication business logic into Redux.

Core remains the source of truth.

Redux must be optional.

---

# 5. Core Boundary

`auth-core` MUST NOT import or depend on:

- React
- React Native
- Expo
- `expo-auth-session`
- `expo-secure-store`
- `expo-crypto`
- `oidc-client-ts`
- Redux
- Redux Toolkit
- Zustand
- `localStorage`
- `sessionStorage`
- `window`
- `document`
- browser APIs
- Node-only APIs
- AWS Amplify
- platform-specific crypto implementations

Core must remain platform independent.

---

# 6. Dependency Injection

Use explicit dependency injection where platform functionality is required.

Do not introduce a DI framework.

Use simple interfaces and explicit dependencies.

For example, Core may depend conceptually on:

- TokenStorage
- TransactionStorage
- CryptoProvider
- HttpClient
- OAuthProvider

The actual implementations are supplied by Web or Expo.

Do not create a generic dependency-injection architecture.

---

# 7. Storage Architecture

Do not make `localStorage` part of Core.

Separate persistent authentication data from temporary OAuth transaction data.

At minimum, distinguish conceptually between:

### TokenStorage

For long-lived authentication/session data.

Possible contents:

- Access token
- ID token
- Refresh token
- Token expiration
- Session metadata

### TransactionStorage

For temporary OAuth transaction state.

Possible contents:

- State
- Nonce
- PKCE code verifier
- Redirect-related transaction data

Platform adapters decide how these are persisted.

The storage interface must be small and strongly typed.

Do not create a repository abstraction merely to wrap storage.

---

# 8. Crypto Architecture

Core must not directly use:

- `window.crypto`
- `crypto.subtle`
- Expo Crypto
- Node crypto

Instead, define a minimal `CryptoProvider` abstraction for operations genuinely required by authentication.

It may support:

- Secure random values
- PKCE code verifier generation
- PKCE challenge generation
- State generation
- Nonce generation
- Hashing where required

Use platform-specific implementations.

Never implement cryptographic algorithms unnecessarily when an approved platform/library implementation already provides them.

---

# 9. HTTP Architecture

Use standard `fetch` as the default HTTP technology.

Do not make Axios a Core dependency.

Define a minimal HTTP abstraction only if needed to make Core testable and platform-independent.

Do not create an elaborate HTTP framework.

The HTTP abstraction should make it possible to:

- Send requests
- Pass headers
- Pass body
- Read status
- Read response data
- Handle errors

Tests should be able to mock HTTP requests without contacting AWS.

---

# 10. Cognito

Use AWS Cognito User Pools.

Core should encapsulate Cognito operations behind a clear API.

Support, as applicable:

- Sign up
- Confirm sign up
- Resend confirmation code
- Sign in
- Sign out
- Forgot password
- Confirm forgot password
- Change password
- Get current user
- Get user attributes
- Update user attributes
- Session restoration
- Token refresh
- MFA flows

Do not expose raw AWS SDK implementation details unnecessarily through the public SDK API.

The SDK should provide a clean developer-facing API.

---

# 11. OAuth / OIDC

OAuth/OIDC is a first-class capability.

Use:

> Authorization Code + PKCE

Do not use implicit flow for new implementations.

The architecture must support:

- Authorization request
- State
- Nonce where applicable
- PKCE code verifier
- PKCE code challenge
- Redirect URI
- Authorization callback
- Code exchange
- Token handling
- Error handling
- Transaction cleanup

The Core should define platform-neutral OAuth concepts.

Web and Expo provide the platform-specific implementations.

Do not duplicate OAuth business logic between Web and Expo.

---

# 12. OAuth Transaction Security

Every OAuth authentication transaction must correctly handle:

- State
- PKCE
- Nonce where required
- Redirect URI
- Transaction lifecycle
- Callback validation
- Error handling
- Cleanup

Invalid or unexpected state must cause authentication failure.

Do not silently accept an OAuth callback when its transaction cannot be validated.

Never log:

- Authorization codes
- Access tokens
- ID tokens
- Refresh tokens
- Client secrets
- Passwords
- PKCE code verifiers
- Sensitive OAuth transaction values

---

# 13. Authentication State

Do not model authentication only as:

```text
isLoggedIn = true/false
```

Use a strongly typed authentication state model.

It should be able to distinguish states such as:

- Initializing
- Unauthenticated
- Authenticating
- Authenticated
- Refreshing
- Error

Use discriminated unions where appropriate.

Avoid introducing a state-machine framework unless the implementation proves that one is actually necessary.

The state model must remain easy to understand.

---

# 14. Session Manager

The Session Manager is responsible for:

- Session restoration
- Session expiration
- Refresh
- Sign out
- Session invalidation
- Clock skew handling
- Authentication state transitions
- Refresh failure handling
- Concurrent refresh protection

## Concurrent refresh

Multiple callers must not independently refresh the same expired session.

If several consumers request a token while a refresh is already running:

- reuse the existing refresh operation
- return the same result to waiting consumers
- avoid issuing unnecessary parallel refresh requests

This behavior must be explicitly tested.

---

# 15. Token Manager

The Token Manager handles:

- Access token
- ID token
- Refresh token
- Expiration
- Token availability
- Token refresh coordination

Expose simple methods such as:

- `getAccessToken()`
- `getIdToken()`
- `refreshSession()`

Do not expose internal token-storage implementation details.

Never log token values.

---

# 16. Public API

The public API should remain small and obvious.

Conceptually support:

```text
signUp
confirmSignUp
resendConfirmationCode

signIn
signOut

forgotPassword
confirmForgotPassword
changePassword

getCurrentUser
getUserAttributes
updateUserAttributes

getSession
getAccessToken
getIdToken
refreshSession
isAuthenticated

signInWithOAuth
handleOAuthCallback
```

The exact API may be adjusted during implementation if required by Cognito or the selected libraries, but do not expand it without a clear reason.

Prefer one obvious way to perform each operation.

---

# 17. MFA

The architecture must support MFA without forcing a breaking redesign later.

Cognito operations may produce intermediate authentication states requiring:

- MFA challenge
- Challenge response
- Additional authentication steps

Do not assume every successful sign-in is a single request/response operation.

Represent intermediate authentication states explicitly and type them properly.

Do not build a huge generic authentication state machine.

---

# 18. Authentication Events

Provide a lightweight event/subscription mechanism if useful to the public API.

Potential events:

- signedIn
- signedOut
- sessionRestored
- sessionRefreshed
- tokenExpired
- userUpdated
- authenticationError

Events must not contain sensitive credentials.

Do not introduce a generic enterprise event-bus architecture.

---

# 19. Error Handling

Create a consistent, strongly typed error model.

Normalize errors from:

- Cognito
- OAuth
- OIDC
- HTTP
- Storage
- Crypto
- PKCE
- Configuration
- Session handling
- Validation

Errors should provide useful machine-readable information.

Do not expose:

- passwords
- access tokens
- ID tokens
- refresh tokens
- client secrets
- authorization codes
- PKCE verifiers

in error messages or logs.

Error handling should remain simple.

Do not create dozens of artificial error classes unless they provide meaningful value.

---

# 20. Security Rules

The SDK must follow these rules:

- Never embed Cognito client secrets in Web or mobile applications.
- Never embed AWS access keys or private AWS credentials in frontend/mobile applications.
- Use public Cognito app clients for public clients where appropriate.
- Use Authorization Code + PKCE.
- Validate OAuth state.
- Use secure randomness.
- Protect PKCE transactions.
- Avoid logging credentials.
- Do not treat token deletion as equivalent to server-side token revocation.
- Clearly distinguish local sign-out from provider/Hosted UI logout.
- Document Web token-storage risks.
- Do not claim Web storage is equivalent to native secure storage.
- Prefer memory-first approaches where appropriate.
- Document BFF/httpOnly-cookie architecture as an alternative for applications that can use a backend.
- Do not silently weaken security to simplify implementation.

---

# 21. Logout Semantics

Clearly distinguish:

### Local sign-out

Removes local session/token state.

### Cognito/provider logout

Terminates the relevant provider/browser session where supported.

Deleting locally stored tokens does not automatically mean already-issued server-side tokens have been revoked.

The SDK documentation must explain this distinction.

---

# 22. API Client Integration

Applications should be able to obtain an access token through:

```text
getAccessToken()
```

The SDK must not tightly couple itself to Axios or another HTTP client.

Applications may use their preferred API client.

The SDK's responsibility is authentication and token lifecycle, not becoming an application-wide HTTP framework.

---

# 23. Simplicity Rules

This is a critical requirement.

Generated code must be:

- Simple
- Readable
- Explicit
- Small
- Strongly typed
- Easy to debug
- Easy to test

Do NOT introduce abstractions simply because they are architecturally fashionable.

Avoid unnecessary:

- Factories
- Abstract factories
- Builders
- Repositories
- Strategies
- Facades
- Mediators
- Command buses
- Event buses
- Service locators
- DI containers
- Generic wrappers
- Base classes
- Decorators
- Deep inheritance
- Generic utility layers

An interface is justified when it:

1. Isolates a platform dependency
2. Enables deterministic testing
3. Defines a real public contract
4. Represents a genuinely replaceable implementation
5. Protects Core from platform-specific code

Otherwise, prefer concrete code.

---

# 24. Code Style

Prefer:

- Composition over inheritance
- Explicit dependencies
- Small cohesive modules
- Simple functions
- Clear names
- Early returns
- Straightforward control flow
- Strong TypeScript types
- Discriminated unions where useful

Avoid:

- Clever code
- Excessive generic types
- Nested ternaries
- Reflection
- Metaprogramming
- Magic behavior
- Excessive callbacks
- Hidden side effects
- Global mutable state

Do not fragment every three lines into a separate function.

Small functions are good; artificial fragmentation is not.

---

# 25. Comments

Comments are required when they provide useful context.

Comments should explain:

> WHY

not:

> WHAT

Good comments explain:

- Security decisions
- Non-obvious Cognito behavior
- OAuth/PKCE requirements
- Refresh concurrency behavior
- Platform limitations
- Workarounds for library behavior
- Important invariants

Avoid comments that simply restate the code.

---

# 26. Global State

Do not use global mutable authentication state.

Prefer explicit instances:

```text
createAuth(...)
```

Each application should be able to create and control its own authentication instance.

Do not automatically initialize authentication merely by importing a package.

No import-time side effects.

---

# 27. Tree Shaking and Package Design

Packages must be tree-shakeable.

Avoid unnecessary side effects.

Use explicit package exports.

Do not expose internal implementation files as part of the public API.

Consumers should import from package entry points.

Examples must use public package exports only.

Never make examples depend on internal source paths.

---

# 28. TypeScript

Use strict TypeScript configuration.

Requirements:

- Strong typing
- Minimal `any`
- Explicit public types
- Good discriminated unions
- Typed errors
- Typed configuration
- Typed storage interfaces
- Typed authentication state
- Typed OAuth results

Do not use advanced TypeScript features merely to demonstrate type-system sophistication.

Readable types are more important than clever types.

---

# 29. Dependency Policy

## MANDATORY

- TypeScript
- pnpm
- `@aws-sdk/client-cognito-identity-provider`
- `oidc-client-ts`
- `expo-auth-session`
- `expo-secure-store`
- `expo-crypto`
- `react`
- `@reduxjs/toolkit`
- standard `fetch`
- `vitest`

## ALLOWED

Additional dependencies are allowed only when there is a clear technical reason.

Before adding one, verify:

- It solves a real problem.
- Existing dependencies do not already solve it.
- It is maintained and appropriate.
- It does not violate package boundaries.
- It does not create unnecessary runtime or bundle cost.
- It does not duplicate another solution.
- Its license is compatible.

## FORBIDDEN

Do not introduce:

- AWS Amplify
- Zustand
- Redux inside Core
- React inside Core
- Expo inside Core
- Browser APIs inside Core
- Custom cryptographic primitives
- Custom OAuth/OIDC implementation when the approved library covers the requirement
- DI frameworks
- Large generic utility frameworks
- Duplicate libraries solving the same problem

---

# 30. Reuse Before Reinventing

Prefer mature libraries for capabilities that are already solved correctly.

Use approved libraries for:

- OAuth 2.0
- OIDC
- Authorization Code
- PKCE
- Cognito operations
- Secure storage
- Platform authentication
- Cryptographic randomness
- Testing
- Redux integration

Do not reimplement standards unnecessarily.

However, do not add a library for trivial functionality that can be implemented clearly with a few lines of maintainable code.

---

# 31. Mandatory Library Conflict Rule

If a mandatory library becomes technically incompatible with the repository or required architecture:

STOP.

Do not silently replace it.

Report:

1. Which mandatory dependency is affected
2. What failed
3. Why it is incompatible
4. What replacement is proposed
5. Which package boundary is affected
6. What architectural impact the replacement has
7. Whether public APIs would change

Wait for a decision before replacing the mandatory library.

---

# 32. Existing Repository Rule

Before changing the repository:

1. Inspect the existing structure.
2. Inspect existing dependencies.
3. Inspect package manager configuration.
4. Inspect TypeScript configuration.
5. Inspect linting and formatting configuration.
6. Inspect existing test infrastructure.
7. Inspect build tooling.
8. Inspect existing conventions.

Do not replace working infrastructure without a reason.

Do not create duplicate configuration.

Reuse sound existing infrastructure where compatible.

---

# 33. Monorepo Structure

Use a pnpm workspace.

Keep the directory structure shallow and obvious.

Conceptually:

```text
packages/
  auth-core/
  auth-react/
  auth-web/
  auth-expo/
  auth-redux/

examples/
  web/
  expo/

docs/
```

Do not create unnecessary nested architectural directories.

Organize Core around cohesive responsibilities rather than patterns.

---

# 34. Implementation Order

Implement in phases.

## Phase 1 — Repository Analysis

Inspect:

- Existing repository
- Dependencies
- Tooling
- Build
- Test setup
- Workspace
- Existing source
- Existing conventions

Do not modify anything yet unless required for analysis.

---

## Phase 2 — Architecture and Types

Define:

- Package boundaries
- Configuration types
- Authentication state
- Session types
- Token types
- OAuth types
- Storage interfaces
- Crypto interface
- HTTP interface
- Error model

Keep the types minimal.

---

## Phase 3 — Core Cognito

Implement:

- Cognito client
- Sign up
- Confirmation
- Sign in
- Sign out
- Password recovery
- Password change
- User retrieval
- User attributes

Use the AWS SDK.

---

## Phase 4 — Token and Session Management

Implement:

- Token storage
- Session restoration
- Token expiration
- Refresh
- Concurrent refresh protection
- Session state
- Sign out cleanup

Write tests immediately.

---

## Phase 5 — Web

Implement:

- `auth-web`
- `oidc-client-ts`
- Web OAuth
- Web storage adapter
- Web crypto adapter
- Callback handling

Keep browser-specific behavior out of Core.

---

## Phase 6 — Expo

Implement:

- `auth-expo`
- `expo-auth-session`
- `expo-secure-store`
- `expo-crypto`
- Expo OAuth flow
- Secure storage adapter
- Callback handling

Keep Expo-specific behavior out of Core.

---

## Phase 7 — React

Implement:

- Provider
- Hooks
- Context
- React subscriptions

React integration must delegate to Core.

---

## Phase 8 — Redux

Implement:

- Redux Toolkit slice
- Selectors
- State synchronization

Redux must remain optional.

---

## Phase 9 — Tests

Implement:

- Unit tests
- Integration tests
- Adapter tests
- OAuth tests
- Session tests
- Refresh concurrency tests

---

## Phase 10 — Examples

Create:

- Web example
- Expo example

Examples must consume only public package exports.

---

## Phase 11 — Documentation

Document:

- Installation
- Package responsibilities
- Cognito setup
- OAuth setup
- PKCE
- Web usage
- Expo usage
- React usage
- Redux usage
- Storage
- Security
- Session lifecycle
- Logout semantics
- API reference
- Troubleshooting

---

## Phase 12 — Final Verification

Run:

- Typecheck
- Lint
- Unit tests
- Integration tests
- Build
- Package validation

Review generated package exports.

Review dependency graph.

Review bundle/package boundaries.

Review for unnecessary abstractions.

Review documentation against actual implementation.

---

# 35. Testing Requirements

Use Vitest.

Tests must cover at minimum:

## Configuration

- Valid configuration
- Invalid configuration
- Missing required values

## Sign-up

- Successful sign-up
- Validation errors
- Cognito errors

## Confirmation

- Successful confirmation
- Invalid code
- Expired code
- Resend confirmation

## Sign-in

- Successful sign-in
- Invalid credentials
- Unconfirmed user
- MFA/intermediate challenge
- Cognito errors

## Sign-out

- Local cleanup
- Provider/browser logout where applicable
- Cleanup after failures

## Password

- Forgot password
- Confirmation
- Password change
- Error handling

## Session

- Restore session
- No existing session
- Expired access token
- Valid access token
- Refresh
- Refresh failure
- Session invalidation
- Concurrent refresh

## User

- Current user
- Get attributes
- Update attributes

## OAuth

Test:

- Authorization request
- State
- PKCE
- Nonce where applicable
- Callback
- Valid callback
- Invalid state
- Missing transaction
- OAuth errors
- Redirect handling
- Transaction cleanup

## Storage

Use in-memory/mock implementations.

Test:

- Save
- Read
- Remove
- Clear
- Serialization
- Failure handling

## HTTP

Mock Cognito/network requests.

Automated tests must not require real AWS credentials.

## Web

Mock:

- `oidc-client-ts`
- Browser storage where applicable
- Browser crypto where applicable

## Expo

Mock:

- `expo-auth-session`
- `expo-secure-store`
- `expo-crypto`

---

# 36. Integration Tests

Provide integration coverage for:

### Email/password lifecycle

```text
Sign up
  ↓
Confirm
  ↓
Sign in
  ↓
Session
  ↓
Access token
  ↓
Refresh
  ↓
Sign out
```

### OAuth lifecycle

```text
Start OAuth
  ↓
PKCE/state transaction
  ↓
Redirect
  ↓
Callback
  ↓
Token/session
  ↓
Authenticated
  ↓
Refresh
  ↓
Sign out
```

Tests should not require real AWS credentials unless explicitly creating a separate optional end-to-end test suite.

---

# 37. Documentation Requirements

Documentation must clearly explain:

## Cognito

- User Pool
- App Client
- Client secret considerations
- Callback URLs
- Logout URLs
- OAuth flows
- Scopes
- Identity providers
- Hosted UI / managed login
- Cognito domain
- PKCE

## Web

- Installation
- Configuration
- Redirect handling
- Storage security
- Session restoration
- Logout

## Expo

- Installation
- Redirect URI
- `expo-auth-session`
- Secure storage
- Platform configuration
- OAuth flow

## Security

Explain:

- Public clients
- Client secrets
- PKCE
- Token storage
- Web security
- Native secure storage
- Logout semantics
- Token expiration
- Refresh tokens
- BFF/httpOnly-cookie alternatives

Documentation must not make stronger security claims than the implementation actually provides.

---

# 38. Agent Behavior

When implementing the project:

1. Inspect before changing.
2. Plan before writing large amounts of code.
3. Implement one phase at a time.
4. Keep changes focused.
5. Run relevant tests after each meaningful phase.
6. Fix failures before moving forward.
7. Do not silently change architectural decisions.
8. Do not silently replace mandatory libraries.
9. Do not introduce unnecessary dependencies.
10. Do not add abstractions without justification.
11. Keep public APIs minimal.
12. Keep comments useful.
13. Keep security behavior explicit.
14. Keep documentation synchronized with implementation.

---

# 39. When an Architectural Decision Is Unclear

Do not guess when the decision materially affects:

- Package boundaries
- Security
- Public API
- OAuth behavior
- Token storage
- Cognito behavior
- Required dependencies
- Cross-platform architecture

Instead:

1. Identify the ambiguity.
2. Explain the competing options briefly.
3. State the recommended option.
4. Explain the architectural impact.
5. Ask for a decision if the choice cannot safely be made from existing requirements.

For small implementation details, use reasonable engineering judgment and continue.

---

# 40. No Premature Generalization

The SDK currently targets AWS Cognito.

Do not build a generic:

```text
IdentityProvider
AuthProviderFactory
ProviderRegistry
UniversalAuthAdapter
```

architecture merely because another provider may be supported someday.

Design clean boundaries, but implement only what the current requirements need.

Future extensibility must not make the current implementation unnecessarily complicated.

---

# 41. No Duplicate Logic

There must be one source of truth for:

- Authentication rules
- Session lifecycle
- Token lifecycle
- Error normalization
- Authentication state

Web and Expo must not each implement their own version of the same authentication engine.

Platform packages adapt platform capabilities.

Core owns shared authentication behavior.

---

# 42. Quality Gate

Before considering the implementation complete, verify all of the following:

### Architecture

- Core has no platform dependencies.
- Web and Expo logic are separated.
- React is optional.
- Redux is optional.
- No unnecessary abstraction layers exist.

### Security

- PKCE is correctly implemented through approved libraries/abstractions.
- OAuth state is validated.
- Sensitive credentials are not logged.
- No frontend secrets are embedded.
- Storage security is documented.
- Logout semantics are accurate.

### Code

- TypeScript is strict.
- Public APIs are typed.
- Code is readable.
- Comments explain non-obvious WHY decisions.
- No unnecessary complexity exists.
- No global mutable auth state exists.
- No import-time authentication side effects exist.

### Dependencies

- Mandatory libraries are used.
- No forbidden libraries are used.
- No duplicate libraries were added.
- Every additional dependency has a justification.

### Testing

- Critical authentication flows are covered.
- Session restoration is covered.
- Refresh is covered.
- Concurrent refresh is covered.
- OAuth/PKCE is covered.
- Storage is covered.
- Platform adapters are covered.

### Packaging

- Packages build successfully.
- Public exports are correct.
- Internal modules are not accidentally exposed.
- Tree-shaking is supported.
- Examples use public APIs only.

### Documentation

- Documentation matches the actual implementation.
- Cognito setup is documented.
- OAuth/PKCE is documented.
- Web and Expo setup are documented.
- Security limitations are documented.

---

# 43. Final Engineering Principle

Do not mistake a sophisticated architecture for a good architecture.

The implementation should feel obvious to another experienced TypeScript developer reading the repository for the first time.

Every:

- package
- class
- interface
- abstraction
- dependency
- layer
- helper
- event
- generic type

must have a clear reason to exist.

If removing an abstraction makes the code easier to understand without sacrificing correctness, security, testability, or a real architectural boundary, remove the abstraction.

The final SDK should be:

> Secure enough for production, strongly typed, cross-platform, well tested, easy to understand, and deliberately simple.