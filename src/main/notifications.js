const { Notification } = require('electron');

const MESSAGES = {
  work: { title: '🍅 工作时间结束！', body: '休息一下吧，你已经完成了一个番茄钟！' },
  shortBreak: { title: '☕ 短休息结束', body: '继续工作！保持专注！' },
  longBreak: { title: '🌿 长休息结束', body: '精力充沛了吗？开始下一轮工作！' },
};

function sendNotification(mode) {
  if (!Notification.isSupported()) return;
  const { title, body } = MESSAGES[mode] || MESSAGES.work;
  new Notification({ title, body, silent: true }).show();
}

module.exports = { sendNotification };
