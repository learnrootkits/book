// The shelf on the home page: one book for each part, and its chapters inside. Hover shows, click opens.
export type Part = { n: string; name: string; text: string; chapters: { n: string; name: string; text: string; href: string }[] };

// One unit is C pixels along x and y, and Z pixels up. Books stand along x, with their spines at y = DEEP.
const C = 44, Z = C * 1.118, DEEP = 2.9, TALL = 5.3, BOOK = 1.08, COVER = 0.14, CHAPTER = 0.84;
const INK = 'var(--sl-color-white)', PAPER = 'var(--sl-color-bg)', RED = 'var(--red)';

type Point = [number, number];
const at = (x: number, y: number, z: number): Point => [+((x - y) * C).toFixed(1), +(((x + y) * C) / 2 - z * Z).toFixed(1)];
const line = (...points: Point[]) => `M${points.map((p) => p.join()).join('L')}`;
const path = (d: string, width: number, fill = 'none') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;

function box(x: number, y: number, z: number, w: number, d: number, h: number, fill: string) {
	const [X, Y, T] = [x + w, y + d, z + h];
	return path(`${line(at(x, y, T), at(X, y, T), at(X, y, z), at(X, Y, z), at(x, Y, z), at(x, Y, T))}Z`, 3.8, fill)
		+ path(line(at(x, Y, T), at(X, Y, T), at(X, y, T)) + line(at(X, Y, T), at(X, Y, z)), 1.8);
}
function pages(x: number, y: number, top: number) {
	const [a, b, Y] = [x + 0.14, x + BOOK - 0.14, y + DEEP - 0.24];
	const sheets = [1, 2, 3].map((i) => a + ((b - a) * i) / 4).map((s) => path(line(at(s, y + 0.12, top), at(s, Y, top)), 1));
	return path(`${line(at(a, y + 0.12, top), at(b, y + 0.12, top), at(b, Y, top), at(a, Y, top))}Z`, 1.5, PAPER) + sheets.join('');
}
const label = (matrix: string, p: Point, size: number, fill: string, text: string, anchor = 'start') =>
	`<text transform="matrix(${matrix},${p})" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${text}</text>`;
const spine = (x: number, w: number, y: number, top: number, n: string, name: string, size: number, fill: string) =>
	label('.894,.447,0,1', at(x + w / 2, y, top - 0.8), n.length > 2 ? 22 : 27, fill, n, 'middle')
	+ label('0,1,-.894,-.447', at(x + w / 2 - 0.14, y, top - 1.2), size, fill, name);
const logo = (x: number, y: number, z: number, ink: string, red: string) =>
	`<g transform="matrix(.894,-.447,0,1,${at(x, y + DEEP - 0.6, z + TALL - 1.35)}) scale(3.3) translate(-3 -3)"><path fill="${ink}" d="M10.5 3H15L11.5 29H7ZM21 3H25.5L22 29H17.5Z"/><path fill="${red}" d="M4.5 9.5H29.5L29 13.5H4ZM3 18.5H28L27.5 22.5H2.5Z"/></g>`;

const length = (parts: Part[]) => parts.length * BOOK + COVER + Math.max(...parts.map((p) => p.chapters.length)) * CHAPTER;
export function viewBox(parts: Part[]) {
	const end = length(parts) + 0.35;
	const [left, right, bottom, top] = [at(-0.35, DEEP + 0.75, 0)[0], at(end, -0.3, 0)[0], at(end, DEEP + 0.75, -0.28)[1], at(0, 0, TALL)[1]];
	return [left - 4, top - 4, right - left + 8, bottom - top + 8].map(Math.round).join(' ');
}

// A value that follows its target like a spring, after an optional delay.
type Spring = { v: number; speed: number; to: number; from: number };
const spring = (v = 0): Spring => ({ v, speed: 0, to: v, from: 0 });

