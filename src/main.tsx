import { render } from "preact";
import { makeFolder, useTweaks } from "use-tweaks";
import * as t from "tonal";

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

const App = () => {
	const { length, steps, variant, rotate } = useTweaks({
		...makeFolder("Euclid", {
			length: { value: 16, min: 1, max: 64, step: 1 },
			steps: { value: 7, min: 1, max: 64, step: 1 },
			variant: { value: 0, min: 0, step: 1 },
			rotate: { value: 0, min: 0, max: 64, step: 1 },
		}),
	});

	return (
		<main>
			<div>
				{JSON.stringify(
					t.RhythmPattern.rotate(euclid(length, steps, variant), rotate),
				)}
			</div>
			<div>{JSON.stringify(t.RhythmPattern.euclid(length, steps))}</div>
		</main>
	);
};

render(<App />, document.getElementById("app")!);
