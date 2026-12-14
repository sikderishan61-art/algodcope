import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SORTERS, sortedResult } from '../src/js/algorithms/sorting.js';
import { linear, binary, outcome } from '../src/js/algorithms/searching.js';
import { traverse } from '../src/js/algorithms/graph.js';

const asc = (a) => a.slice().sort((x, y) => x - y);
const cases = { empty: [], single: [7], duplicates: [3, 1, 3, 2, 1, 3], sorted: [1, 2, 3, 4, 5], reversed: [9, 7, 5, 3, 1],
  random: Array.from({ length: 50 }, (_, i) => (i * 37 + 11) % 41) };

for (const [name, fn] of Object.entries(SORTERS)) for (const [cn, input] of Object.entries(cases))
  test(`${name} sorts ${cn}`, () => {
    const copy = input.slice(), steps = fn(input);
    assert.deepEqual(sortedResult(steps), asc(input));
    assert.deepEqual(input, copy, 'input must not be mutated');
    assert.equal(steps.at(-1).t, 'done');
    assert.ok(steps.every((s) => s.a.length === input.length));
  });

test('linear search', () => {
  assert.equal(outcome(linear([4, 2, 9], 9)), 2);
  assert.equal(outcome(linear([4, 2, 9], 5)), -1);
  assert.equal(outcome(linear([], 1)), -1);
  assert.equal(outcome(linear([5], 5)), 0);
  assert.equal(linear([4, 2, 9], 9).at(-1).ops, 3);
});
test('binary search', () => {
  const a = [1, 3, 5, 7, 9, 11];
  a.forEach((v, i) => assert.equal(outcome(binary(a, v)), i));
  assert.equal(outcome(binary(a, 4)), -1);
  assert.equal(outcome(binary([], 4)), -1);
  assert.equal(outcome(binary([2], 2)), 0);
  const d = [1, 2, 2, 2, 3];
  assert.equal(d[outcome(binary(d, 2))], 2);
  assert.ok(binary(Array.from({ length: 1024 }, (_, i) => i), 1023).length <= 11);
});

const grid = (walls = [], rows = 5, cols = 5, start = [0, 0], end = [4, 4]) => ({ rows, cols, walls: new Set(walls), start, end });
const validPath = (g, p) => p.every(([r, c], i) => !g.walls.has(r + ',' + c) && (i === 0 || Math.abs(r - p[i - 1][0]) + Math.abs(c - p[i - 1][1]) === 1));

for (const kind of ['bfs', 'dfs', 'dijkstra']) {
  test(`${kind} finds a valid path`, () => {
    const g = grid(['1,0', '1,1', '1,2', '1,3']);
    const { path } = traverse(kind, g);
    assert.ok(path && validPath(g, path));
    assert.deepEqual(path[0], [0, 0]); assert.deepEqual(path.at(-1), [4, 4]);
  });
  test(`${kind} reports unreachable`, () => {
    assert.equal(traverse(kind, grid(['3,4', '4,3'])).path, null);
  });
}
for (const kind of ['bfs', 'dijkstra']) {
  test(`${kind} path is shortest`, () => {
    assert.equal(traverse(kind, grid()).path.length - 1, 8);
    assert.equal(traverse(kind, grid(['1,0', '1,1', '1,2', '1,3'])).path.length - 1, 8 + 0);
    const g = grid(['0,1', '1,1', '2,1', '3,1'], 5, 3, [0, 0], [0, 2]); // must detour via row 4
    assert.equal(traverse(kind, g).path.length - 1, 10);
  });
}
test('bfs and dijkstra agree on random grids', () => {
  for (let s = 1; s <= 20; s++) {
    const walls = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (((r * 7 + c * 13 + s * 5) % 10) < 3 && r + c > 0 && r + c < 14) walls.push(r + ',' + c);
    const g = grid(walls, 8, 8, [0, 0], [7, 7]);
    const a = traverse('bfs', g).path, b = traverse('dijkstra', g).path;
    assert.equal(a && a.length, b && b.length);
  }
});
