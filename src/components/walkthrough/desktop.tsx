import {
	ArrowLeft,
	ArrowRight,
	Bell,
	Bot,
	Check,
	ChevronDown,
	Ellipsis,
	FileSpreadsheet,
	FolderKanban,
	FolderOpen,
	Globe,
	Library,
	MessageSquarePlus,
	PanelLeft,
	PanelRight,
	Search,
	Settings,
	Terminal,
	User,
} from "lucide-react";
import { LogoMark } from "@/components/ui/logo-mark";
import { Composer } from "./composer";
import { stages, type tours } from "./playback";
import "./desktop.css";

const issues = [
	{ area: "Checkout", open: 4, resolved: 8 },
	{ area: "Search", open: 2, resolved: 6 },
	{ area: "Accounts", open: 1, resolved: 5 },
];
const peak = Math.max(...issues.flatMap((row) => [row.open, row.resolved]));
const request =
	"Compare open and resolved issues by area in issues.csv. What’s blocking the release?";

function Sidebar() {
	return (
		<div className="sample-sidebar min-w-0 flex-col gap-4 px-3 pb-3 text-body-sm text-ink-muted">
			<div className="flex h-9 items-center justify-end gap-4">
				<PanelLeft />
				<ArrowLeft />
				<ArrowRight />
				<Search />
			</div>
			<div className="grid gap-3">
				<span className="flex items-center gap-2 font-semibold text-ink">
					<LogoMark className="size-5" />
					Local Operator
				</span>
				<span>
					<MessageSquarePlus />
					New chat
				</span>
				<span>
					<Bell />
					Notifications
				</span>
				<span>
					<Library />
					Library
				</span>
				<span>
					<FolderKanban />
					Projects
				</span>
				<span>
					<Bot />
					Agents
				</span>
				<span>
					<Globe />
					Browser
				</span>
				<span>
					<Ellipsis />
					More
				</span>
			</div>
			<div className="grid gap-3">
				<span className="text-meta text-ink-dim">Agents</span>
				<span>
					<Bot />
					coder
				</span>
				<span>
					<Bot />
					reviewer
				</span>
				<span>
					<Bot />
					analyst
				</span>
			</div>
			<div className="grid gap-2">
				<span className="text-meta text-ink-dim">Pinned</span>
				<span className="-mx-1 rounded-sm bg-elevated px-1 py-1.5 font-medium text-ink">
					Release readiness
				</span>
			</div>
			<div className="mt-auto flex items-center gap-2">
				<User />
				User
				<Settings className="ml-auto" />
			</div>
		</div>
	);
}

function Overview() {
	return (
		<div className="sample-overview lo-sheen min-w-0 flex-col gap-3 self-start rounded-md bg-surface p-3 text-body-sm text-ink-muted">
			<span className="font-medium text-ink">
				Overview <ChevronDown className="ml-auto" />
			</span>
			<span>
				<Globe />
				Browser
			</span>
			<span>
				<Terminal />
				Console
			</span>
			<span>
				<FolderOpen />
				Files
			</span>
			<span className="border-t border-hairline pt-3">
				<Bot />
				analyst
			</span>
			<span className="border-t border-hairline pt-3">Projects</span>
			<span>
				<FolderKanban />
				Release checklist
			</span>
			<span className="border-t border-hairline pt-3">Files</span>
			<span>
				<FileSpreadsheet />
				issues.csv
			</span>
		</div>
	);
}

function Results() {
	return (
		<div className="sample-results grid gap-3">
			<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-ink-muted">
				<strong className="mr-auto text-body font-semibold text-ink max-[360px]:basis-full">
					Issues by area
				</strong>
				<span className="flex items-center gap-1.5">
					<span className="size-2 bg-info" />
					Open
				</span>
				<span className="flex items-center gap-1.5">
					<span className="size-2 bg-accent" />
					Resolved
				</span>
			</div>
			<div className="grid grid-cols-3">
				{issues.map(({ area, open, resolved }) => (
					<div key={area}>
						<div className="sample-plot flex items-end justify-center gap-1 border-b border-control">
							{[open, resolved].map((value, i) => (
								<div
									key={value}
									className="relative h-full w-[28%] max-w-14"
									style={{ height: `${(value / peak) * 100}%` }}
								>
									<span className="sample-count absolute inset-x-0 bottom-full text-center font-mono text-mono">
										{value}
									</span>
									<div
										className={`sample-bar h-full origin-bottom ${i === 0 ? "bg-info" : "bg-accent"}`}
									/>
								</div>
							))}
						</div>
						<div className="mt-1 text-center text-meta text-ink-muted">
							{area}
						</div>
					</div>
				))}
			</div>
			<p className="sample-answer text-pretty">
				<strong>One release blocker:</strong> Checkout still fails when a
				customer retries a payment with a new card.
			</p>
		</div>
	);
}

export function Desktop({ stage }: { stage: (typeof tours.desktop)[number] }) {
	return (
		<div
			className="sample-desktop grid min-w-0 bg-surface text-body"
			role="img"
			aria-label={stages[stage].description}
			data-stage={stage}
		>
			<Sidebar />
			<div className="min-w-0">
				<div className="flex h-9 items-center gap-3 px-3 font-medium">
					Release readiness
					<Ellipsis className="ml-auto size-4" />
					<PanelRight className="size-4" />
				</div>
				<div className="sample-workspace grid min-w-0 gap-3 rounded-lg bg-canvas p-2">
					<div className="mx-auto flex w-full min-w-0 max-w-[50rem] flex-col justify-between gap-4 pt-2">
						<div className="sample-request ml-auto max-w-[92%] rounded-lg bg-elevated px-3 py-2">
							{request}
						</div>
						{stage === "request" ? (
							<div className="sample-file grid gap-3 px-2 text-ink-muted">
								<span className="flex items-center gap-2 font-medium text-ink">
									<FileSpreadsheet className="size-5 text-accent" />
									issues.csv
								</span>
								<p>
									I’ll group the issues by area, then check which open issues
									are marked as blockers.
								</p>
							</div>
						) : (
							<div className="grid gap-3 px-2">
								<div className="flex flex-wrap gap-x-5 gap-y-1 text-body-sm text-ink-muted">
									<span className="sample-read flex items-center gap-1.5">
										<Check className="size-4 text-accent" />
										Read issues.csv
									</span>
									<span className="sample-group flex items-center gap-1.5">
										<Check className="size-4 text-accent" />
										Group by area and status
									</span>
								</div>
								{stage === "tools" ? (
									<div className="sample-table grid text-body-sm">
										<span className="font-medium">
											First rows in issues.csv
										</span>
										<span>
											<span>Checkout</span>
											<span>Open</span>
											<span>Blocker</span>
										</span>
										<span>
											<span>Search</span>
											<span>Resolved</span>
											<span>Normal</span>
										</span>
										<span>
											<span>Accounts</span>
											<span>Open</span>
											<span>Low</span>
										</span>
									</div>
								) : (
									<Results />
								)}
							</div>
						)}
						<Composer
							text={
								stage === "result"
									? "Draft a test case for the payment retry."
									: "Ask a follow-up…"
							}
						/>
					</div>
					<Overview />
				</div>
			</div>
		</div>
	);
}
