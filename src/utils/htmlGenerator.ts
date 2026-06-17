import type { Template, EmailComponent, HeadingStyles, TextStyles, ImageStyles, ButtonStyles, DividerStyles, TableStyles } from '../types'

function inlineStyles(styles: Record<string, string>): string {
  return Object.entries(styles)
    .filter(([, v]) => v && v !== 'transparent')
    .map(([k, v]) => `${k}: ${v}`)
    .join('; ')
}

function styleObject(styles: Record<string, unknown>): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(styles)) {
    if (typeof value === 'string' && value) {
      const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase()
      result[cssKey] = value
    }
  }
  return result
}

function renderComponent(component: EmailComponent): string {
  switch (component.type) {
    case 'heading':
      return renderHeading(component)
    case 'text':
      return renderText(component)
    case 'image':
      return renderImage(component)
    case 'button':
      return renderButton(component)
    case 'divider':
      return renderDivider(component)
    case 'table':
      return renderTable(component)
    default:
      return ''
  }
}

function renderHeading(component: EmailComponent): string {
  const s = component.styles as HeadingStyles
  const styles = styleObject(s as unknown as Record<string, unknown>)
  const styleAttr = inlineStyles(styles)
  const content = escapeHtml(component.content || '标题')
  return `<${s.level} style="${styleAttr}">${content}</${s.level}>`
}

function renderText(component: EmailComponent): string {
  const s = component.styles as TextStyles
  const styles = styleObject(s as unknown as Record<string, unknown>)
  const styleAttr = inlineStyles(styles)
  const content = escapeHtml(component.content || '').replace(/\n/g, '<br>')
  return `<p style="${styleAttr}">${content}</p>`
}

function renderImage(component: EmailComponent): string {
  const s = component.styles as ImageStyles
  const imgStyles = styleObject({
    width: s.width,
    height: s.height,
    borderRadius: s.borderRadius,
    display: 'block',
    maxWidth: '100%',
    border: '0',
  } as Record<string, unknown>)
  const imgStyleAttr = inlineStyles(imgStyles)

  const wrapperStyles = styleObject({
    textAlign: s.textAlign,
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    marginRight: s.marginRight,
    backgroundColor: s.backgroundColor,
    paddingTop: s.paddingTop,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    paddingRight: s.paddingRight,
  } as Record<string, unknown>)
  const wrapperStyleAttr = inlineStyles(wrapperStyles)

  const src = component.content || 'https://picsum.photos/600/200'
  return `<div style="${wrapperStyleAttr}"><img src="${src}" alt="图片" style="${imgStyleAttr}" /></div>`
}

function renderButton(component: EmailComponent): string {
  const s = component.styles as ButtonStyles
  const btnStyles = styleObject({
    fontSize: s.fontSize,
    fontWeight: s.fontWeight,
    color: s.color,
    fontFamily: s.fontFamily,
    backgroundColor: s.backgroundColor,
    borderRadius: s.borderRadius,
    paddingTop: s.paddingTop,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    paddingRight: s.paddingRight,
    borderWidth: s.borderWidth,
    borderColor: s.borderColor,
    borderStyle: 'solid',
    display: 'inline-block',
    textDecoration: 'none',
    lineHeight: '1',
    msoPaddingAlt: '0',
    msoBorderHeight: s.paddingTop + ' ' + s.paddingBottom,
    msoBorderWidth: s.paddingLeft + ' ' + s.paddingRight,
  } as Record<string, unknown>)
  const btnStyleAttr = inlineStyles(btnStyles)

  const wrapperStyles = styleObject({
    textAlign: s.textAlign,
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    marginRight: s.marginRight,
  } as Record<string, unknown>)
  const wrapperStyleAttr = inlineStyles(wrapperStyles)

  const content = escapeHtml(component.content || '按钮')
  return `<div style="${wrapperStyleAttr}">
  <!--[if mso]>
  <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="#" style="height:40px;v-text-anchor:middle;width:120px;" arcsize="10%" strokecolor="${s.borderColor}" fillcolor="${s.backgroundColor}">
    <w:anchorlock/>
    <center style="color:${s.color};font-family:${s.fontFamily};font-size:${s.fontSize};font-weight:${s.fontWeight};">${content}</center>
  </v:roundrect>
  <![endif]-->
  <a href="#" style="${btnStyleAttr}">${content}</a>
</div>`
}

