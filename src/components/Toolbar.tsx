import { useState } from 'react'
import { useTemplate } from '../context/TemplateContext'
import { generateHtml } from '../utils/htmlGenerator'
import { parseHtmlToTemplate } from '../utils/htmlParser'
import { PreviewModal } from './PreviewModal'

export function Toolbar() {
  const { template, loadTemplate, resetTemplate } = useTemplate()
  const [showPreview, setShowPreview] = useState(false)

  const handleExportHtml = async () => {
    const html = generateHtml(template)

    if (window.electronAPI) {
      const result = await window.electronAPI.exportHtml(html)
      if (result.success) {
        alert('导出成功！')
      }
    } else {
      const blob = new Blob([html], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'email-template.html'
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const handleImportHtml = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.importHtml()
      if (result.success && result.content) {
        const parsed = parseHtmlToTemplate(result.content)
        if (parsed) {
          loadTemplate(parsed)
        } else {
          alert('无法解析该 HTML 模板，请确保模板格式正确。')
        }
      }
    } else {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.html,.htm'
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (file) {
          const reader = new FileReader()
          reader.onload = (ev) => {
            const content = ev.target?.result as string
            const parsed = parseHtmlToTemplate(content)
            if (parsed) {
              loadTemplate(parsed)
            } else {
              alert('无法解析该 HTML 模板，请确保模板格式正确。')
            }
          }
          reader.readAsText(file)
        }
      }
      input.click()
    }
  }

  const handleSaveProject = async () => {
    const data = JSON.stringify(template, null, 2)

    if (window.electronAPI) {
      const result = await window.electronAPI.saveTemplate(data)
      if (result.success) {
        alert('保存成功！')
      }
    } else {
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'template.json'
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const handleLoadProject = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadTemplate()
      if (result.success && result.content) {
        try {
          const data = JSON.parse(result.content)
          loadTemplate(data)
        } catch {
          alert('文件格式不正确')
        }
      }
    } else {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json'
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (file) {
          const reader = new FileReader()
          reader.onload = (ev) => {
            try {
              const data = JSON.parse(ev.target?.result as string)
              loadTemplate(data)
            } catch {
              alert('文件格式不正确')
            }
          }
          reader.readAsText(file)
        }
      }
      input.click()
    }
  }

  const handleNew = () => {
    if (confirm('确定要新建模板吗？当前未保存的内容将丢失。')) {
      resetTemplate()
    }
  }

  return (
    <div className="toolbar">
      <div className="toolbar-title">{template.name}</div>

      <button className="btn btn-sm" onClick={handleNew} title="新建">
        📄 新建
      </button>
      <button className="btn btn-sm" onClick={handleSaveProject} title="保存项目">
        💾 保存
      </button>
      <button className="btn btn-sm" onClick={handleLoadProject} title="打开项目">
        📂 打开
      </button>

      <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 8px' }} />

      <button className="btn btn-sm" onClick={handleImportHtml} title="导入 HTML">
        📥 导入 HTML
      </button>
      <button className="btn btn-primary btn-sm" onClick={handleExportHtml} title="导出 HTML">
        📤 导出 HTML
      </button>

      <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 8px' }} />

      <button className="btn btn-sm" onClick={() => setShowPreview(true)} title="预览">
        👁️ 预览
      </button>

      {showPreview && <PreviewModal onClose={() => setShowPreview(false)} />}
    </div>
  )
}
