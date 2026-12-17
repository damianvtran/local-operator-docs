import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { Walkthrough } from "@/components/walkthrough";
import {
	advance,
	type Playback,
	tours,
} from "@/components/walkthrough/playback";
import { getPageOrThrow, getSidebarNav } from "@/lib/content";
import { renderDoc } from "@/lib/markdoc-config";
import { search } from "@/lib/search/engine";
import { buildSearchIndex } from "@/lib/search/index-gen";
import { SITE } from "@/lib/site";

describe("illustrated examples", () => {
	const start: Playback = { index: 0, mode: "playing" };
	const last = tours.voice.length - 1;
	it("keeps the home illustration about the desktop and starts only on first view", () => {
		const html = renderToStaticMarkup(
			createElement(Walkthrough, { kind: "desktop" }),
		);
		expect(html).toContain("sample-sidebar");
		expect(html).toContain("sample-dock");
		expect(html).toContain("18.4%/200k");
		expect(html).toContain("One release blocker");
		expect(html).not.toMatch(/Voice Lock|voiceprint|Calendar/);
		const poster: Playback = { index: 2, mode: "ready" };
		expect(advance(poster, { type: "start" }, 2)).toEqual(start);
		const reduced = advance(poster, { type: "reduce" }, 2);
		expect(advance(reduced, { type: "start" }, 2)).toEqual({
			index: 2,
			mode: "still",
		});
		const held = advance(poster, { type: "select", index: 1 }, 2);
		expect(advance(held, { type: "start" }, 2)).toEqual(held);
	});
	it("reviews the filtered words before sending anything to Calendar", () => {
		expect(tours.voice).toEqual([
			"consent",
			"normal",
			"quiet",
			"filter",
			"review",
			"calendar",
		]);
		expect(tours.desktop).toEqual(["request", "tools", "result"]);
		expect(tours.computer).toEqual(tours.voice.slice(4));
	});

	it("freezes on pause and holds a manual choice across late completion events", () => {
		const paused = advance(start, { type: "toggle" }, last);
		expect(paused.mode).toBe("paused");
		expect(advance(paused, { type: "end" }, last)).toEqual(paused);
		expect(advance(paused, { type: "toggle" }, last)).toEqual(start);
		const choice = advance(start, { type: "select", index: 2 }, last);
		expect(choice).toEqual({ mode: "still", index: 2 });
		expect(advance(choice, { type: "end" }, last)).toEqual(choice);
	});

	it("switches to stills for reduced motion without losing the selected step", () => {
		const step = advance(start, { type: "end" }, last);
		const reduced = advance(step, { type: "reduce" }, last);
		expect(reduced).toEqual({ mode: "still", index: 1 });
		expect(advance(reduced, { type: "end" }, last)).toEqual(reduced);
		expect(advance(reduced, { type: "select", index: 4 }, last)).toEqual({
			mode: "still",
			index: 4,
		});
	});

	it("stops on the result and only replays on request", () => {
		const end = tours.voice.reduce(
			(state) => advance(state, { type: "end" }, last),
			start,
		);
		expect(end).toEqual({ index: last, mode: "finished" });
		expect(advance(end, { type: "toggle" }, last)).toEqual(start);
	});
});

describe("guide discovery", () => {
	const index = buildSearchIndex();
	for (const [slug, queries] of Object.entries({
		"voice-lock": [
			"Voice Lock",
			"speech-to-text",
			"STT",
			"voice ID",
			"dictation",
			"voiceprint",
		],
		"computer-use": [
			"Local Operator Computer",
			"computer use",
			"Mac permissions",
		],
	})) {
		const page = getPageOrThrow(`capabilities/${slug}`);
		it(`publishes ${slug} in the sidebar and sitemap`, () => {
			expect(
				getSidebarNav().flatMap((group) =>
					group.items.map((item) => item.href),
				),
			).toContain(page.href);
			expect(sitemap().map((item) => item.url)).toContain(SITE.url + page.href);
		});
		it(`renders ${slug} with one meaningful static scene and no live input`, () => {
			const html = renderToStaticMarkup(
				createElement(Fragment, null, renderDoc(page.ast)),
			);
			expect(html).toContain('data-motion="still"');
			expect(html).toContain("sample-dock");
			expect(html).toContain("sample-editor");
			expect(html.match(/aria-hidden="false" role="img"/g)).toHaveLength(1);
			expect(html).not.toMatch(/<(input|audio|video)\b|lo-bleed/);
			expect(html).toContain("Design review is Thursday at 10:00.");
			if (slug === "voice-lock") {
				expect(html).toContain("Agree and start listening");
				expect(html).toContain("Step 2 of 2");
				expect(html).toMatch(
					/nearby-words[^<]*Lunch is here.*kept-words[^<]*Check Calendar/,
				);
			}
		});
		it.each(queries)(
			"routes %s to the guide, not the shortest unrelated section",
			(query) => {
				expect(search(index, query)[0]?.entry.url).toBe(page.href);
			},
		);
	}
});
