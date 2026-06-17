import { useTemplate } from '../context/TemplateContext'
import type {
  HeadingStyles,
  TextStyles,
  ImageStyles,
  ButtonStyles,
  DividerStyles,
  TableStyles,
  ComponentStyles,
  EmailComponent,
} from '../types'

export function PropertyPanel() {
  const { template, selectedComponentId, updateComponent, updateComponentStyles, updateSettings } = useTemplate()

  const selectedComponent = template.components.find((c) => c.id === selectedComponentId)

  if (!selectedComponent) {
    return (
      <aside className="property-panel">
        <div className="property-header">模板设置</div>
        <div className="property-body">
          <TemplateSettings />
        </div>
      </aside>
    )
  }

  const comp = selectedComponent

  const typeNames: Record<string, string> = {
    heading: '标题',
    text: '文本',
    image: '图片',
    button: '按钮',
    divider: '分隔线',
    table: '表格',
  }

  return (
    <aside className="property-panel">
      <div className="property-header">{typeNames[comp.type] || '组件'} 属性</div>
      <div className="property-body scrollbar-thin">
        {renderContentEditor(comp)}
        {renderStyleEditor(comp)}
        <SpacingEditor comp={comp} />
      </div>
    </aside>
  )

  function renderContentEditor(component: EmailComponent) {
    switch (component.type) {
      case 'heading':
      case 'text':
        return <TextContentEditor comp={component} />
      case 'image':
        return <ImageContentEditor comp={component} />
      case 'button':
        return <ButtonContentEditor comp={component} />
      case 'table':
        return <TableContentEditor comp={component} />
      default:
        return null
    }
  }

  function renderStyleEditor(component: EmailComponent) {
    switch (component.type) {
      case 'heading':
        return <HeadingStyleEditor comp={component} />
      case 'text':
        return <TextStyleEditor comp={component} />
      case 'image':
        return <ImageStyleEditor comp={component} />
      case 'button':
        return <ButtonStyleEditor comp={component} />
      case 'divider':
        return <DividerStyleEditor comp={component} />
      case 'table':
        return <TableStyleEditor comp={component} />
      default:
        return null
    }
  }

  function TemplateSettings() {
    return (
      <>
        <div className="property-section">
          <div className="property-section-title">基本设置</div>
          <div className="property-row">
            <label className="property-label">模板宽度</label>
            <input
              type="text"
              className="property-input"
              value={template.settings.width}
              onChange={(e) => updateSettings({ width: e.target.value })}
            />
          </div>
          <div className="property-row">
            <label className="property-label">背景色</label>
            <input
              type="color"
              className="property-input"
              value={template.settings.backgroundColor}
              onChange={(e) => updateSettings({ backgroundColor: e.target.value })}
            />
            <input
              type="text"
              className="property-input"
              value={template.settings.backgroundColor}
              onChange={(e) => updateSettings({ backgroundColor: e.target.value })}
              style={{ flex: 2 }}
            />
          </div>
          <div className="property-row">
            <label className="property-label">内边距</label>
            <input
              type="text"
              className="property-input"
              value={template.settings.bodyPadding}
              onChange={(e) => updateSettings({ bodyPadding: e.target.value })}
            />
          </div>
          <div className="property-row">
            <label className="property-label">默认字体</label>
            <input
              type="text"
              className="property-input"
              value={template.settings.fontFamily}
              onChange={(e) => updateSettings({ fontFamily: e.target.value })}
            />
          </div>
        </div>
        <div className="property-section">
          <div className="property-section-title">变量占位符</div>
          <div style={{ fontSize: '12px', color: '#666', lineHeight: 1.6 }}>
            在文本内容中使用 <code style={{ background: '#f0f0f0', padding: '2px 4px', borderRadius: '3px' }}>{'{{变量名}}'}</code> 格式添加占位符。
            <br />
            <br />
            常用变量：
            <div style={{ marginTop: '8px' }}>
              <span className="variable-tag">{'{{用户名}}'}</span>
              <span className="variable-tag">{'{{邮箱}}'}</span>
              <span className="variable-tag">{'{{链接}}'}</span>
              <span className="variable-tag">{'{{验证码}}'}</span>
            </div>
          </div>
        </div>
      </>
    )
  }

  function TextContentEditor({ comp }: { comp: EmailComponent }) {
    return (
      <div className="property-section">
        <div className="property-section-title">内容</div>
        <textarea
          className="property-textarea"
          value={comp.content}
          onChange={(e) => updateComponent(comp.id, { content: e.target.value })}
          placeholder="输入文本内容..."
        />
      </div>
    )
  }

  function ImageContentEditor({ comp }: { comp: EmailComponent }) {
    return (
      <div className="property-section">
        <div className="property-section-title">图片地址</div>
        <input
          type="text"
          className="property-input"
          style={{ width: '100%', marginBottom: '8px' }}
          value={comp.content}
          onChange={(e) => updateComponent(comp.id, { content: e.target.value })}
          placeholder="输入图片URL..."
        />
      </div>
    )
  }

  function ButtonContentEditor({ comp }: { comp: EmailComponent }) {
    return (
      <div className="property-section">
        <div className="property-section-title">按钮文字</div>
        <input
          type="text"
          className="property-input"
          style={{ width: '100%', marginBottom: '8px' }}
          value={comp.content}
          onChange={(e) => updateComponent(comp.id, { content: e.target.value })}
          placeholder="按钮文字"
        />
      </div>
    )
  }

  function TableContentEditor({ comp }: { comp: EmailComponent }) {
    return (
      <div className="property-section">
        <div className="property-section-title">表格数据</div>
        <p style={{ fontSize: '11px', color: '#999', marginBottom: '6px' }}>
          逗号分隔格式，第一行为表头
        </p>
        <textarea
          className="property-textarea"
          style={{ minHeight: '100px', fontFamily: 'monospace', fontSize: '11px' }}
          value={comp.content}
          onChange={(e) => updateComponent(comp.id, { content: e.target.value })}
          placeholder="表头1,表头2,表头3&#10;数据1,数据2,数据3"
        />
      </div>
    )
  }

  function HeadingStyleEditor({ comp }: { comp: EmailComponent }) {
    const styles = comp.styles as HeadingStyles
    return (
      <div className="property-section">
        <div className="property-section-title">文字样式</div>
        <div className="property-row">
          <label className="property-label">标题级别</label>
          <select
            className="property-select"
            value={styles.level}
            onChange={(e) =>
              updateComponentStyles(comp.id, { level: e.target.value } as Partial<ComponentStyles>)
            }
          >
            <option value="h1">H1</option>
            <option value="h2">H2</option>
            <option value="h3">H3</option>
          </select>
        </div>
        <div className="property-row">
          <label className="property-label">字号</label>
          <input
            type="text"
            className="property-input"
            value={styles.fontSize}
            onChange={(e) => updateComponentStyles(comp.id, { fontSize: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">字重</label>
          <select
            className="property-select"
            value={styles.fontWeight}
            onChange={(e) => updateComponentStyles(comp.id, { fontWeight: e.target.value })}
          >
            <option value="normal">正常</option>
            <option value="bold">粗体</option>
            <option value="lighter">细体</option>
          </select>
        </div>
        <div className="property-row">
          <label className="property-label">颜色</label>
          <input
            type="color"
            className="property-input"
            value={styles.color}
            onChange={(e) => updateComponentStyles(comp.id, { color: e.target.value })}
          />
          <input
            type="text"
            className="property-input"
            value={styles.color}
            onChange={(e) => updateComponentStyles(comp.id, { color: e.target.value })}
            style={{ flex: 2 }}
          />
        </div>
        <div className="property-row">
          <label className="property-label">字体</label>
          <input
            type="text"
            className="property-input"
            value={styles.fontFamily}
            onChange={(e) => updateComponentStyles(comp.id, { fontFamily: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">对齐</label>
          <select
            className="property-select"
            value={styles.textAlign}
            onChange={(e) =>
              updateComponentStyles(comp.id, {
                textAlign: e.target.value as 'left' | 'center' | 'right',
              })
            }
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
      </div>
    )
  }

  function TextStyleEditor({ comp }: { comp: EmailComponent }) {
    const styles = comp.styles as TextStyles
    return (
      <div className="property-section">
        <div className="property-section-title">文字样式</div>
        <div className="property-row">
          <label className="property-label">字号</label>
          <input
            type="text"
            className="property-input"
            value={styles.fontSize}
            onChange={(e) => updateComponentStyles(comp.id, { fontSize: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">字重</label>
          <select
            className="property-select"
            value={styles.fontWeight}
            onChange={(e) => updateComponentStyles(comp.id, { fontWeight: e.target.value })}
          >
            <option value="normal">正常</option>
            <option value="bold">粗体</option>
          </select>
        </div>
        <div className="property-row">
          <label className="property-label">颜色</label>
          <input
            type="color"
            className="property-input"
            value={styles.color}
            onChange={(e) => updateComponentStyles(comp.id, { color: e.target.value })}
          />
          <input
            type="text"
            className="property-input"
            value={styles.color}
            onChange={(e) => updateComponentStyles(comp.id, { color: e.target.value })}
            style={{ flex: 2 }}
          />
        </div>
        <div className="property-row">
          <label className="property-label">字体</label>
          <input
            type="text"
            className="property-input"
            value={styles.fontFamily}
            onChange={(e) => updateComponentStyles(comp.id, { fontFamily: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">行高</label>
          <input
            type="text"
            className="property-input"
            value={styles.lineHeight}
            onChange={(e) => updateComponentStyles(comp.id, { lineHeight: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">对齐</label>
          <select
            className="property-select"
            value={styles.textAlign}
            onChange={(e) =>
              updateComponentStyles(comp.id, {
                textAlign: e.target.value as 'left' | 'center' | 'right',
              })
            }
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
      </div>
    )
  }

  function ImageStyleEditor({ comp }: { comp: EmailComponent }) {
    const styles = comp.styles as ImageStyles
    return (
      <div className="property-section">
        <div className="property-section-title">图片样式</div>
        <div className="property-row">
          <label className="property-label">宽度</label>
          <input
            type="text"
            className="property-input"
            value={styles.width}
            onChange={(e) => updateComponentStyles(comp.id, { width: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">高度</label>
          <input
            type="text"
            className="property-input"
            value={styles.height}
            onChange={(e) => updateComponentStyles(comp.id, { height: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">圆角</label>
          <input
            type="text"
            className="property-input"
            value={styles.borderRadius}
            onChange={(e) => updateComponentStyles(comp.id, { borderRadius: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">对齐</label>
          <select
            className="property-select"
            value={styles.textAlign}
            onChange={(e) =>
              updateComponentStyles(comp.id, {
                textAlign: e.target.value as 'left' | 'center' | 'right',
              })
            }
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
      </div>
    )
  }

  function ButtonStyleEditor({ comp }: { comp: EmailComponent }) {
    const styles = comp.styles as ButtonStyles
    return (
      <div className="property-section">
        <div className="property-section-title">按钮样式</div>
        <div className="property-row">
          <label className="property-label">字号</label>
          <input
            type="text"
            className="property-input"
            value={styles.fontSize}
            onChange={(e) => updateComponentStyles(comp.id, { fontSize: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">字重</label>
          <select
            className="property-select"
            value={styles.fontWeight}
            onChange={(e) => updateComponentStyles(comp.id, { fontWeight: e.target.value })}
          >
            <option value="normal">正常</option>
            <option value="bold">粗体</option>
          </select>
        </div>
        <div className="property-row">
          <label className="property-label">文字颜色</label>
          <input
            type="color"
            className="property-input"
            value={styles.color}
            onChange={(e) => updateComponentStyles(comp.id, { color: e.target.value })}
          />
          <input
            type="text"
            className="property-input"
            value={styles.color}
            onChange={(e) => updateComponentStyles(comp.id, { color: e.target.value })}
            style={{ flex: 2 }}
          />
        </div>
        <div className="property-row">
          <label className="property-label">背景色</label>
          <input
            type="color"
            className="property-input"
            value={styles.backgroundColor}
            onChange={(e) => updateComponentStyles(comp.id, { backgroundColor: e.target.value })}
          />
          <input
            type="text"
            className="property-input"
            value={styles.backgroundColor}
            onChange={(e) => updateComponentStyles(comp.id, { backgroundColor: e.target.value })}
            style={{ flex: 2 }}
          />
        </div>
        <div className="property-row">
          <label className="property-label">圆角</label>
          <input
            type="text"
            className="property-input"
            value={styles.borderRadius}
            onChange={(e) => updateComponentStyles(comp.id, { borderRadius: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">内边距</label>
          <input
            type="text"
            className="property-input"
            placeholder="上下"
            value={styles.paddingTop}
            onChange={(e) =>
              updateComponentStyles(comp.id, {
                paddingTop: e.target.value,
                paddingBottom: e.target.value,
              })
            }
          />
          <input
            type="text"
            className="property-input"
            placeholder="左右"
            value={styles.paddingLeft}
            onChange={(e) =>
              updateComponentStyles(comp.id, {
                paddingLeft: e.target.value,
                paddingRight: e.target.value,
              })
            }
          />
        </div>
        <div className="property-row">
          <label className="property-label">边框</label>
          <input
            type="text"
            className="property-input"
            placeholder="宽度"
            value={styles.borderWidth}
            onChange={(e) => updateComponentStyles(comp.id, { borderWidth: e.target.value })}
          />
          <input
            type="color"
            className="property-input"
            value={styles.borderColor}
            onChange={(e) => updateComponentStyles(comp.id, { borderColor: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">对齐</label>
          <select
            className="property-select"
            value={styles.textAlign}
            onChange={(e) =>
              updateComponentStyles(comp.id, {
                textAlign: e.target.value as 'left' | 'center' | 'right',
              })
            }
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
      </div>
    )
  }

  function DividerStyleEditor({ comp }: { comp: EmailComponent }) {
    const styles = comp.styles as DividerStyles
    return (
      <div className="property-section">
        <div className="property-section-title">分隔线样式</div>
        <div className="property-row">
          <label className="property-label">线宽</label>
          <input
            type="text"
            className="property-input"
            value={styles.borderWidth}
            onChange={(e) => updateComponentStyles(comp.id, { borderWidth: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">颜色</label>
          <input
            type="color"
            className="property-input"
            value={styles.borderColor}
            onChange={(e) => updateComponentStyles(comp.id, { borderColor: e.target.value })}
          />
          <input
            type="text"
            className="property-input"
            value={styles.borderColor}
            onChange={(e) => updateComponentStyles(comp.id, { borderColor: e.target.value })}
            style={{ flex: 2 }}
          />
        </div>
        <div className="property-row">
          <label className="property-label">样式</label>
          <select
            className="property-select"
            value={styles.borderStyle}
            onChange={(e) =>
              updateComponentStyles(comp.id, {
                borderStyle: e.target.value as 'solid' | 'dashed' | 'dotted',
              })
            }
          >
            <option value="solid">实线</option>
            <option value="dashed">虚线</option>
            <option value="dotted">点线</option>
          </select>
        </div>
      </div>
    )
  }

  function TableStyleEditor({ comp }: { comp: EmailComponent }) {
    const styles = comp.styles as TableStyles
    return (
      <div className="property-section">
        <div className="property-section-title">表格样式</div>
        <div className="property-row">
          <label className="property-label">字号</label>
          <input
            type="text"
            className="property-input"
            value={styles.fontSize}
            onChange={(e) => updateComponentStyles(comp.id, { fontSize: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">字体</label>
          <input
            type="text"
            className="property-input"
            value={styles.fontFamily}
            onChange={(e) => updateComponentStyles(comp.id, { fontFamily: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">边框</label>
          <input
            type="text"
            className="property-input"
            placeholder="宽度"
            value={styles.borderWidth}
            onChange={(e) => updateComponentStyles(comp.id, { borderWidth: e.target.value })}
          />
          <input
            type="color"
            className="property-input"
            value={styles.borderColor}
            onChange={(e) => updateComponentStyles(comp.id, { borderColor: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">表头背景</label>
          <input
            type="color"
            className="property-input"
            value={styles.headerBackgroundColor}
            onChange={(e) => updateComponentStyles(comp.id, { headerBackgroundColor: e.target.value })}
          />
          <input
            type="text"
            className="property-input"
            value={styles.headerBackgroundColor}
            onChange={(e) => updateComponentStyles(comp.id, { headerBackgroundColor: e.target.value })}
            style={{ flex: 2 }}
          />
        </div>
        <div className="property-row">
          <label className="property-label">表头文字</label>
          <input
            type="color"
            className="property-input"
            value={styles.headerTextColor}
            onChange={(e) => updateComponentStyles(comp.id, { headerTextColor: e.target.value })}
          />
          <input
            type="text"
            className="property-input"
            value={styles.headerTextColor}
            onChange={(e) => updateComponentStyles(comp.id, { headerTextColor: e.target.value })}
            style={{ flex: 2 }}
          />
        </div>
        <div className="property-row">
          <label className="property-label">单元格内距</label>
          <input
            type="text"
            className="property-input"
            value={styles.cellPadding}
            onChange={(e) => updateComponentStyles(comp.id, { cellPadding: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">对齐</label>
          <select
            className="property-select"
            value={styles.textAlign}
            onChange={(e) =>
              updateComponentStyles(comp.id, {
                textAlign: e.target.value as 'left' | 'center' | 'right',
              })
            }
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
      </div>
    )
  }

  function SpacingEditor({ comp }: { comp: EmailComponent }) {
    const styles = comp.styles
    return (
      <div className="property-section">
        <div className="property-section-title">外边距</div>
        <div className="property-row">
          <label className="property-label">上</label>
          <input
            type="text"
            className="property-input"
            value={styles.marginTop}
            onChange={(e) => updateComponentStyles(comp.id, { marginTop: e.target.value })}
          />
          <label className="property-label" style={{ width: '20px' }}>下</label>
          <input
            type="text"
            className="property-input"
            value={styles.marginBottom}
            onChange={(e) => updateComponentStyles(comp.id, { marginBottom: e.target.value })}
          />
        </div>
        <div className="property-row">
          <label className="property-label">左</label>
          <input
            type="text"
            className="property-input"
            value={styles.marginLeft}
            onChange={(e) => updateComponentStyles(comp.id, { marginLeft: e.target.value })}
          />
          <label className="property-label" style={{ width: '20px' }}>右</label>
          <input
            type="text"
            className="property-input"
            value={styles.marginRight}
            onChange={(e) => updateComponentStyles(comp.id, { marginRight: e.target.value })}
          />
        </div>
        <div className="property-section-title" style={{ marginTop: '16px' }}>
          背景
        </div>
        <div className="property-row">
          <label className="property-label">背景色</label>
          <input
            type="color"
            className="property-input"
            value={styles.backgroundColor || '#ffffff'}
            onChange={(e) => updateComponentStyles(comp.id, { backgroundColor: e.target.value })}
          />
          <input
            type="text"
            className="property-input"
            value={styles.backgroundColor || 'transparent'}
            onChange={(e) => updateComponentStyles(comp.id, { backgroundColor: e.target.value })}
            style={{ flex: 2 }}
          />
        </div>
      </div>
    )
  }
}
