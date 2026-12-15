# Teacher setup and evaluation guide

## Source and project

AahaaraConnect connects surplus-food Donors with NGO Volunteers and employee Drivers.
The website provides the Admin workspace. The mobile app supports Admin, Donor,
Volunteer and Driver roles. Express verifies identity and resolves roles from PostgreSQL.

Repository https://github.com/designerhawk12/NGO

Latest branch codex/driver-gps-acceptance

Direct source link https://github.com/designerhawk12/NGO/tree/codex/driver-gps-acceptance

Live website https://ngo-eight-umber.vercel.app

Repository access, service configuration and application login are separate permissions.
Obtain an authorized evaluation configuration and account set privately from the developer.

## 1. Clone and install

Install Git, Node.js 22.x at version 22.13 or later, and its bundled npm.

~~~bash
git clone --branch codex/driver-gps-acceptance --single-branch https://github.com/designerhawk12/NGO.git
cd NGO
git branch --show-current
npm ci
npm run build:shared
~~~

The branch command should print codex/driver-gps-acceptance.
Run the root npm commands below from the NGO directory.
npm ci installs every workspace using the committed root lockfile.

For an existing clone, preserve local edits before switching and updating.

~~~bash
git fetch origin
git switch codex/driver-gps-acceptance
git pull --ff-only origin codex/driver-gps-acceptance
npm ci
npm run build:shared
~~~

## 2. Configure environments

Create these local files once in PowerShell from the repository root.

~~~powershell
Copy-Item server/.env.example server/.env
Copy-Item apps/web/.env.example apps/web/.env
Copy-Item apps/mobile/.env.example apps/mobile/.env
~~~

On macOS/Linux use cp in place of Copy-Item.
Replace placeholders in the new files using authorized evaluation project settings.

| File | Configuration |
|---|---|
| server/.env | DATABASE_URL, certificate-verified database TLS settings, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, server-only SUPABASE_SECRET_KEY, PORT=4000, NODE_ENV=development, CORS_ORIGIN=http://localhost:5173 |
| apps/web/.env | VITE_API_BASE_URL=http://localhost:4000/api/v1, matching VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY |
| apps/mobile/.env | EXPO_PUBLIC_API_BASE_URL, matching EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, and EXPO_PUBLIC_WEB_BASE_URL |

All three workspaces must use the same authorized Supabase project.
API URLs include /api/v1. Database passwords and server keys belong in the backend
environment only. VITE_ and EXPO_PUBLIC_ configuration is exposed in client bundles.

For a physical Android phone on the same reachable network as the laptop, use
http://LAPTOP_WIFI_IP:4000/api/v1 as the mobile API URL.
Phone localhost points to the phone. Android Studio's standard emulator can reach
the laptop through http://10.0.2.2:4000/api/v1.
Allow the local Node process through the laptop firewall for the chosen private network.

Mobile EXPO_PUBLIC_WEB_BASE_URL must be an HTTPS origin without a trailing slash or
path. Use the developer-approved callback origin matching the evaluation Auth project.
Email verification, invitations and password recovery also require matching redirect
and SMTP configuration. Local web invitations can use the development server setting
VOLUNTEER_INVITE_REDIRECT_URL=http://localhost:5173/accept-invite.

For a fresh database owned specifically for evaluation, review the migrations and
point server/.env to that database before running the following commands.

~~~bash
npm run migrate:up --workspace server
npm run migrate:status --workspace server
~~~

Migrations change the configured database. Use an evaluation project.
The developer/operator must supply or bootstrap its authorized Admin role following
docs/DEPLOYMENT.md. Selecting a role in the client does not grant server privileges.

Full identity/profile workflows need the private volunteer-identity-private and
profile-photos buckets. Follow docs/FINAL_PILOT_RELEASE_RUNBOOK.md for their reviewed
setup. Public Volunteer registration requires verified invitation delivery, secure
identity storage and abuse controls. PUBLIC_VOLUNTEER_REGISTRATION_ENABLED and
VOLUNTEER_IDENTITY_REQUIRED must match that environment's configured capabilities.

## 3. Run backend and website

Open separate terminals in NGO.

Terminal one runs Express.

~~~bash
npm run server
~~~

Terminal two runs Vite.

~~~bash
npm run web
~~~

Open http://localhost:5173 and use Open Admin Dashboard with the authorized Admin
account. The Donor browser portal is http://localhost:5173/donor/index.html.

Verify the API using these URLs.

- http://localhost:4000/api/v1/health
- http://localhost:4000/api/v1/health/ready

Readiness requires a working database. Anonymous /api/v1/me returns 401 because
account details require authentication.

## 4. Run mobile source

In a third terminal in NGO.

~~~bash
npm run mobile
~~~

This starts Expo Metro and displays device connection instructions.
Use an Expo client compatible with this project's Expo SDK 57 for supported UI
evaluation. Background GPS and remote push acceptance require a suitable native
Android build, permissions and Firebase/Expo configuration.

To inspect the existing released Android app, use Download Android App on the live
homepage. Its backend settings were packaged when that APK was built. Editing a local
.env configures source development and does not change an already installed APK.

For local native source testing, install Android Studio with its Android SDK/JDK
toolchain and start a dedicated emulator. Obtain the matching Firebase Android client
configuration privately and set GOOGLE_SERVICES_JSON to its local file path.
The Android package is com.rajashishpatil10.aaharaconnect.

From the repository root, after configuring the environment and emulator.

~~~bash
cd apps/mobile
npx expo run:android
~~~

This compiles and installs a development Android application.
Remote push also requires the authorized FCM V1 credentials in Expo.
Coordinate Firebase and signing access with the developer.
Use npm run mobile from the root for later Metro sessions.
Native module/permission changes require an appropriate native binary.

## 5. Check the project

Run from NGO.

~~~bash
npm run build:web
npm run build:server
npm run check:mobile
npm run lint:mobile
npm run test:web
npm run test:server
~~~

Database integration tests require a configured test database.
Existing test configuration skips those tests when the fixture is absent.
Use synthetic evaluation records for write tests.
After a web build, npm run preview --workspace apps/web serves the built website.

Admin reviews identity proofs and approves Volunteers. Email verification alone does
not grant approved-only Volunteer access. Employee Driver accounts are linked by
Admin. Donors verify their email before normal authenticated access.
GPS and notifications require native/device acceptance alongside automated tests.

Live database contents and private service/signing credentials stay with the project
operator and are supplied separately for an authorized evaluation.
