export function renderSearch(el, step, data) {
  el.className = 'viz cells';
  el.innerHTML = data.map((v, i) => {
    const out = step && (i < step.lo || i > step.hi), cur = step && step.idx.includes(i);
    return `<div class="cellv ${out ? 'out' : ''} ${cur ? (step.t === 'found' ? 'found' : 'cur') : ''}"><b>${v}</b><small>${i}</small></div>`;
  }).join('');
}
export const searchText = (s, target) => s.t === 'found' ? `Found ${target} at position ${s.idx[0]}.`
  : s.t === 'miss' ? `${target} is not in the list.` : `Checking position ${s.idx[0]} (value ${s.v}) within range ${s.lo}–${s.hi}`;
