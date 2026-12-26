import type { Metadata } from "next";

/**
 * Icon metadata shared by every page, mirrored from the marketing site's
 * `index.html` (`local-operator-site`) with byte-identical files in `public/`.
 *
 * Two constraints from how Local Operator's desktop UI pulls favicons shape
 * this list:
 * - Chromium's `page-favicon-updated` hands Electron icon URLs sorted
 *   lexicographically by URL string (not in DOM order or by `sizes`), and the
 *   UI's main-process favicon store takes the first candidate that decodes
 *   without upscaling a 16×16 image for its 16 CSS px (32 device px on a 2x
 *   Retina display) slot. A standalone `/favicon-16x16.png` link sorts before
 *   both `favicon-32x32.png` and `favicon.ico` (`-16` < `-32` < `.ico`), and
 *   `192x192` also sorts before `32x32` — so those two are deliberately not
 *   standalone `<link rel="icon">` entries.
 * - Non-tab callers (`web_search`/`web_fetch` tool headers and origin fallback)
 *   fetch `/favicon.ico` directly. `favicon.ico` therefore embeds 16/32/48
 *   frames with explicit `type` and `sizes` metadata so 1x tabs and direct ICO
 *   consumers get native or high-res frames, and `/favicon-32x32.png` wins the
 *   tab candidate order natively.
 *
 * `favicon-16x16.png` remains in `public/` (and in `manifest.json`) for PWA
 * manifest consumers that read `sizes` and for legacy URL references.
 *
 * `shortcut` is omitted on purpose: Next emits `icons.shortcut` before
 * `icons.icon` in `<head>`, and an unsized `rel="shortcut icon"` duplicate
 * added no size metadata the `icon` list does not already declare.
 */
export const SITE_ICONS = {
	icon: [
		{ url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
		{ url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
		{ url: "/favicon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
	],
	apple: [{ url: "/favicon-180x180.png", type: "image/png", sizes: "180x180" }],
} satisfies Metadata["icons"];
