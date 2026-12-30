// The # next to a heading copies the link to that section. It's still a normal link, so the address changes too.
const status = Object.assign(document.createElement('span'), { className: 'sr-only', role: 'status' });
document.body.append(status);

for (const link of document.querySelectorAll<HTMLAnchorElement>('.sl-anchor-link')) {
	let timer = 0;
	link.addEventListener('click', async (e) => {
		if (e.ctrlKey || e.metaKey || e.shiftKey) return;
		try { await navigator.clipboard.writeText(link.href); } catch { return; }
		link.dataset.copied = '';
		status.textContent = 'Link copied';
		clearTimeout(timer);
		timer = window.setTimeout(() => { delete link.dataset.copied; status.textContent = ''; }, 1500);
	});
}
