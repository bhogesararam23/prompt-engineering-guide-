# Roadmap

**Product priority:** learning first. Prompt Engineering Guide is being developed as a professional learning publication that teaches people how to write, improve, evaluate, and safely adapt prompts across tasks, roles, and AI products.

## Source of truth

Read the [Learning Platform Roadmap](LEARNING_PLATFORM_ROADMAP.md) for the complete product strategy and multi-phase implementation plan. It includes representative competitive research, positioning, curriculum taxonomy, task-based learning, company-specific guides, editorial standards, accessibility, search discovery, responsible use, monetization gates, success metrics, and exit criteria.

The older implementation-focused roadmap has been preserved as the [Engineering Roadmap](ENGINEERING_ROADMAP.md). It tracks technical gates for features that already exist. It is a supporting engineering backlog, not the product strategy; it should not cause the team to prioritize more tooling over the learning experience.

## Immediate priority order

1. **Audit the current experience** — inventory lessons, techniques, navigation, practice tools, accessibility gaps, and content freshness. Distinguish shipped features from plans.
2. **Improve information architecture and presentation** — put Learn, Techniques, By Task, By Role, and AI Product Guides at the center when the relevant sections have enough content to be useful. Keep Prompt Lab and workflow features as optional Practice tools.
3. **Finish the foundational curriculum** — create a coherent eight-module learning path with worked examples, failure diagnosis, practice, rubrics, and honest limitations.
4. **Establish content operations** — standard lesson metadata, primary-source citations, review dates, correction process, page ownership, and criteria for publication.
5. **Expand based on evidence** — build the technique encyclopedia, task library, and first-party-sourced product guides using learner research and the editorial gates in the detailed roadmap.
6. **Harden before growth or monetization** — test accessibility, crawlability, mobile reading, quality, privacy, licensing, and production reliability. Treat advertising as a later experiment, not the reason to publish shallow content.

## Phase 1 implementation checkpoint

The lesson-navigation foundation now includes a structured metadata contract for all eight lessons (learning outcomes, prerequisite IDs, related lesson IDs, and the next lesson), shareable query-based lesson URLs, section anchors/table of contents, breadcrumbs, and previous/next navigation. Catalogue and URL helpers have automated integrity tests, and the browser suite covers direct entry, table-of-contents navigation, and continuing to the next lesson.

This is a first slice of Phase 1—not a claim that the phase exit gate is complete. Remaining work includes a fuller mobile/keyboard/screen-reader audit, content ownership, a correction process, and usability feedback from learners. The static-generation or pre-rendering decision is recorded in [RENDERING_DECISION.md](RENDERING_DECISION.md).

## Rules for prioritization

- Every new feature must improve learning, content discovery, practice, trust, accessibility, or maintainability.
- Do not add a tool merely because it is technically interesting.
- Do not publish mass-generated, duplicated, or unsourced pages to inflate page count.
- Do not describe product-specific behavior as universal; source and date changing claims.
- Do not claim a learning outcome without an appropriate, transparent evaluation.
- Do not add accounts, mandatory hosted LLM calls, or a new backend unless a validated requirement justifies the cost and privacy burden.
- Mark a phase complete only when its documented exit gate is met.

**North-star outcome:** learners can choose a suitable prompting approach for a real task, explain why it fits, assess the result against clear criteria, improve a failing prompt, and recognize when human review or a different solution is required.


## Learning sections implementation checkpoint

The three learning entry points described in the priority order now exist as first editions, built on the lesson-navigation foundation:

- **By task** — a library of fourteen fully worked scenarios covering writing, studying, research, coding, data analysis, business, marketing, and everyday work. Each scenario pairs a weak prompt with an improved one, explains the changes, lists common mistakes, and ends with a practice exercise. Scenarios are addressable by query parameter so they can be linked and shared.
- **By profession** — nine ordered routes for students, educators, researchers, developers, writers, marketers, founders, and adjacent roles, assembled from the existing lessons so that no duplicate lesson content is introduced. Routes reuse the same local progress tracking as the built-in learning paths.
- **By AI tool** — sixteen product guides covering the major general-purpose and Chinese-market models and assistants. Every guide leads with what transfers from the general principles, then states product-specific differences with links to official first-party documentation. Last-verified and review-due dates are part of the data contract and are checked by tests.
- **Site search** — a single local search box across lessons, scenarios, routes, and product guides, so the growing catalogue stays navigable without a hosted search service.

