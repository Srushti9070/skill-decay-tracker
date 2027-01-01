export const SKILL_CATEGORIES = [
  {
    id: 'javascript',
    name: 'JavaScript Core',
    description: 'Essential language mechanics for frontend, backend, and scripting interviews.',
  },
  {
    id: 'dsa',
    name: 'DSA & Algorithms',
    description: 'Core LeetCode & HackerRank problem-solving patterns for students from any field.',
  },
  {
    id: 'cs_foundations',
    name: 'SQL & Complexity',
    description: 'Database querying and algorithmic analysis tested in technical assessments.',
  },
];

export const SKILL_IDS = [
  // JavaScript Core
  'loops',
  'arrays',
  'objects',
  'async',
  // DSA & Algorithms (LeetCode / HackerRank)
  'strings',
  'recursion',
  'hashmaps',
  'sorting_search',
  'trees_graphs',
  'dp_greedy',
  // CS Foundations & Data
  'sql',
  'complexity',
];

export const SKILL_META = {
  // ---- JavaScript Core ----
  loops: {
    id: 'loops',
    name: 'Loops',
    category: 'javascript',
    plantName: 'Spiral Fern',
    latinName: 'Nephrolepis iterata',
    tagline: 'for, while, break/continue, nested loops, and iteration order',
    description:
      'Build effortless mental execution of loop counters, off-by-one bounds, closures in loops, and control flow without autocomplete.',
    accent: '#2E6F40',
    accentDark: '#5BB974',
    defaultLanguage: 'javascript',
  },
  arrays: {
    id: 'arrays',
    name: 'Arrays',
    category: 'javascript',
    plantName: 'Indexed Bamboo',
    latinName: 'Bambusa ordinata',
    tagline: 'map, filter, reduce, splice vs slice, sorting, and references',
    description:
      'Stay sharp on mutating vs non-mutating methods, sparse arrays, comparator quirks, and chaining transformations.',
    accent: '#2D736E',
    accentDark: '#5EC4BA',
    defaultLanguage: 'javascript',
  },
  objects: {
    id: 'objects',
    name: 'Objects',
    category: 'javascript',
    plantName: 'Branching Bonsai',
    latinName: 'Ficus structura',
    tagline: 'destructuring, references, prototypes, keys, and shallow copies',
    description:
      'Trace property lookups, spread merges, `this` binding, `Object.entries`, and mutation traps accurately in your head.',
    accent: '#9A6523',
    accentDark: '#E5AD4D',
    defaultLanguage: 'javascript',
  },
  async: {
    id: 'async',
    name: 'Async',
    category: 'javascript',
    plantName: 'Tide Lotus',
    latinName: 'Nelumbo promissa',
    tagline: 'Promises, async/await, microtasks, event loop, and error handling',
    description:
      'Master execution order across call stack, microtask queue, timers, Promise combinators, and try/catch boundaries.',
    accent: '#5D4F9C',
    accentDark: '#A695F8',
    defaultLanguage: 'javascript',
  },

  // ---- DSA & Algorithms ----
  strings: {
    id: 'strings',
    name: 'Strings',
    category: 'dsa',
    plantName: 'Ribbon Vine',
    latinName: 'Clematis texta',
    tagline: 'slicing, immutability, two-pointer palindromes, and anagrams',
    description:
      'Sharpen string manipulation, ASCII/character comparison, whitespace traps, and common HackerRank string parsing patterns.',
    accent: '#A84E68',
    accentDark: '#E88DA8',
    defaultLanguage: 'javascript',
  },
  recursion: {
    id: 'recursion',
    name: 'Recursion',
    category: 'dsa',
    plantName: 'Fractal Moss',
    latinName: 'Selaginella recursa',
    tagline: 'base cases, call stacks, backtracking, and divide & conquer',
    description:
      'Trace unwinding return values, stack overflow triggers, and recursive tree/sequence evaluations without drawing on paper.',
    accent: '#4F772D',
    accentDark: '#92C963',
    defaultLanguage: 'javascript',
  },
  hashmaps: {
    id: 'hashmaps',
    name: 'Hash Maps & Sets',
    category: 'dsa',
    plantName: 'Lattice Clover',
    latinName: 'Trifolium tabula',
    tagline: 'frequency counters, deduplication, two-sum, and O(1) lookups',
    description:
      'Master `Map` and `Set` semantics, key equality (`NaN`, objects), and counting patterns central to LeetCode easy/medium sets.',
    accent: '#2F6C8F',
    accentDark: '#69B4E0',
    defaultLanguage: 'javascript',
  },
  sorting_search: {
    id: 'sorting_search',
    name: 'Sorting & Search',
    category: 'dsa',
    plantName: 'Compass Pine',
    latinName: 'Pinus binaria',
    tagline: 'binary search bounds, lower/upper mid, merge sort, and stability',
    description:
      'Prevent off-by-one infinite loops in binary search and trace partition, merge, and comparator behaviors reliably.',
    accent: '#3F6A58',
    accentDark: '#6CC49E',
    defaultLanguage: 'javascript',
  },
  trees_graphs: {
    id: 'trees_graphs',
    name: 'Trees & Graphs',
    category: 'dsa',
    plantName: 'Canopy Oak',
    latinName: 'Quercus graphica',
    tagline: 'BFS vs DFS, inorder/preorder/postorder, BST invariants, cycles',
    description:
      'Recall traversal orders, queue vs stack mechanics, shortest-path intuition, and visited-set rules for graphs and trees.',
    accent: '#7D5A3C',
    accentDark: '#CFA27A',
    defaultLanguage: 'javascript',
  },
  dp_greedy: {
    id: 'dp_greedy',
    name: 'DP & Greedy',
    category: 'dsa',
    plantName: 'Stepping Succulent',
    latinName: 'Echeveria optima',
    tagline: 'memoization, tabulation, state transitions, and greedy counterexamples',
    description:
      'Practice identifying overlapping subproblems, tracing 1D/2D DP tables, and spotting when greedy heuristics fail.',
    accent: '#B5633A',
    accentDark: '#EE9569',
    defaultLanguage: 'javascript',
  },

  // ---- CS Foundations & Data ----
  sql: {
    id: 'sql',
    name: 'SQL & Databases',
    category: 'cs_foundations',
    plantName: 'Strata Reed',
    latinName: 'Phragmites relatio',
    tagline: 'JOINs, GROUP BY, HAVING, NULL semantics, and execution order',
    description:
      'Build rock-solid recall of relational queries, aggregate filtering, LEFT vs INNER joins, and three-valued NULL logic from HackerRank SQL tracks.',
    accent: '#3B5E8C',
    accentDark: '#7BA8E0',
    defaultLanguage: 'sql',
  },
  complexity: {
    id: 'complexity',
    name: 'Big-O & Complexity',
    category: 'cs_foundations',
    plantName: 'Sundial Aloe',
    latinName: 'Aloe asymptota',
    tagline: 'time & space bounds, log n halving, amortized cost, recursion trees',
    description:
      'Estimate worst-case time and auxiliary space quickly before coding so your LeetCode solutions never hit Time Limit Exceeded.',
    accent: '#856088',
    accentDark: '#C998CE',
    defaultLanguage: 'javascript',
  },
};

export const DECAY_CONFIG = {
  practiceThreshold: 50,
  defaultNeglectDays: 5,
  reminderHealthThreshold: 55,
  questionsPerSession: 4,
  sessionGraceSec: 60,
  forecastDays: [0, 3, 7, 14, 21, 30],
};

export const CONFIDENCE_LABELS = {
  1: 'Guessing',
  2: 'Rusty',
  3: 'Okay',
  4: 'Confident',
  5: 'Rock solid',
};
