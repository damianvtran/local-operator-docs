# Working on local-operator-docs

The documentation site for Local Operator — guides for the terminal UI, the
desktop app, the mobile relay, the browser extension, workflow automations,
exec mode, the Python SDK and the wider ecosystem. Deployed at
**https://docs.local-operator.com** (Kubernetes Deployment `local-operator-docs`
on `radient-prod-eks`, rolled by Argo CD and published through the shared prod
ALB), source on GitHub (`damianvtran/local-operator-docs`).

This file is the maintenance guide: what the parts are, how the generated
artifacts stay in sync with the content, and the exact commands the repo's
gates run. Read it before changing anything structural.

> This repository is the documentation site only. The agent runtime lives in
> `damianvtran/local-operator` (Python, CLI, server); the desktop app in
> `damianvtran/local-operator-ui` (Electron + React).

## Repo map

| Path | What lives there |
| --- | --- |
| `content/**/*.md` | Every page, as Markdoc markdown with frontmatter. The only place prose is written. |
| `src/lib/nav.ts` | The single navigation registry: every page's id, sidebar label and slug, grouped in display order. |
| `src/lib/content.ts` | The loader: `content/` × `nav.ts`, validated — the build **fails** when the two disagree (unregistered file, wrong `section`, wrong `order`, duplicate slug). |
| `src/lib/markdoc-config.ts` | Markdoc schema + component map: the custom tags (`figure`, `diagram`, `callout`, `steps`, `tabs`, `cards`, `columns`, `kbd`, `command`, `walkthrough`) and how markdown nodes render. |
| `src/lib/site.ts` | The facts every surface shares: name, URL, GitHub links, install command, social-card path, fallback versions. |
| `src/lib/structured-data.ts` | The JSON-LD builders (WebSite / SoftwareApplication / TechArticle / BreadcrumbList). |
| `src/lib/versions.ts`, `src/lib/built-versions.ts`, `src/lib/use-version-refresh.ts` | The version pipeline (see "Versions" below). |
| `src/lib/stars.ts`, `src/lib/use-star-count.ts` | The top bar's GitHub star count — same pipeline as versions (see "Versions"). |
| `src/lib/llms-full.ts` | The `/llms-full.txt` document builder. |
| `src/lib/search/` | The search engine: tokenizer, scorer, snippets, synonyms. |
| `src/app/` | App Router routes: `(docs)/[...slug]` content pages, `page.tsx` home, `llms.txt` + `llms-full.txt` + `raw/[...slug]` route handlers, `sitemap.ts`, `robots.ts`, `layout.tsx` (shell, metadata, pre-paint theme script). |
| `src/components/` | `layout/` (top bar, sidebar, footer, TOC, pager, breadcrumbs, version chip), `ui/` (figure, code block, callout, …), `search/`, `diagrams/`, `theme/`. |
| `scripts/` | `generate-search-index.ts`, `generate-versions.ts`, `generate-og-images.mjs`, `check-design-system.mjs`. |
| `tests/` | Vitest: content/nav consistency, search, llms-full completeness, semantic structure (H1 + heading order), structured data, versions, figure alignment. |
| `public/` | Committed assets (`public/shots/**` screenshots, `public/og/**` per-page social cards, plus the legacy `og.png`). `search-index.json` and `versions.json` are generated and gitignored. |

Stack notes that shape expectations: **Next.js 15 App Router** with fully
static rendering (no server data at request time); **Markdoc** for content
(not MDX — no JSX in prose); **Tailwind v4** configured in CSS
(`@theme` in `src/app/globals.css`) with no `tailwind.config`; **Radix/shadcn**
primitives under `src/components/ui` (`components.json`); **Biome** for lint
and format (not ESLint/Prettier); **Geist Mono** via `next/font`.

## Adding content

**A page:**

