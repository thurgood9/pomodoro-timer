const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pomodoroAPI', {
  // Timer controls
  startTimer:  () => ipcRenderer.send('timer:start'),
  pauseTimer:  () => ipcRenderer.send('timer:pause'),
  resetTimer:  () => ipcRenderer.send('timer:reset'),
  toggleTimer: () => ipcRenderer.send('timer:toggle'),
  setMode:     (mode) => ipcRenderer.send('timer:setMode', mode),
  getSnapshot: () => ipcRenderer.invoke('timer:getSnapshot'),

  // Settings
  getSettings:  () => ipcRenderer.invoke('settings:get'),
  saveSettings: (data) => ipcRenderer.invoke('settings:save', data),

  // Window
  openSettings:  () => ipcRenderer.send('window:openSettings'),
  closeSettings: () => ipcRenderer.send('window:closeSettings'),
  minimize:      () => ipcRenderer.send('window:minimize'),
  closeWindow:   () => ipcRenderer.send('window:close'),

  // Events (main → renderer)
  onTick:           (cb) => ipcRenderer.on('timer:tick',           (_, d) => cb(d)),
  onComplete:       (cb) => ipcRenderer.on('timer:complete',       (_, d) => cb(d)),
  onStateChange:    (cb) => ipcRenderer.on('timer:stateChange',    (_, d) => cb(d)),
  onSettingsUpdate: (cb) => ipcRenderer.on('settings:updated',     (_, d) => cb(d)),

  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
});
