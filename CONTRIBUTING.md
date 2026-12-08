# Contributing to SpellyCraft

Thank you for helping improve SpellyCraft. Contributions are welcome for the
React/Vite frontend, accessibility, documentation, tests, and learning content.
Please keep changes focused and explain the learner problem they address.

## Before you start

- Search existing issues and pull requests before opening a new one.
- For a substantial feature, behavior change, or database change, open an issue
  first so the approach can be discussed before implementation.
- Use the issue forms for actionable software bugs and feature proposals.
  Account access and general product-support questions belong on the
  [SpellyCraft contact page](https://www.spellycraft.com/contact), not in a
  public issue.
- For a potential security vulnerability, follow [SECURITY.md](SECURITY.md).
  Do not disclose it in an issue or pull request.

## Development setup

This repository contains the SpellyCraft web frontend. It requires Node.js 20
or later and npm.

1. Fork the repository and clone your fork.
2. Install dependencies with `npm ci`.
3. Copy `.env.example` to `.env` and configure only the values needed for your
   local setup. Never commit `.env` or paste credentials into issues, logs, or
   pull requests.
4. Start the frontend with `npm run dev`.

Before opening a pull request, run:

```bash
npm run lint
npm test
npm run security:scan
npm run build
```

If a check cannot be run, explain why and include the checks you did run.

## Implementation guidelines

- Create a focused branch from `main`; do not commit directly to `main`.
- Follow the existing React, JavaScript, Tailwind, and file-organization
  patterns. Prefer existing shared components and helpers over new abstractions.
- Preserve the product's theme tokens, responsive layouts, and accessible
  interaction patterns. Interactive controls should meet the project's 44 px
  touch-target guidance.
- Add or update tests for behavior changes. Update directly related
  documentation when behavior, setup, or operations change.
- Never include secrets. In particular, do not put Supabase service-role keys,
  database credentials, or private provider credentials in frontend code or
  `VITE_` variables. Treat browser-exposed configuration as public.
- Do not use production accounts, data, or infrastructure for development and
  testing.
- Database changes must use a versioned forward migration and a matching
  rollback script. Follow [`database/README.md`](database/README.md), review
  security/RLS implications, and never run destructive SQL against production.
- Respect the licenses and terms for third-party code, APIs, datasets, audio,
  and other assets. The repository's MIT license applies only to material the
  project has the right to license.

## Pull requests

Use the pull request template. A good pull request:

- explains the user problem and the intended change;
- links the related issue where applicable;
- describes important design or behavior decisions;
- lists the tests and checks run, plus any known limitations;
- includes screenshots or a short recording for visible UI changes when useful;
- identifies database, privacy, authentication, authorization, or third-party
  service implications.

Keep unrelated cleanup out of the pull request. Maintainers may ask for changes
or clarification before merging.

## Licensing contributions

By submitting a contribution, you confirm that you created it or have the right
to submit it, and agree that it may be distributed under the MIT License in
[`LICENSE`](LICENSE). Preserve applicable third-party copyright and license
notices; do not submit material whose terms conflict with the project's
license.
