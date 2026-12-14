// Pure sorting algorithms. Each returns a list of recorded steps; the UI only replays them.
// Step: { t: 'compare'|'swap'|'done', idx: [positions], a: array snapshot, cmp, swp }
function recorder(a) {
  const steps = []; let cmp = 0, swp = 0;
  const push = (t, idx) => steps.push({ t, idx, a: a.slice(), cmp, swp });
  return {
    steps,
    cmp(i, j) { cmp++; push('compare', [i, j]); },
    swap(i, j) { [a[i], a[j]] = [a[j], a[i]]; swp++; push('swap', [i, j]); },
    set(i, v) { a[i] = v; swp++; push('swap', [i]); }, // a "write" (merge sort)
    done() { push('done', []); return steps; },
  };
}
export function bubble(input) {
  const a = input.slice(), r = recorder(a);
  for (let i = 0; i < a.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < a.length - 1 - i; j++) { r.cmp(j, j + 1); if (a[j] > a[j + 1]) { r.swap(j, j + 1); swapped = true; } }
    if (!swapped) break;
  }
  return r.done();
}
export function selection(input) {
  const a = input.slice(), r = recorder(a);
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) { r.cmp(j, m); if (a[j] < a[m]) m = j; }
    if (m !== i) r.swap(i, m);
  }
  return r.done();
}
export function insertion(input) {
  const a = input.slice(), r = recorder(a);
  for (let i = 1; i < a.length; i++)
    for (let j = i; j > 0; j--) { r.cmp(j - 1, j); if (a[j - 1] > a[j]) r.swap(j - 1, j); else break; }
  return r.done();
}
export function merge(input) {
  const a = input.slice(), r = recorder(a);
  const sort = (l, h) => {
    if (h <= l) return;
    const m = (l + h) >> 1; sort(l, m); sort(m + 1, h);
    const L = a.slice(l, m + 1), R = a.slice(m + 1, h + 1); let i = 0, j = 0, k = l;
    while (i < L.length && j < R.length) { r.cmp(l + i, m + 1 + j); r.set(k++, L[i] <= R[j] ? L[i++] : R[j++]); }
    while (i < L.length) r.set(k++, L[i++]);
    while (j < R.length) r.set(k++, R[j++]);
  };
  sort(0, a.length - 1);
  return r.done();
}
export function quick(input) {
  const a = input.slice(), r = recorder(a);
  const sort = (l, h) => {
    if (l >= h) return;
    const p = a[h]; let i = l;
    for (let j = l; j < h; j++) { r.cmp(j, h); if (a[j] < p) { if (i !== j) r.swap(i, j); i++; } }
    if (i !== h) r.swap(i, h);
    sort(l, i - 1); sort(i + 1, h);
  };
  sort(0, a.length - 1);
  return r.done();
}
export function heap(input) {
  const a = input.slice(), r = recorder(a);
  const sift = (i, n) => {
    for (;;) {
      let m = i; const l = 2 * i + 1, rt = l + 1;
      if (l < n) { r.cmp(l, m); if (a[l] > a[m]) m = l; }
      if (rt < n) { r.cmp(rt, m); if (a[rt] > a[m]) m = rt; }
      if (m === i) return;
      r.swap(i, m); i = m;
    }
  };
  for (let i = (a.length >> 1) - 1; i >= 0; i--) sift(i, a.length);
  for (let e = a.length - 1; e > 0; e--) { r.swap(0, e); sift(0, e); }
  return r.done();
}
export const SORTERS = { bubble, selection, insertion, merge, quick, heap };
export const sortedResult = (steps) => steps[steps.length - 1].a;
