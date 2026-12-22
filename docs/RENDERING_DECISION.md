# Rendering decision: static generation and pre-rendering

**Status:** Accepted  
**Date:** 22 December 2026

## Decision

Keep the current client-rendered single-page architecture and its query-based content URLs for this release. Do not add static generation or build-time pre-rendering now.

Keep the existing crawl signals: route metadata in the document head, the canonical URL per content route, `robots.txt`, and `sitemap.xml`. Keep the static `index.html` metadata identical to the overview route metadata so crawlers that do not run JavaScript still read correct overview tags.

Revisit this decision when one of the review triggers below occurs.

## Context

The site serves one static `index.html`. The browser reads the route from the query string (`?lesson=anatomy`, `?view=tasks&task=classify-text`, `?view=roles&role=developer`, `?view=products&guide=claude`) and renders the matching content. Route metadata, canonicals, `robots.txt`, and `sitemap.xml` are already generated from the typed content data.

The learning-platform roadmap asks for stable content URLs, crawlable content, and a decision on static generation or pre-rendering. It also says to choose the simplest architecture that meets the needs of content, accessibility, performance, and maintenance.

## Options considered

1. **Keep client rendering with query URLs.** One HTML shell, metadata applied at runtime, crawl assets emitted at build time.
2. **Build-time pre-rendering with the same query URLs.** Not workable with a static file host: every query URL maps to the same `index.html`, so the host cannot return a different pre-rendered file for `/?lesson=anatomy`.
3. **Static generation with path-based URLs.** Emit one HTML file per content page (for example `/lessons/anatomy/`) and change canonical URLs, navigation, and legacy query links. This is the main real static-generation option.

## Reasons

- The main search crawlers execute JavaScript and can read the rendered content and head metadata. The sitemap lists every indexable content URL.
- Real static generation needs a URL migration from query strings to paths, plus host fallback or rewrite rules. The repository has no deployment target or rewrite configuration, and the migration would change every shared link and browser journey.
- Link-preview bots do not execute JavaScript. Pre-rendered per-page Open Graph tags would help them. No current requirement or traffic evidence shows that this blocks the learning goals.
- The site must stay usable without a backend or hosted service. A build-time step that renders React without a browser needs browser API shims and adds maintenance cost for no measured learner gain yet.

## Review triggers

Reopen this decision when any of these becomes true:

- Search traffic shows that content pages are not indexed or that discovery depends on non-JavaScript crawlers.
- Sharing lessons needs per-page link previews with the lesson title and summary.
- Learners need printable or offline lesson pages that work without JavaScript.
- A deployment target is chosen and path-based URLs become cheap to serve.

## When triggered

1. Move canonical content URLs to path-based routes.
2. Generate one static HTML file per content page at build time from the same typed content data.
3. Keep existing query URLs working and point their canonical URL at the path-based page.
4. Update `page-meta`, `crawl-urls`, the sitemap, the service worker, and the browser journeys.

## Current safeguard

`src/lib/static-shell.test.ts` checks that `index.html` keeps the overview title, description, crawl directive, and Open Graph identity, and that it does not contain lesson content. This makes the current limitation explicit and prevents the static shell from drifting away from the runtime metadata.
