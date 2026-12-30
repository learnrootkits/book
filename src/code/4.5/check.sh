# Every line that this script prints is a finding.

# Is a module loaded that Ubuntu didn't sign?
grep -l E /sys/module/*/taint | sed 's/^/unsigned module: /'

# Was a function hooked?
grep -o '^\S*' /sys/kernel/tracing/touched_functions | grep -v '^bpf_lsm_' | sed 's/^/hooked function: /'

# Does a file in /proc accept orders?
find /proc -maxdepth 1 -type f -perm /222 ! -name mtrr ! -name latency_stats ! -name sysrq-trigger | sed 's/^/writable file: /'
