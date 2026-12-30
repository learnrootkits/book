// The reader's code after each page. src/code/ has a folder for each page that changes it, named after the number of the
// page, with the files as they are in the reader's own code/ folder. Used by the side column and by the downloads.
import { gzipSync } from 'node:zlib';

type Files = Record<string, string>;
const all = import.meta.glob<string>('./code/**/*', { query: '?raw', import: 'default', eager: true });
const saved: Record<string, Files> = {};
for (const [path, text] of Object.entries(all)) {
	const [, , page, ...file] = path.split('/');
	(saved[page] ??= {})[file.join('/')] = text;
}

const key = (label: string) => label.match(/^\d+\.\d+/)?.[0] ?? label.split(':')[0].toLowerCase();
// `labels` are the names of the pages in reading order, up to the one that the reader is on.
export function codeAt(labels: string[]) {
	let files: Files = {}, before: Files = {}, page = '';
	for (const label of labels) {
		before = files;
		const change = saved[key(label)];
		if (!change) continue;
		page = key(label);
		// A page that changes the module replaces the whole folder, because a file can also be renamed or removed.
		const kept = Object.entries(files).filter(([path]) => !path.includes('/') || !Object.keys(change).some((c) => c.includes('/')));
		files = { ...Object.fromEntries(kept), ...change };
	}
	return { page, files, before };
}

// One download for each saved page: the numbers in order, then the project at the end of the part.
export const downloads = () => {
	const pages = Object.keys(saved).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
	return pages.map((_, i) => codeAt(pages.slice(0, i + 1)));
};

// A tar file is a header of 512 bytes and the text of each file, filled up to 512 bytes, and 1024 zeros at the end.
export function archive(files: Files) {
	const parts = Object.entries(files).flatMap(([path, text]) => {
		const body = Buffer.from(text), head = Buffer.alloc(512);
		const octal = (n: number, at: number, size: number) => head.write(n.toString(8).padStart(size - 1, '0'), at);
		head.write(path);
		octal(0o644, 100, 8); octal(0, 108, 8); octal(0, 116, 8); octal(body.length, 124, 12);
		octal(1767225600, 136, 12); // 2026-01-01, so that every build gives the same file
		head.write('        0', 148); head.write('ustar\x0000', 257);
		octal(head.reduce((sum, byte) => sum + byte, 0), 148, 7); head[154] = 0;
		return [head, body, Buffer.alloc(-body.length & 511)];
	});
	return gzipSync(Buffer.concat([...parts, Buffer.alloc(1024)]));
}

// The numbers of the lines in b that aren't in a: everything outside their longest common subsequence.
export function added(before: string | undefined, after: string) {
	if (before === undefined) return after.trimEnd().split('\n').map((_, i) => i + 1);
	const [a, b] = [before, after].map((s) => s.trimEnd().split('\n'));
	const n = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
	for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) n[i][j] = a[i] === b[j] ? n[i + 1][j + 1] + 1 : Math.max(n[i + 1][j], n[i][j + 1]);
	const lines: number[] = [];
	for (let i = 0, j = 0; j < b.length; ) {
		if (i < a.length && a[i] === b[j]) { i++; j++; }
		else if (i < a.length && n[i + 1][j] >= n[i][j + 1]) i++;
		else lines.push(++j);
	}
	return lines;
}
