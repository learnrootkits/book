// Shows the title and description of a page when the pointer or the keyboard is on a link to it.
// src/middleware.ts puts both in the link. On a touch screen, a tap just opens the page.
const links = document.querySelectorAll<HTMLAnchorElement>('.sl-markdown-content a[data-page]:not(.next a, .road a, .toc a, .lost a)');
const card = document.createElement('div');
const title = document.createElement('strong');
const about = document.createElement('span');
card.className = 'page-card';
card.id = 'page-card';
card.role = 'tooltip';
card.append(title, about);
if (links.length) document.body.append(card);

let timer = 0;
let current: HTMLAnchorElement | undefined;

function hide() {
	clearTimeout(timer);
	card.classList.remove('open');
	current?.removeAttribute('aria-describedby');
	current = undefined;
}

function show(a: HTMLAnchorElement, x?: number) {
	hide();
	current = a;
	title.textContent = a.dataset.page!;
	about.textContent = a.dataset.about!;
	a.setAttribute('aria-describedby', card.id);
	// A link can continue on the next line, so use the part under the pointer.
	const boxes = [...a.getClientRects()];
	const box = boxes.find((b) => x !== undefined && x >= b.left && x <= b.right) ?? boxes[0];
	const above = box.top - card.offsetHeight - 8;
	card.style.top = `${above > 72 ? above : box.bottom + 8}px`;
	card.style.left = `${Math.max(16, Math.min(box.left, document.documentElement.clientWidth - card.offsetWidth - 16))}px`;
	card.classList.add('open');
}

const later = (f: () => void, ms: number) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };

for (const a of links) {
	// pointermove as well: scrolling cancels the card, and the pointer may still be on the link afterwards.
	for (const type of ['pointerenter', 'pointermove'] as const)
		a.addEventListener(type, (e) => { if (e.pointerType === 'mouse' && current !== a) later(() => show(a, e.clientX), 120); });
	a.addEventListener('pointerleave', () => later(hide, 120));
	a.addEventListener('focus', () => { if (a.matches(':focus-visible')) show(a); });
	a.addEventListener('blur', hide);
}
// The pointer can move onto the card without closing it.
card.addEventListener('pointerenter', () => clearTimeout(timer));
card.addEventListener('pointerleave', () => later(hide, 120));
addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
addEventListener('scroll', hide, { passive: true });
