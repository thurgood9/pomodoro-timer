class PreciseTimer {
  constructor() {
    this.state = 'idle';
    this.mode = 'work';
    this._durations = { work: 25, shortBreak: 5, longBreak: 15 };
    this.total = this._durations.work * 60;
    this.remaining = this.total;
    this._handle = null;
    this._expected = 0;

    this.onTick = null;
    this.onComplete = null;
    this.onStateChange = null;
  }

  applySettings(settings) {
    this._durations.work = settings.workDuration;
    this._durations.shortBreak = settings.shortBreakDuration;
    this._durations.longBreak = settings.longBreakDuration;
    if (this.state === 'idle') {
      this.total = this._durations[this.mode] * 60;
      this.remaining = this.total;
      this._fire(this.onTick, this._tickPayload());
    }
  }

  setMode(mode) {
    this._stop();
    this.mode = mode;
    this.total = this._durations[mode] * 60;
    this.remaining = this.total;
    this.state = 'idle';
    this._fire(this.onTick, this._tickPayload());
    this._fire(this.onStateChange, this.getSnapshot());
  }

  start() {
    if (this.state === 'running') return;
    this.state = 'running';
    this._expected = Date.now() + 1000;
    this._handle = setTimeout(this._tick.bind(this), 1000);
    this._fire(this.onStateChange, this.getSnapshot());
  }

  pause() {
    if (this.state !== 'running') return;
    this._stop();
    this.state = 'paused';
    this._fire(this.onStateChange, this.getSnapshot());
  }

  toggle() {
    if (this.state === 'running') this.pause();
    else this.start();
  }

  reset() {
    this._stop();
    this.remaining = this.total;
    this.state = 'idle';
    this._fire(this.onTick, this._tickPayload());
    this._fire(this.onStateChange, this.getSnapshot());
  }

  getSnapshot() {
    return { state: this.state, mode: this.mode, remaining: this.remaining, total: this.total };
  }

  _tickPayload() {
    return { remaining: this.remaining, total: this.total, mode: this.mode };
  }

  _fire(cb, payload) {
    if (cb) cb(payload);
  }

  _tick() {
    const drift = Date.now() - this._expected;
    this.remaining = Math.max(0, this.remaining - 1);
    this._fire(this.onTick, this._tickPayload());

    if (this.remaining === 0) {
      this._stop();
      this.state = 'idle';
      this._fire(this.onStateChange, this.getSnapshot());
      this._fire(this.onComplete, { mode: this.mode });
      return;
    }

    this._expected += 1000;
    this._handle = setTimeout(this._tick.bind(this), Math.max(0, 1000 - drift));
  }

  _stop() {
    if (this._handle) {
      clearTimeout(this._handle);
      this._handle = null;
    }
  }
}

module.exports = PreciseTimer;
