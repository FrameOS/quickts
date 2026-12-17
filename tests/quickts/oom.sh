#!/bin/sh
# Every allocation refused in turn, under AddressSanitizer where the compiler
# has it: nothing crashes, asserts or leaks, and the runtime can be freed.
# See test_oom.c. A part per processor, about a minute on four.
#
# Usage: sh tests/quickts/oom.sh [file.js|file.tsx ...]
# A file says it ran to its end with `globalThis.finished = true`.
cd "$(dirname "$0")/../.." || exit 1
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
CC=${CC:-cc}
flags="-g -O1 -D_GNU_SOURCE -DCONFIG_VERSION=\"$(cat VERSION)\" -funsigned-char -fwrapv -w -I."
src="tests/quickts/test_oom.c quickjs.c dtoa.c libregexp.c libunicode.c cutils.c"
if ! $CC $flags -fsanitize=address -fno-omit-frame-pointer $src -lm -lpthread -ldl -o "$tmp/test_oom" 2>/dev/null; then
    echo "(no AddressSanitizer: crashes and asserts only)"
    $CC $flags $src -lm -lpthread -ldl -o "$tmp/test_oom" || exit 1
fi
parts=$(getconf _NPROCESSORS_ONLN 2>/dev/null || echo 2)
[ $# -gt 0 ] || set -- "" tests/quickts/oom/wide.js tests/quickts/oom/regexp.js tests/quickts/oom/wide.tsx
fail=0
for f in "$@"; do
    pids=""
    part=0
    while [ "$part" -lt "$parts" ]; do
        "$tmp/test_oom" "$part" "$parts" ${f:+"$f"} &
        pids="$pids $!"
        part=$((part + 1))
    done
    for pid in $pids; do
        wait "$pid" || fail=1
    done
done
[ "$fail" = 0 ] && echo "out of memory: ok"
exit $fail
