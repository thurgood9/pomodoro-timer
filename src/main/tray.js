const { Tray, Menu, nativeImage } = require('electron');
const path = require('path');

class TrayManager {
  constructor() {
    this.tray = null;
  }

  init(mainWindow, timerModule, appRef) {
    const iconPath = path.join(__dirname, '../../assets/icons/tray-icon.png');
    let icon;
    try {
      icon = nativeImage.createFromPath(iconPath);
    } catch {
      icon = nativeImage.createEmpty();
    }

    this.tray = new Tray(icon);
    this.tray.setToolTip('番茄钟');
    this._buildMenu(mainWindow, timerModule, appRef);

    const showWindow = () => this._showWindow(mainWindow);
    this.tray.on('click', showWindow);
  }

  updateTime(remaining, mode) {
    if (!this.tray) return;
    const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
    const ss = String(remaining % 60).padStart(2, '0');
    const label = { work: '🍅', shortBreak: '☕', longBreak: '🌿' }[mode] || '🍅';
    this.tray.setToolTip(`${label} ${mm}:${ss}`);
  }

  destroy() {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
    }
  }

  _showWindow(win) {
    if (win.isVisible()) win.focus();
    else win.show();
  }

  _buildMenu(win, timer, app) {
    const menu = Menu.buildFromTemplate([
      { label: '显示窗口', click: () => this._showWindow(win) },
      { type: 'separator' },
      { label: '开始/暂停', click: () => timer.toggle() },
      { label: '重置', click: () => timer.reset() },
      { type: 'separator' },
      { label: '工作模式', click: () => timer.setMode('work') },
      { label: '短休息', click: () => timer.setMode('shortBreak') },
      { label: '长休息', click: () => timer.setMode('longBreak') },
      { type: 'separator' },
      { label: '退出', click: () => app.quit() },
    ]);
    this.tray.setContextMenu(menu);
  }
}

module.exports = TrayManager;
