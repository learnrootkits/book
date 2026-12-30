// Extracts verbatim source spans from the pinned kernel into src/kernel/<ver>/.
// Run: node scripts/kernel-snippets.mjs
//   Reads from a local checkout if KERNEL_SRC points at one (offline), else
//   fetches the pinned tag. These are small GPL-2.0 excerpts, cited for teaching.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const VER = 'v7.0'; // matches the course toolchain (7.0.0-38-generic)
const DIR = '7.0';
const LOCAL = process.env.KERNEL_SRC; // optional path to a v7.0 checkout
const RAW = (p) => `https://raw.githubusercontent.com/torvalds/linux/${VER}/${p}`;

async function read(p) {
	if (LOCAL) return readFileSync(join(LOCAL, p), 'utf8');
	const res = await fetch(RAW(p));
	if (!res.ok) throw new Error(`fetch ${p}: HTTP ${res.status}`);
	return res.text();
}

// Kernel style puts the closing brace of a top-level block at column 0,
// so "\n}\n" is a reliable end marker for a function or struct.
const jobs = [
	{ name: 'vfs_read', file: 'fs/read_write.c', re: /ssize_t vfs_read\([\s\S]*?\n\}\n/ },
	{ name: 'linux_dirent64', file: 'include/linux/dirent.h', re: /struct linux_dirent64 \{[\s\S]*?\};/ },
	{ name: 'getdents_callback64', file: 'fs/readdir.c', re: /struct getdents_callback64 \{[\s\S]*?\};/ },
	{ name: 'filldir64', file: 'fs/readdir.c', re: /static bool filldir64\([\s\S]*?\n\}\n/ },
	{ name: 'getdents64', file: 'fs/readdir.c', re: /SYSCALL_DEFINE3\(getdents64,[\s\S]*?\n\}\n/ },
	// Shown on the cards of the functions that the book uses (src/components/Call.astro).
	{ name: 'read', file: 'fs/read_write.c', re: /ssize_t ksys_read\([\s\S]*?SYSCALL_DEFINE3\(read,[\s\S]*?\n\}\n/ },
	{ name: 'pr_info', file: 'include/linux/printk.h', re: /#define pr_info\(fmt[\s\S]*?[^\\]\n/ },
	{ name: 'kprobe', file: 'include/linux/kprobes.h', re: /struct kprobe \{[\s\S]*?\n\};\n/ },
	{ name: 'register_kprobe', file: 'kernel/kprobes.c', re: /int register_kprobe\([\s\S]*?\n\}\n/ },
	{ name: 'kzalloc', file: 'include/linux/slab.h', re: /static inline __alloc_size\(1\) void \*kzalloc_noprof\([\s\S]*?\n\}\n/ },
	{ name: 'proc_create_single', file: 'fs/proc/generic.c', re: /struct proc_dir_entry \*proc_create_single_data\([\s\S]*?\n\}\n/ },
	{ name: 'proc_create', file: 'fs/proc/generic.c', re: /struct proc_dir_entry \*proc_create_data\([\s\S]*?\n\}\n/ },
	{ name: 'seq_printf', file: 'fs/seq_file.c', re: /void seq_vprintf\([\s\S]*?void seq_printf\([\s\S]*?\n\}\n/ },
	{ name: 'single_open', file: 'fs/seq_file.c', re: /int single_open\([\s\S]*?\n\}\n/ },
	{ name: 'copy_from_user', file: 'include/linux/uaccess.h', re: /static inline __must_check unsigned long\n_inline_copy_from_user\([\s\S]*?\n\}\n/ },
	{ name: 'regs_set_return_value', file: 'arch/x86/include/asm/ptrace.h', re: /static __always_inline void regs_set_return_value[\s\S]*?\n\}\n/ },
	{ name: 'regs_get_kernel_argument', file: 'arch/x86/include/asm/ptrace.h', re: /static inline unsigned long regs_get_kernel_argument\([\s\S]*?\n\}\n/ },
	{ name: 'strncpy_from_user', file: 'lib/strncpy_from_user.c', re: /long strncpy_from_user\(char \*dst[\s\S]*?\n\}\n/ },
	{ name: 'kretprobe', file: 'include/linux/kprobes.h', re: /struct kretprobe \{[\s\S]*?\n\};\n/ },
	{ name: 'register_kretprobe', file: 'kernel/kprobes.c', re: /int register_kretprobe\(struct kretprobe \*rp\)\n\{[\s\S]*?\n\}\n/ },
];

const out = new URL(`../src/kernel/${DIR}/`, import.meta.url);
mkdirSync(out, { recursive: true });

const cache = {};
for (const j of jobs) {
	if (!cache[j.file]) cache[j.file] = await read(j.file);
	const m = cache[j.file].match(j.re);
	if (!m) throw new Error(`not found: ${j.name} in ${j.file}`);
	const line = cache[j.file].slice(0, m.index).split('\n').length;
	const header = `/* ${j.name}: Linux ${VER}, ${j.file}:${line} (GPL-2.0, verbatim) */\n\n`;
	writeFileSync(new URL(`${j.name}.c`, out), header + m[0].trimEnd() + '\n');
	console.log(`[+] ${j.name}.c`);
}
console.log('done');
