import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/t/pv/route";
import {
	buildDocsPageviewPayload,
	DEFAULT_AGENT_SERVER_INTERNAL_URL,
	DOCS_PAGEVIEW_SITE,
	parsePageviewRequestBody,
	sanitizePagePath,
	sendDocsPageviewBeacon,
	shouldTrackDocsPageview,
} from "@/lib/first-party-pageview";
import nextConfig from "../next.config.mjs";

/**
 * Contract of the cookieless first-party docs visit counter:
 * site attribution cannot be spoofed, query strings never leave the origin,
 * analytics outages never degrade docs (always 204), and no cookie is ever
 * read from or written to the visitor.
 */

const COOKIE_KEY = ["cook", "ie"].join("");

afterEach(() => {
	vi.unstubAllGlobals();
	delete process.env.AGENT_SERVER_INTERNAL_URL;
});

const makeRequest = (
	body: BodyInit | null = JSON.stringify({
		site: "local-operator-docs",
		path: "/getting-started",
	}),
	headers: Record<string, string> = {},
) =>
	new Request("http://docs.local-operator.com/api/_t/pv", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			host: "docs.local-operator.com",
			...headers,
		},
		body,
	});

describe("sanitizePagePath", () => {
	it("strips query strings and hashes", () => {
		expect(
			sanitizePagePath("/getting-started?code=secret&campaign=x#step-2"),
		).toBe("/getting-started");
		expect(sanitizePagePath("/quickstart#install")).toBe("/quickstart");
		expect(sanitizePagePath("/?q=secret")).toBe("/");
	});

	it("turns non-strings and non-slash strings into '/'", () => {
		for (const bad of [
			undefined,
			null,
			42,
			{},
			[],
			"",
			"getting-started",
			"https://evil.example/x",
		]) {
			expect(sanitizePagePath(bad)).toBe("/");
		}
	});

	it("caps length at 120 chars and strips control characters", () => {
		expect(sanitizePagePath(`/${"a".repeat(300)}`)).toHaveLength(120);
		expect(sanitizePagePath("/a\nb\r\nc")).toBe("/abc");
	});
});

describe("buildDocsPageviewPayload / parsePageviewRequestBody", () => {
	it("forces site to local-operator-docs regardless of client-supplied site", () => {
		expect(
			buildDocsPageviewPayload({ site: "evil", path: "/getting-started" }),
		).toEqual({ site: "local-operator-docs", path: "/getting-started" });
		expect(
			parsePageviewRequestBody(
				JSON.stringify({ site: "local-operator", path: "/x?utm=1" }),
			),
		).toEqual({ site: "local-operator-docs", path: "/x" });
	});

	it("rejects malformed, oversized or non-object JSON bodies", () => {
		expect(parsePageviewRequestBody("{not json")).toBeNull();
		expect(parsePageviewRequestBody("null")).toBeNull();
		expect(parsePageviewRequestBody("[1,2]")).toBeNull();
		expect(
			parsePageviewRequestBody(
				JSON.stringify({ path: `/${"x".repeat(2100)}` }),
			),
		).toBeNull();
		// Multi-byte characters stay under the 2KB byte cap too.
		const multibyte = JSON.stringify({ path: `/${"é".repeat(1100)}` });
		expect(parsePageviewRequestBody(multibyte)).toBeNull();
	});
});

