From ac945daabda6fd2c9ed425434db12bbb094d7517 Mon Sep 17 00:00:00 2001
From: ishan <sikderishan61@gmail.com>
Date: Mon, 21 Dec 2026 02:30:49 +0000
Subject: [PATCH] feat: add algorithm race mode

---
 README.md                      |  1 +
 index.html                     |  2 ++
 src/css/style.css              |  7 ++++++-
 src/js/app.js                  | 16 ++++++++++++++--
 src/js/visualizers/raceView.js | 24 ++++++++++++++++++++++++
 tests/algorithms.test.js       |  7 +++++++
 6 files changed, 54 insertions(+), 3 deletions(-)
 create mode 100644 src/js/visualizers/raceView.js

diff --git a/README.md b/README.md
index 3fbf029..7d15207 100644
--- a/README.md
+++ b/README.md
@@ -4,6 +4,7 @@ An interactive algorithm visualizer for learning computer science. Watch sorting
 
 ## Features
 - **Sorting:** Bubble, Selection, Insertion, Merge, Quick, Heap, with animated bars, comparison/swap counters and progress
+- **Race mode:** run two sorting algorithms side by side on the same data; the one needing fewer steps (comparisons and swaps/writes) wins
 - **Searching:** Linear and Binary, with current position, shrinking search range, found element and operation count
 - **Graph:** BFS, DFS and Dijkstra on a 15x25 grid; click or drag to draw obstacles, move start and destination
 - **Controls:** Play, Pause, Reset, Next, Previous (all algorithms), speed, random data, array size
diff --git a/index.html b/index.html
index 0d8babb..e1c11b1 100644
--- a/index.html
+++ b/index.html
@@ -13,12 +13,14 @@
     <button data-view="sort" aria-current="true">Sorting</button>
     <button data-view="search" aria-current="false">Searching</button>
     <button data-view="graph" aria-current="false">Pathfinding</button>
+    <button data-view="race" aria-current="false">Race</button>
   </nav>
 </header>
 <div class="wrap">
 <main>
   <section class="tools" role="toolbar" aria-label="Controls">
     <label>Algorithm <select id="algo"></select></label>
+    <label class="only-race">Versus <select id="algoB"></select></label>
     <span class="btns"><button id="play" class="primary">Play</button><button id="prev">Back</button><button id="next">Step</button><button id="reset">Reset</button></span>
     <label>Speed <input id="speed" type="range" min="1" max="10" value="6"></label>
     <label class="only-data">Items <input id="size" type="range" min="5" max="60" value="30"></label>
