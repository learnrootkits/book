// Keeps the first three words of every sentence on the same line, so a sentence never starts with a
// lone word at the end of a line. Runs on the finished page, so it covers the prose, cards, and captions.
import { getCollection, type CollectionEntry } from 'astro:content';
import { defineMiddleware } from 'astro:middleware';

const TOKEN = /<(pre|script|style|svg)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^>"'])*>|\s+|[^\s<]+/g;
const INLINE = /^<\/?(a|b|code|em|i|span|strong)\b/;

export function keepSentenceStarts(html: string) {
	let joined = 2, ended = false, code = false;
	return html.replace(TOKEN, (t) => {
		if (t[0] === '<') {
			if (/^<\/?code\b/.test(t)) code = t[1] !== '/';
			if (!INLINE.test(t)) { joined = 2; ended = false; }
			return t;
		}
		if (t.trim()) { ended = !code && /[.?!][)"”’]?$/.test(t); return t; }
		if (ended) { joined = 0; ended = false; return t; }
		// Inline code keeps its real spaces, because readers copy it.
		return joined++ < 2 && !code ? '\u00a0' : t;
	});
}

type Doc = CollectionEntry<'docs'>;
type Page = { href: string; label: string; chapter?: number };

// The pages in the order of the sidebar. An overview gets the name of its chapter.
export function listPages(entries: any[], group = ''): Page[] {
	return entries.flatMap((e) => {
		if (e.type === 'group') return listPages(e.entries, e.label);
		const chapter = Number(group.match(/^(\d+)\. /)?.[1]) || undefined;
		return { href: e.href, chapter, label: e.label === 'Overview' ? group.replace(/^(\d+)\. /, 'Chapter $1: ') : e.label };
	});
}

const SKIP = /<(a|button|code|h[1-6]|pre|script|style|summary|svg)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+/g;
const MENTION = /\bChapter\s+(\d+)\b|\b(last|previous|next)\s+(page|chapter)\b/g;

// Links "Chapter 2", "the last page", and "the next chapter" to that page. A chapter that isn't in the sidebar stays text.
export function linkMentions(html: string, pages: Page[], path: string) {
	const here = pages.findIndex((p) => p.href === path);
	const overview = (n?: number) => pages.find((p) => p.chapter === n && p.label.startsWith('Chapter '));
	const find = (chapter?: string, side?: string, kind?: string) => {
		if (chapter) return overview(Number(chapter));
		if (here < 0) return;
		const step = side === 'next' ? 1 : -1;
		if (kind === 'page') return pages[here + step];
		return pages[here].chapter ? overview(pages[here].chapter! + step) : undefined;
	};
	return html.replace(SKIP, (t) => t[0] === '<' ? t : t.replace(MENTION, (text, ...m) => {
		const page = find(m[0], m[1], m[2]);
		if (m[0]) text = `Chapter\u00a0${m[0]}`; // stays on one line
		return page && page.href !== path ? `<a href="${page.href}">${text}</a>` : text;
	}));
}

type Term = { href: string; words: string[] };

// Links the first mention of each glossary word on a page.
export function linkTerms(html: string, terms: Term[], path: string) {
	const left = new Set(terms.filter((t) => t.href !== path));
	return html.replace(SKIP, (t) => {
		if (t[0] === '<') return t;
		for (const term of left) {
			const linked = t.replace(new RegExp(`\\b(?:${term.words.join('|')})\\b`, 'i'), (word) => `<a class="term" href="${term.href}">${word}</a>`);
			// One word per piece of text, so that a link never ends up inside another one.
			if (linked !== t) { left.delete(term); return linked; }
		}
		return t;
	});
}

const attr = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

// Gives every link to a page of the book what src/scripts/preview.ts shows on hover.
function addPreviews(html: string, pages: Page[], docs: Doc[]) {
	const about = new Map(docs.map((d) => [`/${d.id}/`, d.data]));
	return html.replace(/<a (?:class="term" )?href="(\/[^"#]*)(#[^"]*)?"/g, (t, href) => {
		const page = about.get(href);
		const label = pages.find((p) => p.href === href)?.label ?? page?.title;
		return page ? `${t} data-page="${attr(label!)}" data-about="${attr((page.description ?? '').replaceAll("'", '’'))}"` : t;
	});
}

// Gives the cells of a wide table the name of their column, which phones show when each row is a block of its own.
// A table without a first title compares its columns, so it stays as it is.
export function labelCells(html: string) {
	return html.replace(/<table>[\s\S]*?<\/table>/g, (table) => {
		const names = [...table.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]*>/g, '').trim());
		if (names.length < 3 || !names[0]) return table;
		let i = 0;
		return table.replace('<table>', '<table class="wide">').replace(/<td\b/g, () => `<td data-label="${attr(names[i++ % names.length])}"`);
	});
}

// Marks inline code of up to 20 characters, so that `sudo -i` isn't cut at its hyphen.
export const markShortCode = (html: string) => html.replace(/<code(?=[^>]*>[^<]{1,20}<\/code>)/g, '<code data-short');

export const onRequest = defineMiddleware(async (context, next) => {
	const res = await next();
	if (!res.headers.get('content-type')?.includes('text/html')) return res;
	let html = await res.text();
	const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0];
	if (main) {
		const pages = listPages(context.locals.starlightRoute.sidebar);
		const path = context.url.pathname;
		const docs = await getCollection('docs');
		const terms = docs.filter((d) => d.data.words).map((d) => ({ href: `/${d.id}/`, words: d.data.words! }));
		const done = markShortCode(keepSentenceStarts(labelCells(addPreviews(linkTerms(linkMentions(main, pages, path), terms, path), pages, docs))));
		html = html.replace(main, () => done);
	}
	const headers = new Headers(res.headers);
	headers.delete('content-length');
	return new Response(html, { status: res.status, headers });
});
