# AahaaraConnect

AahaaraConnect coordinates surplus-food donations, Volunteer applications and approvals,
NGO Driver assignments and live vehicle tracking. It includes a React website, an Expo
Android app and one Express API using Supabase Auth, PostgreSQL and private file storage.

The latest shared source is on **codex/driver-gps-acceptance**.

See the [teacher setup guide](docs/TEACHER_SETUP.md) for complete cloning and run instructions.

## Quick start

Install Git and Node.js 22.x, version 22.13 or later.

~~~bash
git clone --branch codex/driver-gps-acceptance --single-branch https://github.com/designerhawk12/NGO.git
cd NGO
npm ci
npm run build:shared
~~~

Configure the workspace environment files using their .env.example templates.
Then open three terminals in the repository root.

~~~bash
npm run server
npm run web
npm run mobile
~~~

Website http://localhost:5173. API http://localhost:4000/api/v1.
The mobile command starts Expo Metro.

Live authentication, database records, invitations, uploads and notifications require
authorized service configuration. Source code and environment templates are included
in Git. Database contents, passwords, server keys, Firebase service-account keys and
Android signing credentials are supplied privately by the project operator.

## Repository map

| Directory | Purpose |
|---|---|
| apps/web | React, Vite and TypeScript website and Admin dashboard |
| apps/mobile | Expo, React Native and Expo Router application |
| server | Express API, business modules, authorization and migrations |
| packages/shared | Shared Zod schemas and TypeScript API contracts |
| assets/branding | Original Foundation branding source |
| docs | Setup, architecture, verification and release records |

The active website workspace is apps/web. The top-level WEB directory is a legacy prototype.

## Checks

~~~bash
npm run build:web
npm run build:server
npm run check:mobile
npm run lint:mobile
npm run test:web
npm run test:server
~~~

The setup guide explains native Android prerequisites and database-dependent tests.
Read [AGENTS](AGENTS.md), [architecture](docs/ARCHITECTURE.md),
[API contracts](docs/API_CONTRACTS.md) and [team ownership](docs/TEAM_OWNERSHIP.md)
before changing shared application behavior.
