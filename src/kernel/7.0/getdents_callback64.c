/* getdents_callback64: Linux v7.0, fs/readdir.c:342 (GPL-2.0, verbatim) */

struct getdents_callback64 {
	struct dir_context ctx;
	struct linux_dirent64 __user * current_dir;
	int prev_reclen;
	int error;
};
