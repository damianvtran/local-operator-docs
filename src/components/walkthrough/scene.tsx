import {
	AudioLines,
	CalendarDays,
	Check,
	ChevronRight,
	CircleCheck,
	Search,
	X,
} from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Composer } from "./composer";
import type { tours } from "./playback";

const request = "Check Calendar for my next design review.";
const aside = "Lunch is here.";
const phrase = {
	normal:
		"Check the morning schedule for today and show me any unread messages waiting for my reply.",
	quiet:
		"Summarize the notes from this afternoon and remind me what needs attention before tomorrow morning.",
};

// An illustrative envelope, never microphone samples. Stagger the crests so
// speech has syllables rather than one uniform pulse across the whole strip.
const bars = Array.from({ length: 31 }, (_, i) => ({
	position: i,
	height: Math.round(
		16 + 70 * Math.sin((i * Math.PI) / 30) * (0.67 + 0.33 * Math.sin(i * 0.84)),
	),
	nearbyHeight: Math.round(14 + 64 * Math.sin(i * 0.21) ** 4),
	quietHeight: Math.round(10 + 36 * Math.sin(i * 0.37) ** 2),
}));

function Wave({ voice }: { voice: "nearby" | "you" | "normal" | "quiet" }) {
	return (
		<div className="wave flex items-center justify-between" data-voice={voice}>
			{bars.map(({ position, height, nearbyHeight, quietHeight }) => (
				<span
					key={position}
					className="rounded-full bg-current"
					style={
						{
							height: `${voice === "nearby" ? nearbyHeight : voice === "quiet" ? quietHeight : height}%`,
							"--offset": `${-position * (voice === "nearby" ? 48 : 73)}ms`,
						} as CSSProperties
					}
				/>
			))}
		</div>
	);
}

function Setup({ stage }: { stage: "consent" | "normal" | "quiet" }) {
	return (
		<div className="mx-auto flex w-full max-w-[33rem] flex-1 flex-col justify-between gap-4">
			<div className="relative flex items-center justify-center gap-1.5">
				{(["consent", "normal", "quiet"] as const).map((step, i) => (
					<span
						key={step}
						className={cn(
							"h-1 w-14 rounded-full",
							i === 0 || stage === "quiet" || (i === 1 && stage === "normal")
								? "bg-accent"
								: "bg-control",
						)}
					/>
				))}
				<X className="absolute right-0 size-4 text-ink-muted" />
			</div>
			{stage === "consent" ? (
				<>
					<div className="grid gap-3 text-body">
						<span className="text-title">Set up Voice Lock</span>
						<span className="text-ink-muted">
							My voice only is optional. Radient stores an encrypted voiceprint
							to match your speech during dictation.
						</span>
						<span className="flex items-center gap-1 text-ink-muted">
							<ChevronRight className="size-4 shrink-0" />
							Full privacy, storage, and retention terms
						</span>
						<span className="flex items-start gap-2">
							<span className="mt-0.5 size-4 shrink-0 rounded-xs border border-control">
								<Check
									className="opt-check size-full bg-accent text-on-accent"
									strokeWidth={3}
								/>
							</span>
							I understand and consent to enrolling my voiceprint
						</span>
					</div>
					<div className="flex flex-wrap items-center justify-end gap-3 text-body-sm">
						<span className="text-ink-muted">Cancel</span>
						<span className="opt-action rounded-sm bg-accent px-3 py-2 font-medium text-on-accent">
							Agree and start listening
						</span>
					</div>
				</>
			) : (
				<>
					<div className="text-center">
						<div className="text-body-sm text-ink-muted">
							{stage === "normal"
								? "Step 1 of 2 · Normal voice"
								: "Step 2 of 2 · Quieter voice"}
						</div>
						<div className="mt-1 text-body">
							{stage === "normal"
								? "Say this aloud in your normal voice"
								: "Lean back slightly and say this a little more quietly"}
						</div>
					</div>
					<div className="mx-auto max-w-[43ch] text-center text-heading text-balance sm:text-title">
						“{phrase[stage]}”
					</div>
					<Wave voice={stage} />
					<div className="mx-auto text-center text-body-sm text-ink-muted">
						Keep going…
						<div className="mt-1.5 h-1 w-28 overflow-hidden rounded-full bg-sunken">
							<div className="take-progress h-full origin-left bg-accent" />
						</div>
					</div>
					<div className="flex items-center gap-4 text-body-sm text-ink-muted">
						<span>Cancel</span>
						<span>Pause mic</span>
						<span className="ml-auto rounded-sm bg-accent px-3 py-2 font-medium text-on-accent">
							Done speaking
						</span>
					</div>
				</>
			)}
		</div>
	);
}

