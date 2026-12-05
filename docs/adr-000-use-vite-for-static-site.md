# ADR 000: Use Vite for the static website

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The `plump.id` repository needs a small static website. The application source
should live in `src/`, while the generated production site can be built to the
repository-level `dist/` directory.

## Decision

Use Vite as the development server and production build tool, with React for
the JSX entry point. Keep the app's HTML, JSX, and CSS in `src/`; keep the
package manifest and Vite configuration at the repository root. Configure
Vite's project root as `src/` and its build output as `dist/`.

## Consequences

- Run `npm run dev` from the repository root to develop the site.
- Run `npm run build` to generate the production site in `dist/`.
- The project has a small root-level package manifest and Vite config so
  standard npm commands work from the repository root.
