import {
	ArrowUp,
	ChevronDown,
	CircleGauge,
	Cpu,
	FolderOpen,
	Mic,
	MousePointer2,
	Plus,
	ShieldCheck,
	SlidersHorizontal,
} from "lucide-react";

// An illustration, not an input. Keep both the status shelf and the inset
// writing well in every scene; their geometry comes from the desktop dock.
export function Composer({
	text,
	review = false,
}: {
	text: string;
	review?: boolean;
}) {
	return (
		<div className="sample-dock w-full text-ink-muted">
			<div className="flex min-h-8 items-center gap-1.5 px-1 text-body-sm">
				<FolderOpen className="size-4 shrink-0" />
				<span className="min-w-0 truncate">
					<span className="@[22rem]:inline hidden">Working directory: </span>
					{review ? "~/Documents" : "~/release"}
				</span>
				<span className="ml-auto flex items-center gap-1 font-mono text-mono-sm">
					<CircleGauge className="size-3.5" />
					{review ? "2.1%/200k" : "18.4%/200k"}
				</span>
				<span className="ml-2 hidden font-mono text-mono-sm @[30rem]:inline">
					{review ? "$0.012" : "$0.380"}
				</span>
				<span className="ml-2 hidden font-mono text-mono-sm @[26rem]:inline">
					{review ? "0m12s" : "4m12s"}
				</span>
			</div>
			<div className="sample-editor rounded-lg bg-elevated">
				<div className="px-2 py-1 text-body text-pretty text-ink">{text}</div>
				<div className="mt-1 flex min-h-8 items-center gap-2 text-body-sm @[26rem]:gap-4">
					<Plus className="size-4 shrink-0" />
					<span className="flex min-w-0 items-center gap-1">
						<Cpu className="size-4 shrink-0" />
						<span className="truncate">Claude Opus 4.6</span>
						<ChevronDown className="size-3 shrink-0" />
					</span>
					<span className="hidden items-center gap-1 @[24rem]:flex">
						<SlidersHorizontal className="size-3.5" />
						High
						<ChevronDown className="size-3" />
					</span>
					<span className="hidden items-center gap-1 @[27rem]:flex">
						<ShieldCheck className="size-3.5" />
						Approvals
						<ChevronDown className="size-3" />
					</span>
					<Mic className="ml-auto size-4 shrink-0" />
					<span className="send-action relative rounded-full bg-accent p-2 text-on-accent">
						<ArrowUp className="size-4" />
						{review ? (
							<MousePointer2 className="review-pointer absolute top-1/2 left-1/2 size-6 fill-ink text-canvas" />
						) : null}
					</span>
				</div>
			</div>
		</div>
	);
}
