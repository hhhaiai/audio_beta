// Electron 主进程入口 - 简化版（直接使用，无需 Vite 编译）
const { app, BrowserWindow, ipcMain, systemPreferences } = require('electron')
const path = require('path')

let mainWindow = null

const isDev = process.env.NODE_ENV === 'development'

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    title: 'Audio Chat Room - LiveKit',
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

async function requestMicrophonePermission() {
  if (process.platform === 'darwin') {
    try {
      const status = await systemPreferences.getMediaAccessStatus('microphone')
      if (status !== 'granted') {
        const granted = await systemPreferences.askForMediaAccess('microphone')
        return granted
      }
      return true
    } catch (err) {
      console.warn('Permission check failed:', err)
      return true
    }
  }
  return true
}

app.whenReady().then(async () => {
  await requestMicrophonePermission()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('get-platform', () => process.platform)
