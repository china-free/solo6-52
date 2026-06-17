"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  exportHtml: (htmlContent) => electron.ipcRenderer.invoke("export-html", htmlContent),
  importHtml: () => electron.ipcRenderer.invoke("import-html"),
  saveTemplate: (data) => electron.ipcRenderer.invoke("save-template", data),
  loadTemplate: () => electron.ipcRenderer.invoke("load-template")
});
