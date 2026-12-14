export function renderSort(el, step, data) {
  const a = step ? step.a : data, mx = Math.max(1, ...a), done = step && step.t === 'done';
  el.className = 'viz bars';
  el.innerHTML = a.map((v, i) => `<div class="bar ${done ? 'done' : step && step.idx.includes(i) ? step.t : ''}" style="height:${(v / mx) * 100}%"><span>${a.length <= 25 ? v : ''}</span></div>`).join('');
}
export const sortText = (s) => s.t === 'done' ? 'Sorted!' : s.t === 'compare' ? `Comparing positions ${s.idx[0]} and ${s.idx[1]}`
  : s.idx.length > 1 ? `Swapping positions ${s.idx[0]} and ${s.idx[1]}` : `Writing a value to position ${s.idx[0]}`;
