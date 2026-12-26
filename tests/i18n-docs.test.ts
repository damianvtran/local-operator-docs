import Markdoc, { type Node } from "@markdoc/markdoc";
import { describe, expect, it } from "vitest";
import { getAllPages, type LoadedPage } from "@/lib/content";
import { extractHeadingText } from "@/lib/headings";
import { markdocConfig } from "@/lib/markdoc-config";

/**
 * Pins the user-facing locale contract documented on docs.local-operator.com:
 * the canonical 12-language table, resolution/shipment vocabulary, deep-link
 * anchors from sibling pages, and clean Markdown free of invisible bidi
 * controls. Source of truth for codes, autonyms, English names and directions
 * is `local-operator`'s `i18n/languages.json` and `SUPPORTED_LOCALES`.
 */

type ExpectedLocale = {
	code: string;
	native: string;
	english: string;
	dir: "LTR" | "RTL";
};

// Ukrainian "Ukrainska" contains Cyrillic і (`ї`, U+0457), never Russian и.
const UKRAINIAN_NATIVE =
	"\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430";

const EXPECTED_LOCALES: readonly ExpectedLocale[] = [
	{ code: "en", native: "English", english: "English", dir: "LTR" },
	{ code: "fr", native: "Français", english: "French", dir: "LTR" },
	{ code: "es", native: "Español", english: "Spanish", dir: "LTR" },
	{
		code: "zh-CN",
		native: "简体中文",
		english: "Chinese (Simplified)",
		dir: "LTR",
	},
	{ code: "ru", native: "Русский", english: "Russian", dir: "LTR" },
	{ code: "vi", native: "Tiếng Việt", english: "Vietnamese", dir: "LTR" },
	{ code: "ur", native: "اردو", english: "Urdu", dir: "RTL" },
	{ code: "hi", native: "हिन्दी", english: "Hindi", dir: "LTR" },
	{ code: "ar", native: "العربية", english: "Arabic", dir: "RTL" },
	{ code: "ko", native: "한국어", english: "Korean", dir: "LTR" },
	{ code: "pt", native: "Português", english: "Portuguese", dir: "LTR" },
	{ code: "uk", native: UKRAINIAN_NATIVE, english: "Ukrainian", dir: "LTR" },
];

const CANONICAL_ORDER = [
	"en",
	"fr",
	"es",
	"zh-CN",
	"ru",
	"vi",
	"ur",
	"hi",
	"ar",
	"ko",
	"pt",
	"uk",
];

const CROSS_LINKING_SLUGS = [
	"surfaces/desktop",
	"surfaces/mobile-relay",
	"surfaces/mobile-app",
	"about/faq",
	"getting-started/choose-your-surface",
];

function pagesBySlug(): Map<string, LoadedPage> {
	return new Map(getAllPages().map((page) => [page.slug, page]));
}

/** Top-level AST children belonging to an `## <heading>` section (excluded). */
function h2SectionChildren(page: LoadedPage, heading: string): Node[] {
	const children = page.ast.children ?? [];
	const start = children.findIndex(
		(node) =>
			node.type === "heading" &&
			Number(node.attributes.level) === 2 &&
			extractHeadingText(node) === heading,
	);
	if (start === -1) {
		throw new Error(`${page.slug}: missing H2 "${heading}"`);
	}
	const section: Node[] = [];
	for (const node of children.slice(start + 1)) {
		if (node.type === "heading" && Number(node.attributes.level) <= 2) break;
		section.push(node);
	}
	return section;
}

