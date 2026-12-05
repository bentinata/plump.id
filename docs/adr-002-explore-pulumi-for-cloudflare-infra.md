# ADR 002: Explore Pulumi for Cloudflare infrastructure

- **Status:** Proposed — exploring
- **Date:** 2026-12-05

## Context

Cloudflare configuration should be managed as code in `infra/`. Pulumi is a
candidate because it can define infrastructure using TypeScript and has a
Cloudflare provider.

## Decision under evaluation

Evaluate Pulumi for managing:

- The Cloudflare Pages project and its GitHub source/build configuration.
- The site's custom domain and Cloudflare DNS records.
- The R2 bucket and its custom domain.
- Cloudflare Cache Rules.
- Email Routing, if that service is selected.

This is not yet a decision to adopt Pulumi. Compare provider coverage and
workflow with the other IaC options before implementation.

## Known boundaries

- Cloudflare's GitHub authorization and email destination verification may
  require one-time manual steps.
- Pulumi can manage R2 bucket configuration, but product image uploads and
  downloads need a separate tool or script.
- The R2 asset-sync workflow is not decided.

## Consequences

- Keep Cloudflare infrastructure out of the website source directory and
  evaluate it under `infra/`.
- Do not begin infrastructure implementation until the IaC choice is accepted.
