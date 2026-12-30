#include <linux/types.h>

struct rk_state;

struct rk_state *rk_state_create(bool active, const char *trigger);
bool rk_state_is_active(const struct rk_state *state);
const char *rk_state_secret(const struct rk_state *state);
void rk_state_set_active(struct rk_state *state, bool active);
void rk_state_destroy(struct rk_state *state);
