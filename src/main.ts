import { Pane } from "tweakpane";
import { RhythmPattern } from "tonal";
import * as Tone from "tone";

const container = document.getElementById("app")!;
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

if (!ctx) {
	throw new Error("no");
}

canvas.width = window.innerWidth * window.devicePixelRatio;
canvas.height = window.innerHeight * window.devicePixelRatio;
canvas.style.width = "100vw";
canvas.style.height = "100vh";
canvas.style.display = "block";
ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

container.append(canvas);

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
		rotate: 4,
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
		rotate: 0,
		pattern: [0],
		currentStep: 0,
	},
	{
		name: "Open hat",
		player: new Tone.Player(
			"https://cadence.id/banks/garden/oh/01.wav",
		).toDestination(),
		length: 16,
		steps: 5,
		variant: 0,
		rotate: 4,
		pattern: [0],
		currentStep: 0,
	},
];

const createLoops = () => {
	for (const drum of drums) {
		drum.pattern = RhythmPattern.rotate(
			euclid(drum.length, drum.steps, drum.variant),
			drum.rotate,
		);
	}
};

createLoops();
draw(ctx);

const bar = new Tone.Loop(createLoops, "1m");

const loop = new Tone.Loop((time) => {
	for (const drum of drums) {
		draw(ctx);
		console.log(drum.name, drum.currentStep);

		if (drum.pattern[drum.currentStep]) {
			drum.player.start(time);
		}

		drum.currentStep = (drum.currentStep + 1) % drum.pattern.length;
	}
}, "16n");

function draw(ctx: CanvasRenderingContext2D) {
	ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
	for (const drum of drums.keys()) {
		drawPattern(ctx, drum);
	}
}

function drawPattern(ctx: CanvasRenderingContext2D, pattern: number) {
	const x = 16 + drums[pattern].currentStep * 20;
	const y = 16 + pattern * 20;

	for (const [beat, active] of drums[pattern].pattern.entries()) {
		drawBeat(ctx, pattern, beat, active);
	}

	ctx.fillStyle = drums[pattern].pattern[drums[pattern].currentStep]
		? "white"
		: "black";
	ctx.beginPath();
	ctx.ellipse(x, y, 6, 6, 0, 0, 2 * Math.PI);
	ctx.fill();
}

function drawBeat(
	ctx: CanvasRenderingContext2D,
	pattern: number,
	beat: number,
	active: number,
) {
	const x = 8 + beat * 20;
	const y = 8 + pattern * 20;
	ctx.fillStyle = "black";
	ctx.strokeStyle = "black";
	ctx[active ? "fillRect" : "strokeRect"](x, y, 16, 16);
}

const pane = new Pane();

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
