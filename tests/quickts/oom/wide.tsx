// As wide.js, for what quickts adds: types erased, enums, parameter properties, JSX.
interface P { a: number; b?: string }
type Q<T> = { [K in keyof T]?: T[K] } | null
enum Mode { A, B = 4, C, D = 'd' }
abstract class S<T extends P> implements Iterable<T> { constructor(private readonly items: T[], public name = 'n', protected x?: number) { } abstract go(): void; set?<V>(v: V): void; *[Symbol.iterator](): Iterator<T> { yield* this.items } get<K extends keyof T>(k: K, i = 0): T[K] { return this.items[i]![k] as T[K] } }
class R extends S<P> { declare z: string; override go(): void { } private static memo: Record<string, number> = {}; static count(this: void, k: string): number { return (R.memo[k] = (R.memo[k] ?? 0) + 1) } }
const __frameosFragment = Symbol('frag')
function __frameosJsx(t: any, p: object | null, ...c: unknown[]): any { return typeof t === 'function' ? t({ ...p, children: c }) : { t, p, c } }
function Row({ n, children }: { n: number; children?: unknown }) { return <li key={n} className={`r-${n}`} {...{ a: 1 }}>{children} &amp; {n > 1 ? <b>big</b> : 'small'}</li> }
export function view(items: P[]): unknown { const r = new R(items); return <ul id="u" onClick={(e: any) => { r.go(); return false }}><>{[...r].map((i) => <Row n={i.a as number}>text {i.b!}</Row>)}</>  last </ul> }
export default async function get(app: any, o: Q<P> = null): Promise<string> { let v = null as any; v = view([{ a: 1 }, { a: 2, b: 'x' }] satisfies P[]); await 0; const { t } = v; return t + JSON.stringify(v).length + Mode.C + R.count('a') + (o?.b ?? '') }
get(1).then((s) => { (globalThis as any).finished = s === 'ul25051' })
class T2 extends S<P> { go() { } constructor(private q: number, readonly w = 2) { if (q) super([]); else super([], 'm') } }
;(globalThis as any).got2 = new T2(0).w
