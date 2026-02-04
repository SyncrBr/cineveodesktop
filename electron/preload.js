// ARQUIVO: electron/preload.js
const { contextBridge, ipcRenderer } = require('electron');

// Definição da API exposta
const api = {
  views: {
    record: (payload) => ipcRenderer.invoke('views:record', payload),
    getTop: () => ipcRenderer.invoke('views:getTop'),
  },
  auth: {
    login: (token) => ipcRenderer.invoke('auth:login', token),
    check: () => ipcRenderer.invoke('auth:check'),
    logout: () => ipcRenderer.invoke('auth:logout'),
  },
  network: {
    status: () => ipcRenderer.invoke('network:status'),
  }
};

// Exposição segura para o processo de renderização (Window)
contextBridge.exposeInMainWorld('api', api);