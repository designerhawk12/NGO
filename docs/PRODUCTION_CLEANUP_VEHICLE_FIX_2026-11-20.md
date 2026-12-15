# Production cleanup and vehicle deletion fix

Date 2026-11-20. Worktree branch codex/driver-gps-acceptance, base commit
3fac5d6a38e384a21bbd10b9dfbb5065cfdd8fcb.

## Cleanup status

BLOCKED before destructive operations. No database records, Auth identities or Storage
objects were deleted. No maintenance gate was enabled and no Auth settings were changed.

Production pyzyxgpcfwpcqyqrihuo was inspected in an explicit READ ONLY transaction.
The original Admin Auth UUID and application UUID matched the authorized exclusions,
the email was aaharaconnect@gmail.com, and exactly one ADMIN mapping exists.
There are 27 Auth identities and 22 application accounts, comprising 1 ADMIN, 6 DONOR,
11 VOLUNTEER and 4 DRIVER accounts. Five Auth identities are unlinked.
Seven Donor profiles exist, including the Admin-linked profile to preserve.

Both existing buckets are private. profile-photos has 2 objects and
volunteer-identity-private has 11. Ownership reconciliation must precede any
Storage removal. Four distribution centers must be preserved.
Representative operational inventory includes 6 vehicles, 6 donations, 7 food items,
6 pickups, 6 assignments, 11 applications and 11 identity-document records.
Migration ledger contains 16 records. All deletion counts are zero.

Public Auth settings report disable_signup=false, mailer_autoconfirm=false, and
email provider enabled. Direct Supabase signup bypasses Vercel application maintenance.
Separate Auth Admin API deletions cannot run within the application's cleanup SQL
transaction. A controlled identity-creation pause requires a narrowly scoped exception
to the instruction forbidding Auth configuration changes. Remaining invitation,
administrative creation and direct writer paths must also be verified before deletion.

The 2026-11-09 encrypted archive checksum matches its manifest and its restore test is
recorded as successful. It is a historical recovery point. The 2026-11-12 archive has
restoreVerified=false. No new backup, decryption or recovery-key access was performed.
Historical logical backups exclude Storage file bytes.

Before cleanup resumes, approve temporary signup disabling/restoration and verify
the application/write and identity-creation pause. The verified recovery evidence
is historical, so records created after that snapshot are outside its recovery scope. Revalidate the
exact Admin exclusions and all initial identity IDs under maintenance. Preserve the
Admin-linked Donor profile, configuration and distribution centers. Auth and Storage
deletions require supported APIs and reconciliation checkpoints. No blanket cascade.

## Vehicle fix

The UI previously swallowed DELETE errors, retried a registration number as a UUID,
removed the row locally regardless of server outcome and displayed false success.
It now performs one canonical-ID DELETE, checks success, refreshes authoritative
vehicles and then notifies success. Failure preserves displayed records and explains
the error. Refresh failure explicitly says deletion succeeded and requests refresh.
A synchronous in-flight guard and disabled delete buttons prevent duplicate requests.
Demo deletion and fleet cache persistence are retained.

The backend protects assigned Driver links and historical foreign-key references.
The fixed-employee vehicle guard also rejects deletion. These protections remain.
DELETE now uses RETURNING id to detect concurrent removal or suppressed deletion.
No Driver record or historical dependency is deleted by this endpoint.

Changed implementation files
- apps/web/src/pages/Vehicles.tsx
- apps/web/src/components/vehicles/VehicleList.tsx
- server/src/modules/vehicles/repository.ts

Added regression tests
- apps/web/src/pages/Vehicles.deletion.test.tsx
- server/src/test/vehicleDeletion.test.ts

## Verification

476 backend tests passed, including 10 vehicle deletion repository/API checks. The first concurrent run timed out in configStartup;
the full serial rerun passed without changing tests or timeouts.
65 database-dependent tests were skipped by existing configuration, with 1 existing TODO.
129 web/mobile tests passed. The final 4 UI deletion tests passed again after cache
persistence was retained. Server TypeScript, server build, web TypeScript/build and
web smoke tests passed. No backend/web lint script is configured.
Local web build warns that Production VITE settings are absent locally. Hosted
build must use the existing Production environment.

Tests cover confirmed deletion, failure, protected dependencies, foreign-key conflict,
unknown and malformed IDs, authorization, concurrent removal, duplicate requests,
UI notifications and authoritative refresh.

## Deployment

Candidate dpl_CHEHRnxpXRNtKDeu748HrkgALWPE
https://ngo-iantzokge-equinox10.vercel.app
Deployment base is the current HEAD plus exactly the three implementation files.
Local deployment source manifest is build/vehicle-delete-production/source-manifest.json.
Unrelated changes and untracked work were excluded. No APK build, schema migration,
feature flag, SMTP or environment-variable change is part of the release.

Vercel confirmed READY. Candidate smoke checks passed for homepage, Donor portal,
branding assets, invitation/reset callback routes, health/readiness, anonymous /me
and fleet authorization, invalid registration validation, and the unchanged APK
redirect. An anonymous DELETE to a nonexistent vehicle returned 401 without mutation.
The canonical alias was promoted only after all candidate checks passed and its
previous deployment still matched dpl_7jhMmqZDSi8EfjzVpQ3h8aXG645G.
Prior deployment and deployment history remain available.
Authenticated Admin UI acceptance requires a legitimate operator session and remains
NOT TESTED. Read-only database identity validation is not a login test.

## Change preservation

The pre-existing docs/release/smtp-sender-migration-readonly.json modification,
assets/, docs/STAGING_CHECKPOINT.md, docs/email/, research_audit/ and research_paper/
were preserved and excluded from the deployment overlay. Migration runner and
migration files were untouched. No commit or push was made for this change.
The worktree .git file points to a WSL path, so read-only Git checks used its
corresponding existing Windows git-dir explicitly, without modifying metadata.

For the live vehicle foreign keys, PostgreSQL catalogs confirm NO ACTION on
assignments, resource_reservations, vehicle_locations, vehicle_maintenance_records,
vehicle_unavailability and vessel_issuances. These dependencies are retained.

Canonical post-promotion checks passed with homepage, health and readiness returning
200, anonymous /me and vehicles returning 401, the corrected vehicle handler in the
live JavaScript bundle, and the canonical alias pointing to the READY candidate.
Authenticated Admin login and authenticated fleet/deletion UI remain NOT TESTED.

## Final preservation observation

The final READ ONLY verification still matched the protected Admin, 27 Auth identities,
22 application accounts and all initially sampled application table counts. Both buckets
remained private. profile-photos remained at 2 objects. volunteer-identity-private rose
from 11 to 12 objects during the operation. This task issued no Storage writes, so
the source of that ongoing activity remains unverified. The final object total was 14.
This is additional evidence that the cleanup inventory is not frozen. Reinventory object
IDs and reconcile ownership under an effective maintenance gate before any removal.
Do not treat the earlier 13-object inventory as a closed deletion manifest.
Zero Auth identities, application rows or Storage objects were deleted by this task.