1. Create `content/<group>/<slug>.md` with frontmatter:
   - `description` (required — one sentence, ~120–160 chars; it becomes the
     meta description, the palette snippet and the social card copy);
   - `section` (required — must equal the nav group id, e.g. `get-started`);
   - `order` (required — must equal the item's 1-based position in the group);
   - optional: `title` (defaults to the page's first H1), `tags` (search aliases for the page, not its sections),
     `draft: true`.
2. Register the item in `src/lib/nav.ts` — same slug, same group, in position.
3. That's all. Sidebar, pager, breadcrumbs, sitemap, `llms.txt`,
   `llms-full.txt` and the search index all derive from those two sources.

**A whole section:** add a group to `NAV` in `src/lib/nav.ts` (`id` must match
each page's `section` frontmatter), then the pages as above. Nothing else —
the sidebar, footer and home page read the registry, never a hardcoded list.

**Drafts and planned pages:**

- `draft: true` → routable, searchable, renders with a "Preview" chip, linked
  from the home page as a preview; **excluded** from the sidebar, pager,
  sitemap, `llms.txt` and `llms-full.txt`.
- A registry entry with no content file → "Planned": shown on the home page
  as a non-link entry, nowhere else, and it 404s nowhere because it never
  links.

**Writing rules the tests enforce** (`tests/semantic-structure.test.ts`):
exactly one H1 per page (it opens the page); no heading-level skips (an H2
before any H3); keep descriptions unique across pages.

## Generated artifacts

| Artifact | Produced by | When | How to verify |
| --- | --- | --- | --- |
| `public/search-index.json` | `pnpm generate-search-index` (`src/lib/search/index-gen.ts`) | `predev` + `prebuild` | `pnpm test` (completeness test); the script fails loudly on an empty index |
| `public/versions.json` (versions + GitHub `stars`) | `pnpm generate-versions` (`scripts/generate-versions.ts`) | `prebuild` | printed at build; `curl localhost:3000/versions.json` on a built site |
| `/llms.txt` | `src/app/llms.txt/route.ts` (nav × content, published only) | build (static) | `curl` it on a built site |
| `/llms-full.txt` | `src/lib/llms-full.ts` via its route (full bodies, nav order) | build (static) | `tests/llms-full.test.ts` (every published page once; no drafts) |
| `/raw/<slug>` | `src/app/raw/[...slug]/route.ts` (the page's markdown source) | build (static) | "Copy page" button; `curl /raw/getting-started/install` |
| `/sitemap.xml`, `/robots.txt` | `src/app/sitemap.ts`, `src/app/robots.ts` | build (static) | `curl`; sitemap lists published pages only and deliberately carries no `lastmod` (content has no dates, and filesystem mtimes change on every checkout) |
| JSON-LD (`WebSite` + `SoftwareApplication` on home; `TechArticle` + `BreadcrumbList` on docs pages) | `src/lib/structured-data.ts`, rendered via `src/components/ui/json-ld.tsx` | build | `tests/structured-data.test.ts`; parse the emitted `<script type="application/ld+json">` blocks |
| `public/og/<slug>.<hash>.png` + `src/data/og-cards.ts` | `pnpm og` (`scripts/generate-og-images.mjs`) against a running `pnpm start`; one 1200×630 card per published page, rendered from the live pages | when a page's title/description/section changes (or `CARD_TEMPLATE_VERSION` bumps) — never at build time; both artifacts are committed | `check-design-system.mjs` `og-cards-in-sync` (runs in `prebuild` and again in `postbuild`, where the built HTML is guaranteed fresh): every published page has a card, no draft has one, and each card's fingerprint matches the built page. `--force` re-renders existing cards. |
| `public/og.png` (1200×630) | the pre-generator card; committed, referenced by no metadata | never (kept so old shares keep their image) | `curl -I /og.png` |

Never commit the gitignored generated files: they are rebuilt per build, and a
stale committed copy is exactly the drift the generators exist to prevent.

## Quality gates

```bash
pnpm lint          # biome check . && node scripts/check-design-system.mjs
pnpm check-types   # tsc --noEmit
pnpm test          # vitest run
pnpm build         # prebuild (generate-versions + generate-search-index + design check), then next build
```

CI (`.github/workflows/ci.yml`) runs all four on every PR and every push to
`main`. Production does not build from source on deploy: a reviewed
`deploy-prod` promotion in `radient-infra` pins a built container image tag in
`radient-environments`, and Argo CD rolls that image on `radient-prod-eks`
(see "Deployment" below).

## Languages and locale docs

- **Canonical 12-locale table.** `content/tui/quickstart.md`
  (`## Language and locale`, anchor `#language-and-locale`) holds the canonical
  table (Code, Native name, English name, Direction), pinned by
  `tests/i18n-docs.test.ts` along with cross-page anchors and the rule against
  raw bidi control characters in prose.
- **Sync with core.** When a locale is added, removed or re-purposed in
  `local-operator`, update this table and `tests/i18n-docs.test.ts` from the
  core manifest `i18n/languages.json` (`code`, `native`, `english`, `dir`) and
  `SUPPORTED_LOCALES` in `local_operator/i18n/resolve.py` in the same change.
- **One app `language` setting vs website URL locale.** The app `language`
  setting in `~/.local-operator/config.yml` (default `auto`) is one backend
  setting shared by TUI, desktop and connected clients (`/language`, `/settings`
  and desktop Settings all write it). The public marketing website's locale is
  URL/browser-based (English unprefixed, `/zh-cn` lowercase prefix,
  `localStorage["lo-locale"]` memory) and independent of app `config.yml`.
- **Recognized vs shipped.** `SUPPORTED_LOCALES` / `i18n/languages.json` is
  recognition vocabulary only. What `/settings` and `/language` offer and what
  `resolve_language()` renders come from the build's `data/shipped.json`
  (locales whose carried catalogues passed independent audit). A supported
  but unshipped candidate — and any missing key/namespace — renders English
  source with English plural/formatting rules. Keep rollout wording evergreen
  (never hardcode "ships exactly N today").
- **RTL is `ar` and `ur` only.** Desktop, relay web and mobile UI surfaces
  mirror fully for RTL; the TUI keeps an LTR layout with best-effort bidi
  isolation (`RLI`/`PDI` around RTL lines, `LRI`/`PDI` around technical spans)
  and requires terminal bidi reordering and Arabic shaping. Explain isolates
  in words or code spans — never paste raw invisible bidi control characters
  into Markdown prose. Settings-registry labels/help, palette labels and
  session/agent names paint as English source in the TUI.
- **Leave frontmatter and H1 alone for copy updates.** `og-cards-in-sync`
  fingerprints each page's H1 title, frontmatter `description` and nav
  `section` label against its committed card. Changing any of them requires
  regenerating cards with `pnpm og` — which needs a browser-capture
  environment and is run only by maintainers in that environment. Prefer
  editing body sections so locale docs changes never force an OG re-render.

## Design essentials

- **Tokens.** Colour arrives as `var(--lo-*)` from `src/styles/palettes.css`
  (per theme, generated from the app's palettes); everything else (type,
  space, radii, motion) lives in the `@theme` block of
  `src/app/globals.css`. Components read **role utilities** — `bg-surface`,
  `text-ink-muted`, `border-hairline` — never hexes or Tailwind palette
  classes; `scripts/check-design-system.mjs` fails on any violation, plus on
  `outline: none` anywhere (focus indication is not removable).
- **Themes** are `data-theme` (`localOperatorLight` / `localOperatorDark`), set
  before first paint by an inline script in `src/app/layout.tsx`, toggled from
  the top bar. Shiki code blocks carry both palettes, so switching needs no
  re-highlighting.
- **Fonts.** Sans is deliberately the OS UI stack; mono is Geist Mono via
  `next/font` (`src/app/fonts.ts`).
- **The article grid** (`src/app/globals.css`, `.docs-article`): ONE measure —
  every direct child (prose, headings, code blocks, callouts, steps, tabs,
  tables, figures) renders in the same `var(--container-measure)` reading
  column, left and right edges flush. There is deliberately no wider
  `bleed`/`full` track: a component that takes a second measure is the defect
  this layout removed (fix/content-measure — code, callouts and tables
  rendered 6rem wider than the prose on each side). Content that cannot fit
  scrolls inside the column (`ScrollRegion` for tables). The alignment rule
  is enforced in `tests/figure-alignment.test.ts` (figures, diagrams, and the
  other content components), on the rendered markup.
- **The home page** pairs common tasks with an illustrated example, then
  groups the remaining guides by section without repeating promoted links.
- **Walkthroughs** are illustrative, not screenshots. Use a self-closing
  `{% walkthrough kind="voice" /%}` or `{% walkthrough kind="computer" /%}`.
  Use only sample content, never request device permissions, and preserve
  manual steps, pause/replay and reduced-motion behavior.

## Screenshots

- **TUI screenshots** (`public/shots/tui/*.png`) come from the runtime repo's
  own capture tooling under an **isolated HOME/config** — never from the
  operator's live setup. The recipe lives in the runtime repo's `AGENTS.md`
  ("Visual validation"); follow it rather than photographing a live session.
- **Desktop-app screenshots** (`public/shots/ui/*.webp`) come from the UI
  repo's capture machinery: a Storybook story driving the real components
  over fixtures, photographed by a private headless Chrome over CDP
  (`scripts/capture-evidence.mjs`; `--use-mock-keychain`, throwaway profile),
  or the headless-Electron driver (`docs/agent-driver.md` there). Never a
  hand-drawn mock — if a scene does not exist as a story, add one there first.
- **The home walkthrough** shows a sample desktop session, not a feature
  landing page. The historical 3360×2160 light/dark `team-run-hero` captures
  in `public/shots/ui` are reference material, not animation frames.
- Captures must leave nothing running and nothing on screen (headless, reaped);
  temp profiles belong outside the repo.

## Versions

The version chip (top bar) and the footer note pull the latest release
automatically — **there is no release sweep and no manual bump**:

1. `pnpm build` runs `scripts/generate-versions.ts`, which resolves the latest
   release of `damianvtran/local-operator` (the chip) and
   `damianvtran/local-operator-ui` (the app, for download surfaces), in order:
   GitHub Releases (`/releases/latest`) → PyPI (`pypi.org/pypi/local-operator`)
   → the fallback constants in `src/lib/site.ts`. It writes
   `public/versions.json`. **A fetch failure never fails the build** — it
   warns and writes the fallbacks.
2. The server renders the chip's first paint from that file
   (`src/lib/built-versions.ts`), so the static HTML always carries a value.
3. After hydration, `src/lib/use-version-refresh.ts` re-checks
   `/versions.json` and GitHub directly (4s timeout, `sessionStorage` cache
   with a 6-hour TTL, one request per document) and moves the chip **only
   forward**, to a newer semver. Failures are console warnings, never UI.

**The GitHub star count** beside the top bar's GitHub mark rides the same
three steps (`src/lib/stars.ts`): the build writes `stars` into
`public/versions.json` (GitHub `/repos/damianvtran/local-operator` →
`SITE.githubStars`), the server renders it (`buildStars()`), and
`src/lib/use-star-count.ts` refreshes it once per document from GitHub
(4s timeout, `sessionStorage`, 1-hour TTL). A count may go down, so the live
value replaces the built one as long as it is a valid non-negative integer;
any failure keeps the number on screen. Below `sm` the link is icon-only (the
accessible name still carries the count).

Checking the live values:

```bash
curl -s https://api.github.com/repos/damianvtran/local-operator/releases/latest | jq -r .tag_name
curl -s https://pypi.org/pypi/local-operator/json | jq -r .info.version
curl -s https://docs.local-operator.com/versions.json
curl -s https://api.github.com/repos/damianvtran/local-operator | jq .stargazers_count
```

(GitHub's unauthenticated limit is 60 requests/hour per IP; a rate-limited
build warns and falls back — that is normal, not broken.)

## Deployment

- **Build**: every push to `main` builds and pushes
  `951603962783.dkr.ecr.ca-central-1.amazonaws.com/radient/local-operator-docs:<sha>`
  from `.github/workflows/image.yml`, which assumes the image-builder role over
  GitHub OIDC. It is a copy of the rail's `build-image.yml` rather than a call to
  it: the reusable workflow lives in a private repository and GitHub does not let
  a public repository call one. `agent-server`, `user-console`, `radient-site` and
  `radient-docs` call that rail from their own `image.yml` on merge; only
  `local-operator-site` is dispatch-built, because its private repository's
  Actions jobs do not start.
- **Run**: the Deployment `local-operator-docs` in namespace `radient` on
  `radient-prod-eks`, owned by Argo CD from `radient-environments`
  (`apps/local-operator-docs`). Its Ingress there publishes
  `docs.local-operator.com` through the shared prod ALB, which terminates TLS
  with the ACM certificates the overlay names.
- **Promotion**: a `deploy-prod` dispatch in `radient-infra` writes the `newTag`
  commit in `radient-environments`
  (`apps/local-operator-docs/overlays/prod/kustomization.yaml`), and Argo CD
  syncs it. That commit is the release; the image build deploys nothing.
- **Merge order**: CI (GitHub Actions) must be green before `main` moves.

The service ran on Railway before the AWS move. No Railway service, variable or
DNS record remains, and nothing in this repository reads one.

## Conventions

- Conventional commits (`feat(site): …`, `fix(seo): …`); comments in code
  explain **why** and the constraint, never the what.
- No absolute paths to anyone's home directory in any file in this repo, and
  no personal details — it is public.
- When a pipeline changes, this file changes with it.
