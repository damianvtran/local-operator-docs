/**
 * Cookieless, first-party pageview counting for docs.local-operator.com.
 *
 * Visits are sent to our own Next.js route (`/api/_t/pv`), which stamps
 * `site: "local-operator-docs"` server-side and forwards to `agent-server`
 * in-cluster. Nothing is stored on the device: no cookies, `localStorage` or
 * `sessionStorage`, and query strings and hashes (which can carry `?code=`,
 * tokens or search terms) never leave the browser or route handler.
 *
 * Pure helpers live here (like `src/lib/stars.ts`) so Vitest can exercise the
 * sanitizer, host gate, dedupe and transport fallback without a DOM or Next.
 */

export const DOCS_PAGEVIEW_SITE = "local-operator-docs" as const;
export const DOCS_PAGEVIEW_ENDPOINT = "/api/_t/pv";
export const MAX_BEACON_BODY_CHARS = 2048;
export const MAX_BEACON_PATH_CHARS = 120;
export const UPSTREAM_TIMEOUT_MS = 1500;
export const DEFAULT_AGENT_SERVER_INTERNAL_URL =
	"http://agent-server.radient.svc.cluster.local";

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
 * Normalizes a client- or request-supplied `path` down to a bare pathname:
 * must be a string starting with `/` (anything else becomes `/`), cut at the
 * first `?` or `#` so query parameters and fragments can never leak, control
 * characters removed, and bounded to 120 characters.
 */
export const sanitizePagePath = (value: unknown): string => {
	if (typeof value !== "string" || !value.startsWith("/")) return "/";
	const cut = value.search(/[?#]/);
	const pathname = withoutControlChars(
		cut === -1 ? value : value.slice(0, cut),
	).slice(0, MAX_BEACON_PATH_CHARS);
	return pathname.startsWith("/") ? pathname : "/";
};

/**
 * Builds the exact wire payload. Always overrides `site` with
 * `local-operator-docs` so a caller (or spoofed client body) can never post
 * another site's pageviews through the docs endpoint.
 */
export const buildDocsPageviewPayload = (
	input: unknown,
): DocsPageviewPayload => {
	const path =
		input !== null && typeof input === "object" && !Array.isArray(input)
			? sanitizePagePath((input as Record<string, unknown>).path)
			: "/";
	return { site: DOCS_PAGEVIEW_SITE, path };
};

/**
 * Parses a raw request body for the route handler. Returns `null` (drop, do
 * not forward) for oversized bodies (>2KB bytes or >2048 chars), malformed
 * JSON or non-object JSON; forwards valid objects with forced `site` and a
 * sanitized `path`. Bounds are measured in UTF-8 bytes as well as JS length so
 * multi-byte input can never exceed agent-server's 2KB cap.
 */
export const parsePageviewRequestBody = (
	raw: string,
): DocsPageviewPayload | null => {
	if (
		raw.length > MAX_BEACON_BODY_CHARS ||
		new TextEncoder().encode(raw).byteLength > MAX_BEACON_BODY_CHARS
	) {
		return null;
	}
	try {
		const parsed: unknown = JSON.parse(raw);
		if (
			parsed === null ||
			typeof parsed !== "object" ||
			Array.isArray(parsed)
		) {
			return null;
		}
		return buildDocsPageviewPayload(parsed);
	} catch {
		return null;
	}
};

/**
 * Same-origin guard for the cookieless route: a browser `Origin` header, when
 * present, must match the request `Host` (or be the production docs origin).
 * Requests without `Origin` (non-browser clients) pass here; `agent-server`
 * applies its own origin and rate-limit policy downstream.
 */
export const isSameOriginPageviewRequest = (request: Request): boolean => {
	const origin = request.headers.get("origin");
	if (!origin) return true;
	let originUrl: URL;
	try {
		originUrl = new URL(origin);
	} catch {
		return false;
	}
	const host = request.headers.get("host") ?? "";
	if (host && originUrl.host === host) return true;
	return originUrl.host === "docs.local-operator.com";
};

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
	sendBeacon?: (url: string, data?: Blob) => boolean;
	fetch?: (
		input: string,
		init?: {
			method: string;
			headers: Record<string, string>;
			body: string;
			keepalive: boolean;
		},
	) => Promise<unknown>;
}

/**
 * Sends one beacon to the same-origin route: `sendBeacon` with an explicit
 * `application/json` Blob first, falling back to `fetch` with `keepalive`
 * only when `sendBeacon` is missing or returns `false`. Never throws and
 * never retries — an analytics failure must be invisible to readers.
 */
export const sendDocsPageviewBeacon = (
	endpoint: string,
	payload: DocsPageviewPayload,
	transport: DocsBeaconTransport,
): void => {
	try {
		const body = JSON.stringify(payload);
		if (typeof transport.sendBeacon === "function") {
			const queued = transport.sendBeacon(
				endpoint,
				new Blob([body], { type: "application/json" }),
			);
			if (queued) return;
		}
		if (typeof transport.fetch === "function") {
			void Promise.resolve(
				transport.fetch(endpoint, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body,
					keepalive: true,
				}),
			).catch(() => {});
		}
	} catch {
		// Fire-and-forget by design.
	}
};
