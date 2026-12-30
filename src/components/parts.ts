// The parts of the book, and what the rootkit can do after each one. Add a chapter here when it is published.
// The shelf on the home page, the outline below it, and the road in the introduction all read this list.
export const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI'];
export const parts = [
	{ name: 'Foundations', short: 'Run inside the kernel', gains: 'It runs inside the kernel, gives you root on command, and takes orders through a file.', chapters: [
		{ label: 'Getting started', href: '/getting-started/setting-up-a-lab/', text: 'Set up a virtual machine, and load a first piece of kernel code.' },
		{ label: 'Chapter 1: Meet the kernel', href: '/foundations/meet-the-kernel/', text: 'Hide a process and catch it again, then find the function that ls depends on.' },
		{ label: 'Chapter 2: Your first kernel module', href: '/foundations/first-kernel-module/', text: 'Write a hook that gives you root on command, then catch the module that did it.' },
		{ label: 'Chapter 3: State and ownership', href: '/foundations/state-and-ownership/', text: 'Make the module remember whether it is active, and find one that loses memory.' },
		{ label: 'Chapter 4: Talking to user space', href: '/foundations/talking-to-user-space/', text: 'Turn the escalation on and off through a file, and trace that file back to its module.' },
		{ label: 'Project: a rootkit detector', href: '/foundations/rootkit-detector/', text: 'Finish a script that finds the rootkit while it runs, while it hides, and after it is gone.' },
	] },
	{ name: 'Access', short: 'Change the kernel’s answers', gains: 'It intercepts a function and changes the answer the kernel gives.' },
	{ name: 'Persistence', short: 'Come back after a restart', gains: 'It loads again after a restart.' },
	{ name: 'Concealment', short: 'Hide files and processes', gains: 'It hides files, processes, and network connections.' },
	{ name: 'Remote control', short: 'Take orders from anywhere', gains: 'It receives commands from another computer.' },
	{ name: 'Tradecraft', short: 'Leave less evidence', gains: 'It leaves less evidence behind.' },
];
