"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import {
	type CSSProperties,
	useEffect,
	useReducer,
	useRef,
	useState,
} from "react";
import { cn } from "@/lib/utils";
import { Desktop } from "./desktop";
import { advance, type Playback, stages, tours } from "./playback";
import { Scene } from "./scene";
import "./walkthrough.css";

export function Walkthrough({ kind }: { kind: keyof typeof tours }) {
	const tour = tours[kind];
	const figure = useRef<HTMLElement>(null);
	// Before the figure has ever come on screen, show a complete still (also
	// the no-JS fallback), never an animation paused on a blank first frame.
	const [visible, setVisible] = useState<boolean | null>(null);
	const [reduced, setReduced] = useState<boolean | null>(null);
	const [{ index: shown, mode }, dispatch] = useReducer(
		(state: Playback, action: Parameters<typeof advance>[1]) =>
			advance(state, action, tour.length - 1),
		{ index: kind === "desktop" ? tour.length - 1 : 0, mode: "ready" },
	);

	useEffect(() => {
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const preference = () => {
			setReduced(motion.matches);
			if (motion.matches) dispatch({ type: "reduce" });
		};
		preference();
		motion.addEventListener("change", preference);
		let onScreen = false;
		const visibility = () => {
			const viewing = onScreen && !document.hidden;
			setVisible((previous) =>
				!viewing && previous === null ? null : viewing,
			);
			if (viewing && !motion.matches) dispatch({ type: "start" });
		};
		const observer = new IntersectionObserver(([entry]) => {
			onScreen = entry.isIntersecting;
			visibility();
		});
		if (figure.current) observer.observe(figure.current);
		document.addEventListener("visibilitychange", visibility);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", visibility);
			motion.removeEventListener("change", preference);
		};
	}, []);

	const home = kind === "desktop";
	const active = tour[shown];
	const playing = mode === "playing" || mode === "ready";
	const animated =
		visible !== null &&
		reduced === false &&
		(mode === "playing" || mode === "paused");
	const Control = playing ? Pause : mode === "finished" ? RotateCcw : Play;
	const command = playing ? "Pause" : mode === "finished" ? "Replay" : "Play";
	const steps = (
		<fieldset
			disabled={reduced === null}
			aria-label="Show a step"
			className="walkthrough-steps grid min-w-0 flex-1 grid-cols-3 gap-1 p-2 disabled:invisible"
			data-kind={kind}
		>
			{tour.map((stage, i) => (
				<button
					key={stage}
					type="button"
					aria-pressed={shown === i}
					onClick={() => dispatch({ type: "select", index: i })}
					className={cn(
						"min-h-11 rounded-sm text-body-sm font-medium",
						shown === i
							? "bg-accent-wash text-accent underline underline-offset-4"
							: "text-ink-muted hover:bg-surface hover:text-ink",
					)}
				>
					{stages[stage].label}
				</button>
			))}
		</fieldset>
	);
	return (
		<figure
			ref={figure}
			className={cn(
				"walkthrough min-w-0 overflow-clip rounded-frame border border-hairline",
				home ? "bg-surface" : "lo-sheen bg-elevated",
			)}
			data-motion={animated ? (visible && playing ? "run" : "pause") : "still"}
			style={{ "--scene-time": `${stages[active].seconds}s` } as CSSProperties}
		>
			<figcaption className="flex min-h-12 flex-wrap items-center justify-between gap-x-2 px-3 text-body-sm text-ink-muted sm:px-5">
				<span className="min-w-0 flex-1 sm:flex-initial">
					{home
						? "Desktop example"
						: kind === "computer"
							? "Mac example · Sample calendar"
							: "Voice Lock example · No mic access"}
				</span>
				{home ? steps : null}
				{reduced === false ? (
					<button
						type="button"
						onClick={() => dispatch({ type: "toggle" })}
						className="inline-flex min-h-11 min-w-20 shrink-0 items-center justify-end gap-1.5 rounded-sm text-body font-medium text-ink hover:text-accent"
					>
						<Control className="size-4" aria-hidden="true" />
						{command}
					</button>
				) : null}
			</figcaption>
			{/* A shared grid cell reserves the tallest scene even with enlarged type.
			    Only the current scene paints, animates or enters the accessibility tree. */}
			{kind === "desktop" ? (
				<Desktop stage={tours.desktop[shown]} />
			) : (
				<div className="grid border-t border-hairline">
					{tours[kind].map((stage) => (
						<div
							key={stage}
							className="walkthrough-scene col-start-1 row-start-1 min-w-0"
							aria-hidden={stage !== active}
							role="img"
							aria-label={stages[stage].description}
						>
							<Scene stage={stage} />
						</div>
					))}
				</div>
			)}
			<div className="h-0.5 overflow-hidden bg-hairline">
				{animated ? (
					<div
						key={active}
						className="walkthrough-clock h-full origin-left bg-accent"
						onAnimationEnd={() => dispatch({ type: "end" })}
					/>
				) : null}
			</div>
			{!home ? steps : null}
		</figure>
	);
}
