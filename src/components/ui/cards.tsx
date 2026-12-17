import {
	ArrowRight,
	Blocks,
	BookOpen,
	CalendarClock,
	Code,
	Compass,
	Download,
	Globe,
	type LucideIcon,
	Monitor,
	Network,
	Puzzle,
	Radio,
	Rocket,
	Smartphone,
	SquareTerminal,
	Terminal,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Keep the Markdoc card syntax, but present related reading as a single list.
 *
 * Icons are named in content (`icon="rocket"`) and resolved through an
 * allowlist — content may not name an arbitrary import, and an unknown name
 * falls back rather than failing a build over a decoration.
 */
const ICONS: Record<string, LucideIcon> = {
	rocket: Rocket,
	compass: Compass,
	download: Download,
	terminal: Terminal,
	"terminal-square": SquareTerminal,
	"square-terminal": SquareTerminal,
	smartphone: Smartphone,
	monitor: Monitor,
	"calendar-clock": CalendarClock,
	network: Network,
	blocks: Blocks,
	code: Code,
	radio: Radio,
	globe: Globe,
	puzzle: Puzzle,
};

export function Cards({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className={cn("divide-y divide-hairline", className)}>{children}</div>
	);
}

export function Card({
	title,
	href,
	icon,
	children,
}: {
	title: string;
	href: string;
	icon?: string;
	children?: ReactNode;
}) {
	const Icon = (icon && ICONS[icon]) || BookOpen;
	const external = /^https?:\/\//.test(href);

	const body = (
		<>
			<Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
			<div className="min-w-0 flex-1">
				<span className="text-heading text-ink group-hover:underline underline-offset-4">
					{title}
				</span>
				{children ? (
					<div className="mt-1 text-body text-ink-muted [&>p]:text-body">
						{children}
					</div>
				) : null}
			</div>
			<ArrowRight
				className="mt-1 size-4 shrink-0 text-ink-muted group-hover:text-accent"
				aria-hidden="true"
			/>
		</>
	);

	const className = "group flex items-start gap-3 py-4";

	return external ? (
		<a href={href} target="_blank" rel="noreferrer" className={className}>
			{body}
		</a>
	) : (
		<Link href={href} className={className}>
			{body}
		</Link>
	);
}
