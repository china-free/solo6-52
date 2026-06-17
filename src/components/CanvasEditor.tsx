import { useState, useRef } from 'react'
import { useTemplate } from '../context/TemplateContext'
import { EmailComponentRenderer } from './EmailComponentRenderer'
import type { ComponentType } from '../types'

interface Props {
  previewMode?: boolean
}

export function CanvasEditor({ previewMode = false }: Props) {
  const { template, selectedComponentId, setSelectedComponentId, addComponent, deleteComponent, moveComponent } =
    useTemplate()

  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [draggedComponentIndex, setDraggedComponentIndex] = useState<number | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  const handleDrop = (e: React.DragEvent, index?: number) => {
    e.preventDefault()
    e.stopPropagation()

    const componentType = e.dataTransfer.getData('componentType') as ComponentType
    const componentId = e.dataTransfer.getData('componentId')

    if (componentId && draggedComponentIndex !== null) {
      const targetIndex = typeof index === 'number' ? index : template.components.length
      const fromIndex = draggedComponentIndex
      let toIndex = targetIndex
      if (fromIndex < toIndex) toIndex -= 1
      moveComponent(fromIndex, toIndex)
    } else if (componentType) {
      addComponent(componentType, index)
    }

    setDragOverIndex(null)
    setDraggedComponentIndex(null)
  }

  const handleDragOver = (e: React.DragEvent, index?: number) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'copy'

    if (typeof index === 'number') {
      setDragOverIndex(index)
    } else {
      setDragOverIndex(template.components.length)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    const related = e.relatedTarget as Node
    if (related && canvasRef.current?.contains(related)) return
    setDragOverIndex(null)
  }

  const handleComponentDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('componentId', template.components[index].id)
    e.dataTransfer.effectAllowed = 'move'
    setDraggedComponentIndex(index)
  }

  const handleComponentDragEnd = () => {
    setDragOverIndex(null)
    setDraggedComponentIndex(null)
  }

  const handleSelectComponent = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (!previewMode) {
      setSelectedComponentId(id)
    }
  }

  const handleCanvasClick = () => {
    if (!previewMode) {
      setSelectedComponentId(null)
    }
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    deleteComponent(id)
  }

  const handleMoveUp = (e: React.MouseEvent, index: number) => {
    e.stopPropagation()
    if (index > 0) {
      moveComponent(index, index - 1)
    }
  }

  const handleMoveDown = (e: React.MouseEvent, index: number) => {
    e.stopPropagation()
    if (index < template.components.length - 1) {
      moveComponent(index, index + 1)
    }
  }

  const canvasStyle: React.CSSProperties = {
    width: template.settings.width,
    maxWidth: '100%',
    backgroundColor: template.settings.backgroundColor,
    padding: template.settings.bodyPadding,
  }

  return (
    <div
      className="canvas-container scrollbar-thin"
      onClick={handleCanvasClick}
      onDragOver={(e) => handleDragOver(e)}
      onDragLeave={handleDragLeave}
      onDrop={(e) => handleDrop(e)}
    >
      <div className="canvas-wrapper" ref={canvasRef} style={canvasStyle}>
        <div className="canvas-email-body">
          {template.components.length === 0 ? (
            <div className="empty-canvas">
              <div className="empty-canvas-icon">📧</div>
              <div style={{ fontSize: '14px', marginBottom: '8px' }}>从左侧拖拽组件到此处</div>
              <div style={{ fontSize: '12px', color: '#aaa' }}>开始设计您的邮件模板</div>
            </div>
          ) : (
            template.components.map((component, index) => (
              <div key={component.id} onDragOver={(e) => handleDragOver(e, index)}>
                {dragOverIndex === index && <div className="drop-indicator" style={{ top: 0 }} />}
                <div
                  className={`component-wrapper ${selectedComponentId === component.id ? 'selected' : ''}`}
                  draggable={!previewMode}
                  onDragStart={(e) => handleComponentDragStart(e, index)}
                  onDragEnd={handleComponentDragEnd}
                  onClick={(e) => handleSelectComponent(e, component.id)}
                >
                  {!previewMode && (
                    <div className="component-actions">
                      <button
                        className="component-action-btn drag-handle"
                        title="拖动排序"
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        ⋮⋮
                      </button>
                      <button
                        className="component-action-btn"
                        title="上移"
                        onClick={(e) => handleMoveUp(e, index)}
                        disabled={index === 0}
                      >
                        ↑
                      </button>
                      <button
                        className="component-action-btn"
                        title="下移"
                        onClick={(e) => handleMoveDown(e, index)}
                        disabled={index === template.components.length - 1}
                      >
                        ↓
                      </button>
                      <button
                        className="component-action-btn"
                        title="删除"
                        onClick={(e) => handleDelete(e, component.id)}
                        style={{ color: '#e74c3c' }}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  <EmailComponentRenderer component={component} />
                </div>
              </div>
            ))
          )}
          {dragOverIndex === template.components.length && template.components.length > 0 && (
            <div className="drop-indicator" style={{ position: 'relative', marginTop: '8px' }} />
          )}
        </div>
      </div>
    </div>
  )
}
