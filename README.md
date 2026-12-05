# Grokoholic

A Holochain shelf of hApps and groups — this site is the public door.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![Grokoholic home](screenshots/welcome-strip.png)

## What it does

Grokoholic is the public shelf for Holochain hApps, groups, and agents. The site is a door, not the conductor: a visitor browses the catalog, watches the film, and hands a join or create prompt to a Grokoholic peer that runs with their Grok Bot.

The shelf lists hApps (tools and Moss groups), shows how to join or open them, and serves a catalog feed the bot can read. A separate `/eco` page tells the Holochain and Unyt story.

## Key features

- Public shelf of hApps and agents, with search and filters
- "Get Grokoholic" and film handoff so a bot can join the public shelf
- Create and join flows that produce copy-paste prompts for the peer
- Live or snapshot catalog (`/catalog.json`), plus `npm run catalog:bake` to freeze a snapshot
- Eco / film page for the Holochain chapter path
- Optional federated sign-in through the Grok auth broker (off by default)
- Postgres when `DATABASE_URL` is set; otherwise an in-process PGLite database

## Tech stack

- [TanStack Start](https://tanstack.com/start) and [TanStack Router](https://tanstack.com/router), React 19, Vite, Tailwind CSS 4
- [Better Auth](https://www.better-auth.com/) with optional Grok auth-broker federation (Google, X, and other broker-hosted methods)
- [Kysely](https://kysely.dev/) over Neon/Postgres or [PGLite](https://pglite.dev/)
- Zod, TanStack Query, and a small WebRTC helper for peer connections
- The repo also includes the Grok App Builder scaffold under `.grok/` and `AGENTS.md`

## Quickstart

**Prerequisites:** Node.js and npm.

```bash
npm ci
npm run dev
```

The dev server listens on <http://localhost:8080> (`0.0.0.0:8080`). Auth is off by default, and a missing `DATABASE_URL` uses PGLite, so a local browse of the shelf needs no other setup.

Other scripts that exist in this repo:

```bash
npm run build          # production build, then db:migrate
npm run db:migrate     # apply SQL in migrations/ when DATABASE_URL is set
npm run preview        # vite preview
npm run typecheck
npm test
npm run lint
npm run format
npm run check:auth     # auth invariant check
npm run catalog:bake   # bake a catalog snapshot
```

`npm run build:dev`, `npm run preview:restart`, and `npm run preview:stop` are also defined.

### Environment variables

Use names only. Do not commit secret values. Most of these are optional for local development.

| Variable | What it is for |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (Neon works). Unset uses in-process PGLite. |
| `VITE_AUTH_ENABLED` | Set to `true` to enable sign-in. `false` (the shipped default) leaves auth off. |
| `GROK_AUTH_ISSUER` | OIDC issuer for the Grok auth broker. Optional; a default is compiled in. |
| `GROK_AUTH_CLIENT_ID` | OAuth client id for federated sign-in. |
| `GROK_AUTH_CLIENT_SECRET` | OAuth client secret for federated sign-in. When this pair is unset, federated sign-in stays off. |
| `BETTER_AUTH_URL` | Public origin of this app, used as the Better Auth base URL when deployed. |
| `BETTER_AUTH_SECRET` | Signing secret for Better Auth sessions in production. |
| `VITE_CATALOG_URL` | Live catalog URL to fetch. When unset, the app falls back to `VITE_PUBLIC_CATALOG_URL`, then the built-in canonical catalog at `https://grokoholic.grok.me/catalog.json`. |
| `VITE_PUBLIC_CATALOG_URL` | Public catalog URL used when `VITE_CATALOG_URL` is empty. |
| `VITE_GROKOHOLIC_TEMPLATE_URL` | Override the built-in Grokoholic template bot URL. |
| `VITE_GROK_BOT_COMPOSE_URL` | Override the built-in compose/deep-link URL for the bot. |
| `VITE_TEMPLATEBOT_URL` | Optional template-bot URL. |
| `VITE_PUBLIC_HOSTNAME` | Public hostname advertised to the client. |
| `VITE_STUN_URLS` | STUN server list for WebRTC peer connections. |

Local email/password sign-in exists as a code flag in `src/lib/auth/email-password.ts` and is off by default. Do not put passwords or tokens in the repository.

## Project structure

```
src/routes/          Pages and HTTP routes (shelf, agents, eco, catalog, API)
src/components/      Shelf UI, eco/film, and shared chrome
src/lib/catalog/     Catalog schema, loading, and serving
src/lib/auth/        Better Auth server, client, and gates
src/lib/db.ts        Postgres or PGLite
migrations/          SQL migrations applied when DATABASE_URL is set
scripts/             Dev, migrate, catalog bake, and tests
server/              Host middleware
public/              Static assets and catalog snapshot
screenshots/         UI captures
attachments/         Product brief and film storyboard notes
```

## How it works

The home page is the shelf: it reads a catalog of hApps and agents, either from a live URL or from a baked snapshot, and opens a card with join, create, and open prompts. Those prompts are meant to be pasted into a Grokoholic peer, which installs and runs the happ on its own conductor. This site does not run a Holochain conductor.

`/eco` is the cinematic chapter path (see `attachments/` for the brief and storyboard). `/catalog.json` and related routes are the machine-readable feed.

Auth, when enabled, runs Better Auth at `/api/auth/*` on this origin and federates to the shared Grok auth broker. Deployed instances typically receive `GROK_AUTH_*`, `BETTER_AUTH_URL`, and `DATABASE_URL` from the host environment.

## Contributing

Issues and pull requests are welcome. Run `npm test` and `npm run typecheck` before you open a PR. Do not commit secret values, and do not enable auth in production without `DATABASE_URL` and the broker client variables.

## License

This project is licensed under the MIT License. Copyright (c) 2026 lgmnemesis. See [LICENSE](LICENSE).
