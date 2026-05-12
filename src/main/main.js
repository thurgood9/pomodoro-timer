const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const Store = require('./store');
const PreciseTimer = require('./timer');
const TrayManager = require('./tray');
const { sendNotification } = require('./notifications');

let mainWindow = null;
let settingsWindow = null;
let store, timer, trayManager;
let isQuitting = false;

function sendToMain(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 520,
    frame: false,
    resizable: false,
    backgroundColor: '#1a1a1a',
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
}

function createSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus();
    return;
  }
  settingsWindow = new BrowserWindow({
    width: 340,
    height: 420,
    frame: false,
    resizable: false,
    parent: mainWindow,
    modal: false,
    backgroundColor: '#1a1a1a',
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  settingsWindow.loadFile(path.join(__dirname, '../renderer/settings.html'));
  settingsWindow.on('closed', () => { settingsWindow = null; });
}

function setupIPC() {
  ipcMain.on('timer:start',   () => timer.start());
  ipcMain.on('timer:pause',   () => timer.pause());
  ipcMain.on('timer:reset',   () => timer.reset());
  ipcMain.on('timer:toggle',  () => timer.toggle());
  ipcMain.on('timer:setMode', (_, mode) => timer.setMode(mode));

  ipcMain.handle('settings:get',  () => store.getAll());
  ipcMain.handle('settings:save', (_, data) => {
    store.setAll(data);
    const saved = store.getAll();
    timer.applySettings(saved);
    sendToMain('settings:updated', saved);
    return { ok: true };
  });

  ipcMain.handle('timer:getSnapshot', () => timer.getSnapshot());

  ipcMain.on('window:openSettings',  () => createSettingsWindow());
  ipcMain.on('window:closeSettings', () => settingsWindow && settingsWindow.close());
  ipcMain.on('window:minimize',      () => mainWindow.minimize());
  ipcMain.on('window:close',         () => mainWindow.hide());
}

function setupTimerCallbacks() {
  timer.onTick = (state) => {
    sendToMain('timer:tick', state);
    trayManager.updateTime(state.remaining, state.mode);
  };

  timer.onComplete = (state) => {
    sendToMain('timer:complete', state);
    if (store.get('notificationsEnabled')) sendNotification(state.mode);
  };

  timer.onStateChange = (state) => {
    sendToMain('timer:stateChange', state);
  };
}

app.whenReady().then(() => {
  store = new Store();
  timer = new PreciseTimer();
  timer.applySettings(store.getAll());

  Menu.setApplicationMenu(null);

  createMainWindow();

  trayManager = new TrayManager();
  trayManager.init(mainWindow, timer, app);

  setupTimerCallbacks();
  setupIPC();
});

app.on('before-quit', () => {
  isQuitting = true;
  trayManager.destroy();
});

app.on('window-all-closed', () => {
  // Keep running in tray on all platforms
});
