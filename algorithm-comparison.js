// Algorithm Race Mode: a self-contained component that compares two sorters on the same array.
// Usage: const race = createRaceMode(element, { left, right, size }); ... race.destroy();
import { SORTERS } from '../algorithms/sorting.js';
import { INFO } from '../info.js';
import { Player } from './player.js';

const CSS = `
.rm{color:var(--ink,#eaf2fc);font:15px/1.5 var(--sans,system-ui,sans-serif);display:grid;gap:16px;min-width:0}
.rm-bar{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:end}
.rm label{display:flex;flex-direction:column;gap:2px;font-size:.8rem;color:var(--muted,#9db6d3)}
.rm select,.rm input,.rm button{font:inherit;color:var(--ink,#eaf2fc)}
.rm select{background:var(--deep,#0b1c35);border:1px solid var(--line2,#456);padding:6px 8px;border-radius:4px}
.rm input{accent-color:var(--chalk,#f4d982)}
.rm button{background:transparent;border:1px solid var(--line2,#456);padding:7px 15px;border-radius:4px;cursor:pointer}
.rm button.rm-main{background:var(--chalk,#f4d982);border-color:var(--chalk,#f4d982);color:#18222f;font-weight:600}
.rm button:disabled{opacity:.4;cursor:default}
.rm :focus-visible{outline:2px solid var(--chalk,#f4d982);outline-offset:3px}
.rm-verdict{margin:0;min-height:1.6em;font:italic 1.1rem var(--serif,Georgia,serif)}
.rm-lanes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.rm-lane{background:var(--deep,#0b1c35);border:1px solid var(--line2,#456);border-radius:6px;padding:14px;transition:border-color .3s}
.rm-lane.rm-win{border-color:var(--mint,#93e3b9);box-shadow:0 0 0 1px var(--mint,#93e3b9)}
.rm-lane h3{display:flex;justify-content:space-between;gap:8px;margin:0;font:400 1.25rem var(--serif,Georgia,serif)}
.rm-lane h3 small{font:.75rem var(--sans,system-ui);color:var(--muted,#9db6d3);align-self:center}
.rm .rm-chart{height:260px;margin:12px 0;padding:8px;gap:2px;box-shadow:none}
.rm .rm-chart .bar{transition:height var(--rm-t,.1s) ease,background-color var(--rm-t,.1s)}
.rm dl{display:grid;grid-template-columns:repeat(3,1fr);margin:0;text-align:center}
.rm dt{font-size:.75rem;color:var(--muted,#9db6d3)}
.rm dd{margin:0;font:1.5rem var(--serif,Georgia,serif);font-variant-numeric:tabular-nums}
@media(max-width:700px){.rm-lanes{grid-template-columns:1fr}.rm .rm-chart{height:180px}}
@media(prefers-reduced-motion:reduce){.rm .rm-chart .bar,.rm-lane{transition:none}}`;

const keys = Object.keys(SORTERS);
const randomArray = (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99));
const ops = (step) => (step ? step.cmp + step.swp : 0);

