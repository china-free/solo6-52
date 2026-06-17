import type { ComponentType } from '../types'

const components: { type: ComponentType; label: string; icon: string; description: string }[] = [
  { type: 'heading', label: '标题', icon: '📌', description: '添加标题文字' },
  { type: 'text', label: '文本', icon: '📝', description: '添加段落文本' },
  { type: 'image', label: '图片', icon: '🖼️', description: '添加图片' },
  { type: 'button', label: '按钮', icon: '🔘', description: '添加操作按钮' },
  { type: 'divider', label: '分隔线', icon: '➖', description: '添加水平分隔线' },
  { type: 'table', label: '表格', icon: '📊', description: '添加数据表格' },
]

interface Props {
  onDragStart: (type: ComponentType) => void
}

export function ComponentPanel({ onDragStart }: Props) {
  const handleDragStart = (e: React.DragEvent, type: ComponentType) => {
    e.dataTransfer.setData('componentType', type)
    e.dataTransfer.effectAllowed = 'copy'
    onDragStart(type)
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">组件库</div>
      <div className="component-list scrollbar-thin">
        {components.map((item) => (
          <div
            key={item.type}
            className="component-item"
            draggable
            onDragStart={(e) => handleDragStart(e, item.type)}
            title={item.description}
          >
            <div className="component-icon">{item.icon}</div>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}
