import { render } from "preact";
import { makeFolder, useTweaks } from "use-tweaks";
import * as t from "tonal";

const euclid = (length: number, steps: number) => {
	const ideal = length / steps;
	const out = Array(length).fill(0);
	for (let i = 0; i < steps; i++) {
		const index = Math.ceil(i * ideal);
		out[index] = 1;
	}
	return out;
};

const App = () => {
	const { length, steps } = useTweaks({
		...makeFolder("Euclid", {
			length: { value: 16, min: 1, max: 64, step: 1 },
			steps: { value: 7, min: 1, max: 64, step: 1 },
		}),
	});

	return (
		<main>
			<div>{JSON.stringify(euclid(length, steps))}</div>
			<div>{JSON.stringify(t.RhythmPattern.euclid(length, steps))}</div>
		</main>
	);
};

render(<App />, document.getElementById("app")!);