/** Raw Markdown lines inside an `## <heading>` section (for prose checks). */
function h2SectionMarkdown(page: LoadedPage, heading: string): string {
	const lines = page.body.split("\n");
	const start = lines.indexOf(`## ${heading}`);
	if (start === -1) {
		throw new Error(`${page.slug}: missing raw H2 "## ${heading}"`);
	}
	const rest = lines.slice(start + 1);
	const end = rest.findIndex((line) => /^##\s/.test(line));
	return (end === -1 ? rest : rest.slice(0, end)).join("\n");
}

function nodeText(node: Node): string {
	return extractHeadingText(node).replace(/\s+/g, " ").trim();
}

function headingIds(ast: Node): Set<string> {
	const ids = new Set<string>();
	for (const node of ast.walk()) {
		if (node.type === "heading" && node.attributes.id) {
			ids.add(String(node.attributes.id));
		}
	}
	return ids;
}

function linkHrefs(ast: Node): string[] {
	const hrefs: string[] = [];
	for (const node of ast.walk()) {
		if (node.type === "link" && node.attributes.href) {
			hrefs.push(String(node.attributes.href));
		}
	}
	return hrefs;
}

describe("i18n docs locale contract", () => {
	it("documents exactly the canonical 12-locale table in canonical order", () => {
		const pages = pagesBySlug();
		const page = pages.get("tui/quickstart");
		expect(page).toBeDefined();
		if (!page) return;

		const sectionNodes = h2SectionChildren(page, "Language and locale");
		const tables = sectionNodes.filter((node) => node.type === "table");
		expect(tables).toHaveLength(1);
		const table = tables[0];
		if (!table) return;

		const rows = table.children ?? [];
		const thead = rows.find((node) => node.type === "thead");
		const tbody = rows.find((node) => node.type === "tbody");
		expect(thead).toBeDefined();
		expect(tbody).toBeDefined();

		const headerCells = ((thead?.children ?? [])[0]?.children ?? []).map(
			nodeText,
		);
		expect(headerCells).toEqual([
			"Code",
			"Native name",
			"English name",
			"Direction",
		]);

		const bodyRows = (tbody?.children ?? [])
			.filter((node) => node.type === "tr")
			.map((tr) => (tr.children ?? []).map(nodeText));

		expect(bodyRows).toHaveLength(12);
		expect(bodyRows.map((row) => row[0])).toEqual(CANONICAL_ORDER);
		expect(bodyRows).toEqual(
			EXPECTED_LOCALES.map((locale) => [
				locale.code,
				locale.native,
				locale.english,
				locale.dir,
			]),
		);

		// Only Arabic and Urdu are RTL.
		expect(
			bodyRows
				.filter((row) => row[3] === "RTL")
				.map((row) => row[0])
				.sort(),
		).toEqual(["ar", "ur"]);

		// Guard the autonym's Cyrillic i with diaeresis explicitly.
		const ukRow = bodyRows.find((row) => row[0] === "uk");
		expect(ukRow?.[1].charCodeAt(4)).toBe(0x0457);
	});

	it("TUI quickstart documents language keys, overrides and shipped gating", () => {
		const page = pagesBySlug().get("tui/quickstart");
		expect(page).toBeDefined();
		if (!page) return;

		const section = h2SectionMarkdown(page, "Language and locale");
		for (const token of [
			"LOP_LANG",
			"auto",
			"config.yml",
			"/language",
			"shipped",
			"shipped.json",
			"LOP_I18N",
		]) {
			expect(section, `missing ${token}`).toContain(token);
		}
		expect(section).toContain("SUPPORTED_LOCALES");
		// Explains isolates in code spans rather than invisible raw characters.
		for (const isolate of ["`RLI`", "`PDI`", "`LRI`"]) {
			expect(section).toContain(isolate);
		}
	});

	it("cross-page language links resolve to real rendered heading ids", () => {
		const pages = pagesBySlug();
		const quickstart = pages.get("tui/quickstart");
		expect(quickstart).toBeDefined();
		if (!quickstart) return;

		const tuiHeadingIds = headingIds(quickstart.ast);
		expect(tuiHeadingIds.has("language-and-locale")).toBe(true);
		expect(quickstart.sections).toEqual(
			expect.arrayContaining([
				expect.objectContaining({
					anchor: "language-and-locale",
					heading: "Language and locale",
					level: 2,
				}),
			]),
		);

		// Confirm the id survives Markdoc transform onto the Heading tag's
		// attributes (renderDoc's CodeBlock suspends on async Shiki on a cold
		// sync renderToStaticMarkup, so we walk the transformed tree directly).
		const transformed = Markdoc.transform(quickstart.ast, markdocConfig);
		const transformedHeadingIds: string[] = [];
		const walkTag = (value: unknown): void => {
			if (Array.isArray(value)) {
				for (const item of value) walkTag(item);
				return;
			}
			if (!value || typeof value !== "object") return;
			const record = value as {
				name?: unknown;
				attributes?: Record<string, unknown>;
				children?: unknown[];
			};
			if (record.name === "Heading" && record.attributes?.id) {
				transformedHeadingIds.push(String(record.attributes.id));
			}
			if (Array.isArray(record.children)) {
				for (const child of record.children) walkTag(child);
			}
		};
		walkTag(transformed);
		expect(transformedHeadingIds).toContain("language-and-locale");

		const knownIdsBySlug = new Map(
			[...pages.entries()].map(([slug, p]) => [slug, headingIds(p.ast)]),
		);

		for (const slug of CROSS_LINKING_SLUGS) {
			const page = pages.get(slug);
			expect(page, `missing page ${slug}`).toBeDefined();
			if (!page) continue;

			const hrefs = linkHrefs(page.ast);
			// Every cross-linking page points at the canonical TUI table anchor.
			expect(hrefs).toContain("/tui/quickstart#language-and-locale");

			// Every deep link from this page into one of the locale-documenting
			// pages must match an id that page actually assigns.
			const localeTargets = new Set([
				"/tui/quickstart",
				"/surfaces/desktop",
				"/surfaces/mobile-relay",
				"/surfaces/mobile-app",
				"/getting-started/choose-your-surface",
			]);
			const deepLinks = hrefs.filter((href) => {
				const [target, anchor] = href.split("#");
				return localeTargets.has(target) && Boolean(anchor);
			});
			expect(deepLinks.length).toBeGreaterThan(0);
			for (const href of deepLinks) {
				const [target, anchor] = href.split("#");
				const ids = knownIdsBySlug.get(target.replace(/^\//, ""));
				expect(ids?.has(anchor), `${slug} -> ${href}`).toBe(true);
			}
		}
	});

	it("keeps /language examples on shipped tags and refusal copy accurate", () => {
		const page = pagesBySlug().get("tui/quickstart");
		expect(page).toBeDefined();
		if (!page) return;

		// Fenced examples must succeed on current builds. Widen this list only
		// as locales join data/shipped.json (core's `language_options()` value
		// space for /language is `auto` plus shipped tags).
		const runnableValues = new Set([
			"auto",
			"en",
			"fr",
			"es",
			"zh-CN",
			"ru",
			"vi",
			"ur",
			"hi",
		]);
		const exampleValues: string[] = [];
		const collect = (node: Node): void => {
			if (node.type === "fence") {
				for (const line of String(node.attributes.content ?? "").split("\n")) {
					const match = /^\s*\/language\s+(\S+)\s*$/.exec(line);
					if (match?.[1]) exampleValues.push(match[1]);
				}
			}
			for (const child of node.children ?? []) collect(child);
		};
		for (const node of h2SectionChildren(page, "Language and locale")) {
			collect(node);
		}
		expect(exampleValues.length).toBeGreaterThan(0);
		for (const value of exampleValues) {
			expect(
				runnableValues.has(value),
				`unshipped /language example ${value}`,
			).toBe(true);
		}

		const section = h2SectionMarkdown(page, "Language and locale");
		expect(section).toContain("press space to list values");
		expect(section).toContain("available:");
	});

	it("keeps manual bidi control characters out of Markdown prose", () => {
		// U+061C, U+200E, U+200F, U+202A–U+202E, U+2066–U+2069 — never paste raw
		// invisible direction marks into docs copy; code spans/fences are exempt.
		const bidiControls = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;

		for (const page of getAllPages()) {
			const withoutFences = page.body.replace(/^```[\s\S]*?^```/gm, "");
			const proseOnly = withoutFences.replace(/`+[^`]*`+/g, "");
			const match = bidiControls.exec(proseOnly);
			expect(
				match,
				`${page.file}: raw bidi control U+${match?.[0].codePointAt(0)?.toString(16).toUpperCase()} in prose`,
			).toBeNull();
		}
	});
});
