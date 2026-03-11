const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    sendRequest: (config) => ipcRenderer.invoke('send-request', config),
    getHistory: () => ipcRenderer.invoke('get-history'),
    saveHistory: (history) => ipcRenderer.invoke('save-history', history),
});
