# AlgoScope

An interactive algorithm visualizer for learning computer science. Watch sorting, searching and graph algorithms run step by step, with explanations, pseudocode and complexity for each. Pure HTML, CSS and vanilla JavaScript. No backend, API key or dependencies.

## Features
- **Sorting:** Bubble, Selection, Insertion, Merge, Quick, Heap, with animated bars, comparison/swap counters and progress
- **Searching:** Linear and Binary, with current position, shrinking search range, found element and operation count
- **Graph:** BFS, DFS and Dijkstra on a 15x25 grid; click or drag to draw obstacles, move start and destination
- **Controls:** Play, Pause, Reset, Next, Previous (all algorithms), speed, random data, array size
- **Learning panel:** explanation, how it works, pseudocode, best/average/worst/space complexity, real-world use
- Dark navy responsive UI; keyboard shortcuts (Space, ←, →, R)

## Screenshots
Add your own after running the app: `![Sorting](src/assets/sorting.png)`, `![Pathfinding](src/assets/graph.png)`.

## Installation and usage
Requires Node.js 18+ (only used for the tiny static server and tests).
```bash
npm start        # open http://127.0.0.1:8080
```
Opening `index.html` directly will not work because browsers block ES modules on `file://`; any static server (`python3 -m http.server`) also works.

## Testing
```bash
npm test         # Node built-in test runner
```
Covers all sorters (empty, single, duplicates, sorted, reversed, random; input not mutated), both searches, and BFS/DFS/Dijkstra (valid paths, shortest paths, unreachable targets).

## Complexity reference
| Algorithm | Best | Average | Worst | Space |
|---|---|---|---|---|
| Bubble | O(n) | O(n²) | O(n²) | O(1) |
| Selection | O(n²) | O(n²) | O(n²) | O(1) |
| Insertion | O(n) | O(n²) | O(n²) | O(1) |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) |
| Linear search | O(1) | O(n) | O(n) | O(1) |
| Binary search | O(1) | O(log n) | O(log n) | O(1) |
| BFS / DFS | O(1) | O(V+E) | O(V+E) | O(V) |
| Dijkstra | O(E log V) | O(E log V) | O(E log V) | O(V) |

## Architecture
```
index.html            page shell
server.js             dependency-free static server
src/js/algorithms/    pure algorithms that record steps (no DOM)
src/js/visualizers/   render one step to the DOM
src/js/components/    Player (single-timer playback), info panel
src/js/info.js        learning content
src/js/app.js         wiring: views, controls, events
tests/                node:test suites
```
Algorithms run to completion first and record snapshots; the `Player` only replays them, which makes Previous Step trivial and prevents overlapping animation loops.

## Contributing
Fork, add an algorithm as a pure function returning steps in `algorithms/`, register it in `app.js` and `info.js`, add tests, run `npm test`, open a pull request.

## License
MIT. See `LICENSE`.
