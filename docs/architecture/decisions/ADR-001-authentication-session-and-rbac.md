# ADR-001: Authentication, sessions, and organization-scoped roles

- **Status:** Proposed in RES-010 / RES-011 implementation branch
- **Date:** 2026-11-29

## Context

RESCREW serves citizens, NGO teams, volunteers, shelters, veterinary providers, and platform operators. Users may belong to multiple organizations, and access to one organization's cases or facilities must not imply access to another organization's data. Sessions must be revocable, and access tokens must stop working after logout or session revocation.

## Decision

1. Public self-registration creates a citizen account only.
2. Passwords are stored as Argon2 hashes using pwdlib; plaintext passwords are never persisted.
3. The API issues short-lived signed JWT access tokens (15-minute default) bound to a persisted session ID.
4. Every authenticated request validates both the JWT and the corresponding active, unexpired database session.
5. Refresh tokens are opaque random values. Only SHA-256 hashes are stored in the sessions table.
6. Refresh tokens rotate on use. Reuse of a rotated token revokes the token family.
7. Logout and explicit session revocation invalidate tokens associated with that session.
8. Platform administrator is a global privilege, set only through a controlled bootstrap command. It is not assignable through public registration.
9. Organization roles are represented by user-to-organization memberships. Organization access requires an active membership, an explicitly allowed role, and a verified organization.
10. Role checks and organization scope checks are separate from the UI; hiding a tab is not authorization.

## Initial roles

- Global: citizen, platform_admin
- Organization membership: ngo_admin, ngo_coordinator, volunteer, shelter_manager, veterinarian, clinic_staff

The citizen role is implicit for a newly registered user; organization roles are stored on memberships.

## Consequences

- Session revocation requires a database lookup on authenticated requests. This is intentional for the initial pilot because revocation takes effect immediately.
- The organization and membership tables are introduced in this milestone only as the authorization foundation. Registration, verification, invitations, and service-area workflows remain RES-012 / RES-013.
- Browser login must later use a backend-for-frontend or secure HttpOnly cookie integration; browser code must not store refresh tokens in localStorage.
- Mobile clients must keep refresh tokens in OS-backed secure storage.
- Email/phone verification, password reset, login rate limiting, account recovery, and production identity-provider integration remain release prerequisites before public launch.
- JWT signing secrets must be unique outside local development. Staging and production settings reject the checked-in development secret.

## Alternatives considered

- **Long-lived access tokens without database session checks:** rejected because logout and administrative revocation would not take effect immediately.
- **Store raw refresh tokens:** rejected because a database read leak would expose reusable credentials.
- **A role claim as the only authorization source:** rejected because memberships and role status can change; organization-scoped checks must use current database state.
- **Public platform-admin registration:** rejected because it would allow privilege escalation.

## Follow-up

- RES-012 / RES-013: organization onboarding, verification, membership invitations, and service areas.
- Add auth endpoint rate limiting and email/phone verification before public pilot.
- Design browser HttpOnly-cookie/BFF integration with CSRF protections before shipping web login.