function Filter() {
	return (
		<div className="flex flex-1 flex-col justify-center gap-5">
			<div className="flex items-center gap-2 text-heading">
				<CircleCheck className="size-5 text-accent" />
				My voice only{" "}
				<span className="text-body font-medium text-accent">Active</span>
			</div>
			<div className="speech-track text-ink-muted">
				<span>Nearby</span>
				<Wave voice="nearby" />
				<span className="nearby-words">“{aside}”</span>
			</div>
			<div className="speech-track your-track">
				<span>You</span>
				<Wave voice="you" />
				<span>“{request}”</span>
			</div>
			<div className="border-t border-hairline pt-4">
				<div className="flex items-center gap-2 text-body-sm text-ink-muted">
					<AudioLines className="size-4 text-accent" />
					Filtered transcript
				</div>
				<div className="kept-words mt-1 text-heading text-pretty sm:text-title">
					{request}
				</div>
			</div>
		</div>
	);
}

function Review() {
	return (
		<div className="mx-auto flex w-full max-w-[32rem] flex-1 flex-col justify-center gap-5">
			<div className="text-heading">You review the draft</div>
			<Composer text={request} review />
			<div className="sent-confirmation flex items-center gap-2 text-body font-medium text-accent">
				<Check className="size-4" />
				You send the request
			</div>
		</div>
	);
}

function Calendar() {
	return (
		<div className="flex flex-1 flex-col justify-center gap-4">
			<div className="flex items-center gap-2 text-heading">
				<CalendarDays className="size-5 shrink-0 text-accent" />
				Calendar
				<span className="ml-auto text-body-sm font-normal text-ink-muted">
					Mac access granted
				</span>
			</div>
			<div className="flex flex-wrap items-center justify-between gap-2 text-body">
				<span className="font-medium">Thursday</span>
				<span className="flex items-center gap-2 rounded-sm border border-hairline bg-surface px-3 py-1.5 text-ink-muted">
					<Search className="size-4" />
					<span className="query">Design review</span>
				</span>
			</div>
			<div className="relative">
				{["09:00", "10:00", "11:00"].map((time) => (
					<div
						key={time}
						className="grid grid-cols-[4rem_1fr] font-mono text-mono text-ink-muted"
					>
						<span className="py-3">{time}</span>
						<div className="border-t border-hairline">
							{time === "10:00" ? (
								<div className="calendar-event flex h-full items-center justify-between gap-1 rounded-sm bg-accent-wash px-3 font-sans text-body font-semibold text-accent">
									Design review
									<Check className="size-4" />
								</div>
							) : null}
						</div>
					</div>
				))}
				<div className="calendar-scan absolute top-0 right-0 left-16 h-0.5 bg-accent" />
			</div>
			<div className="calendar-answer text-body text-ink-muted">
				<div className="text-heading text-ink sm:text-title">
					Design review is Thursday at 10:00.
				</div>
				Local Operator Computer read the event without changing it.
			</div>
		</div>
	);
}

export function Scene({ stage }: { stage: (typeof tours.voice)[number] }) {
	switch (stage) {
		case "filter":
			return <Filter />;
		case "review":
			return <Review />;
		case "calendar":
			return <Calendar />;
		default:
			return <Setup stage={stage} />;
	}
}
