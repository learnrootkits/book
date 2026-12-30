// The drawings of Opener.astro. The canvas is 720 wide, with a margin of 24.
// A label that starts with ` is code. Arrows stop 6 before the box they point to.
type Box = [x: number, y: number, w: number, h: number, label: string, sub?: string, kind?: 'node' | 'zone' | 'focal' | 'data' | 'gone'];
export interface Drawing {
	height: number;
	boxes: Box[];
	wires?: string[];
	crosses?: [x: number, y: number][];
	notes?: [x: number, y: number, text: string, align?: 'mid' | 'end' | 'start'][];
}
// phone is a second drawing, 360 wide with a margin of 12. A single row of boxes doesn't need one: see stacked().
interface Opener extends Drawing {
	title: string;
	desc: string;
	phone?: Drawing;
}

// A row of boxes from left to right becomes a column from top to bottom.
export function stacked({ title, boxes, wires = [], crosses = [], notes = [] }: Opener): Drawing {
	if (boxes.some((b) => b[1] !== boxes[0][1] || b[6] === 'zone')) throw new Error(`The opener "${title}" needs a drawing for phones`);
	const top = (i: number) => 12 + 112 * i;
	// The gap at x is the one below this box.
	const gap = (x: number) => boxes.filter((b) => b[0] + b[2] <= x).length - 1;
	const seen: number[] = [];
	return {
		height: top(boxes.length) - 36,
		boxes: boxes.map(([, , , , name, sub, kind], i) => [12, top(i), 336, 64, name, sub, kind]),
		wires: wires.map((w) => {
			const [from, , to] = w.match(/[\d.]+/g)!.map(Number);
			const i = gap(Math.max(from, to) - 1);
			return to > from ? `M180,${top(i) + 64} V${top(i) + 106}` : `M180,${top(i) + 112} V${top(i) + 70}`;
		}),
		crosses: crosses.map(([x]) => [180, top(gap(x)) + 80]),
		notes: notes.map(([x, , text]) => {
			const i = gap(x), line = seen.filter((s) => s === i).length, of = notes.filter((n) => gap(n[0]) === i).length;
			seen.push(i);
			return [194, top(i) + 93 + 20 * line - 10 * (of - 1), text, 'start'];
		}),
	};
}

