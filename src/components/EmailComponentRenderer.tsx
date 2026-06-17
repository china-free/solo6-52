import type {
  EmailComponent,
  HeadingComponent,
  TextComponent,
  ImageComponent,
  ButtonComponent,
  DividerComponent,
  TableComponent,
} from '../types'
import { stylesToReact } from '../utils/styleUtils'
import { isHeadingComponent, isTextComponent, isImageComponent, isButtonComponent, isDividerComponent, isTableComponent } from '../types'

interface Props {
  component: EmailComponent
}

export function EmailComponentRenderer({ component }: Props) {
  if (isHeadingComponent(component)) {
    return <HeadingRenderer component={component} />
  }
  if (isTextComponent(component)) {
    return <TextRenderer component={component} />
  }
  if (isImageComponent(component)) {
    return <ImageRenderer component={component} />
  }
  if (isButtonComponent(component)) {
    return <ButtonRenderer component={component} />
  }
  if (isDividerComponent(component)) {
    return <DividerRenderer component={component} />
  }
  if (isTableComponent(component)) {
    return <TableRenderer component={component} />
  }
  return null
}

function renderVariables(text: string) {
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

function HeadingRenderer({ component }: { component: HeadingComponent }) {
  const style = stylesToReact(component.styles)
  const Tag = component.styles.level

  return <Tag style={style}>{renderVariables(component.content.text || '标题')}</Tag>
}

function TextRenderer({ component }: { component: TextComponent }) {
  const style = stylesToReact(component.styles)
  const text = component.content.text || '文本内容'

  const lines = text.split('\n')

  return (
    <p style={style}>
      {lines.map((line, i) => (
        <span key={i}>
          {renderVariables(line)}
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </p>
  )
}

function ImageRenderer({ component }: { component: ImageComponent }) {
  const style = stylesToReact(component.styles)

  return (
    <div style={{ textAlign: component.styles.textAlign }}>
      <img
        src={component.content.src || 'https://picsum.photos/600/200'}
        alt={component.content.alt || '图片'}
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

function ButtonRenderer({ component }: { component: ButtonComponent }) {
  const { styles } = component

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
        {renderVariables(component.content.text || '按钮')}
      </span>
    </div>
  )
}

function DividerRenderer({ component }: { component: DividerComponent }) {
  const { styles } = component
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

function TableRenderer({ component }: { component: TableComponent }) {
  const { content, styles } = component
  const { headers, rows } = content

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
          {headers.map((cell, i) => (
            <th key={i} style={headerCellStyle}>
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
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
