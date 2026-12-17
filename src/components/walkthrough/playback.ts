// All tours share one playback model. The CSS progress line is the
// clock: pausing it freezes the illustration, including partially drawn waves.
export const stages = {
	request: {
		label: "Request",
		seconds: 4,
		description:
			"A sample desktop session. You ask for a summary of open and resolved issues in an export.",
	},
	tools: {
		label: "Tools",
		seconds: 5,
		description:
			"The agent reads issues.csv and groups the issues by area and status.",
	},
	result: {
		label: "Result",
		seconds: 7,
		description:
			"The chart shows four open checkout issues, two in search and one in accounts. The agent identifies the one release blocker: a failed payment retry.",
	},
	consent: {
		label: "Opt in",
		seconds: 5,
		description:
			"In the app, review the voiceprint terms, check the consent box and choose Agree and start listening.",
	},
	normal: {
		label: "Normal",
		seconds: 5,
		description: "Read the first phrase in your normal voice.",
	},
	quiet: {
		label: "Quieter",
		seconds: 5,
		description:
			"Read the second phrase a little more quietly. After both takes pass, My voice only becomes active.",
	},
	filter: {
		label: "Filter",
		seconds: 7,
		description:
			"A coworker says ‘Lunch is here.’ You say ‘Check Calendar for my next design review.’ My voice only keeps your words in the transcript.",
	},
	review: {
		label: "Review",
		seconds: 5,
		description:
			"You review the draft, ‘Check Calendar for my next design review.’ Then you send it.",
	},
	calendar: {
		label: "Calendar",
		seconds: 6,
		description:
			"With access already granted on the Mac, Local Operator Computer finds Design review in Calendar on Thursday at 10:00. No event changes.",
	},
} as const;

export type Stage = keyof typeof stages;
export const tours = {
	voice: ["consent", "normal", "quiet", "filter", "review", "calendar"],
	computer: ["review", "calendar"],
	desktop: ["request", "tools", "result"],
} as const satisfies Record<string, readonly Stage[]>;

export type Playback = {
	index: number;
	mode: "ready" | "still" | "playing" | "paused" | "finished";
};

type Action =
	| { type: "select"; index: number }
	| { type: "start" | "toggle" | "end" | "reduce" };

export function advance(
	state: Playback,
	action: Action,
	last: number,
): Playback {
	switch (action.type) {
		case "start":
			return state.mode === "ready" ? { index: 0, mode: "playing" } : state;
		case "select":
			return { index: action.index, mode: "still" };
		case "reduce":
			return { ...state, mode: "still" };
		case "toggle":
			if (state.mode === "ready") return { ...state, mode: "still" };
			return {
				index: state.mode === "finished" ? 0 : state.index,
				mode: state.mode === "playing" ? "paused" : "playing",
			};
		case "end":
			if (state.mode !== "playing") return state;
			return state.index === last
				? { ...state, mode: "finished" }
				: { ...state, index: state.index + 1 };
	}
}