export function createRaceMode(container, { left = 'bubble', right = 'quick', size = 30 } = {}) {
  if (!document.getElementById('rm-style')) {
    const style = document.createElement('style');
    style.id = 'rm-style'; style.textContent = CSS; document.head.append(style);
  }
  const root = document.createElement('section');
  root.className = 'rm';
  root.setAttribute('aria-label', 'Algorithm race');
  const options = keys.map((k) => `<option value="${k}">${INFO[k].name}</option>`).join('');
  const lane = () => `<article class="rm-lane"><h3><span></span><small></small></h3>
    <div class="viz bars rm-chart" aria-hidden="true"></div>
    <dl><div><dt>Comparisons</dt><dd>0</dd></div><div><dt>Swaps / writes</dt><dd>0</dd></div><div><dt>Operations</dt><dd>0</dd></div></dl></article>`;
  root.innerHTML = `
    <div class="rm-bar">
      <label>Left <select data-side="0">${options}</select></label>
      <label>Right <select data-side="1">${options}</select></label>
      <button type="button" class="rm-main" data-act="start">Start</button>
      <button type="button" data-act="pause">Pause</button>
      <button type="button" data-act="resume">Resume</button>
      <button type="button" data-act="reset">Reset</button>
      <button type="button" data-act="shuffle">New data</button>
      <label>Speed <input type="range" min="1" max="10" value="6"></label>
    </div>
    <p class="rm-verdict" role="status"></p>
    <div class="rm-lanes">${lane()}${lane()}</div>`;
  container.append(root);

  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const picks = [left, right].map((k) => (SORTERS[k] ? k : keys[0]));
  const lanes = $$('.rm-lane');
  const verdict = $('.rm-verdict');
  let data = randomArray(size);
  let runs = [];

  // Bars are created once per data set and then updated, so height changes can animate.
  function buildBars() {
    lanes.forEach((el) => el.querySelector('.rm-chart').replaceChildren(
      ...data.map(() => Object.assign(document.createElement('div'), { className: 'bar' }))));
  }

  function paint(_, i) {
    const max = Math.max(1, ...data);
    const totals = runs.map((r) => ops(r.at(-1)));
    const current = runs.map((r) => (i < 0 ? null : r[Math.min(i, r.length - 1)]));
    // The verdict is certain once the shorter run has finished.
    const decided = current.some((s) => s?.t === 'done') && (totals[0] !== totals[1] || current.every((s) => s?.t === 'done'));
    const winner = totals[0] === totals[1] ? -1 : totals[0] < totals[1] ? 0 : 1;

    lanes.forEach((el, k) => {
      const step = current[k];
      const done = step?.t === 'done';
      [...el.querySelector('.rm-chart').children].forEach((bar, j) => {
        bar.style.height = `${((step ? step.a[j] : data[j]) / max) * 100}%`;
        bar.className = `bar ${done ? 'done' : step?.idx.includes(j) ? step.t : ''}`;
      });
      el.querySelector('h3 span').textContent = INFO[picks[k]].name;
      el.querySelector('h3 small').textContent = done ? 'Finished' : step ? 'Running' : 'Ready';
      el.classList.toggle('rm-win', decided && winner === k);
      [step?.cmp ?? 0, step?.swp ?? 0, ops(step)].forEach((v, n) => { el.querySelectorAll('dd')[n].textContent = v; });
    });

    const text = !decided ? (i < 0 ? 'Choose two algorithms and press Start.' : 'Racing…')
      : winner < 0 ? `Tie: both used ${totals[0]} operations.`
      : `${INFO[picks[winner]].name} needed fewer operations: ${totals[winner]} against ${totals[1 - winner]}.`;
    if (verdict.textContent !== text) verdict.textContent = text;
  }

  const player = new Player(paint);

  function buttons() {
    const { playing, i, steps } = player;
    const finished = i >= steps.length - 1;
    $('[data-act=start]').disabled = playing || (i >= 0 && !finished);
    $('[data-act=pause]').disabled = !playing;
    $('[data-act=resume]').disabled = playing || i < 0 || finished;
    $('[data-act=reset]').disabled = !playing && i < 0;
  }
  player.onState = buttons;

  function load() {
    runs = picks.map((k) => SORTERS[k](data));
    const length = Math.max(...runs.map((r) => r.length));
    player.load(Array.from({ length }, (_, i) => i));
    buttons();
  }

  const speed = $('input[type=range]');
  function setSpeed() {
    player.delay = 800 * 0.7 ** (Number(speed.value) - 1) + 10;
    root.style.setProperty('--rm-t', `${Math.min(player.delay, 200)}ms`);
  }

  const actions = {
    start: () => player.play(), // Player restarts from the beginning after a finished race
    pause: () => player.pause(),
    resume: () => player.play(),
    reset: () => { player.reset(); buttons(); },
    shuffle: () => { data = randomArray(size); buildBars(); load(); },
  };

  root.addEventListener('click', (e) => actions[e.target.closest('[data-act]')?.dataset.act]?.());
  $$('select').forEach((select) => {
    select.value = picks[select.dataset.side];
    select.addEventListener('change', () => { picks[select.dataset.side] = select.value; load(); });
  });
  speed.addEventListener('input', setSpeed);

  setSpeed();
  buildBars();
  load();

  return {
    ...actions,
    destroy() { player.onState = null; player.pause(); root.remove(); },
  };
}
