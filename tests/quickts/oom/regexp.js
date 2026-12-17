// Run by tests/quickts/oom.sh: what the regular expression compiler emits,
// moves and patches in place, and the Unicode sets it asks for.
const patterns = [
  ['\\p{Script=Greek}+[^\\p{L}\\d_]', 'iu'], ['\\P{Script_Extensions=Latin}', 'u'], ['\\p{Emoji_Keycap_Sequence}x', 'v'],
  ['[\\q{abc|d|ef}--[a-c]]', 'v'], ['[\\q{foo|bar|bazz}x-z]+?', 'iv'], ['[[a-z]&&[aeiou]]|[\\q{ch|ll|}\\d]{2,}', 'v'],
  ['(?<a>x)|(?<a>y)|(?<b>z)', 'd'], ['(?<=(?:ab){2,3}c)d(?!e|f)', 'u'], ['(a(b)?){2,}|(c|d|){0,4}\\1(?<n>q)\\k<n>', ''],
  ['(?:|a|bc)*?(?:x[y-z\u00e9\\u{1f600}])', 'gimsuy'], ['((((x)?)*?)+)?|.{3,}?|$', 's'], ['[', ''], ['(?<n>a)(?<n>b)', ''], ['a**', ''],
];
let bad = 0;
for (const [pattern, flags] of patterns) {
  try { const r = new RegExp(pattern, flags); 'xyzfoobar \u00e9\u{1f600} ababcd 1\ufe0f\u20e3x'.replace(r, (m) => `<${m}>`); r.exec('q')?.groups } catch (e) { bad++ }
}
globalThis.finished = bad === 3;