export const openers: Record<string, Opener> = {
	// Getting started
	'setting-up-a-lab': {
		title: 'A computer inside your computer',
		desc: 'Your computer runs QEMU, which simulates a second computer. That one runs Ubuntu with its own kernel, and our module goes into that kernel, never into yours.',
		height: 216,
		boxes: [
			[24, 16, 672, 184, 'Your computer', '', 'zone'],
			[44, 72, 176, 104, 'Your kernel', 'stays as it is'],
			[256, 72, 420, 104, '', '', 'node'],
			[424, 96, 232, 64, 'Our module', 'in the kernel of Ubuntu', 'focal'],
		],
		notes: [[276, 122, 'Virtual machine', 'start'], [276, 146, 'Ubuntu', 'start']],
		phone: {
			height: 292,
			boxes: [[12, 8, 336, 276, 'Your computer', '', 'zone'], [28, 52, 304, 64, 'Your kernel', 'stays as it is'], [28, 132, 304, 136, ''], [44, 184, 272, 64, 'Our module', 'in the kernel of Ubuntu', 'focal']],
			notes: [[44, 164, 'Virtual machine with Ubuntu', 'start']],
		},
	},
	'first-module': {
		title: 'From a text file to the kernel',
		desc: 'You write hello.c, make builds hello.ko from it, and insmod loads that file into the running kernel.',
		height: 128,
		boxes: [[24, 32, 160, 64, '`hello.c`', 'what you write'], [280, 32, 160, 64, '`hello.ko`', 'the module', 'focal'], [536, 32, 160, 64, 'Kernel', 'already running', 'node']],
		wires: ['M184,64 H274', 'M440,64 H530'],
		notes: [[229, 52, '`make'], [485, 52, '`insmod']],
	},

	// Chapter 1
	'what-is-a-kernel': {
		title: 'Between the programs and the computer',
		desc: 'Programs such as ls, ps and a browser are at the top. The processor, the memory and the devices are at the bottom. The kernel is between them, and every request goes through it.',
		height: 280,
		boxes: [
			[24, 16, 208, 56, '`ls`'], [256, 16, 208, 56, '`ps`'], [488, 16, 208, 56, 'Browser'],
			[24, 112, 672, 56, 'Kernel', '', 'data'],
			[24, 208, 208, 56, 'Processor'], [256, 208, 208, 56, 'Memory'], [488, 208, 208, 56, 'Devices'],
		],
		wires: [128, 360, 592].flatMap((x) => [`M${x},72 V106`, `M${x},168 V202`]),
		phone: {
			height: 272,
			boxes: [[12, 12, 104, 56, '`ls`'], [128, 12, 104, 56, '`ps`'], [244, 12, 104, 56, 'Browser'], [12, 108, 336, 56, 'Kernel', '', 'data'], [12, 204, 104, 56, 'Processor'], [128, 204, 104, 56, 'Memory'], [244, 204, 104, 56, 'Devices']],
			wires: [64, 180, 296].flatMap((x) => [`M${x},68 V102`, `M${x},164 V198`]),
		},
	},
	processes: {
		title: 'From a program to a process',
		desc: 'The program sleep is a file on the disk. The kernel copies it into memory and starts it. It is now a process, and its number is 1395.',
		height: 128,
		boxes: [[24, 32, 208, 64, '`sleep`', 'a file on the disk'], [488, 32, 208, 64, 'PID 1395', 'a process in memory', 'data']],
		wires: ['M232,64 H482'],
		notes: [[357, 52, 'the kernel starts it']],
	},
	'separate-memory': {
		title: 'One address, two places',
		desc: 'The original process and its copy use the same address. In the memory of the computer, it leads to two different places: the original finds 1 there, and the copy finds 2.',
		height: 256,
		boxes: [
			[24, 16, 304, 72, 'Original', '`0x5ad6d4947010`'], [392, 16, 304, 72, 'Copy', '`0x5ad6d4947010`'],
			...Array.from({ length: 14 }, (_, i): Box => [24 + 48 * i, 168, 48, 48, i === 3 ? '1' : i === 10 ? '2' : '', '', i === 3 || i === 10 ? 'data' : 'node']),
		],
		wires: ['M176,88 V120 Q176,128 184,128 H184 Q192,128 192,136 V162', 'M544,88 V120 Q544,128 536,128 H536 Q528,128 528,136 V162'],
		notes: [[360, 57, '='], [24, 242, 'The memory of the computer', 'start']],
		phone: {
			height: 212,
			boxes: [
				[12, 12, 156, 72, 'Original', '`0x5ad6d4947010`'], [192, 12, 156, 72, 'Copy', '`0x5ad6d4947010`'],
				...Array.from({ length: 8 }, (_, i): Box => [12 + 42 * i, 132, 42, 44, i === 2 ? '1' : i === 5 ? '2' : '', '', i === 2 || i === 5 ? 'data' : 'node']),
			],
			wires: ['M90,84 V104 H117 V126', 'M270,84 V104 H243 V126'],
			notes: [[180, 53, '='], [12, 200, 'The memory of the computer', 'start']],
		},
	},
	'system-calls': {
		title: 'A program has to ask',
		desc: 'A program cannot use the screen directly. It asks the kernel with a system call, and the kernel prints the text.',
		height: 184,
		boxes: [[24, 24, 176, 64, 'Program', 'ring 3'], [312, 24, 176, 64, 'Kernel', 'ring 0', 'data'], [560, 24, 136, 64, 'Screen', '`hello`']],
		wires: ['M200,56 H306', 'M488,56 H554', 'M112,88 V136 Q112,144 120,144 H620 Q628,144 628,136 V94'],
		crosses: [[360, 144]],
		notes: [[253, 44, 'system call'], [360, 174, 'not allowed']],
		phone: {
			height: 296,
			boxes: [[12, 12, 236, 64, 'Program', 'ring 3'], [12, 116, 236, 64, 'Kernel', 'ring 0', 'data'], [12, 220, 236, 64, 'Screen', '`hello`']],
			wires: ['M130,76 V110', 'M130,180 V214', 'M248,44 H284 V252 H254'],
			crosses: [[284, 148]],
			notes: [[142, 101, 'system call', 'start'], [300, 144, 'not', 'start'], [300, 162, 'allowed', 'start']],
		},
	},
	'following-a-program': {
		title: 'Four requests to print a file',
		desc: 'The program makes four requests to the kernel, one after another: open the file, read it, write the text, and close the file.',
		height: 216,
		boxes: [
			[24, 16, 672, 48, 'Program'], [24, 152, 672, 48, 'Kernel', '', 'data'],
		],
		wires: [108, 276, 444, 612].map((x) => `M${x},64 V146`),
		notes: [[120, 112, '`1 open', 'start'], [288, 112, '`2 read', 'start'], [456, 112, '`3 write', 'start'], [624, 112, '`4 close', 'start']],
		phone: {
			height: 208,
			boxes: [[12, 12, 336, 48, 'Program'], [12, 148, 336, 48, 'Kernel', '', 'data']],
			wires: [30, 110, 190, 270].map((x) => `M${x},60 V142`),
			notes: [[38, 107, '`1 open', 'start'], [118, 107, '`2 read', 'start'], [198, 107, '`3 write', 'start'], [278, 107, '`4 close', 'start']],
		},
	},

	// Chapter 2
	'a-module-at-work': {
		title: 'One removable part of the kernel',
		desc: 'curl reaches the network card through the kernel. The part of the kernel that controls the card is a module named e1000, and it can be taken out.',
		height: 176,
		boxes: [
			[24, 72, 120, 64, '`curl`'],
			[200, 16, 312, 144, 'Kernel', '', 'zone'], [220, 72, 128, 64, 'Network'], [392, 72, 104, 64, '`e1000`', 'module', 'data'],
			[568, 72, 128, 64, 'Network card'],
		],
		wires: ['M144,104 H214', 'M348,104 H386', 'M496,104 H562'],
		phone: {
			height: 420,
			boxes: [[12, 12, 336, 56, '`curl`'], [12, 100, 336, 220, 'Kernel', '', 'zone'], [28, 144, 304, 64, 'Network'], [28, 240, 304, 64, '`e1000`', 'module', 'data'], [12, 352, 336, 56, 'Network card']],
			wires: ['M180,68 V138', 'M180,208 V234', 'M180,304 V346'],
		},
	},
	'hello-kernel': {
		title: 'The life of a module',
		desc: 'insmod loads the module, and the kernel calls hello_init. Then the module stays in memory and waits. When rmmod removes it, the kernel calls hello_exit.',
		height: 152,
		boxes: [[24, 56, 192, 64, '`hello_init`', 'runs once', 'focal'], [264, 56, 192, 64, 'In memory', 'waits'], [504, 56, 192, 64, '`hello_exit`', 'runs once', 'focal']],
		wires: ['M120,28 V50', 'M216,88 H258', 'M456,88 H498', 'M600,28 V50'],
		notes: [[120, 20, '`insmod'], [600, 20, '`rmmod']],
		phone: {
			height: 356,
			boxes: [[12, 56, 336, 64, '`hello_init`', 'runs once', 'focal'], [12, 160, 336, 64, 'In memory', 'waits'], [12, 280, 336, 64, '`hello_exit`', 'runs once', 'focal']],
			wires: ['M180,28 V50', 'M180,120 V154', 'M180,224 V274'],
			notes: [[180, 20, '`insmod'], [194, 256, '`rmmod', 'start']],
		},
	},
	'when-loading-fails': {
		title: 'The answer of the init function',
		desc: 'The kernel calls hello_init and looks at the number that it returns. With 0, the module stays. With a negative number, the kernel throws it away.',
		height: 176,
		boxes: [[24, 56, 208, 64, '`hello_init`', 'returns a number'], [456, 16, 240, 56, 'The module stays'], [456, 104, 240, 56, 'The module is refused', '', 'gone']],
		wires: ['M232,76 H292 Q300,76 300,68 V52 Q300,44 308,44 H450', 'M232,100 H292 Q300,100 300,108 V124 Q300,132 308,132 H450'],
		notes: [[380, 34, '`0'], [380, 122, '`-ENOMEM']],
		phone: {
			height: 224,
			boxes: [[12, 12, 336, 64, '`hello_init`', 'returns a number'], [12, 148, 160, 64, 'The module', 'stays'], [188, 148, 160, 64, 'The module', 'is refused', 'gone']],
			wires: ['M92,76 V142', 'M268,76 V142'],
			notes: [[104, 114, '`0', 'start'], [280, 114, '`-ENOMEM', 'start']],
		},
	},
	'reading-a-crash-report': {
		title: 'A pointer that leads nowhere',
		desc: 'The pointer named settings contains the address 0. Nothing is there, so the kernel stops the code that uses it and prints a report.',
		height: 128,
		boxes: [[24, 32, 192, 64, '`settings`', 'contains 0'], [312, 32, 160, 64, 'Address 0', 'nothing here', 'gone'], [536, 32, 160, 64, 'Oops', 'the report', 'data']],
		wires: ['M216,64 H306', 'M472,64 H530'],
	},
	'watching-other-programs': {
		title: 'Our code runs first',
		desc: 'A program calls mkdir. The kernel runs our code before its own function, which then creates the folder as usual.',
		height: 176,
		boxes: [
			[24, 72, 144, 64, 'Program', '`mkdir`'],
			[232, 16, 464, 144, 'Kernel', '', 'zone'], [252, 72, 176, 64, 'Our code', 'writes a message', 'focal'], [484, 72, 192, 64, 'Its function', 'creates the folder'],
		],
		wires: ['M168,104 H246', 'M428,104 H478'],
		phone: {
			height: 344,
			boxes: [[12, 12, 336, 64, 'Program', '`mkdir`'], [12, 112, 336, 220, 'Kernel', '', 'zone'], [28, 156, 304, 64, 'Our code', 'writes a message', 'focal'], [28, 252, 304, 64, 'Its function', 'creates the folder']],
			wires: ['M180,76 V150', 'M180,220 V246'],
		},
	},
	'giving-yourself-root': {
		title: 'A folder name that gives root',
		desc: 'A user runs mkdir rklings.e. Our hook recognizes the name, and makes the shell of that user root.',
		height: 128,
		boxes: [[24, 32, 208, 64, 'Your shell', '`mkdir rklings.e`'], [288, 32, 176, 64, 'Our hook', 'knows this name', 'focal'], [520, 32, 176, 64, 'Your shell', 'is now root', 'data']],
		wires: ['M232,64 H282', 'M464,64 H514'],
	},
	// The second picture of giving-yourself-root, below the code.
	'the-handler': {
		title: 'What the handler does with one mkdir',
		desc: 'The handler takes the address of the folder name from the register di, copies the name with strncpy_from_user, and compares it with rklings.e. If the name is equal, rk_escalate_pid makes the shell root. If the copy fails or the name is different, the handler returns and nothing changes.',
		height: 216,
		boxes: [[24, 16, 192, 64, '`args->di`', 'where the name is'], [264, 16, 192, 64, '`strncpy_from_user`', 'copies the name'], [504, 16, 192, 64, '`strcmp`', 'is it rklings.e?'], [264, 136, 192, 64, '`return 0`', 'nothing changes'], [504, 136, 192, 64, '`rk_escalate_pid`', 'makes the shell root', 'focal']],
		wires: ['M216,48 H258', 'M456,48 H498', 'M320,80 V130', 'M544,80 V100 Q544,108 536,108 H408 Q400,108 400,116 V130', 'M640,80 V130'],
		notes: [[308, 112, 'fails', 'end'], [480, 101, 'no'], [664, 112, 'yes']],
		phone: {
			height: 384,
			boxes: [[8, 12, 188, 64, '`args->di`', 'where the name is'], [8, 108, 188, 64, '`strncpy_from_user`', 'copies the name'], [8, 204, 188, 64, '`strcmp`', 'is it rklings.e?'], [230, 108, 124, 160, '`return 0`', 'nothing changes'], [8, 308, 188, 64, '`rk_escalate_pid`', 'makes the shell root', 'focal']],
			wires: ['M102,76 V102', 'M102,172 V198', 'M196,140 H224', 'M196,236 H224', 'M102,268 V302'],
			notes: [[212, 130, 'fails'], [212, 226, 'no'], [116, 292, 'yes', 'start']],
		},
	},
	'what-it-leaves-behind': {
		title: 'Two traces of one module',
		desc: 'The loaded rootkit leaves two traces in the kernel: a mark on the module, and the name of the function that it hooked. The script check.sh looks for both.',
		height: 184,
		boxes: [[24, 60, 168, 64, 'Our rootkit', 'loaded', 'focal'], [256, 16, 224, 64, 'A mark', 'module without signature', 'data'], [256, 104, 224, 64, 'A hooked function', '`__x64_sys_mkdir`', 'data'], [544, 60, 152, 64, '`check.sh`', 'looks for both']],
		wires: ['M192,80 H216 Q224,80 224,72 V56 Q224,48 232,48 H250', 'M192,104 H216 Q224,104 224,112 V128 Q224,136 232,136 H250', 'M544,80 H520 Q512,80 512,72 V56 Q512,48 504,48 H486', 'M544,104 H520 Q512,104 512,112 V128 Q512,136 504,136 H486'],
		phone: {
			height: 384,
			boxes: [[12, 12, 336, 64, 'Our rootkit', 'loaded', 'focal'], [12, 116, 336, 64, 'A mark', 'module without signature', 'data'], [12, 196, 336, 64, 'A hooked function', '`__x64_sys_mkdir`', 'data'], [12, 308, 336, 64, '`check.sh`', 'looks for both']],
			wires: ['M180,76 V110', 'M180,308 V266'],
		},
	},
	'recording-every-load': {
		title: 'The moment that a rootkit cannot avoid',
		desc: 'A module is first a file, then it is loaded, and then it runs and can hide its traces. The load comes before that, so this is when a defender makes a record.',
		height: 216,
		boxes: [[24, 24, 192, 64, 'A file', '`rklings.ko`'], [264, 24, 192, 64, 'It is loaded', 'by a system call', 'focal'], [504, 24, 192, 64, 'It runs', 'and can hide'], [264, 136, 192, 64, 'A record', 'made at that moment']],
		wires: ['M216,56 H258', 'M456,56 H498', 'M360,88 V130'],
		phone: {
			height: 288,
			boxes: [[12, 12, 336, 64, 'A file', '`rklings.ko`'], [12, 112, 336, 64, 'It is loaded', 'by a system call', 'focal'], [12, 212, 160, 64, 'A record', 'made at that moment'], [188, 212, 160, 64, 'It runs', 'and can hide']],
			wires: ['M180,76 V106', 'M92,176 V206', 'M268,176 V206'],
		},
	},

	// Chapter 3
	'remembering-a-setting': {
		title: 'One setting decides',
		desc: 'A program runs mkdir rklings.e. The hook looks at the setting named active. If it is on, the shell becomes root. If it is off, nothing happens.',
		height: 176,
		boxes: [[24, 56, 208, 64, 'Program', '`mkdir rklings.e`'], [288, 56, 160, 64, '`active`', 'on or off?', 'focal'], [536, 16, 160, 56, 'Gives root'], [536, 104, 160, 56, 'Does nothing']],
		wires: ['M232,88 H282', 'M448,76 H484 Q492,76 492,68 V52 Q492,44 500,44 H530', 'M448,100 H484 Q492,100 492,108 V124 Q492,132 500,132 H530'],
		notes: [[482, 40, 'on', 'end'], [482, 146, 'off', 'end']],
		phone: {
			height: 288,
			boxes: [[12, 12, 336, 64, 'Program', '`mkdir rklings.e`'], [12, 112, 336, 64, '`active`', 'on or off?', 'focal'], [12, 220, 160, 56, 'Gives root'], [188, 220, 160, 56, 'Does nothing']],
			wires: ['M180,76 V106', 'M92,176 V214', 'M268,176 V214'],
			notes: [[104, 201, 'on', 'start'], [280, 201, 'off', 'start']],
		},
	},
	'lost-memory': {
		title: 'The module leaves, its memory stays',
		desc: 'The module asked the kernel for 4 MB and was removed without giving them back. The module is gone, but the 4 MB are still reserved, and nobody uses them.',
		height: 128,
		boxes: [[24, 32, 208, 64, 'The module', 'removed', 'gone'], [488, 32, 208, 64, '4 MB', 'still reserved', 'data']],
		wires: ['M232,64 H482'],
		notes: [[357, 52, 'never given back']],
	},
	'undoing-a-failed-load': {
		title: 'Give back what you already have',
		desc: 'Loading has three steps: memory for the state, memory for the name, and the probe. If the third one fails, the module gives back the memory from the first two, the newest first.',
		height: 192,
		boxes: [[24, 24, 192, 64, '1. The state', 'memory'], [264, 24, 192, 64, '2. The name', 'memory'], [504, 24, 192, 64, '3. The probe', 'fails', 'gone']],
		wires: ['M216,56 H258', 'M456,56 H498', 'M600,88 V136 Q600,144 592,144 H368 Q360,144 360,136 V94', 'M360,136 Q360,144 352,144 H128 Q120,144 120,136 V94'],
		notes: [[480, 168, 'give back the name'], [240, 168, 'then the state']],
		phone: {
			height: 288,
			boxes: [[12, 12, 228, 64, '1. The state', 'memory'], [12, 112, 228, 64, '2. The name', 'memory'], [12, 212, 228, 64, '3. The probe', 'fails', 'gone']],
			wires: ['M126,76 V106', 'M126,176 V206', 'M240,244 H266 V144 H246', 'M266,144 V44 H246'],
			notes: [[276, 192, 'give back', 'start'], [276, 210, 'the name', 'start'], [276, 92, 'then', 'start'], [276, 110, 'the state', 'start']],
		},
	},

	// Chapter 4
	'answering-a-read': {
		title: 'A file with a function behind it',
		desc: 'cat reads the file /proc/uptime. The text is not stored anywhere: a function in the kernel writes it at each read.',
		height: 152,
		boxes: [[24, 40, 144, 64, '`cat`', 'a program'], [248, 40, 192, 64, '`/proc/uptime`', 'only a name'], [520, 40, 176, 64, 'A function', 'writes the text', 'data']],
		wires: ['M168,72 H242', 'M440,72 H514', 'M608,104 V124 Q608,132 600,132 H104 Q96,132 96,124 V110'],
		notes: [[205, 60, 'reads'], [477, 60, 'runs'], [352, 122, '`17.91 2.38']],
		phone: {
			height: 296,
			boxes: [[12, 12, 220, 64, '`cat`', 'a program'], [12, 116, 220, 64, '`/proc/uptime`', 'only a name'], [12, 220, 220, 64, 'A function', 'writes the text', 'data']],
			wires: ['M122,76 V110', 'M122,180 V214', 'M232,252 H250 V44 H238'],
			notes: [[134, 101, 'reads', 'start'], [134, 205, 'runs', 'start'], [260, 153, '`17.91 2.38', 'start']],
		},
	},
	'taking-an-order': {
		title: 'An order through a file',
		desc: 'A program writes 0 into /proc/rklings. The kernel calls a function of our module, which turns the escalation off.',
		height: 128,
		boxes: [[24, 32, 136, 64, 'A program', 'writes 0'], [216, 32, 208, 64, '`/proc/rklings`', 'runs our function'], [480, 32, 216, 64, '`active = 0`', 'the escalation is off', 'focal']],
		wires: ['M160,64 H210', 'M424,64 H474'],
	},
	'removing-the-file': {
		title: 'A file without its function',
		desc: 'The module was removed, but its file is still there. When cat reads it, the kernel calls a function that no longer exists.',
		height: 128,
		boxes: [[24, 32, 128, 64, '`cat`', 'reads'], [208, 32, 208, 64, '`/proc/rklings`', 'still there', 'focal'], [512, 32, 184, 64, 'Our function', 'gone with the module', 'gone']],
		wires: ['M152,64 H202', 'M416,64 H506'],
		crosses: [[458, 64]],
	},
	'finding-the-file': {
		title: 'What one file gives away',
		desc: 'The file /proc/rklings leads a defender in two directions: to the program that writes orders into it, and to the module whose function is behind it.',
		height: 128,
		boxes: [[24, 32, 184, 64, 'A program', 'sends the orders'], [256, 32, 208, 64, '`/proc/rklings`', 'anyone can see it', 'focal'], [512, 32, 184, 64, 'A module', 'is behind the file']],
		wires: ['M256,64 H214', 'M464,64 H506'],
	},
	'rootkit-detector': {
		title: 'Three pairs of answers to compare',
		desc: 'The three new checks each compare two answers. The mark on the kernel and the marks on the modules find a module that is gone. The list of modules and the folder /sys/module find a hidden module. The list from ps and a signal to each PID find a hidden process.',
		height: 248,
		boxes: ([['The mark on the kernel', 'The marks on modules', 'A missing module'], ['`/proc/modules`', '`/sys/module`', 'A hidden module'], ['`ps`', 'A signal to each PID', 'A hidden process']])
			.flatMap(([a, b, c], i): Box[] => [[24, 16 + 80 * i, 216, 56, a], [264, 16 + 80 * i, 208, 56, b], [528, 16 + 80 * i, 168, 56, c, '', 'focal']]),
		wires: [44, 124, 204].map((y) => `M472,${y} H522`),
		notes: [44, 124, 204].map((y) => [252, y + 5, '≠']),
		phone: {
			height: 604,
			boxes: ([['The mark on the kernel', 'The marks on modules', 'A missing module'], ['`/proc/modules`', '`/sys/module`', 'A hidden module'], ['`ps`', 'A signal to each PID', 'A hidden process']])
				.flatMap(([a, b, c], i): Box[] => [[12, 12 + 204 * i, 336, 40, a], [12, 76 + 204 * i, 336, 40, b], [12, 148 + 204 * i, 336, 40, c, '', 'focal']]),
			wires: [116, 320, 524].map((y) => `M180,${y} V${y + 26}`),
			notes: [69, 273, 477].map((y) => [180, y, '≠']),
		},
	},

	// Part II and later
	'copying-the-name': {
		title: 'From their memory to ours',
		desc: 'The folder name is in the memory of the program. strncpy_from_user checks the address, and copies the name into a buffer in the kernel.',
		height: 144,
		boxes: [[24, 40, 216, 64, "The program's memory", '`rklings.ping`'], [480, 40, 216, 64, 'Our buffer', '`rklings.ping`', 'focal']],
		wires: ['M240,72 H474'],
		notes: [[357, 60, '`strncpy_from_user'], [357, 96, 'checks the address']],
	},
	'two-ways-in': {
		title: 'Two calls, and a slot for each',
		desc: 'Two programs create folders at the same time, one with mkdir and one with mkdirat. Each call has a probe, and each call keeps its own answer in its own slot.',
		height: 184,
		boxes: [[24, 16, 176, 64, 'Program A', '`mkdir`'], [272, 16, 176, 64, 'Our probe'], [520, 16, 176, 64, 'Its own slot', '', 'focal'], [24, 104, 176, 64, 'Program B', '`mkdirat`'], [272, 104, 176, 64, 'Our second probe'], [520, 104, 176, 64, 'Its own slot', '', 'focal']],
		wires: [48, 136].flatMap((y) => [`M200,${y} H266`, `M448,${y} H514`]),
		phone: {
			height: 296,
			boxes: [[12, 12, 160, 64, 'Program A', '`mkdir`'], [12, 116, 160, 64, 'Our probe'], [12, 220, 160, 64, 'Its own slot', '', 'focal'], [188, 12, 160, 64, 'Program B', '`mkdirat`'], [188, 116, 160, 64, 'Our second probe'], [188, 220, 160, 64, 'Its own slot', '', 'focal']],
			wires: [92, 268].flatMap((x) => [`M${x},76 V110`, `M${x},180 V214`]),
		},
	},
	'catching-the-hook': {
		title: 'Two ways to find the hook',
		desc: "The hook leaves two signs. The kernel's list of probes contains it, and mkdir says that it worked although there is no folder.",
		height: 184,
		boxes: [[24, 60, 160, 64, 'Our hook', '', 'focal'], [256, 16, 440, 64, 'It is on the list of probes', '`r  __x64_sys_mkdir`', 'data'], [256, 104, 440, 64, 'mkdir reports success', 'but there is no folder', 'data']],
		wires: ['M184,80 H212 Q220,80 220,72 V56 Q220,48 228,48 H250', 'M184,104 H212 Q220,104 220,112 V128 Q220,136 228,136 H250'],
		phone: {
			height: 272,
			boxes: [[12, 12, 336, 64, 'Our hook', '', 'focal'], [12, 116, 336, 64, 'It is on the list of probes', '`r  __x64_sys_mkdir`', 'data'], [12, 196, 336, 64, 'mkdir reports success', 'but there is no folder', 'data']],
			wires: ['M180,76 V110'],
		},
	},
	'hiding-a-file': {
		title: 'The file stays, its name is left out',
		desc: 'The folder contains three files. The rootkit removes the name rootkit.ko from the answer, so ls only prints the other two.',
		height: 232,
		boxes: [
			[24, 16, 208, 200, 'On the disk', '', 'zone'], [40, 60, 176, 40, '`notes.txt`'], [40, 108, 176, 40, '`rootkit.ko`', '', 'focal'], [40, 156, 176, 40, '`photo.jpg`'],
			[288, 88, 144, 80, 'Rootkit', 'skips one name', 'focal'],
			[488, 16, 208, 200, 'What ls prints', '', 'zone'], [504, 60, 176, 40, '`notes.txt`'], [504, 108, 176, 40, '', '', 'gone'], [504, 156, 176, 40, '`photo.jpg`'],
		],
		wires: ['M232,128 H282', 'M432,128 H482'],
	},
	hooking: {
		title: 'What a hook changes',
		desc: 'Normally, a call goes straight to the function. With a hook, the same call reaches our code first, and our code can pass it on to the function.',
		height: 184,
		boxes: [[24, 16, 176, 64, 'A call'], [520, 16, 176, 64, 'The function'], [24, 104, 176, 64, 'The same call'], [272, 104, 176, 64, 'Our code', '', 'focal'], [520, 104, 176, 64, 'The function']],
		wires: ['M200,48 H514', 'M200,136 H266', 'M448,136 H514'],
		phone: {
			height: 296,
			boxes: [[12, 12, 160, 64, 'A call'], [12, 220, 160, 64, 'The function'], [188, 12, 160, 64, 'The same call'], [188, 116, 160, 64, 'Our code', '', 'focal'], [188, 220, 160, 64, 'The function']],
			wires: ['M92,76 V214', 'M268,76 V110', 'M268,180 V214'],
		},
	},
	kprobe: {
		title: 'A stop inside a function',
		desc: 'The kernel copies the name of the new folder, and then reaches a breakpoint. Our code runs there and reads the name. Then the kernel continues and creates the folder.',
		height: 200,
		boxes: [[24, 16, 184, 64, 'Copy the name'], [268, 16, 184, 64, 'Breakpoint', 'one changed byte', 'data'], [512, 16, 184, 64, 'Create the folder'], [268, 120, 184, 64, 'Our code', 'reads the name', 'focal']],
		wires: ['M208,48 H262', 'M452,48 H506', 'M336,80 V114', 'M384,120 V86'],
		phone: {
			height: 288,
			boxes: [[12, 12, 172, 64, 'Copy the name'], [12, 112, 172, 64, 'Breakpoint', 'one changed byte', 'data'], [12, 212, 172, 64, 'Create the folder'], [228, 112, 120, 64, 'Our code', 'reads the name', 'focal']],
			wires: ['M98,76 V106', 'M98,176 V206', 'M184,132 H222', 'M228,156 H190'],
		},
	},
};
