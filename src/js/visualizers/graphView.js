export function renderGraph(el, g, steps, i, path) {
  const visited = new Set(); steps.slice(0, i + 1).forEach((s) => visited.add(s.cell + ''));
  const cur = i >= 0 && steps[i] ? steps[i].cell + '' : '', onPath = new Set(i === steps.length - 1 && path ? path.map((c) => c + '') : []);
  let html = '';
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    const k = r + ',' + c;
    const cls = k === g.start + '' ? 'start' : k === g.end + '' ? 'end' : g.walls.has(k) ? 'wall' : onPath.has(k) ? 'path' : k === cur ? 'cur' : visited.has(k) ? 'seen' : '';
    html += `<div class="cell ${cls}" data-r="${r}" data-c="${c}"></div>`;
  }
  el.className = 'viz grid'; el.style.setProperty('--cols', g.cols); el.innerHTML = html;
}
