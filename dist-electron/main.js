"use strict";
const electron = require("electron");
const path = require("path");
const fs = require("fs");
let mainWindow = null;
function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: "邮件模板设计器",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}
electron.app.whenReady().then(createWindow);
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
  }
});
electron.app.on("activate", () => {
  if (electron.BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
electron.ipcMain.handle("export-html", async (_event, htmlContent) => {
  const result = await electron.dialog.showSaveDialog({
    title: "导出 HTML 模板",
    defaultPath: "email-template.html",
    filters: [{ name: "HTML 文件", extensions: ["html"] }]
  });
  if (result.canceled || !result.filePath) {
    return { success: false };
  }
  try {
    fs.writeFileSync(result.filePath, htmlContent, "utf-8");
    return { success: true, filePath: result.filePath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
electron.ipcMain.handle("import-html", async () => {
  const result = await electron.dialog.showOpenDialog({
    title: "导入 HTML 模板",
    filters: [{ name: "HTML 文件", extensions: ["html", "htm"] }],
    properties: ["openFile"]
  });
  if (result.canceled || result.filePaths.length === 0) {
    return { success: false };
  }
  try {
    const content = fs.readFileSync(result.filePaths[0], "utf-8");
    return { success: true, content, filePath: result.filePaths[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
electron.ipcMain.handle("save-template", async (_event, data) => {
  const result = await electron.dialog.showSaveDialog({
    title: "保存模板项目",
    defaultPath: "template.json",
    filters: [{ name: "模板文件", extensions: ["json"] }]
  });
  if (result.canceled || !result.filePath) {
    return { success: false };
  }
  try {
    fs.writeFileSync(result.filePath, data, "utf-8");
    return { success: true, filePath: result.filePath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
electron.ipcMain.handle("load-template", async () => {
  const result = await electron.dialog.showOpenDialog({
    title: "打开模板项目",
    filters: [{ name: "模板文件", extensions: ["json"] }],
    properties: ["openFile"]
  });
  if (result.canceled || result.filePaths.length === 0) {
    return { success: false };
  }
  try {
    const content = fs.readFileSync(result.filePaths[0], "utf-8");
    return { success: true, content, filePath: result.filePaths[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
