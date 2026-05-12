const UI = (() => {
  const MODE_COLORS = {
    work:       { accent: '#e53e3e', bg: '#2d1b1b', label: '工作' },
    shortBreak: { accent: '#38a169', bg: '#1b2d1f', label: '短休息' },
    longBreak:  { accent: '#3182ce', bg: '#1b2333', label: '长休息' },
  };

  let els = {};

  function init() {
    els = {
      timerText:    document.getElementById('timer-text'),
      modeLabel:    document.getElementById('mode-label'),
      startBtn:     document.getElementById('btn-start'),
      resetBtn:     document.getElementById('btn-reset'),
      modeBtns:     document.querySelectorAll('[data-mode]'),
      pomodoroDots: document.querySelectorAll('.dot'),
    };
  }

  function formatTime(seconds) {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateTimer(remaining) {
    const t = formatTime(remaining);
    if (els.timerText) els.timerText.textContent = t;
    document.title = `${t} — 番茄钟`;
  }

  function updateMode(mode) {
    const { accent, label } = MODE_COLORS[mode] || MODE_COLORS.work;
    if (els.modeLabel) els.modeLabel.textContent = label;
    els.modeBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    document.documentElement.style.setProperty('--accent', accent);
    return accent;
  }

  function updateStartBtn(state) {
    if (!els.startBtn) return;
    els.startBtn.textContent = state === 'running' ? '暂停' : '开始';
    els.startBtn.classList.toggle('paused', state === 'running');
  }

  function updatePomodoroDots(count) {
    els.pomodoroDots.forEach((dot, i) => {
      dot.classList.toggle('filled', i < (count % 4));
      dot.classList.toggle('long-break', count > 0 && count % 4 === 0 && i < 4);
    });
  }

  function flashComplete(mode) {
    const { accent } = MODE_COLORS[mode] || MODE_COLORS.work;
    document.body.style.transition = 'background 0.3s';
    document.body.style.background = accent + '33';
    setTimeout(() => { document.body.style.background = ''; }, 600);
  }

  return { init, updateTimer, updateMode, updateStartBtn, updatePomodoroDots, flashComplete };
})();
