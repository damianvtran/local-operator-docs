import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
	buildDocsPageviewPayload,
	DOCS_PAGEVIEW_ENDPOINT,
	DOCS_PAGEVIEW_SITE,
	sanitizePagePath,
	sendDocsPageviewBeacon,
	shouldTrackDocsPageview,
} from "@/lib/first-party-pageview";

/**
 * Contract of the cookieless docs pageview beacon: posted directly to
 * api.radienthq.com with credentials omitted, pathname only (never query or
 * hash), exact production host gate, no double-send on async failure, and
 * zero cookies or Web Storage.
 */

const stripComments = (s: string) =>
	s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

describe("sanitizePagePath and buildDocsPageviewPayload", () => {
	it("strips query strings and hashes", () => {
		expect(
			sanitizePagePath("/getting-started?campaign=summer&src=email#step-2"),
		).toBe("/getting-started");
		expect(sanitizePagePath("/quickstart#install")).toBe("/quickstart");
		expect(sanitizePagePath("/?q=term")).toBe("/");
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

	it("builds the docs payload with fixed site and clean pathname", () => {
		expect(buildDocsPageviewPayload("/getting-started?campaign=x#y")).toEqual({
			site: "local-operator-docs",
			path: "/getting-started",
		});
	});
});

describe("client beacon gate", () => {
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
});

describe("sendDocsPageviewBeacon direct transport", () => {
	const payload = buildDocsPageviewPayload(
		"/getting-started/install?campaign=summer#linux",
	);

	it("uses direct cross-origin fetch with text/plain, credentials omit and keepalive", async () => {
		expect(DOCS_PAGEVIEW_ENDPOINT).toBe(
			"https://api.radienthq.com/v1/telemetry/pageviews",
		);
		const fetchSpy = vi.fn(async (_input: string, _init?: unknown) => ({}));
		const beaconSpy = vi.fn(() => true);

		sendDocsPageviewBeacon(DOCS_PAGEVIEW_ENDPOINT, payload, {
			fetch: fetchSpy,
			sendBeacon: beaconSpy,
		});
		await new Promise((r) => setTimeout(r, 5));

		expect(fetchSpy).toHaveBeenCalledTimes(1);
		expect(beaconSpy).not.toHaveBeenCalled();
		const [url, init] = fetchSpy.mock.calls[0];
		expect(url).toBe("https://api.radienthq.com/v1/telemetry/pageviews");
		expect(init).toMatchObject({
			method: "POST",
			headers: { "Content-Type": "text/plain" },
			credentials: "omit",
			keepalive: true,
		});
		const body = JSON.parse(String((init as Record<string, unknown>).body));
		expect(body).toEqual({
			site: DOCS_PAGEVIEW_SITE,
			path: "/getting-started/install",
		});
		expect(String((init as Record<string, unknown>).body)).not.toContain(
			"campaign=",
		);
	});

	it("swallows async fetch rejection and NEVER falls back to sendBeacon", async () => {
		const beaconSpy = vi.fn(() => true);
		const fetchSpy = vi.fn(async () => {
			throw new Error("network/CORS error");
		});
		expect(() =>
			sendDocsPageviewBeacon(DOCS_PAGEVIEW_ENDPOINT, payload, {
				fetch: fetchSpy,
				sendBeacon: beaconSpy,
			}),
		).not.toThrow();
		await new Promise((r) => setTimeout(r, 10));
		expect(fetchSpy).toHaveBeenCalledTimes(1);
		expect(beaconSpy).not.toHaveBeenCalled();
	});

	it("falls back to sendBeacon text/plain Blob only on synchronous fetch throw or missing fetch", async () => {
		for (const fetchImpl of [
			undefined,
			() => {
				throw new Error("sync throw");
			},
		] as Array<Parameters<typeof sendDocsPageviewBeacon>[2]["fetch"]>) {
			const blobs: Blob[] = [];
			const urls: string[] = [];
			sendDocsPageviewBeacon(DOCS_PAGEVIEW_ENDPOINT, payload, {
				fetch: fetchImpl,
				sendBeacon: (url, data) => {
					urls.push(url);
					blobs.push(data as Blob);
					return true;
				},
			});
			expect(urls).toEqual([DOCS_PAGEVIEW_ENDPOINT]);
			expect(blobs).toHaveLength(1);
			expect(blobs[0].type).toBe("text/plain");
			expect(JSON.parse(await blobs[0].text())).toEqual({
				site: "local-operator-docs",
				path: "/getting-started/install",
			});
		}
	});

	it("never throws when sendBeacon also throws", () => {
		expect(() =>
			sendDocsPageviewBeacon(DOCS_PAGEVIEW_ENDPOINT, payload, {
				sendBeacon: () => {
					throw new Error("beacon blocked");
				},
			}),
		).not.toThrow();
	});
});

describe("source-level privacy and mount invariants", () => {
	it("never reads cookies or Web Storage in executable source and posts to api.radienthq.com", () => {
		for (const rel of [
			"../src/lib/first-party-pageview.ts",
			"../src/components/first-party-pageview.tsx",
		]) {
			const code = stripComments(
				readFileSync(new URL(rel, import.meta.url), "utf8"),
			);
			expect(code).not.toContain("cookies(");
			expect(code).not.toContain(["document.", "cookie"].join(""));
			expect(code).not.toContain(["local", "Storage"].join(""));
			expect(code).not.toContain(["session", "Storage"].join(""));
			expect(code).not.toContain('credentials: "include"');
		}
		const libCode = readFileSync(
			new URL("../src/lib/first-party-pageview.ts", import.meta.url),
			"utf8",
		);
		expect(libCode).toContain(
			"https://api.radienthq.com/v1/telemetry/pageviews",
		);
	});

	it("has no proxy route and mounts <FirstPartyPageview /> once in <body>", () => {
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
		expect(() =>
			readFileSync(
				new URL("../src/app/api/t/pv/route.ts", import.meta.url),
				"utf8",
			),
		).toThrow();
	});
});