function renderDivider(component: EmailComponent): string {
  const s = component.styles as DividerStyles
  const styles = styleObject({
    borderTopWidth: s.borderWidth,
    borderTopColor: s.borderColor,
    borderTopStyle: s.borderStyle,
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    marginRight: s.marginRight,
    backgroundColor: s.backgroundColor,
    paddingTop: s.paddingTop,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    paddingRight: s.paddingRight,
    borderLeft: '0',
    borderRight: '0',
    borderBottom: '0',
    width: '100%',
  } as Record<string, unknown>)
  const styleAttr = inlineStyles(styles)
  return `<hr style="${styleAttr}" />`
}

function renderTable(component: EmailComponent): string {
  const s = component.styles as TableStyles

  const rows = component.content
    ? component.content.split('\n').filter((r) => r.trim())
    : ['表头1,表头2,表头3', '数据1,数据2,数据3']

  const headerRow = rows[0]?.split(',') || []
  const dataRows = rows.slice(1).map((r) => r.split(','))

  const tableStyles = styleObject({
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: s.fontSize,
    fontFamily: s.fontFamily,
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    marginRight: s.marginRight,
    textAlign: s.textAlign,
    msoTableLspace: '0',
    msoTableRspace: '0',
  } as Record<string, unknown>)
  const tableStyleAttr = inlineStyles(tableStyles)

  const thStyles = styleObject({
    backgroundColor: s.headerBackgroundColor,
    color: s.headerTextColor,
    padding: s.cellPadding,
    borderWidth: s.borderWidth,
    borderColor: s.borderColor,
    borderStyle: 'solid',
    fontWeight: 'bold',
    msoPaddingAlt: '0',
  } as Record<string, unknown>)
  const thStyleAttr = inlineStyles(thStyles)

  const tdStyles = styleObject({
    padding: s.cellPadding,
    borderWidth: s.borderWidth,
    borderColor: s.borderColor,
    borderStyle: 'solid',
    msoPaddingAlt: '0',
  } as Record<string, unknown>)
  const tdStyleAttr = inlineStyles(tdStyles)

  let html = `<table style="${tableStyleAttr}" cellpadding="0" cellspacing="0" border="0">`
  html += '<thead><tr>'
  headerRow.forEach((cell) => {
    html += `<th style="${thStyleAttr}">${escapeHtml(cell)}</th>`
  })
  html += '</tr></thead>'
  html += '<tbody>'
  dataRows.forEach((row) => {
    html += '<tr>'
    row.forEach((cell) => {
      html += `<td style="${tdStyleAttr}">${escapeHtml(cell)}</td>`
    })
    html += '</tr>'
  })
  html += '</tbody></table>'

  return html
}

function escapeHtml(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

export function generateHtml(template: Template): string {
  const bodyHtml = template.components.map(renderComponent).join('\n')

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${escapeHtml(template.name)}</title>
  <!--[if mso]>
  <base target="_blank">
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: ${template.settings.backgroundColor}; font-family: ${template.settings.fontFamily}; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${template.settings.backgroundColor};">
    <tr>
      <td align="center" valign="top" style="padding: ${template.settings.bodyPadding};">
        <table role="presentation" width="${template.settings.width}" cellpadding="0" cellspacing="0" border="0" style="width: ${template.settings.width}; max-width: ${template.settings.width}; background-color: #ffffff;">
          <tr>
            <td align="left" valign="top" style="padding: 0;">
${bodyHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  return html
}
