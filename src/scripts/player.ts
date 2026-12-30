// Slider, step buttons, and play button: shared by Steps.astro and SyscallWalk.astro.
// `draw` shows a step and returns how long its animation takes, in milliseconds.
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function player(host: HTMLElement, draw: (step: number, forward: boolean) => number) {
	const range = host.querySelector<HTMLInputElement>('.ctl input')!;
	const [back, play, next] = host.querySelectorAll<HTMLButtonElement>('.ctl button');
	const [first, last] = [Number(range.min), Number(range.max)];
	let timer = 0, at = range.valueAsNumber;

	const show = (n: number, forward = n === at + 1) => {
		range.valueAsNumber = at = Math.min(last, Math.max(first, n));
		back.disabled = at === first;
		next.disabled = at === last;
		return draw(at, forward && !calm());
	};
	const stop = () => {
		clearTimeout(timer);
		timer = 0;
		host.classList.remove('playing');
		play.setAttribute('aria-label', 'Play');
	};
	const run = (n: number) => {
		const moving = show(n, true);
		if (at === last) return stop();
		const words = host.querySelector('.say:not([hidden-step])')!.textContent!.trim().split(/\s+/).length;
		timer = window.setTimeout(run, moving + 900 + words * 190, at + 1);
	};
	play.addEventListener('click', () => {
		if (timer) return stop();
		host.classList.add('playing');
		play.setAttribute('aria-label', 'Pause');
		run(at === last ? first : at + 1);
	});
	range.addEventListener('input', () => { stop(); show(range.valueAsNumber); });
	back.addEventListener('click', () => { stop(); show(at - 1); });
	next.addEventListener('click', () => { stop(); show(at + 1); });

	show(first, false);
	// The first step moves once, when the reader gets to it. Playing stops when the figure is out of sight.
	let seen = false;
	new IntersectionObserver(([e]) => {
		if (e.isIntersecting && !seen) { seen = true; if (at === first && !timer) show(first, true); }
		if (!e.isIntersecting && timer) stop();
	}, { threshold: 0.35 }).observe(host);
}
