import { ArrowRight, Download } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { JsonLd } from "@/components/ui/json-ld";
import { Walkthrough } from "@/components/walkthrough";
import { buildVersions } from "@/lib/built-versions";
import { getResolvedNav, type ResolvedItem } from "@/lib/content";
import { SITE } from "@/lib/site";
import {
	softwareApplicationSchema,
	websiteSchema,
} from "@/lib/structured-data";
import { cn } from "@/lib/utils";

function GuideLink({
	entry,
	children,
}: {
	entry: ResolvedItem;
	children: React.ReactNode;
}) {
	const row = "flex min-h-11 items-center gap-3 text-body sm:text-prose";
	if (entry.status === "planned") {
		return (
			<span className={cn(row, "text-ink-muted")}>
				{children} <span className="ml-auto text-body-sm">Planned</span>
			</span>
		);
	}
	return (
		<Link
			href={entry.href}
			className={cn(
				row,
				"group rounded-sm hover:text-accent hover:underline underline-offset-4",
			)}
		>
			{children}
			{entry.status === "draft" ? (
				<span className="ml-auto text-body-sm text-ink-muted">Preview</span>
			) : (
				<ArrowRight
					className="ml-auto size-4 shrink-0 text-ink-dim group-hover:text-accent"
					aria-hidden="true"
				/>
			)}
		</Link>
	);
}

export default function HomePage() {
	/*
	 * Structured data: the site entity plus the application these docs are
	 * about, versioned from the same build-time resolution the top-bar chip
	 * reads (`versions.ts`) so the two cannot disagree.
	 */
	const versions = buildVersions();
	const groups = getResolvedNav();
	const install = groups
		.flatMap((group) => group.items)
		.find((item) => item.id === "install");
	if (!install || install.status === "planned")
		throw new Error("Installation guide is missing");
	return (
		<main className="mx-auto max-w-[96rem] px-4 sm:px-6 lg:px-8">
			<JsonLd data={websiteSchema()} />
			<JsonLd data={softwareApplicationSchema(versions.backend)} />
			<section className="flex flex-wrap items-center justify-between gap-4 py-4">
				<div>
					{/* The social card uses this same label and H1. */}
					<p id="home-eyebrow" className="text-body font-medium text-accent">
						Local-first agent runtime
					</p>
					<h1 className="mt-1 text-display text-balance">
						Run agents where your work lives.
					</h1>
				</div>
				<div className="flex flex-wrap items-center gap-3 max-[360px]:gap-1">
					<a
						href="#guides"
						className="hidden min-h-11 items-center px-2 font-medium underline-offset-4 hover:underline lg:inline-flex"
					>
						Browse guides
					</a>
					<Link
						href={install.href}
						className={cn(
							buttonVariants({ variant: "primary" }),
							"min-h-11 text-body max-[360px]:px-2",
						)}
					>
						Get started <ArrowRight aria-hidden="true" />
					</Link>
					<a
						href={SITE.downloads}
						className="inline-flex min-h-11 items-center gap-2 rounded-sm px-1 text-body font-medium hover:underline underline-offset-4"
					>
						<Download className="size-4" aria-hidden="true" />
						Download the app
					</a>
				</div>
			</section>
			<Walkthrough kind="desktop" />
			<nav
				id="guides"
				aria-label="Guide directory"
				className="mt-8 grid items-start gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
			>
				{groups.map((group) => (
					<section key={group.id} className="min-w-0">
						<h2 className="mb-3 text-title">{group.title}</h2>
						{group.id === "get-started" ? (
							<div className="mb-2 flex items-center justify-between gap-2 rounded-sm bg-surface pl-3 font-mono text-mono">
								{SITE.installCommand}
								<CopyButton
									value={SITE.installCommand}
									ariaLabel="Copy the install command"
									className="size-11 border-0 bg-transparent"
								/>
							</div>
						) : null}
						<ul>
							{group.items
								.filter((item) => item.id !== install.id)
								.map((entry) => (
									<li key={entry.id}>
										<GuideLink entry={entry}>{entry.title}</GuideLink>
									</li>
								))}
						</ul>
					</section>
				))}
			</nav>
		</main>
	);
}
