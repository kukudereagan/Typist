const { app, BrowserWindow, ipcMain } = require('electron');
const robot = require('robotjs');
const path = require('path');

let mainWindow;
let typingInterval = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 600,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    resizable: false,
    autoHideMenuBar: true
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// 模拟输入文字到游戏
function typeText(text) {
  // 等待一小段时间确保游戏窗口已激活
  robot.setKeyboardDelay(50);

  // 逐字输入
  robot.typeString(text);

  // 模拟按下回车键发送消息
  robot.keyTap('enter');
}

// 处理单次发送
ipcMain.handle('send-text', async (event, text) => {
  try {
    typeText(text);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 处理开始定时发送
ipcMain.handle('start-timer', async (event, { text, interval }) => {
  if (typingInterval) {
    clearInterval(typingInterval);
  }

  typingInterval = setInterval(() => {
    typeText(text);
  }, interval * 1000);

  return { success: true };
});

// 处理停止定时发送
ipcMain.handle('stop-timer', async () => {
  if (typingInterval) {
    clearInterval(typingInterval);
    typingInterval = null;
  }
  return { success: true };
});