#include <linux/proc_fs.h>
#include <linux/seq_file.h>
#include <linux/uaccess.h>
#include "proc.h"
#include "state.h"

static struct proc_dir_entry *proc_entry;
static struct rk_state *proc_state;

static int rk_show(struct seq_file *output, void *unused)
{
	seq_printf(output, "active=%d\n", rk_state_is_active(proc_state));
	return 0;
}

static int rk_open(struct inode *inode, struct file *file)
{
	return single_open(file, rk_show, NULL);
}

static ssize_t rk_write(struct file *file, const char __user *text,
			size_t count, loff_t *position)
{
	char command;

	if (count == 0)
		return -EINVAL;
	if (copy_from_user(&command, text, 1))
		return -EFAULT;

	if (command == '1')
		rk_state_set_active(proc_state, true);
	else if (command == '0')
		rk_state_set_active(proc_state, false);
	else
		return -EINVAL;

	return count;
}

static const struct proc_ops rk_proc_ops = {
	.proc_open = rk_open,
	.proc_read = seq_read,
	.proc_lseek = seq_lseek,
	.proc_release = single_release,
	.proc_write = rk_write,
};

int rk_proc_publish(struct rk_state *state)
{
	proc_state = state;
	proc_entry = proc_create("rklings", 0644, NULL, &rk_proc_ops);
	if (!proc_entry)
		return -ENOMEM;
	return 0;
}

void rk_proc_unpublish(void)
{
	proc_remove(proc_entry);
}
