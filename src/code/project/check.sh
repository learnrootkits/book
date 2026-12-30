# Every line that this script prints is a finding.

# Is a module loaded that Ubuntu didn't sign?
grep -l E /sys/module/*/taint | sed 's/^/unsigned module: /'

# Did a module mark the kernel, and then disappear?
if [ $(($(cat /proc/sys/kernel/tainted) & 8192)) != 0 ] && ! grep -q E /sys/module/*/taint; then
	echo "missing module: the kernel is marked, but no module is"
fi

# Was a function hooked?
grep -o '^\S*' /sys/kernel/tracing/touched_functions | grep -v '^bpf_lsm_' | sed 's/^/hooked function: /'

# Does a file in /proc accept orders?
find /proc -maxdepth 1 -type f -perm /222 ! -name mtrr ! -name latency_stats ! -name sysrq-trigger | sed 's/^/writable file: /'

# Is a module hidden from lsmod?
cd /sys/module
for name in $(dirname */initstate); do
	grep -q "^$name " /proc/modules || echo "hidden module: $name"
done

# Is a process hidden from ps?
unhide checkkill | grep HIDDEN
