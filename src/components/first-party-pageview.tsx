"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
	buildDocsPageviewPayload,
	DOCS_PAGEVIEW_ENDPOINT,
	sendDocsPageviewBeacon,
	shouldTrackDocsPageview,
} from "@/lib/first-party-pageview";

/**
 * Cookieless pageview beacon posting straight to `api.radienthq.com`
 * (./../lib/first-party-pageview.ts). Renders nothing and never touches
 * cookies or Web Storage.
 *
 * Keyed on `usePathname()` only — never `useSearchParams()` or `location.hash`
 * — so query parameters and fragments never leave the browser and hash
 * navigation does not count as a new page. `lastSentPathRef` is initialized
 * once per component mount (survives StrictMode effect replay) and updated
 * BEFORE the send, so a double effect can never double-count.
 *
 * `allowLocalhostForTests` exists solely for explicit test invocations; the
 * root layout never passes it, so production and dev `next dev` runs on
 * localhost never send hits.
 */
export function FirstPartyPageview({
	allowLocalhostForTests = false,
}: {
	allowLocalhostForTests?: boolean;
}) {
	const pathname = usePathname();
	const lastSentPathRef = useRef<string | null>(null);

	useEffect(() => {
		if (typeof window === "undefined") return;
		if (
			!shouldTrackDocsPageview(window.location.hostname, allowLocalhostForTests)
		) {
			return;
		}

		const timer = setTimeout(() => {
			const payload = buildDocsPageviewPayload(pathname);
			if (lastSentPathRef.current === payload.path) return;
			lastSentPathRef.current = payload.path;
			sendDocsPageviewBeacon(DOCS_PAGEVIEW_ENDPOINT, payload, {
				fetch: (input, init) => window.fetch(input, init),
				sendBeacon:
					typeof navigator.sendBeacon === "function"
						? navigator.sendBeacon.bind(navigator)
						: undefined,
			});
		}, 0);

		return () => clearTimeout(timer);
	}, [pathname, allowLocalhostForTests]);

	return null;
}
