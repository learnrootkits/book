/* kzalloc: Linux v7.0, include/linux/slab.h:1186 (GPL-2.0, verbatim) */

static inline __alloc_size(1) void *kzalloc_noprof(size_t size, gfp_t flags)
{
	return kmalloc_noprof(size, flags | __GFP_ZERO);
}
