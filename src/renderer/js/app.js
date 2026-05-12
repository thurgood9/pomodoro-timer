let pomodoroCount = 0;
let settings = {};

async function init() {
  UI.init();
  ProgressRing.init(document.getElementById('ring-progress'));

  const [loadedSettings, snap] = await Promise.all([
    window.pomodoroAPI.getSettings(),
    window.pomodoroAPI.getSnapshot(),
  ]);
  settings = loadedSettings;

  const accent = UI.updateMode(snap.mode);
  ProgressRing.setColor(accent);
  UI.updateTimer(snap.remaining);
  ProgressRing.update(snap.remaining, snap.total);
  UI.updateStartBtn(snap.state);
  UI.updatePomodoroDots(pomodoroCount);

  bindEvents();
  bindIPCEvents();
}

function scheduleNext(nextMode, autoFlag) {
  setTimeout(() => {
    window.pomodoroAPI.setMode(nextMode);
    if (autoFlag) setTimeout(() => window.pomodoroAPI.startTimer(), 300);
  }, 800);
}

function bindEvents() {
  document.getElementById('btn-start').addEventListener('click', () => {
    if (settings.soundEnabled) AudioEngine.playClick();
    window.pomodoroAPI.toggleTimer();
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    window.pomodoroAPI.resetTimer();
  });

  document.querySelectorAll('[data-mode]').forEach(btn => {
    btn.addEventListener('click', () => window.pomodoroAPI.setMode(btn.dataset.mode));
  });

  document.getElementById('btn-settings').addEventListener('click', () => window.pomodoroAPI.openSettings());
  document.getElementById('btn-minimize').addEventListener('click', () => window.pomodoroAPI.minimize());
  document.getElementById('btn-close').addEventListener('click', () => window.pomodoroAPI.closeWindow());
}

function bindIPCEvents() {
  const CHANNELS = ['timer:tick', 'timer:complete', 'timer:stateChange', 'settings:updated'];

  window.pomodoroAPI.onTick(({ remaining, total }) => {
    UI.updateTimer(remaining);
    ProgressRing.update(remaining, total);
  });

  window.pomodoroAPI.onStateChange(({ state, mode, remaining, total }) => {
    UI.updateStartBtn(state);
    const accent = UI.updateMode(mode);
    ProgressRing.setColor(accent);
    UI.updateTimer(remaining);
    ProgressRing.update(remaining, total);
  });

  window.pomodoroAPI.onComplete(({ mode }) => {
    UI.flashComplete(mode);
    if (settings.soundEnabled) {
      if (mode === 'work') AudioEngine.playWorkComplete();
      else AudioEngine.playBreakComplete();
    }

    if (mode === 'work') {
      pomodoroCount++;
      UI.updatePomodoroDots(pomodoroCount);
      const nextMode = pomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
      scheduleNext(nextMode, settings.autoStartBreaks);
    } else {
      scheduleNext('work', settings.autoStartPomodoros);
    }
  });

  window.pomodoroAPI.onSettingsUpdate((newSettings) => {
    settings = newSettings;
  });

  window.addEventListener('beforeunload', () => {
    CHANNELS.forEach(ch => window.pomodoroAPI.removeAllListeners(ch));
  });
}

document.addEventListener('DOMContentLoaded', init);
