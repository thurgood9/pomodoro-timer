const AudioEngine = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) ctx = new AudioContext();
    return ctx;
  }

  function playTones(tones) {
    const c = getCtx();
    tones.forEach(({ freq, type = 'sine', delay = 0, duration = 0.3, volume = 0.4 }) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain);
      gain.connect(c.destination);
      osc.frequency.value = freq;
      osc.type = type;
      const t = c.currentTime + delay;
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.start(t);
      osc.stop(t + duration + 0.05);
    });
  }

  return {
    playWorkComplete() {
      playTones([
        { freq: 523.25, delay: 0,    duration: 0.25 },
        { freq: 659.25, delay: 0.18, duration: 0.25 },
        { freq: 783.99, delay: 0.36, duration: 0.4  },
      ]);
    },

    playBreakComplete() {
      playTones([
        { freq: 392,    type: 'triangle', delay: 0,    duration: 0.4, volume: 0.3 },
        { freq: 349.23, type: 'triangle', delay: 0.28, duration: 0.5, volume: 0.3 },
      ]);
    },

    playClick() {
      playTones([{ freq: 800, type: 'square', delay: 0, duration: 0.05, volume: 0.1 }]);
    },
  };
})();
