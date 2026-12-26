/**
 * Cookieless pageview counting for docs.local-operator.com sent directly from
 * the browser to our own API `https://api.radienthq.com/v1/telemetry/pageviews`.
 *
 * Direct cross-origin transport (rather than a Next route relay) ensures
 * `agent-server` resolves each visitor's real client IP through its Cloudflare
 * edge extractor — an in-cluster relay would collapse all docs visitors onto
 * the docs pod IPs for daily-salted unique-visitor hashing and rate limiting.
 * `agent-server` CORS already allows `*` origins, `POST` and `Content-Type`,
 * and its handler allowlists `https://docs.local-operator.com`.
 *
 * `Content-Type: text/plain` is CORS-safelisted (no preflight `OPTIONS` round
 * trip) and `credentials: "omit"` guarantees no cookies are ever sent to
 * `api.radienthq.com` (and satisfies wildcard `Access-Control-Allow-Origin`).
 * Query strings and hashes (`?code=`, tokens, search terms) never leave the
 * browser. Pure helpers live here (like `src/lib/stars.ts`) so Vitest can
 * exercise them without a DOM or Next.
 */

export const DOCS_PAGEVIEW_SITE = "local-operator-docs" as const;
export const DOCS_PAGEVIEW_ENDPOINT =
	"https://api.radienthq.com/v1/telemetry/pageviews";
export const MAX_BEACON_PATH_CHARS = 120;

// Filtered by code point rather than a regex character class so source files
// and linters never carry raw C0/DEL control characters.
const withoutControlChars = (s: string): string =>
	Array.from(s)
		.filter((ch) => {
			const cp = ch.codePointAt(0) ?? 0;
			return cp > 31 && cp !== 127;
		})
		.join("");

export interface DocsPageviewPayload {
	site: "local-operator-docs";
	path: string;
}

/**
 * Normalizes a `path` down to a bare pathname: must be a string starting with
 * `/` (anything else becomes `/`), cut at the first `?` or `#`, control
 * characters removed, bounded to 120 characters.
 */
export const sanitizePagePath = (value: unknown): string => {
	if (typeof value !== "string" || !value.startsWith("/")) return "/";
	const cut = value.search(/[?#]/);
	const pathname = withoutControlChars(
		cut === -1 ? value : value.slice(0, cut),
	).slice(0, MAX_BEACON_PATH_CHARS);
	return pathname.startsWith("/") ? pathname : "/";
};

/** Builds `{site: "local-operator-docs", path}` with sanitized pathname. */
export const buildDocsPageviewPayload = (
	pathname: unknown,
): DocsPageviewPayload => ({
	site: DOCS_PAGEVIEW_SITE,
	path: sanitizePagePath(pathname),
});

/** Production host gate for the client beacon. Localhost only when a test opts in. */
export const shouldTrackDocsPageview = (
	hostname: string,
	allowLocalhostForTests = false,
): boolean => {
	if (typeof hostname !== "string") return false;
	const lower = hostname.toLowerCase();
	if (lower === "docs.local-operator.com") return true;
	return (
		allowLocalhostForTests && (lower === "localhost" || lower === "127.0.0.1")
	);
};

export interface DocsBeaconTransport {
	fetch?: (
		input: string,
		init: {
			method: string;
			headers: Record<string, string>;
			body: string;
			credentials: "omit";
			keepalive: boolean;
		},
	) => Promise<unknown>;
	sendBeacon?: (url: string, data?: Blob) => boolean;
}

/**
 * Sends one beacon directly to `https://api.radienthq.com/v1/telemetry/pageviews`
 * via `fetch` (`text/plain`, `credentials: "omit"`, `keepalive: true`). Falls
 * back to `sendBeacon` (`text/plain` Blob) ONLY when `fetch` is undefined or
 * throws synchronously — never after an async fetch failure, which would risk
 * double-counting. Never throws and never retries.
 */
export const sendDocsPageviewBeacon = (
	endpoint: string,
	payload: DocsPageviewPayload,
	transport: DocsBeaconTransport,
): void => {
	const body = JSON.stringify(payload);
	if (typeof transport.fetch === "function") {
		try {
			const pending = transport.fetch(endpoint, {
				method: "POST",
				headers: { "Content-Type": "text/plain" },
				body,
				credentials: "omit",
				keepalive: true,
			});
			void Promise.resolve(pending).catch(() => {});
			return;
		} catch {
			// Sync throw only: fall back to sendBeacon once below.
		}
	}
	if (typeof transport.sendBeacon === "function") {
		try {
			transport.sendBeacon(endpoint, new Blob([body], { type: "text/plain" }));
		} catch {
			// Fire-and-forget by design.
		}
	}
};
