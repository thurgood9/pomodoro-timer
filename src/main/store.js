const fs = require('fs');
const path = require('path');
const { app } = require('electron');

const DEFAULTS = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  soundEnabled: true,
  notificationsEnabled: true,
};

class Store {
  constructor() {
    this.path = path.join(app.getPath('userData'), 'settings.json');
    this.data = this._load();
  }

  _load() {
    try {
      const raw = fs.readFileSync(this.path, 'utf8');
      return { ...DEFAULTS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULTS };
    }
  }

  _save() {
    fs.writeFileSync(this.path, JSON.stringify(this.data, null, 2));
  }

  get(key) {
    return this.data[key] ?? DEFAULTS[key];
  }

  set(key, val) {
    this.data[key] = val;
    this._save();
  }

  getAll() {
    return { ...this.data };
  }

  setAll(data) {
    this.data = { ...DEFAULTS, ...data };
    this._save();
  }
}

module.exports = Store;