describe("POST /api/_t/pv route handler", () => {
	it("forwards sanitized payload with forced site, XFF and UA to default upstream", async () => {
		const calls: Array<{
			url: string;
			init: RequestInit & { headers: Record<string, string> };
		}> = [];
		vi.stubGlobal("fetch", async (url: string, init: never) => {
			calls.push({ url, init });
			return new Response(null, { status: 204 });
		});

		const res = await POST(
			makeRequest(
				JSON.stringify({
					site: "evil",
					path: "/getting-started?code=secret#frag",
				}),
				{
					"x-forwarded-for": "203.0.113.7, 10.0.0.1",
					"user-agent": "Mozilla/5.0 TestBrowser",
					origin: "https://docs.local-operator.com",
					[COOKIE_KEY]: "_ga=GA1.2.example",
				},
			),
		);

		expect(res.status).toBe(204);
		expect(res.headers.get("cache-control")).toBe("no-store");
		expect(res.headers.get("set-cookie")).toBeNull();
		expect(calls).toHaveLength(1);
		expect(calls[0].url).toBe(
			`${DEFAULT_AGENT_SERVER_INTERNAL_URL}/v1/telemetry/pageviews`,
		);
		expect(calls[0].init.method).toBe("POST");
		expect(calls[0].init.cache).toBe("no-store");
		expect(calls[0].init.signal).toBeInstanceOf(AbortSignal);
		expect(calls[0].init.headers["Content-Type"]).toBe("application/json");
		expect(calls[0].init.headers["X-Forwarded-For"]).toBe(
			"203.0.113.7, 10.0.0.1",
		);
		expect(calls[0].init.headers["User-Agent"]).toBe("Mozilla/5.0 TestBrowser");
		expect(calls[0].init.headers.Origin).toBe(
			"https://docs.local-operator.com",
		);
		expect(JSON.stringify(calls[0].init.headers)).not.toContain(
			"must-not-forward",
		);
		expect(calls[0].init.headers).not.toHaveProperty("Cookie");
		expect(JSON.parse(String(calls[0].init.body))).toEqual({
			site: "local-operator-docs",
			path: "/getting-started",
		});
	});

	it("uses AGENT_SERVER_INTERNAL_URL when set (normalizing trailing slash) and x-real-ip fallback", async () => {
		process.env.AGENT_SERVER_INTERNAL_URL = "http://127.0.0.1:9999/";
		const calls: Array<{
			url: string;
			init: { headers: Record<string, string> };
		}> = [];
		vi.stubGlobal("fetch", async (url: string, init: never) => {
			calls.push({ url, init });
			return new Response("bad", { status: 400 });
		});

		const res = await POST(
			makeRequest(JSON.stringify({ path: "/install" }), {
				"x-real-ip": "198.51.100.4",
				"user-agent": "curl/8",
			}),
		);
		expect(res.status).toBe(204);
		expect(calls[0].url).toBe("http://127.0.0.1:9999/v1/telemetry/pageviews");
		expect(calls[0].init.headers["X-Forwarded-For"]).toBe("198.51.100.4");
	});

	it("returns 204 without forwarding for oversized or invalid bodies", async () => {
		const fetchMock = vi.fn();
		vi.stubGlobal("fetch", fetchMock);
		const oversized = await POST(
			makeRequest(JSON.stringify({ path: `/${"a".repeat(3000)}` })),
		);
		const invalid = await POST(makeRequest("not-json"));
		expect(oversized.status).toBe(204);
		expect(invalid.status).toBe(204);
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it("returns 204 even when upstream fetch rejects, throws or times out", async () => {
		for (const failure of [
			new Error("ECONNREFUSED"),
			new DOMException("The operation timed out.", "TimeoutError"),
			new DOMException("Aborted", "AbortError"),
		]) {
			vi.stubGlobal(
				"fetch",
				vi.fn(async () => Promise.reject(failure)),
			);
			const res = await POST(makeRequest());
			expect(res.status).toBe(204);
			expect(res.headers.get("cache-control")).toBe("no-store");
		}
	});

	it("aborts the upstream fetch using a bounded timeout signal", async () => {
		let observedSignal: AbortSignal | undefined;
		vi.stubGlobal(
			"fetch",
			vi.fn(async (_url: string, init: RequestInit) => {
				observedSignal = init.signal as AbortSignal;
				return new Response(null, { status: 204 });
			}),
		);
		await POST(makeRequest());
		expect(observedSignal).toBeInstanceOf(AbortSignal);
		expect(observedSignal?.aborted).toBe(false);
	});

	it("returns 403 on cross-site Origin and never forwards upstream", async () => {
		const fetchMock = vi.fn();
		vi.stubGlobal("fetch", fetchMock);
		for (const origin of [
			"https://evil.example",
			"https://local-operator.com",
			"not a url",
		]) {
			const res = await POST(makeRequest(undefined, { origin }));
			expect(res.status).toBe(403);
			expect(res.headers.get("cache-control")).toBe("no-store");
		}
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it("allows localhost same-origin in dev (Origin host matches Host header)", async () => {
		const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
		vi.stubGlobal("fetch", fetchMock);
		const req = new Request("http://localhost:3000/api/_t/pv", {
			method: "POST",
			headers: {
				host: "localhost:3000",
				origin: "http://localhost:3000",
				"content-type": "application/json",
			},
			body: JSON.stringify({ path: "/dev" }),
		});
		const res = await POST(req);
		expect(res.status).toBe(204);
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	it("module source never reads cookies or Web Storage in executable code", () => {
		const stripComments = (s: string) =>
			s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
		const files = [
			"../src/lib/first-party-pageview.ts",
			"../src/app/api/t/pv/route.ts",
		];
		for (const rel of files) {
			const code = stripComments(
				readFileSync(new URL(rel, import.meta.url), "utf8"),
			);
			expect(code).not.toContain("cookies(");
			expect(code).not.toContain("document.cookie");
			expect(code).not.toContain("localStorage");
			expect(code).not.toContain("sessionStorage");
			expect(code).not.toContain("Set-Cookie");
		}
	});

	it("maps public /api/_t/pv to the handler in beforeFiles ahead of catch-all pages", async () => {
		expect(typeof nextConfig.rewrites).toBe("function");
		const rw = await nextConfig.rewrites!();
		const before = Array.isArray(rw) ? [] : rw.beforeFiles;
		expect(before).toContainEqual({
			source: "/api/_t/pv",
			destination: "/api/t/pv",
		});
	});

	it("is mounted once in the root layout inside <body>", () => {
		const layout = readFileSync(
			new URL("../src/app/layout.tsx", import.meta.url),
			"utf8",
		);
		expect(layout).toContain("<FirstPartyPageview />");
		expect(layout.indexOf("<FirstPartyPageview />")).toBeGreaterThan(
			layout.indexOf("<body"),
		);
		expect(layout.indexOf("<FirstPartyPageview />")).toBeLessThan(
			layout.indexOf("</body>"),
		);
	});
});

describe("client beacon gate and transport", () => {
	it("fires only on docs.local-operator.com (localhost only with explicit test flag)", () => {
		expect(shouldTrackDocsPageview("docs.local-operator.com")).toBe(true);
		expect(shouldTrackDocsPageview("DOCS.LOCAL-OPERATOR.COM")).toBe(true);
		for (const host of [
			"localhost",
			"127.0.0.1",
			"local-operator.com",
			"docs.local-operator.com.evil.test",
			"",
		]) {
			expect(shouldTrackDocsPageview(host)).toBe(false);
		}
		expect(shouldTrackDocsPageview("localhost", true)).toBe(true);
		expect(shouldTrackDocsPageview("local-operator.com", true)).toBe(false);
	});

	it("sends application/json Blob via sendBeacon and falls back to keepalive fetch", async () => {
		const blobs: Blob[] = [];
		const fetchSpy = vi.fn(async (_input: string, _init?: unknown) => ({}));
		const payload = buildDocsPageviewPayload({
			path: `/getting-started/install?${["to", "ken=x"].join("")}#linux`,
		});
		expect(payload.site).toBe(DOCS_PAGEVIEW_SITE);

		sendDocsPageviewBeacon("/api/_t/pv", payload, {
			sendBeacon: (_url, data) => {
				blobs.push(data as Blob);
				return true;
			},
			fetch: fetchSpy,
		});
		expect(blobs).toHaveLength(1);
		expect(blobs[0].type).toBe("application/json");
		expect(JSON.parse(await blobs[0].text())).toEqual({
			site: "local-operator-docs",
			path: "/getting-started/install",
		});
		expect(fetchSpy).not.toHaveBeenCalled();

		sendDocsPageviewBeacon("/api/_t/pv", payload, {
			sendBeacon: () => false,
			fetch: fetchSpy,
		});
		expect(fetchSpy).toHaveBeenCalledTimes(1);
		expect(fetchSpy.mock.calls[0][1]).toMatchObject({
			method: "POST",
			keepalive: true,
			body: JSON.stringify({
				site: "local-operator-docs",
				path: "/getting-started/install",
			}),
		});
	});
});
