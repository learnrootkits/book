/* regs_set_return_value: Linux v7.0, arch/x86/include/asm/ptrace.h:195 (GPL-2.0, verbatim) */

static __always_inline void regs_set_return_value(struct pt_regs *regs, unsigned long rc)
{
	regs->ax = rc;
}