export function shelf(root: HTMLElement, parts: Part[]) {
	const svg = root.querySelector('svg')!, title = root.querySelector('h2')!, text = root.querySelector('p')!;
	const link = root.querySelector<HTMLAnchorElement>('a')!, soon = root.querySelector<HTMLElement>('.soon')!, note = root.querySelector<HTMLElement>('.note')!;
	const calm = matchMedia('(prefers-reduced-motion: reduce)');
	const add = (tag: string, to: Element) => to.appendChild(document.createElementNS('http://www.w3.org/2000/svg', tag));
	add('g', svg).innerHTML = box(-0.35, -0.3, -0.28, length(parts) + 0.7, DEEP + 1.05, 0.28, PAPER);
	const art = add('g', svg), targets = add('g', svg);
	art.setAttribute('aria-hidden', 'true');

	const books = parts.map((part) => ({ part, height: spring(), forward: spring(), art: add('g', art), chapters: part.chapters.map(() => ({ width: spring(), forward: spring(), art: add('g', art) })), cover: add('g', art) }));
	const springs = books.flatMap((b) => [b.height, b.forward, ...b.chapters.flatMap((c) => [c.width, c.forward])]);
	// Every book, and every chapter (c is -1 for the book itself), with the still area that reacts to the pointer.
	const items = parts.flatMap((p, b) => [-1, ...p.chapters.keys()].map((c) => ({ b, c, hit: add('path', targets) as SVGPathElement })));
	let open = -1, chosen = items[0], frame = 0, last = 0, intro = false;

	const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
	function move(s: Spring, to: number, delay = 0) {
		if (s.to === to) return;
		s.to = to;
		s.from = performance.now() + (calm.matches ? 0 : delay);
		wake();
	}
	function choose(item: typeof chosen) {
		if (item === chosen) return;
		chosen = item;
		const part = parts[item.b], chapter = part.chapters[item.c], first = chapter ?? part.chapters[0];
		title.textContent = (chapter ?? part).name;
		text.textContent = (chapter ?? part).text;
		link.hidden = !first;
		soon.hidden = !!first;
		if (first) { link.href = first.href; link.firstElementChild!.textContent = `Read chapter ${first.n}`; }
		if (!calm.matches) note.animate([{ opacity: 0, transform: 'translateY(5px)' }, {}], { duration: 220, easing: 'ease-out' });
		books.forEach((b, i) => {
			move(b.forward, i === item.b && !b.chapters.length ? 1 : 0);
			b.chapters.forEach((c, j) => move(c.forward, i === item.b && j === item.c ? 1 : 0));
		});
		for (const i of items) i.hit.tabIndex = i === item ? 0 : -1;
		wake();
	}
	function toggle(b: number) {
		const was = open;
		open = was === b ? -1 : b;
		books.forEach((book, i) => book.chapters.forEach((c, j, all) => move(c.width, i === open ? 1 : 0, (i === open ? j : i === was && was === b ? all.length - 1 - j : 0) * 70)));
		for (const i of items) if (i.c < 0 && parts[i.b].chapters.length) i.hit.setAttribute('aria-expanded', String(i.b === open));
	}
	function press(item: typeof chosen) {
		intro = false;
		if (item.c >= 0) { location.href = parts[item.b].chapters[item.c].href; return; }
		choose(item);
		if (parts[item.b].chapters.length) toggle(item.b);
		else if (!calm.matches) { books[item.b].height.speed = 2.6; wake(); }
	}

	function draw() {
		const hit = (i: number, x: number, w: number, top: number, side = false) => items[i].hit.setAttribute('d', `${line(at(x, DEEP, 0), at(x + w, DEEP, 0), ...(side ? [at(x + w, 0, 0)] : [at(x + w, DEEP, top)]), at(x + w, 0, top), at(x, 0, top), at(x, DEEP, top))}Z`);
		let x = 0, i = 0;
		books.forEach((book, b) => {
			const red = chosen.b === b, fill = red ? RED : PAPER, ink = red ? '#fff' : INK, end = b === books.length - 1;
			const z = Math.max(-0.02, book.height.v), y = 0.26 * book.forward.v;
			book.art.innerHTML = box(x, y, z, BOOK, DEEP, TALL, fill) + pages(x, y, TALL + z) + spine(x, BOOK, y + DEEP, TALL + z, book.part.n, book.part.name, 17, ink) + (end ? logo(x + BOOK, y, z, ink, red ? ink : RED) : '');
			book.art.setAttribute('opacity', z > 0.88 ? '0' : '1');
			hit(i++, x, BOOK, TALL, end);
			x += BOOK;
			book.chapters.forEach((c, j) => {
				const w = CHAPTER * Math.max(0, c.width.v), top = TALL - 0.7, { n, name } = book.part.chapters[j], shown = w > 0.03;
				const seen = Math.min(1, Math.max(0, (c.width.v - 0.6) / 0.35)), front = 0.26 * c.forward.v;
				c.art.innerHTML = shown ? box(x, front, 0, w, DEEP, top, PAPER) + `<g opacity="${seen}">${spine(x, w, DEEP + front, top, n, name, 15, chosen.b === b && chosen.c === j ? RED : INK)}</g>` : '';
				items[i].hit.style.display = shown ? '' : 'none';
				hit(i++, x, w, top);
				x += w;
			});
			const cover = COVER * Math.min(1, Math.max(0, ...book.chapters.map((c) => c.width.v)) * 4);
			book.cover.innerHTML = cover > 0.02 ? box(x, 0, 0, cover, DEEP, TALL, fill) : '';
			x += cover;
		});
	}
	function tick(now: number) {
		const time = Math.max(0, Math.min(0.05, (now - last) / 1000));
		last = now;
		let busy = false;
		for (const s of springs) {
			if (calm.matches) { s.v = s.to; s.speed = 0; continue; }
			if (now < s.from) { busy = true; continue; }
			for (let left = time; left > 0; left -= 0.008) {
				const t = Math.min(left, 0.008);
				s.speed += (230 * (s.to - s.v) - 23 * s.speed) * t;
				s.v += s.speed * t;
			}
			if (Math.abs(s.to - s.v) < 0.002 && Math.abs(s.speed) < 0.02) { s.v = s.to; s.speed = 0; } else busy = true;
		}
		draw();
		frame = busy ? requestAnimationFrame(tick) : 0;
		// The first part opens once every book has landed.
		if (intro && books.every(({ height: h }) => now >= h.from && Math.abs(h.v) < 0.02 && Math.abs(h.speed) < 0.3)) { intro = false; toggle(0); }
	}

	// A book moves away when a part opens, so only a real movement of the pointer counts, and a quick pass doesn't.
	let waiting = 0, next: typeof chosen | undefined, pressed: Point = [-99, -99], ready = true;
	const under = (e: Event) => items.find((i) => i.hit === e.target);
	svg.addEventListener('pointermove', (e) => {
		if (e.pointerType === 'touch' || Math.hypot(e.clientX - pressed[0], e.clientY - pressed[1]) < 12) return;
		const item = under(e);
		if (item === next) return;
		next = item;
		clearTimeout(waiting);
		if (item) waiting = window.setTimeout(() => choose(item), 45);
	});
	svg.addEventListener('pointerleave', () => { clearTimeout(waiting); next = undefined; pressed = [-99, -99]; });
	// The first tap on a chapter shows it, and the second one opens it.
	svg.addEventListener('pointerdown', (e) => { ready = e.pointerType !== 'touch' || under(e) === chosen; });
	svg.addEventListener('click', (e) => {
		const item = under(e);
		if (!item) return;
		clearTimeout(waiting);
		pressed = [e.clientX, e.clientY];
		if (item.c >= 0 && !ready) choose(item); else press(item);
	});
	svg.addEventListener('focusin', (e) => { const item = under(e); if (item?.hit.matches(':focus-visible')) choose(item); });
	svg.addEventListener('keydown', (e) => {
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		if (step) {
			const list = items.filter((i) => i.c < 0 || i.b === open);
			choose(list[(list.indexOf(chosen) + step + list.length) % list.length]);
			chosen.hit.focus();
		} else if (e.key === 'Enter' || e.key === ' ') press(chosen);
		else if (e.key === 'Escape' && open >= 0) {
			choose(items.find((i) => i.b === open && i.c < 0)!);
			toggle(open);
			chosen.hit.focus();
		} else return;
		e.preventDefault();
	});

	for (const { b, c, hit } of items) {
		const { n, name, chapters } = parts[b];
		hit.classList.add('hit');
		hit.setAttribute('role', c < 0 ? 'button' : 'link');
		hit.setAttribute('aria-label', c < 0 ? `Part ${n}: ${name}${chapters.length ? '' : ', being written'}` : `Chapter ${chapters[c].n}: ${chapters[c].name}`);
		if (c < 0 && chapters.length) hit.setAttribute('aria-expanded', 'false');
		hit.tabIndex = b === 0 && c < 0 ? 0 : -1;
	}
	if (calm.matches) { draw(); toggle(0); return; }
	for (const { height } of books) height.v = height.to = 0.9;
	draw();
	new IntersectionObserver(([entry], watcher) => {
		if (!entry.isIntersecting) return;
		watcher.disconnect();
		intro = true;
		books.forEach(({ height }, i) => move(height, 0, 120 + i * 75));
	}, { threshold: 0.3 }).observe(svg);
}
