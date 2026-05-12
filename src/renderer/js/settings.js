const api = window.pomodoroAPI;
let settings = {};

const TOGGLE_IDS = ['autoStartBreaks', 'autoStartPomodoros', 'soundEnabled', 'notificationsEnabled'];

const els = {
  workDuration:       document.getElementById('workDuration'),
  shortBreakDuration: document.getElementById('shortBreakDuration'),
  longBreakDuration:  document.getElementById('longBreakDuration'),
  toggles: Object.fromEntries(
    TOGGLE_IDS.map(id => [id, document.getElementById(`toggle-${id}`)])
  ),
};

async function loadSettings() {
  settings = await api.getSettings();
  els.workDuration.value       = settings.workDuration;
  els.shortBreakDuration.value = settings.shortBreakDuration;
  els.longBreakDuration.value  = settings.longBreakDuration;
  TOGGLE_IDS.forEach(id => {
    if (settings[id]) els.toggles[id].classList.add('on');
  });
}

function readDuration(el, fallback) {
  return Math.max(1, parseInt(el.value) || fallback);
}

document.getElementById('btn-save').addEventListener('click', async () => {
  const data = {
    ...settings,
    workDuration:         readDuration(els.workDuration, 25),
    shortBreakDuration:   readDuration(els.shortBreakDuration, 5),
    longBreakDuration:    readDuration(els.longBreakDuration, 15),
    autoStartBreaks:      els.toggles.autoStartBreaks.classList.contains('on'),
    autoStartPomodoros:   els.toggles.autoStartPomodoros.classList.contains('on'),
    soundEnabled:         els.toggles.soundEnabled.classList.contains('on'),
    notificationsEnabled: els.toggles.notificationsEnabled.classList.contains('on'),
  };
  await api.saveSettings(data);
  api.closeSettings();
});

document.getElementById('btn-cancel').addEventListener('click', () => api.closeSettings());
document.getElementById('btn-close-settings').addEventListener('click', () => api.closeSettings());

TOGGLE_IDS.forEach(id => {
  els.toggles[id].addEventListener('click', () => els.toggles[id].classList.toggle('on'));
});

document.addEventListener('DOMContentLoaded', loadSettings);