diff --git a/src/css/style.css b/src/css/style.css
index c88d502..b35736a 100644
--- a/src/css/style.css
+++ b/src/css/style.css
@@ -30,7 +30,7 @@ select,input[type=number]{padding:5px 2px;border:0;border-bottom:1px solid var(-
 select option{background:var(--deep)}
 input[type=number]{width:86px}input[type=range]{accent-color:var(--chalk);width:120px}
 :is(button,select,input):focus-visible{outline:2px solid var(--chalk);outline-offset:3px}
-body:not([data-view=graph]) .only-graph,body:not([data-view=search]) .only-search,body[data-view=graph] .only-data{display:none}
+body:not([data-view=graph]) .only-graph,body:not([data-view=search]) .only-search,body[data-view=graph] .only-data,body:not([data-view=race]) .only-race{display:none}
 #op{min-height:1.7em;margin:4px 0 10px;font:italic 1.08rem var(--serif)}
 .viz{height:390px;background:rgba(8,20,40,.62);border:1px solid var(--line2);box-shadow:0 0 0 5px rgba(16,41,74,.9),0 0 0 6px var(--line2);padding:16px;margin:6px 6px 0}
 .bars{display:flex;align-items:flex-end;gap:3px}
@@ -68,4 +68,9 @@ dt{color:var(--muted);font-size:.78rem}dd{margin:0;font:400 1.7rem/1.2 var(--ser
 .info table{width:100%;border-collapse:collapse}.info th,.info td{padding:5px 0;border-bottom:1px dotted var(--line2);text-align:left}
 .info th{color:var(--muted);font-weight:400}.info td{text-align:right;font:1.05rem var(--serif)}
 @media(max-width:1000px){.wrap{grid-template-columns:1fr}.info{position:static;max-height:none;min-height:0;border-left:0;border-top:1px solid var(--line2)}main{padding:20px 16px}.top{padding:16px 16px 0}.viz{height:320px}}
+/* Race mode: two bar charts side by side. */
+.viz.race{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;height:auto;margin:0;padding:0;background:none;border:0;box-shadow:none}
+.lane h2{margin:0 6px;font:400 1.2rem var(--serif)}.lane p{margin:0 6px 4px;color:var(--muted);font-size:.8rem}
+.race .bar span{display:none}
+@media(max-width:700px){.viz.race{grid-template-columns:1fr}.side{flex-wrap:wrap}}
 @media(prefers-reduced-motion:reduce){.bar{transition:none}}
diff --git a/src/js/app.js b/src/js/app.js
index f96b576..1ae13d3 100644
--- a/src/js/app.js
+++ b/src/js/app.js
@@ -7,10 +7,12 @@ import { showInfo } from './components/infoPanel.js';
 import { renderSort, sortText } from './visualizers/sortView.js';
 import { renderSearch, searchText } from './visualizers/searchView.js';
 import { renderGraph } from './visualizers/graphView.js';
+import { raceFrames, renderRace, raceText } from './visualizers/raceView.js';
 
 const $ = (id) => document.getElementById(id);
 const ALGOS = { sort: ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap'], search: ['linear', 'binary'], graph: ['bfs', 'dfs', 'dijkstra'] };
-const S = { view: 'sort', algo: 'bubble', data: [], result: null, grid: { rows: 15, cols: 25, walls: new Set(), start: [7, 3], end: [7, 21] } };
+ALGOS.race = ALGOS.sort;
+const S = { view: 'sort', algo: 'bubble', algoB: 'quick', data: [], result: null, grid: { rows: 15, cols: 25, walls: new Set(), start: [7, 3], end: [7, 21] } };
 const rand = (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99));
 const player = new Player(paint);
 player.onState = () => { $('play').textContent = player.playing ? 'Pause' : 'Play'; };
@@ -24,6 +26,11 @@ function paint(step, i) {
     renderSort($('viz'), step, S.data);
     stats([['Comparisons', step ? step.cmp : 0], ['Swaps / writes', step ? step.swp : 0], ['Step', `${i + 1} / ${n}`]]);
     op(step ? sortText(step) : 'Press Play or Next Step.');
+  } else if (S.view === 'race') {
+    const names = [INFO[S.algo].name, INFO[S.algoB].name];
+    renderRace($('viz'), step, S.data, names);
+    stats([['Items', S.data.length], ['Step', `${i + 1} / ${n}`]]);
+    op(raceText(i, S.lengths, names));
   } else if (S.view === 'search') {
     renderSearch($('viz'), step, S.data);
     stats([['Operations', step ? step.ops : 0], ['Search range', step && step.hi >= step.lo ? `${step.lo}–${step.hi}` : '—'], ['Step', `${i + 1} / ${n}`]]);
@@ -38,7 +45,10 @@ function paint(step, i) {
 
 function build() {
   if (S.view === 'sort') player.load(SORTERS[S.algo](S.data));
-  else if (S.view === 'search') {
+  else if (S.view === 'race') {
+    const a = SORTERS[S.algo](S.data), b = SORTERS[S.algoB](S.data);
+    S.lengths = [a.length, b.length]; player.load(raceFrames(a, b));
+  } else if (S.view === 'search') {
     const t = Number($('target').value);
     if ($('target').value.trim() === '' || !Number.isInteger(t)) { S.target = NaN; player.load([]); return; }
     S.target = t; player.load(S.algo === 'binary' ? binary(S.data, t) : linear(S.data, t));
@@ -60,6 +70,7 @@ function setView(v) {
   S.view = v; document.body.dataset.view = v; S.algo = ALGOS[v][0];
   document.querySelectorAll('.side button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.view === v)));
   $('algo').innerHTML = ALGOS[v].map((k) => `<option value="${k}">${INFO[k].name}</option>`).join('');
+  if (v === 'race') { $('algoB').innerHTML = $('algo').innerHTML; $('algoB').value = S.algoB; }
   if (v !== 'graph') newData(); selectAlgo(S.algo);
 }
 function selectAlgo(k) {
@@ -70,6 +81,7 @@ function selectAlgo(k) {
 
 document.querySelectorAll('.side button').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
 $('algo').addEventListener('change', (e) => selectAlgo(e.target.value));
+$('algoB').addEventListener('change', (e) => { S.algoB = e.target.value; build(); });
 $('play').addEventListener('click', () => (player.playing ? player.pause() : player.play()));
 $('next').addEventListener('click', () => { player.pause(); player.next(); });
 $('prev').addEventListener('click', () => { player.pause(); player.prev(); });
diff --git a/src/js/visualizers/raceView.js b/src/js/visualizers/raceView.js
new file mode 100644
index 0000000..d175927
--- /dev/null
+++ b/src/js/visualizers/raceView.js
@@ -0,0 +1,24 @@
+import { renderSort } from './sortView.js';
+
+/** Pairs two step lists frame by frame; the shorter one holds its final step. */
+export const raceFrames = (a, b) => Array.from({ length: Math.max(a.length, b.length) },
+  (_, i) => [a[Math.min(i, a.length - 1)], b[Math.min(i, b.length - 1)]]);
+
+export function renderRace(el, frame, data, names) {
+  el.className = 'viz race';
+  el.innerHTML = names.map((name, k) => {
+    const s = frame && frame[k];
+    return `<section class="lane"><h2>${name}${s && s.t === 'done' ? ' ✓' : ''}</h2>
+      <p>${s ? s.cmp : 0} comparisons, ${s ? s.swp : 0} swaps / writes</p><div></div></section>`;
+  }).join('');
+  el.querySelectorAll('.lane > div').forEach((d, k) => renderSort(d, frame && frame[k], data));
+}
+
+/** Winner = the algorithm that needs fewer recorded steps (not wall-clock time). */
+export function raceText(i, lengths, names) {
+  if (i < 0) return 'Pick two algorithms, then press Play.';
+  const [a, b] = lengths, first = a < b ? 0 : 1;
+  if (i < Math.min(a, b) - 1) return 'Racing…';
+  if (a === b) return `Tie: both finished in ${a} steps.`;
+  return `${names[first]} wins with ${lengths[first]} steps against ${lengths[1 - first]}.`;
+}
diff --git a/tests/algorithms.test.js b/tests/algorithms.test.js
index abbfbea..069d2be 100644
--- a/tests/algorithms.test.js
+++ b/tests/algorithms.test.js
@@ -3,6 +3,7 @@ import assert from 'node:assert/strict';
 import { SORTERS, sortedResult } from '../src/js/algorithms/sorting.js';
 import { linear, binary, outcome } from '../src/js/algorithms/searching.js';
 import { traverse } from '../src/js/algorithms/graph.js';
+import { raceFrames, raceText } from '../src/js/visualizers/raceView.js';
 
 const asc = (a) => a.slice().sort((x, y) => x - y);
 const cases = { empty: [], single: [7], duplicates: [3, 1, 3, 2, 1, 3], sorted: [1, 2, 3, 4, 5], reversed: [9, 7, 5, 3, 1],
@@ -65,3 +66,9 @@ test('bfs and dijkstra agree on random grids', () => {
     assert.equal(a && a.length, b && b.length);
   }
 });
+
+test('race frames hold the finished side and name the winner', () => {
+  assert.deepEqual(raceFrames([1, 2], [3, 4, 5]), [[1, 3], [2, 4], [2, 5]]);
+  assert.equal(raceText(1, [2, 3], ['A', 'B']), 'A wins with 2 steps against 3.');
+  assert.equal(raceText(2, [3, 3], ['A', 'B']), 'Tie: both finished in 3 steps.');
+});
-- 
2.43.0
