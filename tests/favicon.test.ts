import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_ICONS } from "@/lib/site-icons";

/**
 * Regression guard for blurry site icons in Local Operator's desktop UI.
 *
 * Chromium's `page-favicon-updated` emits icon URLs sorted lexicographically
 * by URL string, and the desktop UI's favicon store keeps the first candidate
 * that decodes — even when it is 16×16 and the slot is 32 physical pixels wide
 * on a Retina display. Non-tab callers (`web_search` / `web_fetch` tool
 * headers) fetch `/favicon.ico` directly instead. Both surfaces are pinned
 * here against the real `metadata.icons` value and the committed `public/`
 * bytes.
 */

const PUBLIC_DIR = join(process.cwd(), "public");

function parsePngSize(buf: Buffer): { width: number; height: number } {
	const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
	if (buf.length < 24 || !buf.subarray(0, 8).equals(sig)) {
		throw new Error("not a PNG file");
	}
	return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function parseIco(buf: Buffer) {
	if (
		buf.length < 6 ||
		buf.readUInt16LE(0) !== 0 ||
		buf.readUInt16LE(2) !== 1
	) {
		throw new Error("invalid ICO header");
	}
	const count = buf.readUInt16LE(4);
	const entries = [];
	for (let i = 0; i < count; i++) {
		const o = 6 + i * 16;
		if (o + 16 > buf.length) throw new Error("truncated ICO directory");
		const width = buf[o] || 256;
		const height = buf[o + 1] || 256;
		const planes = buf.readUInt16LE(o + 4);
		const bpp = buf.readUInt16LE(o + 6);
		const size = buf.readUInt32LE(o + 8);
		const offset = buf.readUInt32LE(o + 12);
		if (size <= 0 || offset < 6 + count * 16 || offset + size > buf.length) {
			throw new Error(`ICO entry ${i} range out of bounds`);
		}
		const dims = parsePngSize(buf.subarray(offset, offset + size));
		if (dims.width !== width || dims.height !== height) {
			throw new Error(`ICO entry ${i} dimensions disagree with PNG IHDR`);
		}
		entries.push({ width, height, planes, bpp });
	}
	return entries;
}

describe("favicon metadata and icon files", () => {
	it("declares typed, sized icon links with no legacy shortcut duplicate", () => {
		expect("shortcut" in SITE_ICONS).toBe(false);
		expect(SITE_ICONS.icon.length).toBeGreaterThan(0);
		for (const entry of SITE_ICONS.icon) {
			expect(entry.type).toBeTruthy();
			expect(entry.sizes).toBeTruthy();
			expect(entry.sizes.trim()).not.toBe("16x16");
		}
		expect(SITE_ICONS.apple).toHaveLength(1);
		expect(SITE_ICONS.apple[0]).toMatchObject({
			url: "/favicon-180x180.png",
			sizes: "180x180",
		});
	});

	it("puts a native 32x32 PNG first under lexicographic page-favicon-updated order", () => {
		const base = "https://docs.local-operator.com";
		const urls = [
			...new Set(SITE_ICONS.icon.map((e) => new URL(e.url, base).href)),
		]
			.sort()
			.map((href) => new URL(href).pathname);
		expect(urls[0]).toBe("/favicon-32x32.png");
		const dims = parsePngSize(readFileSync(join(PUBLIC_DIR, urls[0].slice(1))));
		expect(dims.width).toBeGreaterThanOrEqual(32);
		expect(dims.height).toBeGreaterThanOrEqual(32);
	});

	it("embeds 16/32/48 frames in /favicon.ico so direct ICO fetchers get >=32px", () => {
		const entries = parseIco(readFileSync(join(PUBLIC_DIR, "favicon.ico")));
		expect(entries.map((e) => `${e.width}x${e.height}`).sort()).toEqual([
			"16x16",
			"32x32",
			"48x48",
		]);
		for (const entry of entries) {
			expect(entry.planes).toBe(1);
			expect(entry.bpp).toBe(32);
		}
		const icoEntry = SITE_ICONS.icon.find((e) => e.url === "/favicon.ico");
		expect(icoEntry).toMatchObject({
			type: "image/x-icon",
			sizes: "16x16 32x32 48x48",
		});
	});

	it("keeps every manifest icon on disk at its declared size", () => {
		const manifest = JSON.parse(
			readFileSync(join(PUBLIC_DIR, "manifest.json"), "utf8"),
		) as { icons: Array<{ src: string; sizes: string }> };
		expect(manifest.icons.length).toBeGreaterThan(0);
		for (const icon of manifest.icons) {
			const dims = parsePngSize(
				readFileSync(join(PUBLIC_DIR, icon.src.replace(/^\//, ""))),
			);
			expect(`${dims.width}x${dims.height}`).toBe(icon.sizes);
		}
	});
});
