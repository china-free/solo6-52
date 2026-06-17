import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  exportHtml: (htmlContent: string) =>
    ipcRenderer.invoke('export-html', htmlContent),
  importHtml: () => ipcRenderer.invoke('import-html'),
  saveTemplate: (data: string) => ipcRenderer.invoke('save-template', data),
  loadTemplate: () => ipcRenderer.invoke('load-template'),
})
