/* pr_info: Linux v7.0, include/linux/printk.h:583 (GPL-2.0, verbatim) */

#define pr_info(fmt, ...) \
	printk(KERN_INFO pr_fmt(fmt), ##__VA_ARGS__)
