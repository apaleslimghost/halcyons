import { Pane } from "tweakpane";
import { RhythmPattern } from "tonal";
import * as Tone from "tone";

const euclid = (length: number, steps: number, variant: number) => {
	const ideal = length / steps;
	steps = Math.min(length, steps);
	variant = Math.min(2 ** (steps - 1), variant);

	const variantBitmask = Array.from(
		variant.toString(2).padStart(steps, "0"),
		(c) => c === "1",
	).reverse();

	const out = Array(length).fill(0);
	for (let i = 0; i < steps; i++) {
		const round = variantBitmask[i - 1] ? Math.floor : Math.ceil;
		const index = round(i * ideal);
		out[index] = 1;
	}

	return out;
};

const drums = [
	{
		name: "Kick",
		player: new Tone.Player(
			"https://cadence.id/banks/garden/bd/01.wav",
		).toDestination(),
		length: 16,
		steps: 4,
		variant: 0,
		rotate: 0,
		pattern: [0],
		currentStep: 0,
	},
	{
		name: "Clap",
		player: new Tone.Player(
			"https://cadence.id/banks/garden/cl/01.wav",
		).toDestination(),
		length: 16,
		steps: 2,
		variant: 0,
		rotate: 8,
		pattern: [0],
		currentStep: 0,
	},
	{
		name: "Closed hat",
		player: new Tone.Player(
			"https://cadence.id/banks/garden/hh/01.wav",
		).toDestination(),
		length: 16,
		steps: 7,
		variant: 0,
		rotate: 8,
		pattern: [0],
		currentStep: 0,
	},
];

const bar = new Tone.Loop(() => {
	for (const drum of drums) {
		drum.pattern = RhythmPattern.rotate(
			euclid(drum.length, drum.steps, drum.variant),
			drum.rotate,
		);
	}
}, "1m");

const loop = new Tone.Loop((time) => {
	for (const drum of drums) {
		if (drum.pattern[drum.currentStep]) {
			drum.player.start(time);
		}

		drum.currentStep = (drum.currentStep + 1) % drum.pattern.length;
	}
}, "16n");

const pane = new Pane({
	container: document.getElementById("app")!,
});

pane.addButton({ title: "⏯️ Start audio" }).on("click", async () => {
	if (Tone.getTransport().state !== "started") {
		await Tone.start();
		Tone.getTransport().start();
		bar.start();
		loop.start();
	}
});

for (const drum of drums) {
	const folder = pane.addFolder({
		title: drum.name,
	});

	folder.addBinding(drum, "length", { min: 1, max: 64, step: 1 });
	folder.addBinding(drum, "steps", { min: 1, max: 64, step: 1 });
	folder.addBinding(drum, "variant", { min: 0, max: 1024, step: 1 });
	folder.addBinding(drum, "rotate", { min: 0, max: 64, step: 1 });
}
