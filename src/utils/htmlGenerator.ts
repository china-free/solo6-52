import type {
  Template,
  EmailComponent,
  HeadingComponent,
  TextComponent,
  ImageComponent,
  ButtonComponent,
  DividerComponent,
  TableComponent,
  HeadingStyles,
  TextStyles,
  ImageStyles,
  ButtonStyles,
  DividerStyles,
  TableStyles,
} from '../types'
import { stylesToInline } from './styleUtils'

function escapeHtml(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

function renderHeading(component: HeadingComponent): string {
  const { content, styles } = component
  const styleAttr = stylesToInline(styles)
  const text = escapeHtml(content.text || '标题')
  return `<${styles.level} style="${styleAttr}">${text}</${styles.level}>`
}

function renderText(component: TextComponent): string {
  const { content, styles } = component
  const styleAttr = stylesToInline(styles)
  const text = escapeHtml(content.text || '').replace(/\n/g, '<br>')
  return `<p style="${styleAttr}">${text}</p>`
}

function renderImage(component: ImageComponent): string {
  const { content, styles } = component

  const imgStyle = stylesToInline({
    width: styles.width,
    height: styles.height,
    borderRadius: styles.borderRadius,
    display: 'block',
    maxWidth: '100%',
    border: '0',
  })

  const wrapperStyle = stylesToInline({
    textAlign: styles.textAlign,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    marginLeft: styles.marginLeft,
    marginRight: styles.marginRight,
    backgroundColor: styles.backgroundColor,
    paddingTop: styles.paddingTop,
    paddingBottom: styles.paddingBottom,
    paddingLeft: styles.paddingLeft,
    paddingRight: styles.paddingRight,
  })

  const src = content.src || 'https://picsum.photos/600/200'
  const alt = content.alt || '图片'
  return `<div style="${wrapperStyle}"><img src="${src}" alt="${alt}" style="${imgStyle}" /></div>`
}

function renderButton(component: ButtonComponent): string {
  const { content, styles } = component
  const href = content.href || '#'
  const text = escapeHtml(content.text || '按钮')

  const btnStyle = stylesToInline({
    fontSize: styles.fontSize,
    fontWeight: styles.fontWeight,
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
    lineHeight: '1',
    msoPaddingAlt: '0',
    msoBorderHeight: `${styles.paddingTop} ${styles.paddingBottom}`,
    msoBorderWidth: `${styles.paddingLeft} ${styles.paddingRight}`,
  })

  const wrapperStyle = stylesToInline({
    textAlign: styles.textAlign,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    marginLeft: styles.marginLeft,
    marginRight: styles.marginRight,
  })

  return `<div style="${wrapperStyle}">
  <!--[if mso]>
  <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${href}" style="height:40px;v-text-anchor:middle;width:120px;" arcsize="10%" strokecolor="${styles.borderColor}" fillcolor="${styles.backgroundColor}">
    <w:anchorlock/>
    <center style="color:${styles.color};font-family:${styles.fontFamily};font-size:${styles.fontSize};font-weight:${styles.fontWeight};">${text}</center>
  </v:roundrect>
  <![endif]-->
  <a href="${href}" style="${btnStyle}">${text}</a>
</div>`
}

function renderDivider(component: DividerComponent): string {
  const { styles } = component
  const styleAttr = stylesToInline({
    borderTopWidth: styles.borderWidth,
    borderTopColor: styles.borderColor,
    borderTopStyle: styles.borderStyle,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    marginLeft: styles.marginLeft,
    marginRight: styles.marginRight,
    backgroundColor: styles.backgroundColor,
    paddingTop: styles.paddingTop,
    paddingBottom: styles.paddingBottom,
    paddingLeft: styles.paddingLeft,
    paddingRight: styles.paddingRight,
    borderLeft: '0',
    borderRight: '0',
    borderBottom: '0',
    width: '100%',
  })
  return `<hr style="${styleAttr}" />`
}

function renderTable(component: TableComponent): string {
  const { content, styles } = component
  const { headers, rows } = content

  const tableStyle = stylesToInline({
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: styles.fontSize,
    fontFamily: styles.fontFamily,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    marginLeft: styles.marginLeft,
    marginRight: styles.marginRight,
    textAlign: styles.textAlign,
    msoTableLspace: '0',
    msoTableRspace: '0',
  })

  const thStyle = stylesToInline({
    backgroundColor: styles.headerBackgroundColor,
    color: styles.headerTextColor,
    padding: styles.cellPadding,
    borderWidth: styles.borderWidth,
    borderColor: styles.borderColor,
    borderStyle: 'solid',
    fontWeight: 'bold',
    msoPaddingAlt: '0',
  })

  const tdStyle = stylesToInline({
    padding: styles.cellPadding,
    borderWidth: styles.borderWidth,
    borderColor: styles.borderColor,
    borderStyle: 'solid',
    msoPaddingAlt: '0',
  })

  let html = `<table style="${tableStyle}" cellpadding="0" cellspacing="0" border="0">`
  html += '<thead><tr>'
  headers.forEach((cell) => {
    html += `<th style="${thStyle}">${escapeHtml(cell)}</th>`
  })
  html += '</tr></thead>'
  html += '<tbody>'
  rows.forEach((row) => {
    html += '<tr>'
    row.forEach((cell) => {
      html += `<td style="${tdStyle}">${escapeHtml(cell)}</td>`
    })
    html += '</tr>'
  })
  html += '</tbody></table>'

  return html
}

export function generateHtml(template: Template): string {
  const bodyHtml = template.components
    .map((comp) => {
      switch (comp.type) {
        case 'heading':
          return renderHeading(comp)
        case 'text':
          return renderText(comp)
        case 'image':
          return renderImage(comp)
        case 'button':
          return renderButton(comp)
        case 'divider':
          return renderDivider(comp)
        case 'table':
          return renderTable(comp)
        default:
          return ''
      }
    })
    .join('\n')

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
