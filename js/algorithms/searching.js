// Search steps: { t: 'check'|'found'|'miss', idx: [pos], lo, hi, v, ops }
export function linear(a, target) {
  const steps = [];
  for (let i = 0; i < a.length; i++) {
    const found = a[i] === target;
    steps.push({ t: found ? 'found' : 'check', idx: [i], lo: i, hi: a.length - 1, v: a[i], ops: i + 1 });
    if (found) return steps;
  }
  steps.push({ t: 'miss', idx: [], lo: a.length, hi: a.length - 1, ops: a.length });
  return steps;
}
/** Binary search; the input array must already be sorted ascending. */
export function binary(a, target) {
  const steps = []; let lo = 0, hi = a.length - 1, ops = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; ops++;
    if (a[mid] === target) { steps.push({ t: 'found', idx: [mid], lo, hi, v: a[mid], ops }); return steps; }
    steps.push({ t: 'check', idx: [mid], lo, hi, v: a[mid], ops });
    if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  steps.push({ t: 'miss', idx: [], lo, hi, ops });
  return steps;
}
/** Index found, or -1. */
export const outcome = (steps) => { const s = steps[steps.length - 1]; return s.t === 'found' ? s.idx[0] : -1; };
