# State Street Demo

A compact, static conversation aid built with React, TypeScript, Vite, and Tailwind CSS. Three synthetic workflows demonstrate inspectable evidence, deterministic checks, and explicit human-review boundaries. No backend, credentials, analytics, runtime network calls, or live integrations.

## Run locally

Use Node.js 24 LTS and npm.

```bash
npm ci
npm run dev
npm run test
npm run build
npm run preview
```

For browser coverage:

```bash
npx playwright install chromium
npm run test:e2e
```

Playwright builds and serves the production output automatically. Tests cover a repository subpath, laptop/mobile layouts, keyboard navigation, dialogs, contrast, reduced motion, and playback.

## How it works

- Mandate readiness starts on its exception case, paused at Sources.
- Every workflow has an exception and a fully evidenced comparison.
- Five stages reveal requirements, comparisons, findings, then human review.
- Play advances every 2.5 seconds and stops at Human review. Replay restarts the current case.
- Navigation, source inspection, case/workflow changes, and dialogs pause playback. Closing a dialog never resumes it.
- Raw sources remain inspectable from stage one. Missing required items are not fabricated documents.
- `src/data/workflows.ts` contains synthetic fixtures. `src/engine/rules.ts` derives results from their fields at a fixed instant, `2026-01-15T12:00:00Z`. Expected results live in tests, not fixtures.
- `src/engine/reducer.ts` owns playback and selection. Derived findings are stage-gated rather than retained in state.
- Public references have a separate `RES-` namespace and `researchReferences.ts` file.
- The browser uses native modal dialogs for focus containment, Escape handling, and focus return. Reduced motion removes visual transitions; playback is always opt-in.

## Scope and provenance

Mandate readiness is supplied. Change evidence elaborates an incomplete supplied concept. Exception handoff is an **inferred discovery hypothesis**, because the third concept was missing. None is represented as partner-selected or validated.

No partner feedback, account-specific priorities, confirmed pain points, integration permissions, or workflow inventory was supplied. These workflows may complement existing tools; they do not establish gaps or imply absent AI capabilities. Rules are demo rules, not State Street policies. No automatic mandate approval, change authorization, or exception closure occurs.

See [research and palette notes](docs/research.md) for inspected sources, qualified verification, the preserved reference inventory, and excluded claims. See the [two-minute presenter path](docs/demo-script.md).

## GitHub Pages

The included workflow runs tests and a production build on pushes to `main` or manual dispatch, then uploads and deploys `dist` using official Pages actions. It uses Node 24 LTS, a lockfile install, minimal permissions, deployment concurrency, and the `github-pages` environment.

In the repository, enable **Settings → Pages → GitHub Actions** before relying on deployment. The project is configured for Pages; this documentation does not claim a deployment occurred.

Vite uses `base: "./"`; there is no pathname router or root-relative runtime asset path. The build works under a repository subpath. All dependencies and assets are bundled locally.
