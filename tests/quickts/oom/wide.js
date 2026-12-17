// Run by tests/quickts/oom.sh with each of its allocations refused in turn: a
// little of everything, so that every path that allocates is taken.
'use strict';
const out = [];
class Base { static n = 0; #v = 1; static { Base.n++; } get v() { return this.#v } set v(x) { this.#v = x } #p() { return this.#v * 2 } twice() { return #v in this ? this.#p() : 0 } static of(...a) { return new this(...a) } }
class Derived extends Base { constructor(a = 1, { b = 2, ...rest } = {}) { super(); this.a = a; this.b = b; this.rest = rest; this.f = () => super.twice() } [`k${1 + 1}`]() { return this.f() } async *ag() { yield 1; yield* [2, 3] } }
class List extends Array { sum() { return this.reduce((x, y) => x + y, 0) } }
const d = Derived.of(3, { b: 4, c: 5 }); out.push(d.k2(), d.v, List.from([1, 2, 3]).sum());
function* gen(n) { try { for (let i = 0; i < n; i++) { const got = yield i; if (got) out.push(got) } } finally { out.push('fin') } }
const g = gen(3); g.next(); g.next('x'); g.return(7);
outer: for (const [k, v] of Object.entries({ a: 1, b: 2 })) { for (let i = 0; ; i++) { if (i > 2) continue outer; if (k === 'z') break outer; switch (i) { case 0: out.push(k); break; default: out.push(v); case 5: out.push('f') } } }
const { x: { y = 5, ...z } = {}, ...w } = { x: { q: 1, r: 2 }, e: 3, t: 4 }; out.push(y, z.q, w?.e ?? 0, w?.nope?.deep, w.t **= 2);
for (var { length } of ['a', 'bb']) out.push(length);
try { null.foo } catch ({ message }) { out.push(message.length) } finally { out.push('f2') }
const tag = (s, ...v) => s.raw.join('|') + v.join(','); out.push(tag`a${1}b\n${2}c`, `t${[1, 2].map((q) => `<${q}>`).join('')}`);
out.push('2026-12-17 a-b'.replace(/(?<y>\d{4})-(\d\d)/gu, (m, yy, mm, o, s, gr) => gr.y + mm), /^(?:a|b+?)*[^\s\d]{2,5}$/i.test('abbxy'), 'a,b;c'.split(/[,;]/), [...'x1y22'.matchAll(/([a-z])(\d+)/g)].length, 'é'.normalize('NFD').length);
const m = new Map([[1, { a: [1, 2, { b: null }] }]]), st = new Set([1, 2, 2]), wm = new WeakMap([[m, st]]); out.push(JSON.stringify({ m: [...m], s: [...st], d: new Date(0), n: 1.5e21, u: undefined, t: '"\n\u2028' }, null, 2), JSON.parse('{"a":[1,2,{"b":"\\u00e9"}],"c":-1.5e3}', (k, v) => (k === 'b' ? v + '!' : v)).a[2].b, wm.get(m).size);
out.push(new Uint8Array([3, 1, 2]).sort().join(), Float32Array.of(1.5, 2).map((v) => v * 2)[1], new DataView(new ArrayBuffer(8)).getInt16(0), [5, 3, 9, 1].sort((a, b) => a - b).join(), [3, [4, [5]]].flat(2).length, 10n ** 20n + 1n + '', (1234.5678).toFixed(2), parseInt('ff', 16), Number('0x1f'));
const p = new Proxy({}, { get: (t, k) => k.toString() + '!', has: () => true }); out.push(p.hello, Reflect.ownKeys({ b: 1, a: 2, 1: 3 }).length, Symbol.for('q').description);
(0, eval)('var ev = 1; function fe(a) { return eval("a + ev") } globalThis.fr = fe(2)'); out.push(fr);
new Function('o', 'a', 'with (o) { a = b + a; var c = () => a + b; return c() }')({ b: 2 }, 3);
async function as(n) { try { await null; for await (const q of d.ag()) n += q; return n } catch (e) { return e } }
as(1).then((v) => { out.push(v); globalThis.finished = true }); Promise.all([1, Promise.resolve(2), as(2)]).then((v) => out.push(v.length)); Promise.reject(new TypeError('no', { cause: 1 })).catch((e) => out.push(e.stack.length > 0));
Object.defineProperty(globalThis, 'done', { get() { return out.length }, configurable: true }); Object.freeze(out.slice()); structured: { const o = { __proto__: { z: 1 }, get a() { return super.z }, 'b c': 1, [Symbol.iterator]: function* () { yield* out } }; out.push([...o].length, o.a); break structured }
// Text that is not ASCII on its way to the parser, and a parse error in it.
out.push((0, eval)("'\u00e9t\u00e9 ' + 1"), new Function("return '\u{1f600} \u0142'")().length, Symbol.for('\u00e9').description);
try { (0, eval)("let \u00e9 = 1; let \u00e9 = 2") } catch (e) { out.push(e.name, e.stack.length > 0) }
// Scopes inside scopes, closed over, with `arguments` and the function's own name captured from within.
out.push((function deep(n) { const f = () => arguments.length + (() => (n ? deep(n - 1) : 0))(); { let a = 1; { let b = 2; { let c = 3; { let d = 4; { let e = 5; { let g = 6; { let h = 7; { let i = 8; return (() => a + b + c + d + e + g + h + i + f())() } } } } } } } } })(2));
out.length;
