export const SKILL_ORDER = [
  'loops',
  'arrays',
  'objects',
  'async',
  'strings',
  'recursion',
  'hashmaps',
  'sorting_search',
  'trees_graphs',
  'dp_greedy',
  'sql',
  'complexity',
];

export const SKILL_NAME_MAP = {
  loops: 'Loops',
  arrays: 'Arrays',
  objects: 'Objects',
  async: 'Async',
  strings: 'Strings',
  recursion: 'Recursion',
  hashmaps: 'Hash Maps & Sets',
  sorting_search: 'Sorting & Search',
  trees_graphs: 'Trees & Graphs',
  dp_greedy: 'DP & Greedy',
  sql: 'SQL & Databases',
  complexity: 'Big-O & Complexity',
};

export const SKILL_PRESETS = [
  {
    id: 'js_core',
    label: 'JavaScript Core (4)',
    skills: ['loops', 'arrays', 'objects', 'async'],
  },
  {
    id: 'dsa_interview',
    label: 'LeetCode / DSA Prep (6)',
    skills: [
      'strings',
      'recursion',
      'hashmaps',
      'sorting_search',
      'trees_graphs',
      'dp_greedy',
    ],
  },
  {
    id: 'all',
    label: 'Full Track (All 12)',
    skills: [...SKILL_ORDER],
  },
];

export const CONFIDENCE_OPTIONS = [
  { value: 1, label: 'Guessing', percent: 20 },
  { value: 2, label: 'Rusty', percent: 40 },
  { value: 3, label: 'Okay', percent: 60 },
  { value: 4, label: 'Confident', percent: 80 },
  { value: 5, label: 'Rock solid', percent: 100 },
];

export function formatRelativeDays(days) {
  if (days === null || days === undefined) return 'Never';
  if (days < 0.2) return 'Today';
  if (days < 1) return 'Today';
  const rounded = Math.round(days);
  if (rounded === 1) return '1 day ago';
  return `${rounded} days ago`;
}

export function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function statusColor(status, theme = 'light') {
  const dark = theme === 'dark';
  switch (status) {
    case 'thriving':
      return dark ? '#6bd088' : '#236c39';
    case 'steady':
      return dark ? '#90d17b' : '#3b7a48';
    case 'wilting':
      return dark ? '#eab14f' : '#c07e16';
    case 'faded':
      return dark ? '#ef7c6b' : '#b84a39';
    default:
      return dark ? '#a3b2a9' : '#6c7971';
  }
}

export function confidenceGapLabel(gap) {
  if (gap === null || gap === undefined) return '—';
  if (gap >= 10) return 'Under-confident (nice surprise!)';
  if (gap <= -10) return 'Over-confident (watch out)';
  return 'Well calibrated';
}
