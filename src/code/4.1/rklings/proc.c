#include <linux/proc_fs.h>
#include <linux/seq_file.h>
#include "proc.h"
#include "state.h"

static struct proc_dir_entry *proc_entry;
static struct rk_state *proc_state;

static int rk_show(struct seq_file *output, void *unused)
{
	seq_printf(output, "active=%d\n", rk_state_is_active(proc_state));
	return 0;
}

int rk_proc_publish(struct rk_state *state)
{
	proc_state = state;
	proc_entry = proc_create_single("rklings", 0444, NULL, rk_show);
	if (!proc_entry)
		return -ENOMEM;
	return 0;
}

void rk_proc_unpublish(void)
{
	proc_remove(proc_entry);
}
