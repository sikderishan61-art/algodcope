import { SORTERS } from './algorithms/sorting.js';
import { linear, binary } from './algorithms/searching.js';
import { traverse } from './algorithms/graph.js';
import { INFO } from './info.js';
import { Player } from './components/player.js';
import { showInfo } from './components/infoPanel.js';
import { renderSort, sortText } from './visualizers/sortView.js';
import { renderSearch, searchText } from './visualizers/searchView.js';
import { renderGraph } from './visualizers/graphView.js';

const $ = (id) => document.getElementById(id);
const ALGOS = { sort: ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap'], search: ['linear', 'binary'], graph: ['bfs', 'dfs', 'dijkstra'] };
const S = { view: 'sort', algo: 'bubble', data: [], result: null, grid: { rows: 15, cols: 25, walls: new Set(), start: [7, 3], end: [7, 21] } };
const rand = (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99));
const player = new Player(paint);
player.onState = () => { $('play').textContent = player.playing ? 'Pause' : 'Play'; };

function stats(rows) { $('stats').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(''); }
const op = (t) => { $('op').textContent = t; };

function paint(step, i) {
  const n = player.steps.length; $('progress').value = n ? ((i + 1) / n) * 100 : 0;
  if (S.view === 'sort') {
    renderSort($('viz'), step, S.data);
    stats([['Comparisons', step ? step.cmp : 0], ['Swaps / writes', step ? step.swp : 0], ['Step', `${i + 1} / ${n}`]]);
    op(step ? sortText(step) : 'Press Play or Next Step.');
  } else if (S.view === 'search') {
    renderSearch($('viz'), step, S.data);
    stats([['Operations', step ? step.ops : 0], ['Search range', step && step.hi >= step.lo ? `${step.lo}–${step.hi}` : '—'], ['Step', `${i + 1} / ${n}`]]);
    op(step ? searchText(step, S.target) : n ? 'Press Play or Next Step.' : 'Enter a whole number as the target.');
  } else {
    renderGraph($('viz'), S.grid, player.steps, i, S.result.path);
    const end = n > 0 && i === n - 1;
    stats([['Cells visited', i + 1], ['Path length', end && S.result.path ? S.result.path.length - 1 : '—'], ['Step', `${i + 1} / ${n}`]]);
    op(i < 0 ? 'Edit obstacles, start and destination, then press Play.' : end ? (S.result.path ? 'Path found.' + (S.algo === 'dfs' ? ' (DFS does not guarantee the shortest.)' : '') : 'No path exists.') : `Visiting cell (${step.cell[0]}, ${step.cell[1]})`);
  }
}

function build() {
  if (S.view === 'sort') player.load(SORTERS[S.algo](S.data));
  else if (S.view === 'search') {
    const t = Number($('target').value);
    if ($('target').value.trim() === '' || !Number.isInteger(t)) { S.target = NaN; player.load([]); return; }
    S.target = t; player.load(S.algo === 'binary' ? binary(S.data, t) : linear(S.data, t));
  } else { S.result = traverse(S.algo, S.grid); player.load(S.result.steps); }
}

function newData() {
  if (S.view === 'graph') {
    const g = S.grid; g.walls.clear();
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++)
      if (Math.random() < 0.25 && r + ',' + c !== g.start + '' && r + ',' + c !== g.end + '') g.walls.add(r + ',' + c);
  } else {
    S.data = rand(Number($('size').value));
    if (S.view === 'search' && S.algo === 'binary') S.data.sort((a, b) => a - b);
  }
}

function setView(v) {
  S.view = v; document.body.dataset.view = v; S.algo = ALGOS[v][0];
  document.querySelectorAll('.side button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.view === v)));
  $('algo').innerHTML = ALGOS[v].map((k) => `<option value="${k}">${INFO[k].name}</option>`).join('');
  if (v !== 'graph') newData(); selectAlgo(S.algo);
}
function selectAlgo(k) {
  S.algo = k; $('algo').value = k;
  if (S.view === 'search' && k === 'binary') S.data.sort((a, b) => a - b);
  showInfo($('info'), k); build();
}

document.querySelectorAll('.side button').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
$('algo').addEventListener('change', (e) => selectAlgo(e.target.value));
$('play').addEventListener('click', () => (player.playing ? player.pause() : player.play()));
$('next').addEventListener('click', () => { player.pause(); player.next(); });
$('prev').addEventListener('click', () => { player.pause(); player.prev(); });
$('reset').addEventListener('click', () => player.reset());
$('speed').addEventListener('input', (e) => { player.delay = 800 * Math.pow(0.7, Number(e.target.value) - 1) + 10; });
$('size').addEventListener('input', () => { newData(); build(); });
$('target').addEventListener('input', build);
$('gen').addEventListener('click', () => { newData(); build(); });
$('clear').addEventListener('click', () => { S.grid.walls.clear(); build(); });

// Graph editing: click or drag on the grid, using the selected tool.
let drag = null; // 'add' | 'remove' while painting obstacles
function edit(cell, first) {
  const g = S.grid, r = +cell.dataset.r, c = +cell.dataset.c, k = r + ',' + c, tool = $('tool').value;
  if (tool === 'wall') {
    if (k === g.start + '' || k === g.end + '') return;
    if (first) drag = g.walls.has(k) ? 'remove' : 'add';
    drag === 'add' ? g.walls.add(k) : g.walls.delete(k);
  } else {
    if (k === (tool === 'start' ? g.end : g.start) + '') return;
    g.walls.delete(k); g[tool] = [r, c];
  }
  build();
}
$('viz').addEventListener('mousedown', (e) => { const c = e.target.closest('.cell'); if (S.view === 'graph' && c) { e.preventDefault(); edit(c, true); } });
$('viz').addEventListener('mouseover', (e) => { const c = e.target.closest('.cell'); if (drag && c && $('tool').value === 'wall') edit(c, false); });
document.addEventListener('mouseup', () => { drag = null; });

// Keyboard: Space play/pause, arrows step, R reset (ignored while typing or on a focused control).
document.addEventListener('keydown', (e) => {
  if (['INPUT', 'SELECT', 'BUTTON', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key === ' ') { e.preventDefault(); $('play').click(); }
  else if (e.key === 'ArrowRight') $('next').click();
  else if (e.key === 'ArrowLeft') $('prev').click();
  else if (e.key.toLowerCase() === 'r') $('reset').click();
});

setView('sort');
