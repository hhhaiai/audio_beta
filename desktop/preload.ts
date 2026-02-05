import { contextBridge, ipcRenderer } from 'electron'

// 安全暴露 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  getPlatform: () => ipcRenderer.invoke('get-platform')
})

// 类型声明
declare global {
  interface Window {
    electronAPI: {
      getPlatform: () => Promise<'darwin' | 'win32' | 'linux'>
    }
  }
}
