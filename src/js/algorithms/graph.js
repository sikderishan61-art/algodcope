// Grid traversal. grid = { rows, cols, walls: Set('r,c'), start: [r,c], end: [r,c] }.
// Returns { steps: [{t:'visit', cell}], path: [[r,c],...] | null }. All moves cost 1.
const key = (r, c) => r + ',' + c;
const nbrs = (g, [r, c]) => [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]]
  .filter(([a, b]) => a >= 0 && b >= 0 && a < g.rows && b < g.cols && !g.walls.has(key(a, b)));

export function traverse(kind, g) {
  const prev = new Map(), steps = [], k0 = key(...g.start), kEnd = key(...g.end);
  let found = false;
  if (kind === 'dijkstra') {
    const dist = new Map([[k0, 0]]), done = new Set(), pq = [[0, g.start]];
    while (pq.length) {
      pq.sort((x, y) => x[0] - y[0]);
      const [d, u] = pq.shift(), ku = key(...u);
      if (done.has(ku)) continue;
      done.add(ku); steps.push({ t: 'visit', cell: u });
      if (ku === kEnd) { found = true; break; }
      for (const v of nbrs(g, u)) {
        const kv = key(...v);
        if (!dist.has(kv) || d + 1 < dist.get(kv)) { dist.set(kv, d + 1); prev.set(kv, u); pq.push([d + 1, v]); }
      }
    }
  } else {
    const q = [g.start], seen = new Set(kind === 'bfs' ? [k0] : []);
    while (q.length) {
      const u = kind === 'bfs' ? q.shift() : q.pop(), ku = key(...u);
      if (kind === 'dfs') { if (seen.has(ku)) continue; seen.add(ku); }
      steps.push({ t: 'visit', cell: u });
      if (ku === kEnd) { found = true; break; }
      for (const v of nbrs(g, u)) {
        const kv = key(...v);
        if (seen.has(kv)) continue;
        if (kind === 'bfs') seen.add(kv);
        prev.set(kv, u); q.push(v);
      }
    }
  }
  let path = null;
  if (found) {
    path = [g.end];
    while (key(...path[0]) !== k0) path.unshift(prev.get(key(...path[0])));
  }
  return { steps, path };
}
