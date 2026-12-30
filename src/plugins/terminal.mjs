// Terminal listings (```console): `#` is a root prompt, `$` a user prompt. After `su alice`,
// name the shell in the prompt, `alice$`, so the switch of user is easy to see.
// and every other line is output. A command continues on the next lines until its last ' is closed, which is
// how we write bpftrace programs. The copy button copies only the commands.
import { ExpressiveCodeAnnotation, definePlugin } from '@astrojs/starlight/expressive-code';
import { h, selectAll } from '@astrojs/starlight/expressive-code/hast';

const PROMPT = /^(\w*)([#$]) /;
// The first word of a command, also after a pipe, sudo, or $(
const PROGRAM = /(?<=^|\|\s*|^sudo\s+|\$\()[\w./][\w./-]*/g;

// The parts of a bpftrace program that get a color.
const BPFTRACE = [
	['t-probe', /^(kprobe|kretprobe|tracepoint):[\w:]+/g],
	['t-prog', /\b\w+(?=\()/g],
];

// Marks each line as a prompt line, the continuation of a command, or output.
function kinds(lines) {
	let open = false;
	return lines.map(({ text }) => {
		const kind = open ? 'more' : PROMPT.test(text) ? 'prompt' : 'out';
		if (kind !== 'out' && text.split("'").length % 2 === 0) open = !open;
		return kind;
	});
}

class Style extends ExpressiveCodeAnnotation {
	constructor(name, columnStart, columnEnd) {
		super({ inlineRange: { columnStart, columnEnd } });
		this.className = name;
	}
	render({ nodesToTransform }) {
		return nodesToTransform.map((node) => h('span', { class: this.className }, node));
	}
}

export function terminal() {
	const blocks = new WeakSet();
	return definePlugin({
		name: 'terminal',
		baseStyles: `
			/* !important: the theme colors every inner span through a stronger selector */
			.t-root, .t-user { user-select: none; }
			.t-root, .t-root * { color: var(--sl-color-accent) !important; font-weight: 600; }
			.t-user, .t-user * { color: var(--sl-color-white) !important; font-weight: 600; }
			.t-out, .t-out * { color: var(--sl-color-gray-3) !important; }
			.t-prog, .t-prog * { color: var(--t-prog) !important; font-weight: 600; }
			.t-probe, .t-probe * { color: var(--t-prog) !important; }
		`,
		hooks: {
			preprocessLanguage: ({ codeBlock }) => {
				if (codeBlock.language !== 'console') return;
				blocks.add(codeBlock);
				codeBlock.language = 'plaintext';
			},
			preprocessMetadata: ({ codeBlock }) => {
				if (!blocks.has(codeBlock)) return;
				codeBlock.props.frame = 'terminal';
				// Say which machine a command is for, so nothing is pasted on the wrong one.
				const text = codeBlock.code;
				if (/^# /m.test(text)) codeBlock.props.title ??= 'Virtual machine, as root';
				else if (/^\$ /m.test(text)) codeBlock.props.title ??= 'Your computer';
			},
			annotateCode: ({ codeBlock }) => {
				if (!blocks.has(codeBlock)) return;
				const lines = codeBlock.getLines();
				const kind = kinds(lines);
				for (const [i, line] of lines.entries()) {
					if (kind[i] === 'out') {
						if (line.text) line.addAnnotation(new Style('t-out', 0, line.text.length));
						continue;
					}
					if (kind[i] === 'more') {
						for (const [name, part] of BPFTRACE)
							for (const m of line.text.matchAll(part))
								line.addAnnotation(new Style(name, m.index, m.index + m[0].length));
						continue;
					}
					const prompt = line.text.match(PROMPT);
					const len = prompt[0].length;
					line.addAnnotation(new Style(prompt[2] === '#' ? 't-root' : 't-user', 0, len));
					for (const m of line.text.slice(len).matchAll(PROGRAM))
						line.addAnnotation(new Style('t-prog', m.index + len, m.index + len + m[0].length));
				}
			},
			postprocessRenderedBlock: ({ codeBlock, renderData }) => {
				if (!blocks.has(codeBlock)) return;
				const kind = kinds(codeBlock.getLines());
				const commands = codeBlock.getLines().filter((_, i) => kind[i] !== 'out').map((l) => l.text.replace(PROMPT, ''));
				if (!commands.length) return;
				for (const button of selectAll('button[data-code]', renderData.blockAst))
					button.properties.dataCode = commands.join('\x7f');
			},
		},
	});
}
