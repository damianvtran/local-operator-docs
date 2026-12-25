// JavaScript, not TypeScript: `next start` reads this file, and Next 15 needs the
// `typescript` package to load a `.ts` config. The production image has no dev
// dependencies and no package manager, so a `.ts` config stops it from starting.

/** @type {import("next").NextConfig} */
const nextConfig = {
	// The home directory on this machine carries a stray pnpm lockfile, so Next
	// would otherwise infer /Users/... as the workspace root and trace files
	// from the wrong tree. Pin it to this repo.
	outputFileTracingRoot: import.meta.dirname,
	// Content is read from `content/**/*.md` by route handlers (`/raw/<slug>`,
	// `/llms.txt`) as well as by the build. The tracing list keeps those files
	// in a traced output; without it a bundled deployment ships the handlers
	// but not the markdown they serve.
	outputFileTracingIncludes: {
		"/**": ["./content/**/*.md"],
	},
	// Public beacon path `/api/_t/pv` is mapped to `/api/t/pv` because Next's
	// App Router treats `_`-prefixed directories (`_t`) as private folders and
	// excludes them from routing entirely (measured on `next build` + `next
	// start`: `/api/_t/pv` fell through to the docs `[...slug]` 404). A route
	// group `(_t)` would remove the segment from the URL instead. `beforeFiles`
	// runs ahead of the `(docs)/[...slug]` catch-all page while preserving POST
	// method, body and headers, and needs no middleware on page requests.
	async rewrites() {
		return {
			beforeFiles: [{ source: "/api/_t/pv", destination: "/api/t/pv" }],
			afterFiles: [],
			fallback: [],
		};
	},
};

export default nextConfig;
