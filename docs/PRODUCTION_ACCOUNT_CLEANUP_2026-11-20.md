# Fixed-inventory Production account cleanup

Date 2026-11-20. Project pyzyxgpcfwpcqyqrihuo.
Canonical site https://ngo-eight-umber.vercel.app.

## Result

The fixed account inventory was captured at 2026-11-20T03:22:37.146Z. All 26 targeted
non-Admin Auth identities, 21 application accounts and 13 attributable Storage
objects have been removed. All three services were independently checked after
deletion. No later-created identity was added to the deletion inventory.

The original Admin Auth UUID ef236ebf-b38f-478e-94c1-478fb5599f4b and app UUID
f2e2c2e6-9edf-457a-9785-69f866040449 remain linked with role ADMIN.
The full application/profile preservation fingerprint matches the initial state.
The operator confirmed private Admin login before cleanup and confirmed Dashboard
and Vehicles still load after the deletion transaction committed.

## Account and file counts

| Category | Before | Deleted | After |
|---|---:|---:|---:|
| Auth identities | 27 | 26 | 1 ADMIN |
| Application accounts | 22 | 21 | 1 ADMIN |
| Non-Admin Donor accounts | 6 | 6 | 0 |
| Volunteer accounts | 11 | 11 | 0 |
| Driver accounts | 4 | 4 | 0 |
| Unlinked Auth identities | 5 | 5 | 0 |
| profile-photos objects | 2 | 2 | 0 |
| volunteer-identity-private objects | 12 | 11 | 1 unattributed |

Both private bucket definitions and their configuration remain present.
The remaining identity file was outside the fixed target ownership/reference set.
It was preserved rather than assumed to belong to a deleted identity.

## Database counts

All counts are actual initial and final read-only inventories. Deleted counts are
matched row counts from the committed targeted transaction.

| Table | Before | Deleted | After |
|---|---:|---:|---:|
| app.app_users | 22 | 21 | 1 |
| app.distribution_centers | 4 | 0 | 4 |
| app.donors | 7 | 6 | 1 |
| app.drivers | 4 | 4 | 0 |
| app.identity_registration_attempts | 13 | 11 | 2 |
| app.identity_review_events | 10 | 10 | 0 |
| app.identity_storage_objects | 12 | 11 | 1 |
| app.people | 15 | 15 | 0 |
| app.push_devices | 8 | 8 | 0 |
| app.push_notifications | 11 | 11 | 0 |
| app.schema_migrations | 16 | 0 | 16 |
| app.vehicles | 6 | 4 | 2 |
| app.vessels | 4 | 0 | 4 |
| app.volunteer_applications | 11 | 11 | 0 |
| app.volunteer_availability | 3 | 3 | 0 |
| app.volunteer_identity_documents | 11 | 11 | 0 |
| app.volunteer_registration_rate_limits | 23 | 12 | 11 |
| app.volunteers | 11 | 11 | 0 |

Total application-table rows deleted: 149.
Operational donation, pickup and assignment histories were already empty and were
not cleared again. Four vehicles linked to the targeted Drivers were associated
account cleanup. Two unassigned vehicles, four distribution centers, four reference
vessels and the Admin-linked Donor profile were preserved.

Two unattributed registration attempts, one unattributed identity registry record
and one identity file remain outside the fixed account ownership set. Eleven
shared/IP rate-limit buckets remain. Only the 12 identifiable target-email buckets
were removed. Clearing unattributed or shared records would require additional scope.

## Execution and safety

No maintenance window, signup/login/upload disabling, Auth/SMTP configuration change,
deployment, application-code change, staging environment or new backup occurred.
Existing historical backups and recovery keys were untouched.

Before each destructive file/account batch, the protected Admin and a fresh targeted
Auth/application inventory were checked. New identities were excluded by UUID.
Storage objects were removed using Supabase Storage API. Auth identities were
removed using the official Auth Admin API. No SQL DELETE targeted auth.users or
storage.objects.

The account transaction used explicit ownership predicates and foreign-key-safe
ordering. Drivers and their linked vehicles were removed in one statement, with
the fixed-vehicle guard and all foreign keys enabled. The statement was first
verified using synthetic data in a network-isolated disposable PostgreSQL instance.
The complete account deletion transaction was then rehearsed and rolled back in
Production before irreversible Storage/Auth operations.

The transaction preserved the Admin/profile and structure fingerprints before
commit. Schema objects, grants, policies, functions, trigger state, bucket
configuration and all 16 migration ledger entries matched the initial fingerprint.
No schema changes, trigger disabling, blanket cascades or account recreation occurred.
The disposable synthetic test container was stopped and removed.

## Independent final verification

Official Auth Admin API enumerated one identity, the protected Admin, with no targets.
Official Storage API recursively enumerated both buckets and confirmed no target
paths remain. PostgreSQL independently confirmed zero target Auth UUIDs, zero target
application accounts and zero target-owned/referenced Storage objects.

Homepage, health and readiness returned 200. Anonymous /api/v1/me returned 401.
An invalid Volunteer registration body reached normal validation and returned 400.
Public Supabase Auth settings show email signup enabled and confirmation required.
The existing vehicle deletion correction remains present in the live JS bundle.
New successful registrations/uploads were not submitted as acceptance tests.

## Resumption evidence

The owner/SYSTEM-only private manifest and API verification are retained outside Git
at AppData/Local/AahaaraConnect-Production/account-cleanup-20261120.
The manifest contains the frozen UUID/object inventory and per-operation checkpoints.
It is not a database backup and contains no passwords, tokens or service keys.

No Git commit, push or deployment was performed. Existing worktree changes were preserved.

Residual checks confirm both remaining attempts have no Auth or Volunteer link. The remaining identity file has no Storage owner and belongs to one of those anonymous attempts. Both remaining vehicles have no assigned Driver. These records cannot be attributed to the frozen account cohort and were retained.
