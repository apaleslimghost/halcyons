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

const params = {
	length: 16,
	steps: 7,
	variant: 0,
	rotate: 0,
};

let currentStep = 0;
let steps: (0 | 1)[] = [];

const bar = new Tone.Loop(() => {
	steps = RhythmPattern.rotate(
		euclid(params.length, params.steps, params.variant),
		params.rotate,
	);

	console.log(steps);
}, "1m");

const kick = new Tone.Player(
	"https://cadence.id/banks/garden/bd/01.wav",
).toDestination();

const loop = new Tone.Loop((time) => {
	console.log(currentStep, steps[currentStep], time);
	if (steps[currentStep]) {
		kick.start(time);
	}

	currentStep = (currentStep + 1) % steps.length;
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

pane.addBinding(params, "length", { min: 1, max: 64, step: 1 });
pane.addBinding(params, "steps", { min: 1, max: 64, step: 1 });
pane.addBinding(params, "variant", { min: 0, max: 1024, step: 1 });
pane.addBinding(params, "rotate", { min: 0, max: 64, step: 1 });
