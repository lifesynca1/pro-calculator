const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('procalc', { toggleTop: () => ipcRenderer.invoke('toggleTop') });
