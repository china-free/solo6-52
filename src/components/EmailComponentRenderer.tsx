import type { EmailComponent, HeadingStyles, TextStyles, ImageStyles, ButtonStyles, DividerStyles, TableStyles } from '../types'
import { stylesToReact } from '../utils/styleUtils'

interface Props {
  component: EmailComponent
}

export function EmailComponentRenderer({ component }: Props) {
  switch (component.type) {
    case 'heading':
      return <HeadingRenderer component={component} />
    case 'text':
      return <TextRenderer component={component} />
    case 'image':
      return <ImageRenderer component={component} />
    case 'button':
      return <ButtonRenderer component={component} />
    case 'divider':
      return <DividerRenderer component={component} />
    case 'table':
      return <TableRenderer component={component} />
    default:
      return null
  }
}

function HeadingRenderer({ component }: { component: EmailComponent }) {
  const styles = component.styles as HeadingStyles
  const style = stylesToReact(styles)
  const Tag = styles.level

  return <Tag style={style}>{component.content || '标题'}</Tag>
}

function TextRenderer({ component }: { component: EmailComponent }) {
  const styles = component.styles as TextStyles
  const style = stylesToReact(styles)

  const renderContent = (text: string) => {
    const parts = text.split(/(\{\{[^}]+\}\})/g)
    return parts.map((part, i) => {
      if (part.match(/^\{\{.+\}\}$/)) {
        return (
          <span key={i} className="variable-tag">
            {part}
          </span>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  return (
    <p style={style}>
      {component.content ? renderContent(component.content) : '文本内容'}
    </p>
  )
}

function ImageRenderer({ component }: { component: EmailComponent }) {
  const styles = component.styles as ImageStyles
  const style = stylesToReact(styles)

  return (
    <div style={{ textAlign: styles.textAlign }}>
      <img
        src={component.content || 'https://picsum.photos/600/200'}
        alt="图片"
        style={style}
        className="image-component"
        onError={(e) => {
          ;(e.target as HTMLImageElement).src =
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTBlMGUwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuWbvueJh+WKoOi9veWksei0pTwvdGV4dD48L3N2Zz4='
        }}
      />
    </div>
  )
}

function ButtonRenderer({ component }: { component: EmailComponent }) {
  const styles = component.styles as ButtonStyles
  const buttonStyle: React.CSSProperties = {
    fontSize: styles.fontSize,
    fontWeight: styles.fontWeight as React.CSSProperties['fontWeight'],
    color: styles.color,
    fontFamily: styles.fontFamily,
    backgroundColor: styles.backgroundColor,
    borderRadius: styles.borderRadius,
    paddingTop: styles.paddingTop,
    paddingBottom: styles.paddingBottom,
    paddingLeft: styles.paddingLeft,
    paddingRight: styles.paddingRight,
    borderWidth: styles.borderWidth,
    borderColor: styles.borderColor,
    borderStyle: 'solid',
    display: 'inline-block',
    textDecoration: 'none',
    cursor: 'pointer',
    lineHeight: 1,
  }

  return (
    <div style={{ textAlign: styles.textAlign, marginTop: styles.marginTop, marginBottom: styles.marginBottom }}>
      <span style={buttonStyle} className="button-component">
        {component.content || '按钮'}
      </span>
    </div>
  )
}

function DividerRenderer({ component }: { component: EmailComponent }) {
  const styles = component.styles as DividerStyles
  const style: React.CSSProperties = {
    border: 'none',
    borderTopWidth: styles.borderWidth,
    borderTopColor: styles.borderColor,
    borderTopStyle: styles.borderStyle,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    marginLeft: styles.marginLeft,
    marginRight: styles.marginRight,
    backgroundColor: styles.backgroundColor,
  }

  return <hr style={style} className="divider-component" />
}

function TableRenderer({ component }: { component: EmailComponent }) {
  const styles = component.styles as TableStyles

  const rows = component.content
    ? component.content.split('\n').filter((r) => r.trim())
    : ['表头1,表头2,表头3', '数据1,数据2,数据3']

  const headerRow = rows[0]?.split(',') || []
  const dataRows = rows.slice(1).map((r) => r.split(','))

  const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: styles.fontSize,
    fontFamily: styles.fontFamily,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    marginLeft: styles.marginLeft,
    marginRight: styles.marginRight,
    textAlign: styles.textAlign,
  }

  const headerCellStyle: React.CSSProperties = {
    backgroundColor: styles.headerBackgroundColor,
    color: styles.headerTextColor,
    padding: styles.cellPadding,
    borderWidth: styles.borderWidth,
    borderColor: styles.borderColor,
    borderStyle: 'solid',
    fontWeight: 'bold',
  }

  const cellStyle: React.CSSProperties = {
    padding: styles.cellPadding,
    borderWidth: styles.borderWidth,
    borderColor: styles.borderColor,
    borderStyle: 'solid',
  }

  return (
    <table style={tableStyle} className="table-component">
      <thead>
        <tr>
          {headerRow.map((cell, i) => (
            <th key={i} style={headerCellStyle}>
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {dataRows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} style={cellStyle}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
