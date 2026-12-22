const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) app.quit();

function createWindow() {
  const win = new BrowserWindow({
    width: 480, height: 840, minWidth: 340, minHeight: 520,
    title: 'Pro Calculator', backgroundColor: '#eef0f5', autoHideMenuBar: true,
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'web', 'index.html'));
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); if (/^(https?|mailto):/i.test(url)) shell.openExternal(url); }
  });
  // Links (mailto:, https:) open in the user's default apps, not inside the calculator.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?|mailto):/i.test(url)) { shell.openExternal(url); return { action: 'deny' }; }
    return { action: 'allow' };
  });
}

// "Pin": always on top AND a small compact window; unpin restores the old size.
const COMPACT = { width: 360, height: 600 };
let savedBounds = null;
ipcMain.handle('toggleTop', (e) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  const on = !w.isAlwaysOnTop();
  if (on) {
    if (w.isMaximized()) w.unmaximize();
    savedBounds = w.getBounds();
    w.setAlwaysOnTop(true, 'floating');
    w.setSize(COMPACT.width, COMPACT.height, true);
  } else {
    w.setAlwaysOnTop(false);
    if (savedBounds) { w.setBounds(savedBounds, true); savedBounds = null; }
  }
  return on;
});

app.whenReady().then(createWindow);
app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('window-all-closed', () => app.quit());
