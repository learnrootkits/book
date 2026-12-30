#include <linux/slab.h>
#include <linux/string.h>
#include "state.h"

struct rk_state {
	bool active;
	char *secret;
};

struct rk_state *rk_state_create(bool active, const char *trigger)
{
	struct rk_state *state;

	state = kzalloc(sizeof(*state), GFP_KERNEL);
	if (!state)
		return NULL;

	state->secret = kzalloc(strlen(trigger) + 1, GFP_KERNEL);
	if (!state->secret)
		goto free_state;
	memcpy(state->secret, trigger, strlen(trigger) + 1);

	state->active = active;
	return state;

free_state:
	kfree(state);
	return NULL;
}

bool rk_state_is_active(const struct rk_state *state)
{
	return state->active;
}

const char *rk_state_secret(const struct rk_state *state)
{
	return state->secret;
}

void rk_state_set_active(struct rk_state *state, bool active)
{
	state->active = active;
}

void rk_state_destroy(struct rk_state *state)
{
	kfree(state->secret);
	kfree(state);
}
