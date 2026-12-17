/*
 * Running out of memory at every allocation there is.
 *
 * Each allocation QuickJS makes while a runtime, a context, and a script's
 * compile, run and jobs are made is refused in turn: that one alone, or it
 * and all after it. Whatever it was, the embedder must be able to go on:
 * free the context, collect, free the runtime. A crash, a failed assert and
 * (under AddressSanitizer) an access out of bounds or memory never given
 * back fail the test. See oom.sh; `test_oom <part> <parts> [file.js|.tsx]`
 * runs a share of it, `test_oom - <what> <n> <once> [file]` one refusal.
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>
#include "quickjs.h"

enum { CONTEXT2, CONTEXT, RUNTIME, SCRIPT };
static const char *names[] = { "a second context", "a context", "a runtime and its context", "a script" };

static long left = -1; /* allocations until one is refused; -1: none is */
static int once;
static char *file;
static size_t file_len;
static const char *filename;

static int refused(void)
{
    if (left < 0)
        return 0;
    if (left > 0) {
        left--;
        return 0;
    }
    if (once)
        left = -1;
    return 1;
}

static void *t_malloc(JSMallocState *s, size_t size)
{
    return refused() ? NULL : malloc(size);
}

static void t_free(JSMallocState *s, void *ptr)
{
    free(ptr);
}

static void *t_realloc(JSMallocState *s, void *ptr, size_t size)
{
    if (!size) {
        free(ptr);
        return NULL;
    }
    return refused() ? NULL : realloc(ptr, size);
}

static size_t t_usable_size(const void *ptr)
{
    return 0;
}

static void drop_exception(JSContext *ctx)
{
    JS_FreeValue(ctx, JS_GetException(ctx));
}

/* How many allocations there were, with none refused. */
#define COUNT 1000000000L

static long run(int what, long n)
{
    JSMallocFunctions mf = { t_malloc, t_free, t_realloc, t_usable_size };
    JSRuntime *rt;
    JSContext *ctx, *ctx1 = NULL, *job_ctx;
    long used;
    int i, ret;

    left = what == RUNTIME ? n : -1;
    rt = JS_NewRuntime2(&mf, NULL);
    if (!rt)
        return 0;
    if (what == CONTEXT2)
        ctx1 = JS_NewContext(rt);
    if (what == CONTEXT || what == CONTEXT2)
        left = n;
    ctx = JS_NewContext(rt);
    if (what == SCRIPT && ctx) {
        int ts = quickts_eval_flags(filename);
        left = n;
        JS_FreeValue(ctx, JS_Eval(ctx, file, file_len, filename,
                                  ts ? JS_EVAL_TYPE_MODULE | ts : JS_EVAL_TYPE_GLOBAL));
        drop_exception(ctx);
        for (i = 0; i < 500 && (ret = JS_ExecutePendingJob(rt, &job_ctx)) != 0; i++) {
            if (ret < 0)
                drop_exception(job_ctx);
        }
        if (n == COUNT) {
            /* the file ran to its end, or it tests less than it seems to */
            JSValue v;
            int ok;
            n -= left;
            left = -1;
            v = JS_Eval(ctx, "globalThis.finished === true", 28, "<check>", 0);
            ok = JS_ToBool(ctx, v);
            JS_FreeValue(ctx, v);
            if (ok != 1) {
                fprintf(stderr, "%s did not run to its end\n", filename);
                exit(1);
            }
            left = COUNT - n;
            n = COUNT;
        }
    }
    used = COUNT - left;
    left = -1;
    if (ctx)
        JS_FreeContext(ctx);
    JS_RunGC(rt);
    if (ctx1)
        JS_FreeContext(ctx1);
    JS_FreeRuntime(rt);
    return used;
}

static int sweep(int what, int part, int parts)
{
    long n, total = run(what, COUNT);
    int died = 0, status;
    pid_t pid;

    for (once = 0; once < 2; once++) {
        for (n = part; n < total; n += parts) {
            fflush(NULL);
            pid = fork();
            if (pid == 0) {
                alarm(60); /* a failure that is tried for ever is one too */
                freopen("/dev/null", "w", stderr);
                run(what, n);
                exit(0); /* not _exit(): the leak check runs here */
            }
            if (pid < 0 || waitpid(pid, &status, 0) != pid) {
                perror("test_oom");
                return 1;
            }
            if (status != 0) {
                printf("  FAIL  %s: allocation %ld of %ld refused%s  (test_oom - %d %ld %d %s)\n",
                       what == SCRIPT ? filename : names[what], n, total,
                       once ? "" : ", and all after it", what, n, once, filename ? filename : "");
                died++;
            }
        }
    }
    if (part == 0)
        printf("%s: %ld allocations\n", what == SCRIPT ? filename : names[what], total);
    return died;
}

int main(int argc, char **argv)
{
    int one = argc > 4 && !strcmp(argv[1], "-"), died = 0, what;

    if (argc < 3)
        return 2;
    if (argc > (one ? 5 : 3)) {
        FILE *f;
        filename = argv[one ? 5 : 3];
        f = fopen(filename, "rb");
        if (!f || !(file = malloc(1 << 20)))
            return 2;
        file_len = fread(file, 1, (1 << 20) - 1, f);
        file[file_len] = '\0';
        fclose(f);
    }
    if (one) {
        once = atoi(argv[4]);
        run(atoi(argv[2]), atol(argv[3]));
        return 0;
    }
    if (file)
        return sweep(SCRIPT, atoi(argv[1]), atoi(argv[2])) != 0;
    for (what = CONTEXT2; what <= RUNTIME; what++)
        died += sweep(what, atoi(argv[1]), atoi(argv[2]));
    return died != 0;
}
