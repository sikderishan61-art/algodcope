/** Replays recorded steps. A single timer id guarantees animation loops never overlap. */
export class Player {
  constructor(onStep) { this.onStep = onStep; this.steps = []; this.i = -1; this.t = null; this.delay = 150; this.onState = null; }
  get playing() { return this.t !== null; }
  load(steps) { this.pause(); this.steps = steps; this.goto(-1); }
  goto(i) { this.i = Math.max(-1, Math.min(i, this.steps.length - 1)); this.onStep(this.steps[this.i] || null, this.i); }
  next() { this.goto(this.i + 1); }
  prev() { this.goto(this.i - 1); }
  reset() { this.pause(); this.goto(-1); }
  pause() { clearTimeout(this.t); this.t = null; this.onState && this.onState(); }
  play() {
    if (this.t !== null || !this.steps.length) return;
    if (this.i >= this.steps.length - 1) this.goto(-1);
    const tick = () => {
      if (this.i >= this.steps.length - 1) { this.t = null; this.onState && this.onState(); return; }
      this.next(); this.t = setTimeout(tick, this.delay);
    };
    this.t = setTimeout(tick, 0); this.onState && this.onState();
  }
}
