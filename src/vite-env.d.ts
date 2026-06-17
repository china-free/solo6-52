/// <reference types="vite/client" />

interface ElectronAPI {
  exportHtml: (htmlContent: string) => Promise<{ success: boolean; filePath?: string; error?: string }>
  importHtml: () => Promise<{ success: boolean; content?: string; filePath?: string; error?: string }>
  saveTemplate: (data: string) => Promise<{ success: boolean; filePath?: string; error?: string }>
  loadTemplate: () => Promise<{ success: boolean; content?: string; filePath?: string; error?: string }>
}

interface Window {
  electronAPI?: ElectronAPI
}
