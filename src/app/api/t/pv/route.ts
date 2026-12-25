import {
	DEFAULT_AGENT_SERVER_INTERNAL_URL,
	isSameOriginPageviewRequest,
	parsePageviewRequestBody,
	UPSTREAM_TIMEOUT_MS,
} from "@/lib/first-party-pageview";

// Runs per request in Node (never prerendered or statically cached): it reads
// the caller's IP, user agent and Origin headers and forwards to the live
// agent-server ClusterIP Service (port 80 -> targetPort 8080).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_204 = (): Response =>
	new Response(null, {
		status: 204,
		headers: { "Cache-Control": "no-store" },
	});

/**
 * `POST /api/_t/pv` — first-party, cookieless pageview relay.
 *
 * Served at the public URL `/api/_t/pv` via the `beforeFiles` rewrite in
 * `next.config.mjs`, because App Router excludes `_`-prefixed folders (`_t`)
 * from routing and `(docs)/[...slug]` would otherwise answer `/api/_t/pv`
 * with the docs 404 page.
 *
 * Why a server relay rather than browser-direct calls: the docs origin has no
 * CORS contract with `api.radienthq.com`, in-cluster Service DNS is reachable
 * from this pod without exposing a public telemetry hostname, and stamping
 * `site` here makes it impossible for callers to attribute fake visits to
 * another site. `GET` is intentionally not exported so Next answers `405`.
 *
 * Privacy & availability invariants:
 * - never reads or sets cookies; forwards no cookie header upstream;
 * - forces `site: "local-operator-docs"` and strips query/hash from `path`;
 * - passes `X-Forwarded-For` and `User-Agent` so `agent-server` can compute
 *   its daily-salted visitor HMAC and bot filter without storing raw IPs;
 * - 1.5s hard timeout and catches every failure to return `204` — an analytics
 *   outage must never degrade documentation reads.
 */
export async function POST(request: Request): Promise<Response> {
	if (!isSameOriginPageviewRequest(request)) {
		return new Response(null, {
			status: 403,
			headers: { "Cache-Control": "no-store" },
		});
	}

	try {
		const raw = await request.text();
		const payload = parsePageviewRequestBody(raw);
		if (!payload) return NO_STORE_204();

		const base = (
			process.env.AGENT_SERVER_INTERNAL_URL || DEFAULT_AGENT_SERVER_INTERNAL_URL
		).replace(/\/+$/, "");
		const xff =
			request.headers.get("x-forwarded-for") ??
			request.headers.get("x-real-ip") ??
			"";
		const userAgent = request.headers.get("user-agent");
		const origin = request.headers.get("origin");

		const headers: Record<string, string> = {
			"Content-Type": "application/json",
			"X-Forwarded-For": xff,
			// agent-server's Origin allowlist checks Origin on browser and
			// proxied posts; it is already verified same-origin above.
			Origin: origin ?? "https://docs.local-operator.com",
		};
		if (userAgent) headers["User-Agent"] = userAgent;

		try {
			await fetch(`${base}/v1/telemetry/pageviews`, {
				method: "POST",
				headers,
				body: JSON.stringify(payload),
				cache: "no-store",
				signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
			});
		} catch {
			// Upstream down, unreachable or timed out: drop silently with 204.
		}
	} catch {
		// Malformed body stream or unexpected runtime error: still 204.
	}

	return NO_STORE_204();
}