All four sections are reachable from the homepage and the main navigation, and the new data modules and route helpers have unit tests. The production build, TypeScript check, unit suite (99 tests), and the full Playwright browser suite (14 journeys) pass.

Remaining work from this checkpoint: route-level page metadata and crawlability decisions for the query-based URLs, executing the documented provider review cadence (dates exist; re-verification is manual), a fuller mobile/keyboard/screen-reader audit of the new sections, and learner usability feedback.

## Content operations checkpoint

Lesson pages, task scenarios, and role paths now carry editorial review metadata. Every lesson, task scenario, and role path records a `lastReviewed` date and a `reviewDue` date (annual cadence for core principles, matching the roadmap review policy). `validateLessons()`, `validateTaskGuides()`, and `validateRolePaths()` check unique IDs, valid dates, a review window that ends after it starts, content links, and source presence for lessons; unit tests also confirm none is overdue as of the current review snapshot. Each page shows the review window and adds a visible notice when the content is past its review-due date. The same contract already applied to AI product guides now covers the foundation lessons, the task library, and the role paths.

Remaining work: named reviewers, a public correction/feedback route, and a scheduled review process.

## Crawlability and route metadata checkpoint

Query-based lesson, task, role, product, and section URLs now publish route-level metadata: a unique title, description, canonical URL, robots directive, and Open Graph title, description, URL, and type. `src/lib/page-meta.ts` derives this from the same typed content data used by the pages, and `App.tsx` writes it to the document head on every route change. Lesson, task, role, and product detail pages use `index,follow` with the content title and summary. Search results and personal workspace tools (Prompt Lab, Evaluation bench, Local playground, My library, Graph & loops) use `noindex,follow`. Search canonicals drop the `q` value. Unknown task, role, and product IDs keep the section list metadata, and an unknown lesson ID falls back to the overview, so stale links do not create duplicate indexable pages. The `?view=guide` alias publishes the first lesson's metadata and canonical lesson URL.

Production builds emit `robots.txt` and `sitemap.xml` from the same content data. The sitemap lists the overview, section lists, and every lesson, task scenario, role path, and product guide with its review date as `lastmod`; query separators are XML-escaped. Set `SITE_ORIGIN` to the public origin for deployment builds. Local builds fall back to `http://localhost:4173` and print a warning when the variable is unset.

Indexable routes also publish matching JSON-LD. `src/lib/structured-data.ts` describes the overview as a `WebSite`, lessons, task scenarios, and role paths as `LearningResource` values with their type, duration where relevant, canonical URL, and review date, product guides as `Article` values with their verification date, and other indexable section lists as `CollectionPage` values. The data reuses the page metadata and content dates, returns nothing for search and personal workspace routes, and is removed from the head when the route becomes noindex. Unit tests cover every route type, the catalogue-wide URL and date match, head updates and removal, and script-breakout escaping.

Unit tests cover every metadata resolver, the document head applier, the structured data builder, the crawl inventory, and the robots/sitemap generators. A Playwright journey checks the metadata, structured data, and crawl assets for lesson, task, role, product, and search URLs.

Decisions and remaining work:
- The rendering decision is recorded in [RENDERING_DECISION.md](RENDERING_DECISION.md): keep client rendering with query URLs for this release, and revisit pre-rendering when a review trigger occurs. Build-time pre-rendering cannot target query-only URLs on a static host. The static `index.html` now matches the overview route metadata, and a unit test enforces that parity.
- A custom not-found page, redirect rules for moved content, and Search Console setup remain open.

## Accessibility implementation checkpoint

- Added a keyboard-visible skip link that targets the main content landmark.
- Exposed the selected workspace destination with `aria-current="page"`, rather than relying on color alone.
- Added explicit visible focus styling for primary workspace controls.
- Added a Playwright keyboard journey for skip navigation and current-page semantics.

This is a targeted first pass, not a claim of WCAG conformance. A complete screen-reader, contrast, reduced-motion, mobile keyboard, and real assistive-technology audit remains required.
