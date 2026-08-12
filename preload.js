const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  sendText: (text) => ipcRenderer.invoke('send-text', text),
  startTimer: (text, interval) => ipcRenderer.invoke('start-timer', { text, interval }),
  stopTimer: () => ipcRenderer.invoke('stop-timer')
});
