import { INFO } from '../info.js';
/** Renders the learning panel (static trusted content from info.js). */
export function showInfo(el, key) {
  const d = INFO[key], [best, avg, worst, space] = d.c;
  el.innerHTML = `<h2>${d.name}</h2><p>${d.explain}</p><h3>How it works</h3><ol>${d.how.map((s) => `<li>${s}</li>`).join('')}</ol>
  <h3>Pseudocode</h3><pre><code>${d.pseudo}</code></pre><h3>Complexity</h3>
  <table><tr><th>Best</th><td>${best}</td></tr><tr><th>Average</th><td>${avg}</td></tr><tr><th>Worst</th><td>${worst}</td></tr><tr><th>Space</th><td>${space}</td></tr></table>
  <h3>Real-world use</h3><p>${d.uses}</p>`;
}
