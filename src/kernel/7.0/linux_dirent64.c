/* linux_dirent64: Linux v7.0, include/linux/dirent.h:5 (GPL-2.0, verbatim) */

struct linux_dirent64 {
	u64		d_ino;
	s64		d_off;
	unsigned short	d_reclen;
	unsigned char	d_type;
	char		d_name[];
};
