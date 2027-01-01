import mongoose from 'mongoose';
import { config } from './config.js';
import { Question } from './models/Question.js';

export const SEED_QUESTIONS = [
  // ===================== LOOPS (7) =====================
  {
    slug: 'loops-var-closure-timeout',
    skill: 'loops',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Classic var loop closure',
    prompt: 'What is logged to the console (space-separated on one line)?',
    code: `const out = [];
for (var i = 0; i < 3; i++) {
  out.push(() => i);
}
console.log(out.map((fn) => fn()).join(' '));`,
    expectedOutput: '3 3 3',
    explanation:
      '`var` is function-scoped, so every arrow function closes over the same `i` binding. After the loop ends, `i` is `3`.',
    timeLimitSec: 50,
    order: 1,
  },
  {
    slug: 'loops-let-block-scope',
    skill: 'loops',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Let binding per iteration',
    prompt: 'Which value does `fns[1]()` return?',
    code: `const fns = [];
for (let i = 0; i < 4; i++) {
  fns.push(() => i * 2);
}
console.log(fns[1]());`,
    options: ['0', '2', '6', '8'],
    correctOptionIndex: 1,
    explanation:
      '`let` creates a fresh lexical binding for each iteration of the `for` loop, so `fns[1]` captures `i = 1` and returns `2`.',
    timeLimitSec: 45,
    order: 2,
  },
  {
    slug: 'loops-continue-sum',
    skill: 'loops',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Skipping with continue',
    prompt: 'What number is printed?',
    code: `let total = 0;
for (let i = 1; i <= 5; i++) {
  if (i % 2 === 0) continue;
  total += i;
}
console.log(total);`,
    expectedOutput: '9',
    explanation:
      'Even numbers (`2` and `4`) are skipped via `continue`. The sum of odd numbers `1 + 3 + 5` is `9`.',
    timeLimitSec: 45,
    order: 3,
  },
  {
    slug: 'loops-labeled-break',
    skill: 'loops',
    type: 'predict_output',
    difficulty: 'hard',
    title: 'Labeled break in nested loops',
    prompt: 'What is logged to the console?',
    code: `let count = 0;
outer: for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 3; c++) {
    if (r === 1 && c === 1) break outer;
    count++;
  }
}
console.log(count);`,
    expectedOutput: '4',
    explanation:
      'Row 0 completes all 3 increments (`count = 3`). Row 1 increments at `c = 0` (`count = 4`), then `break outer` exits both loops at `r = 1, c = 1`.',
    timeLimitSec: 65,
    order: 4,
  },
  {
    slug: 'loops-do-while-once',
    skill: 'loops',
    type: 'mcq',
    difficulty: 'easy',
    title: 'do...while execution guarantee',
    prompt: 'What does this snippet log?',
    code: `let n = 5;
const seen = [];
do {
  seen.push(n);
  n++;
} while (n < 5);
console.log(seen.join(','));`,
    options: ['(empty string)', '5', '5,6', 'Throws a RangeError'],
    correctOptionIndex: 1,
    explanation:
      'A `do...while` loop evaluates its body before checking the condition, so `5` is pushed once before `n < 5` (`6 < 5`) fails.',
    timeLimitSec: 45,
    order: 5,
  },
  {
    slug: 'loops-for-in-vs-for-of',
    skill: 'loops',
    type: 'mcq',
    difficulty: 'medium',
    title: 'for...in over an array',
    prompt: 'What is the output of this loop?',
    code: `const letters = ['a', 'b', 'c'];
let result = '';
for (const x in letters) {
  result += x;
}
console.log(result);`,
    options: ['abc', '012', 'a0b1c2', 'undefined'],
    correctOptionIndex: 1,
    explanation:
      '`for...in` iterates over enumerable property keys (indices `"0"`, `"1"`, `"2"`), whereas `for...of` iterates over values.',
    timeLimitSec: 50,
    order: 6,
  },
  {
    slug: 'loops-while-decrement',
    skill: 'loops',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Post-decrement in while condition',
    prompt: 'What is logged to the console (space-separated)?',
    code: `let i = 3;
const log = [];
while (i--) {
  log.push(i);
}
console.log(log.join(' '));`,
    expectedOutput: '2 1 0',
    explanation:
      'Post-decrement returns the value *before* subtracting: tests `3` (pushes `2`), tests `2` (pushes `1`), tests `1` (pushes `0`), then tests `0` (falsy, stops).',
    timeLimitSec: 55,
    order: 7,
  },

  // ===================== ARRAYS (7) =====================
  {
    slug: 'arrays-slice-vs-splice',
    skill: 'arrays',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'splice mutates, slice copies',
    prompt: 'What is logged to the console?',
    code: `const nums = [10, 20, 30, 40];
const a = nums.slice(1, 3);
nums.splice(1, 2, 99);
console.log(a.length, nums.join(','));`,
    expectedOutput: '2 10,99,40',
    explanation:
      '`slice(1, 3)` returns `[20, 30]` (length 2) without mutating `nums`. `splice(1, 2, 99)` removes 2 elements starting at index 1 and inserts `99`.',
    timeLimitSec: 60,
    order: 1,
  },
  {
    slug: 'arrays-default-sort',
    skill: 'arrays',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Default Array.prototype.sort order',
    prompt: 'What does `nums` become after `sort()`?',
    code: `const nums = [10, 2, 30, 4];
nums.sort();
console.log(nums);`,
    options: [
      '[2, 4, 10, 30]',
      '[10, 2, 30, 4]',
      '[10, 30, 2, 4]',
      '[30, 10, 4, 2]',
    ],
    correctOptionIndex: 1,
    explanation:
      'Without a comparator, `sort()` converts items to UTF-16 strings: `"10" < "2" < "30" < "4"`. Always pass `(a, b) => a - b` for numeric sorting.',
    timeLimitSec: 45,
    order: 2,
  },
  {
    slug: 'arrays-reduce-accumulator',
    skill: 'arrays',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Chained map, filter, and reduce',
    prompt: 'What number is printed?',
    code: `const result = [1, 2, 3, 4]
  .map((n) => n * 2)
  .filter((n) => n > 4)
  .reduce((acc, n) => acc + n, 1);
console.log(result);`,
    expectedOutput: '15',
    explanation:
      '`map` produces `[2, 4, 6, 8]`, `filter` keeps `[6, 8]`, and `reduce` starts at `1`: `1 + 6 + 8 = 15`.',
    timeLimitSec: 55,
    order: 3,
  },
  {
    slug: 'arrays-parseint-map',
    skill: 'arrays',
    type: 'mcq',
    difficulty: 'hard',
    title: 'The map(parseInt) trap',
    prompt: 'What does this expression evaluate to?',
    code: `console.log(['1', '2', '3'].map(parseInt));`,
    options: [
      '[1, 2, 3]',
      '[1, NaN, NaN]',
      '[1, 0, NaN]',
      '["1", "2", "3"]',
    ],
    correctOptionIndex: 1,
    explanation:
      '`map` passes `(value, index, array)`. So `parseInt("1", 0)` is `1`, `parseInt("2", 1)` is `NaN` (invalid radix 1), and `parseInt("3", 2)` is `NaN` (3 is not binary).',
    timeLimitSec: 60,
    order: 4,
  },
  {
    slug: 'arrays-reference-aliasing',
    skill: 'arrays',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Array reference sharing',
    prompt: 'What is logged to the console?',
    code: `const a = [1, 2, 3];
const b = a;
b.push(4);
console.log(a.length);`,
    expectedOutput: '4',
    explanation:
      'Assigning `b = a` copies the reference, not the array. Mutating via `b.push(4)` mutates the single underlying array referenced by both `a` and `b`.',
    timeLimitSec: 40,
    order: 5,
  },
  {
    slug: 'arrays-flat-depth',
    skill: 'arrays',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Default flat() depth',
    prompt: 'What is logged to the console?',
    code: `const nested = [1, [2, [3, 4]]];
console.log(JSON.stringify(nested.flat()));`,
    expectedOutput: '[1,2,[3,4]]',
    acceptedOutputs: ['[1, 2, [3, 4]]'],
    explanation:
      '`Array.prototype.flat()` defaults to a depth of `1`, flattening only the first nested array level.',
    timeLimitSec: 50,
    order: 6,
  },
  {
    slug: 'arrays-length-truncation',
    skill: 'arrays',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Shrinking array.length directly',
    prompt: 'What does `console.log(arr)` output?',
    code: `const arr = ['w', 'x', 'y', 'z'];
arr.length = 2;
console.log(arr);`,
    options: [
      "['w', 'x']",
      "['w', 'x', undefined, undefined]",
      "['y', 'z']",
      'Throws TypeError in strict mode',
    ],
    correctOptionIndex: 0,
    explanation:
      'Setting `arr.length` to a smaller value truncates the array in place, discarding elements from index `2` onward.',
    timeLimitSec: 45,
    order: 7,
  },

  // ===================== OBJECTS (7) =====================
  {
    slug: 'objects-shallow-spread-nested',
    skill: 'objects',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Shallow copy with object spread',
    prompt: 'What is logged to the console?',
    code: `const original = { name: 'Fern', meta: { water: 10 } };
const copy = { ...original };
copy.name = 'Lotus';
copy.meta.water = 99;
console.log(original.name, original.meta.water);`,
    expectedOutput: 'Fern 99',
    explanation:
      'Object spread creates a shallow copy: top-level `name` is independent, but nested `meta` still points to the same object reference.',
    timeLimitSec: 55,
    order: 1,
  },
  {
    slug: 'objects-destructuring-default',
    skill: 'objects',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Default value with null vs undefined',
    prompt: 'What does this log?',
    code: `const cfg = { retries: null, timeout: undefined };
const { retries = 3, timeout = 5000 } = cfg;
console.log(retries, timeout);`,
    options: ['3 5000', 'null 5000', 'null undefined', '3 undefined'],
    correctOptionIndex: 1,
    explanation:
      'Destructuring defaults trigger *only* when the value is strictly `undefined`. `null` is preserved as `null`.',
    timeLimitSec: 50,
    order: 2,
  },
  {
    slug: 'objects-override-order',
    skill: 'objects',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Spread property override order',
    prompt: 'What is logged to the console?',
    code: `const base = { a: 1, b: 2 };
const next = { b: 20, ...base, c: 3 };
console.log(next.b);`,
    expectedOutput: '2',
    explanation:
      'Later properties overwrite earlier ones. Because `...base` appears after `b: 20`, `base.b` (`2`) wins.',
    timeLimitSec: 40,
    order: 3,
  },
  {
    slug: 'objects-this-detached',
    skill: 'objects',
    type: 'mcq',
    difficulty: 'hard',
    title: 'Detached method loses `this`',
    prompt: 'In strict mode (ES modules), what happens when `greet()` runs?',
    code: `const gardener = {
  name: 'Maya',
  greet() {
    return this.name;
  },
};
const fn = gardener.greet;
console.log(fn());`,
    options: [
      'Logs "Maya"',
      'Logs undefined',
      'Throws a TypeError',
      'Logs the global object name',
    ],
    correctOptionIndex: 2,
    explanation:
      'Calling `fn()` without a receiver sets `this` to `undefined` in strict mode, so reading `this.name` throws a `TypeError`.',
    timeLimitSec: 55,
    order: 4,
  },
  {
    slug: 'objects-key-coercion',
    skill: 'objects',
    type: 'predict_output',
    difficulty: 'hard',
    title: 'Plain object key coercion',
    prompt: 'What is logged to the console?',
    code: `const a = {};
const b = { key: 'b' };
const c = { key: 'c' };
a[b] = 123;
a[c] = 456;
console.log(a[b]);`,
    expectedOutput: '456',
    explanation:
      'Object keys are converted to strings. Both `b` and `c` coerce to `"[object Object]"`, so the second assignment overwrites the first.',
    timeLimitSec: 60,
    order: 5,
  },
  {
    slug: 'objects-freeze-shallow',
    skill: 'objects',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Object.freeze depth',
    prompt: 'What is logged in non-strict mode?',
    code: `const user = Object.freeze({
  role: 'dev',
  stats: { streak: 3 },
});
user.role = 'admin';
user.stats.streak = 9;
console.log(user.role, user.stats.streak);`,
    options: ['dev 3', 'dev 9', 'admin 9', 'admin 3'],
    correctOptionIndex: 1,
    explanation:
      '`Object.freeze` is shallow: top-level `role` stays `"dev"`, while the nested `stats` object remains mutable.',
    timeLimitSec: 50,
    order: 6,
  },
  {
    slug: 'objects-computed-keys',
    skill: 'objects',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Object.keys with computed property',
    prompt: 'What is logged to the console?',
    code: `const key = 'skill';
const obj = { [key]: 'objects', level: 2 };
console.log(Object.keys(obj).join(','));`,
    expectedOutput: 'skill,level',
    explanation:
      'Computed property `[key]` evaluates to `"skill"`, so `Object.keys(obj)` returns `["skill", "level"]`.',
    timeLimitSec: 45,
    order: 7,
  },

  // ===================== ASYNC (7) =====================
  {
    slug: 'async-microtask-vs-timeout',
    skill: 'async',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Event loop: sync, microtask, timer',
    prompt: 'What is logged to the console (space-separated)?',
    code: `const out = [];
out.push('A');
setTimeout(() => out.push('B'), 0);
Promise.resolve().then(() => out.push('C'));
out.push('D');
// Assume we print out.join(' ') after all queues drain`,
    expectedOutput: 'A D C B',
    explanation:
      'Synchronous code runs first (`A`, `D`). Then the microtask queue drains (`C`). Finally the macrotask timer callback runs (`B`).',
    timeLimitSec: 60,
    order: 1,
  },
  {
    slug: 'async-promise-executor-sync',
    skill: 'async',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Promise executor runs synchronously',
    prompt: 'What is logged to the console (space-separated)?',
    code: `const seq = [];
seq.push(1);
new Promise((resolve) => {
  seq.push(2);
  resolve();
}).then(() => seq.push(3));
seq.push(4);
// Print seq.join(' ') after microtasks drain`,
    expectedOutput: '1 2 4 3',
    explanation:
      'The function passed to `new Promise(...)` executes synchronously (`2` runs before `4`). Only the `.then` callback is queued as a microtask (`3`).',
    timeLimitSec: 55,
    order: 2,
  },
  {
    slug: 'async-function-return-type',
    skill: 'async',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Return value of an async function',
    prompt: 'What does `console.log(val)` print?',
    code: `async function getScore() {
  return 42;
}
const val = getScore();
console.log(val === 42, val instanceof Promise);`,
    options: [
      'true false',
      'false true',
      'true true',
      'false false',
    ],
    correctOptionIndex: 1,
    explanation:
      'An `async` function always wraps its return value in a resolved `Promise`, so `val === 42` is `false` and `val instanceof Promise` is `true`.',
    timeLimitSec: 45,
    order: 3,
  },
  {
    slug: 'async-promise-all-rejection',
    skill: 'async',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Promise.all fail-fast behavior',
    prompt: 'What does this log?',
    code: `Promise.all([
  Promise.resolve('ok1'),
  Promise.reject('boom'),
  Promise.resolve('ok2'),
])
  .then((res) => console.log('THEN:', res))
  .catch((err) => console.log('CATCH:', err));`,
    options: [
      'THEN: ["ok1", "boom", "ok2"]',
      'CATCH: boom',
      'THEN: ["ok1", undefined, "ok2"]',
      'CATCH: ["boom"]',
    ],
    correctOptionIndex: 1,
    explanation:
      '`Promise.all` rejects immediately with the first rejection reason (`"boom"`). Use `Promise.allSettled` if you need every outcome.',
    timeLimitSec: 50,
    order: 4,
  },
  {
    slug: 'async-then-chaining-return',
    skill: 'async',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Chaining .then return values',
    prompt: 'What value is logged at the end of the chain?',
    code: `Promise.resolve(2)
  .then((x) => x + 3)
  .then((x) => { x * 10; })
  .then((x) => console.log(x));`,
    expectedOutput: 'undefined',
    explanation:
      'The second `.then` uses curly braces without a `return` statement, so it resolves with `undefined`.',
    timeLimitSec: 50,
    order: 5,
  },
  {
    slug: 'async-try-catch-without-await',
    skill: 'async',
    type: 'mcq',
    difficulty: 'hard',
    title: 'try/catch without await',
    prompt: 'What happens when `run()` is called?',
    code: `async function fail() {
  throw new Error('nope');
}
async function run() {
  try {
    return fail();
  } catch {
    return 'caught';
  }
}
run().catch((e) => console.log('outer:', e.message));`,
    options: [
      'Returns "caught" and logs nothing',
      'Logs "outer: nope"',
      'Throws synchronously before returning',
      'Returns undefined',
    ],
    correctOptionIndex: 1,
    explanation:
      'Without `await`, `return fail()` returns the rejected promise directly without waiting inside the `try` block, so `catch` never runs and the outer `.catch` receives `"nope"`.',
    timeLimitSec: 65,
    order: 6,
  },
  {
    slug: 'async-catch-recovery',
    skill: 'async',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Recovering inside .catch()',
    prompt: 'What is logged to the console?',
    code: `Promise.reject('err')
  .catch(() => 'recovered')
  .then((val) => val.toUpperCase())
  .then((final) => console.log(final));`,
    expectedOutput: 'RECOVERED',
    explanation:
      'When `.catch()` returns a normal value (`"recovered"`), it turns the rejected chain back into a fulfilled promise for subsequent `.then()` calls.',
    timeLimitSec: 50,
    order: 7,
  },

  // ===================== STRINGS (6) =====================
  {
    slug: 'strings-immutability',
    skill: 'strings',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Strings are immutable',
    prompt: 'What is logged to the console (non-strict mode)?',
    code: `let s = 'code';
s[0] = 'C';
console.log(s);`,
    expectedOutput: 'code',
    explanation:
      'JavaScript strings are immutable primitives. Index assignment fails silently in non-strict mode (and throws a TypeError in strict mode).',
    timeLimitSec: 40,
    order: 1,
  },
  {
    slug: 'strings-split-reverse-palindrome',
    skill: 'strings',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Two-pointer palindrome check',
    prompt: 'What does this function return?',
    code: `function check(str) {
  let l = 0, r = str.length - 1;
  while (l < r) {
    if (str[l] !== str[r]) return false;
    l++; r--;
  }
  return true;
}
console.log(check('racecar'), check('hello'));`,
    expectedOutput: 'true false',
    explanation:
      '`"racecar"` matches symmetrically from both ends (`true`), while `"hello"` fails at `h !== o` (`false`).',
    timeLimitSec: 45,
    order: 2,
  },
  {
    slug: 'strings-slice-negative',
    skill: 'strings',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Negative indices in slice()',
    prompt: 'What is logged to the console?',
    code: `const word = 'algorithm';
console.log(word.slice(-4, -1));`,
    expectedOutput: 'ith',
    explanation:
      '`slice(-4, -1)` starts 4 chars from the end (`i` at index 5) and stops before 1 char from the end (`m` at index 8), giving `"ith"`.',
    timeLimitSec: 45,
    order: 3,
  },
  {
    slug: 'strings-replace-first-only',
    skill: 'strings',
    type: 'mcq',
    difficulty: 'easy',
    title: 'replace() with string pattern',
    prompt: 'What is logged?',
    code: `const s = 'a-b-c';
console.log(s.replace('-', '_'));`,
    options: ['a_b_c', 'a_b-c', 'a-b_c', 'abc'],
    correctOptionIndex: 1,
    explanation:
      'Passing a string (not a global regex) to `replace()` replaces only the *first* occurrence. Use `replaceAll()` or `/-/g` to replace all.',
    timeLimitSec: 40,
    order: 4,
  },
  {
    slug: 'strings-anagram-sort',
    skill: 'strings',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Time complexity of sort-based anagram check',
    prompt: 'For two strings of length n, what is the time complexity of comparing their sorted character arrays?',
    code: `function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  return a.split('').sort().join('') === b.split('').sort().join('');
}`,
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
    correctOptionIndex: 1,
    explanation:
      'Sorting both strings of length `n` dominates at `O(n log n)`. A frequency map reduces this to `O(n)` time.',
    timeLimitSec: 50,
    order: 5,
  },
  {
    slug: 'strings-trim-length',
    skill: 'strings',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Whitespace and split()',
    prompt: 'What number is printed?',
    code: `const raw = '  hi   there  ';
console.log(raw.trim().split(/\\s+/).length);`,
    expectedOutput: '2',
    explanation:
      '`trim()` removes outer spaces leaving `"hi   there"`, and `split(/\\s+/)` splits on any run of whitespace into `["hi", "there"]` (length `2`).',
    timeLimitSec: 45,
    order: 6,
  },

  // ===================== RECURSION (6) =====================
  {
    slug: 'recursion-sum-to-n',
    skill: 'recursion',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Recursive sum unwinding',
    prompt: 'What is logged to the console?',
    code: `function sum(n) {
  if (n <= 1) return n;
  return n + sum(n - 1);
}
console.log(sum(4));`,
    expectedOutput: '10',
    explanation:
      '`sum(4) = 4 + sum(3) = 4 + 3 + 2 + 1 = 10`. The base case `n <= 1` stops further calls.',
    timeLimitSec: 40,
    order: 1,
  },
  {
    slug: 'recursion-call-order',
    skill: 'recursion',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Pre-order vs post-order logging',
    prompt: 'What is logged (space-separated on one line)?',
    code: `const out = [];
function go(n) {
  if (n === 0) return;
  go(n - 1);
  out.push(n);
}
go(3);
console.log(out.join(' '));`,
    expectedOutput: '1 2 3',
    explanation:
      '`out.push(n)` runs *after* the recursive call returns, so numbers are pushed as the stack unwinds: `1`, then `2`, then `3`.',
    timeLimitSec: 50,
    order: 2,
  },
  {
    slug: 'recursion-base-case-miss',
    skill: 'recursion',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Missing base case outcome',
    prompt: 'What happens when `countDown(3)` is called?',
    code: `function countDown(n) {
  if (n === 0) return 'done';
  return countDown(n - 2);
}
console.log(countDown(3));`,
    options: [
      'Returns "done"',
      'Returns undefined',
      'Throws RangeError: Maximum call stack size exceeded',
      'Returns -1',
    ],
    correctOptionIndex: 2,
    explanation:
      'Stepping by 2 from `3` gives `3 -> 1 -> -1 -> -3 ...`, skipping `0` forever until the call stack overflows.',
    timeLimitSec: 45,
    order: 3,
  },
  {
    slug: 'recursion-fib-calls',
    skill: 'recursion',
    type: 'predict_output',
    difficulty: 'hard',
    title: 'Counting naive Fibonacci calls',
    prompt: 'How many total times is `fib` called for `fib(3)`?',
    code: `let calls = 0;
function fib(n) {
  calls++;
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}
fib(3);
console.log(calls);`,
    expectedOutput: '5',
    explanation:
      'Call tree: `fib(3)` calls `fib(2)` and `fib(1)`. `fib(2)` calls `fib(1)` and `fib(0)`. Total invocations = `5`.',
    timeLimitSec: 60,
    order: 4,
  },
  {
    slug: 'recursion-power-halving',
    skill: 'recursion',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Fast exponentiation recursion depth',
    prompt: 'How does halving the exponent affect recursion depth?',
    code: `function fastPow(x, n) {
  if (n === 0) return 1;
  const half = fastPow(x, Math.floor(n / 2));
  return n % 2 === 0 ? half * half : half * half * x;
}`,
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctOptionIndex: 1,
    explanation:
      'Each recursive call halves `n`, producing `O(log n)` stack frames and `O(log n)` multiplications.',
    timeLimitSec: 50,
    order: 5,
  },
  {
    slug: 'recursion-palindrome-string',
    skill: 'recursion',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Recursive string reversal',
    prompt: 'What is logged to the console?',
    code: `function rev(s) {
  if (s.length <= 1) return s;
  return rev(s.slice(1)) + s[0];
}
console.log(rev('abc'));`,
    expectedOutput: 'cba',
    explanation:
      '`rev("abc") = rev("bc") + "a" = (rev("c") + "b") + "a" = "cba"`.',
    timeLimitSec: 45,
    order: 6,
  },

  // ===================== HASH MAPS & SETS (6) =====================
  {
    slug: 'hashmaps-set-dedup',
    skill: 'hashmaps',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Deduplicating with Set',
    prompt: 'What is logged to the console?',
    code: `const nums = [3, 1, 2, 3, 2, 4];
const uniq = [...new Set(nums)];
console.log(uniq.length);`,
    expectedOutput: '4',
    explanation:
      '`Set` stores unique values in insertion order: `[3, 1, 2, 4]`, which has length `4`.',
    timeLimitSec: 35,
    order: 1,
  },
  {
    slug: 'hashmaps-freq-counter',
    skill: 'hashmaps',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Frequency counter with Map',
    prompt: 'What number is printed?',
    code: `const counts = new Map();
for (const ch of 'banana') {
  counts.set(ch, (counts.get(ch) || 0) + 1);
}
console.log(counts.get('a'));`,
    expectedOutput: '3',
    explanation:
      'In `"banana"`, the letter `"a"` appears at indices 1, 3, and 5 — a count of `3`.',
    timeLimitSec: 40,
    order: 2,
  },
  {
    slug: 'hashmaps-object-key-ref',
    skill: 'hashmaps',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Object keys in Map use reference equality',
    prompt: 'What does `console.log(m.get({ id: 1 }))` print?',
    code: `const m = new Map();
m.set({ id: 1 }, 'found');
console.log(m.get({ id: 1 }));`,
    options: ['"found"', 'undefined', 'Throws TypeError', 'null'],
    correctOptionIndex: 1,
    explanation:
      '`Map` compares object keys by reference, not structural equality. The two `{ id: 1 }` literals are distinct objects, so `get` returns `undefined`.',
    timeLimitSec: 45,
    order: 3,
  },
  {
    slug: 'hashmaps-two-sum-complexity',
    skill: 'hashmaps',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Classic Two Sum with Hash Map',
    prompt: 'What is the time complexity of finding two indices summing to `target` using a Map?',
    code: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
}`,
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    correctOptionIndex: 2,
    explanation:
      'Each element is visited once with `O(1)` average lookup and insertion in the `Map`, giving `O(n)` time and `O(n)` extra space.',
    timeLimitSec: 45,
    order: 4,
  },
  {
    slug: 'hashmaps-set-nan',
    skill: 'hashmaps',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Set equality with NaN',
    prompt: 'What number is printed?',
    code: `const s = new Set([NaN, NaN, 1, -0, +0]);
console.log(s.size);`,
    expectedOutput: '3',
    explanation:
      '`Set` uses SameValueZero equality: `NaN` deduplicates with `NaN`, and `-0` deduplicates with `+0`. Unique values are `{ NaN, 1, 0 }` — size `3`.',
    timeLimitSec: 55,
    order: 5,
  },
  {
    slug: 'hashmaps-set-has-lookup',
    skill: 'hashmaps',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Why prefer Set.has() over Array.includes()',
    prompt: 'When checking membership `k` times inside an array of size `n`, what is the time complexity difference?',
    code: `// Checking inside loop:
// Option A: arr.includes(x)
// Option B: set.has(x)`,
    options: [
      'A is O(k * n), B is O(k) average',
      'Both are O(k * n)',
      'A is O(k log n), B is O(k)',
      'A is faster for large n because of sorting',
    ],
    correctOptionIndex: 0,
    explanation:
      '`Array.includes` scans linearly (`O(n)` per lookup -> `O(k * n)`). `Set.has` is `O(1)` average hash lookup (`O(k)` total after `O(n)` build).',
    timeLimitSec: 45,
    order: 6,
  },

  // ===================== SORTING & BINARY SEARCH (6) =====================
  {
    slug: 'sort-binary-search-trace',
    skill: 'sorting_search',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Binary search index trace',
    prompt: 'What index is returned?',
    code: `function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
console.log(binarySearch([2, 5, 8, 12, 16, 23], 16));`,
    expectedOutput: '4',
    explanation:
      'Step 1: `lo=0, hi=5, mid=2 (8 < 16)` -> `lo=3`. Step 2: `lo=3, hi=5, mid=4 (16 === 16)` -> returns index `4`.',
    timeLimitSec: 55,
    order: 1,
  },
  {
    slug: 'sort-binary-search-prereq',
    skill: 'sorting_search',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Binary search precondition',
    prompt: 'When is standard binary search guaranteed to find a target if it exists?',
    code: `// binarySearch(arr, target)`,
    options: [
      'When arr has no duplicate values',
      'When arr is sorted (monotonic)',
      'When arr has an even length',
      'Always, for any array',
    ],
    correctOptionIndex: 1,
    explanation:
      'Binary search discards half the search space based on ordering. Without monotonic order, it can discard the target.',
    timeLimitSec: 40,
    order: 2,
  },
  {
    slug: 'sort-numeric-comparator',
    skill: 'sorting_search',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Descending numeric comparator',
    prompt: 'What is logged (comma-separated)?',
    code: `const arr = [5, 12, 2, 30];
arr.sort((a, b) => b - a);
console.log(arr.join(','));`,
    expectedOutput: '30,12,5,2',
    explanation:
      'Returning `b - a` places larger numbers before smaller ones, sorting in descending order: `30,12,5,2`.',
    timeLimitSec: 40,
    order: 3,
  },
  {
    slug: 'sort-merge-sort-worst',
    skill: 'sorting_search',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Guaranteed worst-case O(n log n) sort',
    prompt: 'Which sorting algorithm guarantees O(n log n) worst-case time and is stable?',
    code: `// Comparing: Quick Sort (basic pivot), Merge Sort, Bubble Sort, Insertion Sort`,
    options: ['Bubble Sort', 'Insertion Sort', 'Merge Sort', 'Selection Sort'],
    correctOptionIndex: 2,
    explanation:
      'Merge Sort always splits evenly and merges stably in `O(n log n)` time, using `O(n)` auxiliary space.',
    timeLimitSec: 45,
    order: 4,
  },
  {
    slug: 'sort-overflow-safe-mid',
    skill: 'sorting_search',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Overflow-safe midpoint formula',
    prompt: 'In strongly typed languages (C++/Java), why do interviews prefer `lo + Math.floor((hi - lo) / 2)` over `(lo + hi) / 2`?',
    code: `const mid = lo + Math.floor((hi - lo) / 2);`,
    options: [
      'It runs faster on CPUs',
      'It avoids signed 32-bit integer overflow when lo + hi is huge',
      'It handles unsorted arrays',
      'It rounds up instead of down',
    ],
    correctOptionIndex: 1,
    explanation:
      'If `lo` and `hi` are close to `INT_MAX`, `lo + hi` overflows before dividing. Subtracting first prevents overflow.',
    timeLimitSec: 45,
    order: 5,
  },
  {
    slug: 'sort-binary-search-steps',
    skill: 'sorting_search',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Max binary search comparisons',
    prompt: 'At most how many iterations does binary search need on a sorted array of 16 elements?',
    code: `// Sorted array length n = 16
// Halving each step: 16 -> 8 -> 4 -> 2 -> 1`,
    expectedOutput: '5',
    explanation:
      '`floor(log2(16)) + 1 = 4 + 1 = 5` worst-case comparisons before the search window becomes empty.',
    timeLimitSec: 50,
    order: 6,
  },

  // ===================== TREES & GRAPHS (6) =====================
  {
    slug: 'trees-bst-inorder',
    skill: 'trees_graphs',
    type: 'mcq',
    difficulty: 'easy',
    title: 'BST inorder traversal property',
    prompt: 'What order does an inorder traversal (Left -> Root -> Right) produce on a valid Binary Search Tree?',
    code: `function inorder(node, out = []) {
  if (!node) return out;
  inorder(node.left, out);
  out.push(node.val);
  inorder(node.right, out);
  return out;
}`,
    options: [
      'Sorted ascending order',
      'Level-by-level (BFS) order',
      'Sorted descending order',
      'Root first, leaves last',
    ],
    correctOptionIndex: 0,
    explanation:
      'Because every left subtree holds smaller keys and every right subtree holds larger keys, visiting Left -> Root -> Right outputs keys in ascending sorted order.',
    timeLimitSec: 45,
    order: 1,
  },
  {
    slug: 'trees-bfs-structure',
    skill: 'trees_graphs',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Data structure for BFS',
    prompt: 'Which data structure drives iterative Breadth-First Search (BFS) for shortest path in an unweighted graph?',
    code: `// Visit all neighbors at distance 1, then distance 2, ...`,
    options: ['Stack (LIFO)', 'Queue (FIFO)', 'Min-Heap only', 'Linked list tail-only'],
    correctOptionIndex: 1,
    explanation:
      'A FIFO queue explores nodes in order of discovery distance, guaranteeing the shortest path in unweighted graphs.',
    timeLimitSec: 40,
    order: 2,
  },
  {
    slug: 'trees-graph-visited',
    skill: 'trees_graphs',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Why track visited nodes in graphs',
    prompt: 'What goes wrong if you run DFS/BFS on a general graph *without* a `visited` set?',
    code: `function dfs(graph, node) {
  for (const next of graph[node]) {
    dfs(graph, next);
  }
}`,
    options: [
      'It misses leaf nodes',
      'Cycles cause infinite loops / stack overflow',
      'It always returns nodes sorted',
      'It reduces time complexity to O(1)',
    ],
    correctOptionIndex: 1,
    explanation:
      'Unlike trees, graphs can contain cycles. Without marking nodes visited, traversal bounces around cycles endlessly.',
    timeLimitSec: 40,
    order: 3,
  },
  {
    slug: 'trees-preorder-trace',
    skill: 'trees_graphs',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Preorder traversal trace',
    prompt: 'What is printed (space-separated)?',
    code: `// Tree:   1
//        / \\
//       2   3
//      /
//     4
function preorder(n, out = []) {
  if (!n) return out;
  out.push(n.v);
  preorder(n.l, out);
  preorder(n.r, out);
  return out;
}`,
    expectedOutput: '1 2 4 3',
    explanation:
      'Preorder visits Root -> Left -> Right: `1`, then left subtree `2` -> `4`, then right subtree `3`.',
    timeLimitSec: 50,
    order: 4,
  },
  {
    slug: 'trees-balanced-height',
    skill: 'trees_graphs',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Height of a single-node tree',
    prompt: 'What does `maxDepth` return for a root with two children where the left child has one leaf?',
    code: `function maxDepth(node) {
  if (!node) return 0;
  return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
}
// Tree: 1 -> (left: 2 -> (left: 4), right: 3)`,
    expectedOutput: '3',
    explanation:
      'The longest path from root to leaf is `1 -> 2 -> 4`, which has 3 nodes, so `maxDepth` returns `3`.',
    timeLimitSec: 45,
    order: 5,
  },
  {
    slug: 'trees-adjacency-complexity',
    skill: 'trees_graphs',
    type: 'mcq',
    difficulty: 'medium',
    title: 'BFS/DFS complexity with adjacency list',
    prompt: 'For a graph with `V` vertices and `E` edges stored as an adjacency list, what is the time complexity of BFS?',
    code: `// Standard BFS using a Queue and a visited Set`,
    options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V * E)'],
    correctOptionIndex: 2,
    explanation:
      'Each vertex is enqueued once (`O(V)`) and each edge is examined once (directed) or twice (undirected) (`O(E)`), totaling `O(V + E)`.',
    timeLimitSec: 45,
    order: 6,
  },

  // ===================== DP & GREEDY (6) =====================
  {
    slug: 'dp-climbing-stairs',
    skill: 'dp_greedy',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Climbing Stairs DP table',
    prompt: 'What number is printed?',
    code: `function climbStairs(n) {
  const dp = [1, 1];
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}
console.log(climbStairs(5));`,
    expectedOutput: '8',
    explanation:
      'DP table fills `[1, 1, 2, 3, 5, 8]`, so there are `8` distinct ways to climb 5 stairs taking 1 or 2 steps at a time.',
    timeLimitSec: 50,
    order: 1,
  },
  {
    slug: 'dp-greedy-coin-trap',
    skill: 'dp_greedy',
    type: 'mcq',
    difficulty: 'medium',
    title: 'When greedy coin change fails',
    prompt: 'For coins `[1, 3, 4]` and target `6`, what does greedy pick vs optimal DP?',
    code: `// Coins: [1, 3, 4], Target: 6
// Greedy always picks the largest coin <= remaining`,
    options: [
      'Greedy: 2 coins (3+3), Optimal: 2 coins (3+3)',
      'Greedy: 3 coins (4+1+1), Optimal: 2 coins (3+3)',
      'Greedy: 2 coins (4+2), Optimal: 2 coins (3+3)',
      'Greedy fails to make 6',
    ],
    correctOptionIndex: 1,
    explanation:
      'Greedy grabs `4` first, forcing `4 + 1 + 1` (3 coins). DP tries all subproblems and finds `3 + 3` (2 coins).',
    timeLimitSec: 55,
    order: 2,
  },
  {
    slug: 'dp-overlapping-subproblems',
    skill: 'dp_greedy',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Two hallmarks of Dynamic Programming',
    prompt: 'Which pair of properties indicates DP can optimize a recursive problem?',
    code: `// Classic DP vs plain Divide & Conquer`,
    options: [
      'Optimal substructure & overlapping subproblems',
      'Sorted input & unique keys',
      'Disjoint subproblems & no base case',
      'Constant space & random pivots',
    ],
    correctOptionIndex: 0,
    explanation:
      'When optimal answers combine optimal subproblem answers AND the same subproblems recur repeatedly, memoization/tabulation avoids redundant work.',
    timeLimitSec: 45,
    order: 3,
  },
  {
    slug: 'dp-house-robber-trace',
    skill: 'dp_greedy',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'House Robber state transition',
    prompt: 'What maximum sum is printed?',
    code: `function rob(nums) {
  let prev2 = 0, prev1 = 0;
  for (const val of nums) {
    const next = Math.max(prev1, prev2 + val);
    prev2 = prev1;
    prev1 = next;
  }
  return prev1;
}
console.log(rob([2, 7, 9, 3, 1]));`,
    expectedOutput: '12',
    explanation:
      'Optimal non-adjacent pick is `2 + 9 + 1 = 12`. States: `2 -> 7 -> 11 -> 11 -> 12`.',
    timeLimitSec: 60,
    order: 4,
  },
  {
    slug: 'dp-memo-vs-tab',
    skill: 'dp_greedy',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Memoization vs tabulation',
    prompt: 'Which statement accurately contrasts top-down memoization with bottom-up tabulation?',
    code: `// Memoization: recursion + cache
// Tabulation: iterative DP array/table`,
    options: [
      'Memoization is always O(1) space',
      'Tabulation avoids recursion call-stack overhead',
      'Memoization cannot solve 2D problems',
      'Tabulation always visits fewer states',
    ],
    correctOptionIndex: 1,
    explanation:
      'Bottom-up tabulation fills the DP table iteratively with loops, avoiding recursion stack limits and often making space optimization straightforward.',
    timeLimitSec: 45,
    order: 5,
  },
  {
    slug: 'dp-kadane-subarray',
    skill: 'dp_greedy',
    type: 'predict_output',
    difficulty: 'medium',
    title: 'Kadane maximum subarray sum',
    prompt: 'What number is printed?',
    code: `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}
console.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1]));`,
    expectedOutput: '6',
    explanation:
      'The contiguous subarray `[4, -1, 2, 1]` sums to `6`, which is the maximum tracked by Kadane’s algorithm.',
    timeLimitSec: 60,
    order: 6,
  },

  // ===================== SQL & DATABASES (6) =====================
  {
    slug: 'sql-where-vs-having',
    skill: 'sql',
    type: 'mcq',
    difficulty: 'easy',
    language: 'sql',
    title: 'WHERE vs HAVING clause',
    prompt: 'Which clause correctly filters *groups* whose order count exceeds 5?',
    code: `SELECT user_id, COUNT(*) AS orders
FROM orders
-- filter groups here
GROUP BY user_id;`,
    options: [
      'WHERE COUNT(*) > 5 (before GROUP BY)',
      'HAVING COUNT(*) > 5 (after GROUP BY)',
      'ORDER BY COUNT(*) > 5',
      'FILTER COUNT(*) > 5',
    ],
    correctOptionIndex: 1,
    explanation:
      '`WHERE` filters individual rows before grouping. `HAVING` filters grouped rows after `GROUP BY` and aggregation.',
    timeLimitSec: 45,
    order: 1,
  },
  {
    slug: 'sql-left-join-rows',
    skill: 'sql',
    type: 'predict_output',
    difficulty: 'medium',
    language: 'sql',
    title: 'LEFT JOIN row preservation',
    prompt: 'How many rows does this query return?',
    code: `-- users has 3 rows: (1, 'A'), (2, 'B'), (3, 'C')
-- posts has 2 rows: (10, user_id=1), (11, user_id=1)
SELECT u.name, p.id
FROM users u
LEFT JOIN posts p ON u.id = p.user_id;`,
    expectedOutput: '4',
    explanation:
      'User 1 matches 2 posts (2 rows). Users 2 and 3 have no matching posts, so `LEFT JOIN` keeps 1 row each with `NULL` post `id`. Total = `4` rows.',
    timeLimitSec: 55,
    order: 2,
  },
  {
    slug: 'sql-null-equality',
    skill: 'sql',
    type: 'mcq',
    difficulty: 'easy',
    language: 'sql',
    title: 'Comparing NULL in SQL',
    prompt: 'Which condition properly selects rows where `bonus` is missing (`NULL`)?',
    code: `SELECT name FROM employees WHERE ___;`,
    options: [
      'bonus = NULL',
      'bonus == NULL',
      'bonus IS NULL',
      'bonus != NOT NULL',
    ],
    correctOptionIndex: 2,
    explanation:
      'In SQL three-valued logic, `bonus = NULL` evaluates to `UNKNOWN` (filtered out). Always use `IS NULL` or `IS NOT NULL`.',
    timeLimitSec: 35,
    order: 3,
  },
  {
    slug: 'sql-execution-order',
    skill: 'sql',
    type: 'mcq',
    difficulty: 'medium',
    language: 'sql',
    title: 'Logical SQL execution order',
    prompt: 'Which logical order does SQL evaluate query clauses in?',
    code: `SELECT dept, COUNT(*) AS c
FROM employees
WHERE active = 1
GROUP BY dept
HAVING c >= 3
ORDER BY c DESC
LIMIT 5;`,
    options: [
      'SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT',
      'FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT',
      'FROM -> SELECT -> WHERE -> ORDER BY -> GROUP BY -> LIMIT',
      'WHERE -> FROM -> SELECT -> GROUP BY -> LIMIT',
    ],
    correctOptionIndex: 1,
    explanation:
      'SQL starts from tables (`FROM`), filters rows (`WHERE`), groups (`GROUP BY`), filters groups (`HAVING`), projects columns (`SELECT`), sorts (`ORDER BY`), then caps rows (`LIMIT`).',
    timeLimitSec: 50,
    order: 4,
  },
  {
    slug: 'sql-count-star-vs-col',
    skill: 'sql',
    type: 'predict_output',
    difficulty: 'medium',
    language: 'sql',
    title: 'COUNT(*) vs COUNT(column)',
    prompt: 'What two numbers are printed (space-separated)?',
    code: `-- scores column values: [10, NULL, 20, NULL]
SELECT COUNT(*), COUNT(scores) FROM results;`,
    expectedOutput: '4 2',
    explanation:
      '`COUNT(*)` counts every row (`4`). `COUNT(scores)` skips `NULL` values and counts only non-null entries (`2`).',
    timeLimitSec: 45,
    order: 5,
  },
  {
    slug: 'sql-distinct-order',
    skill: 'sql',
    type: 'mcq',
    difficulty: 'medium',
    language: 'sql',
    title: 'Purpose of a B-Tree database index',
    prompt: 'What is the main trade-off of adding an index on a frequently queried column?',
    code: `CREATE INDEX idx_users_email ON users(email);`,
    options: [
      'Faster writes, slower reads',
      'Faster reads/lookups, slightly slower writes & extra storage',
      'Eliminates the need for primary keys',
      'Automatically deduplicates all rows',
    ],
    correctOptionIndex: 1,
    explanation:
      'Indexes speed up `WHERE`/`JOIN`/`ORDER BY` lookups (often `O(log n)`), at the cost of extra disk space and updating the index on `INSERT`/`UPDATE`/`DELETE`.',
    timeLimitSec: 45,
    order: 6,
  },

  // ===================== BIG-O & COMPLEXITY (6) =====================
  {
    slug: 'complexity-nested-halving',
    skill: 'complexity',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Outer linear loop, inner halving loop',
    prompt: 'What is the overall time complexity?',
    code: `for (let i = 0; i < n; i++) {
  let j = n;
  while (j > 1) {
    j = Math.floor(j / 2);
  }
}`,
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
    correctOptionIndex: 1,
    explanation:
      'The outer loop runs `n` times and the inner loop halves `j` (`log n` iterations each time), giving `O(n log n)`.',
    timeLimitSec: 45,
    order: 1,
  },
  {
    slug: 'complexity-triangular-loop',
    skill: 'complexity',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Triangular nested loop',
    prompt: 'What is the tight Big-O time complexity of this loop?',
    code: `let count = 0;
for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    count++;
  }
}`,
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
    correctOptionIndex: 2,
    explanation:
      'Total iterations equal `n(n - 1) / 2`. Big-O drops constants and lower-order terms, leaving `O(n^2)`.',
    timeLimitSec: 40,
    order: 2,
  },
  {
    slug: 'complexity-array-shift',
    skill: 'complexity',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Cost of Array.shift() vs Array.pop()',
    prompt: 'In JavaScript, what are the time complexities of `arr.pop()` and `arr.shift()`?',
    code: `arr.pop();   // remove from end
arr.shift(); // remove from front`,
    options: [
      'Both are O(1)',
      'pop() is O(1), shift() is O(n)',
      'pop() is O(n), shift() is O(1)',
      'Both are O(log n)',
    ],
    correctOptionIndex: 1,
    explanation:
      '`pop()` removes the last element in `O(1)`. `shift()` removes index `0` and must re-index every remaining element in `O(n)`.',
    timeLimitSec: 40,
    order: 3,
  },
  {
    slug: 'complexity-sequential-loops',
    skill: 'complexity',
    type: 'mcq',
    difficulty: 'easy',
    title: 'Two sequential loops of different sizes',
    prompt: 'What is the combined time complexity?',
    code: `for (let i = 0; i < a; i++) { /* O(1) */ }
for (let j = 0; j < b; j++) { /* O(1) */ }`,
    options: ['O(a * b)', 'O(a + b)', 'O(n^2)', 'O(log(a + b))'],
    correctOptionIndex: 1,
    explanation:
      'Sequential (non-nested) loops add rather than multiply. Because `a` and `b` are independent inputs, complexity is `O(a + b)`.',
    timeLimitSec: 40,
    order: 4,
  },
  {
    slug: 'complexity-space-recursion',
    skill: 'complexity',
    type: 'mcq',
    difficulty: 'medium',
    title: 'Auxiliary space of linear recursion',
    prompt: 'What is the auxiliary space complexity of `factorial(n)`?',
    code: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`,
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    correctOptionIndex: 2,
    explanation:
      'Even with no extra arrays, `factorial(n)` holds `n` active frames on the call stack at once, requiring `O(n)` stack space.',
    timeLimitSec: 45,
    order: 5,
  },
  {
    slug: 'complexity-dominant-term',
    skill: 'complexity',
    type: 'predict_output',
    difficulty: 'easy',
    title: 'Simplifying Big-O notation',
    prompt: 'Write the simplified Big-O form for `5n^2 + 3n log n + 100` (e.g. O(n)).',
    code: `// Simplify: T(n) = 5n^2 + 3n log n + 100`,
    expectedOutput: 'O(n^2)',
    acceptedOutputs: ['O(n²)', 'O(n*n)'],
    explanation:
      'As `n` grows large, `n^2` dominates both `n log n` and constants, so dropping coefficients and lower terms yields `O(n^2)`.',
    timeLimitSec: 40,
    order: 6,
  },
];

async function runSeed() {
  await mongoose.connect(config.mongodbUri);
  console.log(`[Seed] Connected to ${config.mongodbUri}`);

  let upserted = 0;
  for (const q of SEED_QUESTIONS) {
    await Question.updateOne(
      { slug: q.slug },
      { $set: q },
      { upsert: true }
    );
    upserted += 1;
  }

  const total = await Question.countDocuments();
  console.log(`[Seed] Upserted ${upserted} questions. Total in DB: ${total}`);
  await mongoose.disconnect();
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  runSeed().catch((err) => {
    console.error('[Seed Error]', err);
    process.exit(1);
  });
}
