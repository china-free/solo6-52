import { v4 as uuidv4 } from 'uuid'
import type { Template, EmailComponent, ComponentType, ComponentStyles } from '../types'
import {
  defaultHeadingStyles,
  defaultTextStyles,
  defaultImageStyles,
  defaultButtonStyles,
  defaultDividerStyles,
  defaultTableStyles,
  defaultTemplateSettings,
} from '../constants/defaultStyles'

export function parseHtmlToTemplate(html: string): Template | null {
  try {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')

    if (doc.body.innerHTML.trim() === '') {
      return null
    }

    const components: EmailComponent[] = []

    const mainTable = doc.querySelector('table[role="presentation"] table')
    const contentContainer = mainTable?.querySelector('td')

    const container = contentContainer || doc.body

    const children = Array.from(container.children)

    for (const el of children) {
      const component = parseElement(el)
      if (component) {
        components.push(component)
      }
    }

    if (components.length === 0) {
      return null
    }

    let templateWidth = '600px'
    const widthMatch = html.match(/width:\s*(\d+px)/i)
    if (widthMatch) {
      templateWidth = widthMatch[1]
    }

    let bgColor = '#f0f0f0'
    const bgMatch = html.match(/background-color:\s*([^;]+)/i)
    if (bgMatch) {
      bgColor = bgMatch[1].trim()
    }

    return {
      id: uuidv4(),
      name: '导入的模板',
      settings: {
        ...defaultTemplateSettings,
        width: templateWidth,
        backgroundColor: bgColor,
      },
      components,
    }
  } catch (e) {
    console.error('HTML 解析失败:', e)
    return null
  }
}

function parseElement(el: Element): EmailComponent | null {
  const tagName = el.tagName.toLowerCase()

  if (['h1', 'h2', 'h3'].includes(tagName)) {
    return parseHeading(el)
  }

  if (tagName === 'p') {
    return parseText(el)
  }

  if (tagName === 'hr') {
    return parseDivider(el)
  }

  if (tagName === 'table' && !el.querySelector('table')) {
    return parseTable(el)
  }

  if (tagName === 'div') {
    const img = el.querySelector('img')
    if (img) {
      return parseImage(el, img)
    }

    const btn = el.querySelector('a')
    if (btn) {
      return parseButton(el, btn)
    }

    const innerComponents: EmailComponent[] = []
    Array.from(el.children).forEach((child) => {
      const comp = parseElement(child)
      if (comp) innerComponents.push(comp)
    })
    if (innerComponents.length === 1) {
      return innerComponents[0]
    }
  }

  if (tagName === 'img') {
    return parseImage(el.parentElement || el, el)
  }

  if (tagName === 'a') {
    return parseButton(el.parentElement || el, el)
  }

  return null
}

function getStyles(el: Element): Record<string, string> {
  const style = el.getAttribute('style') || ''
  const styles: Record<string, string> = {}

  const declarations = style.split(';').filter((d) => d.trim())
  for (const decl of declarations) {
    const [prop, value] = decl.split(':').map((s) => s.trim())
    if (prop && value) {
      const camelProp = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
      styles[camelProp] = value
    }
  }

  return styles
}

function parseHeading(el: Element): EmailComponent {
  const styles = getStyles(el)
  const level = el.tagName.toLowerCase() as 'h1' | 'h2' | 'h3'

  return {
    id: uuidv4(),
    type: 'heading',
    content: el.textContent || '',
    styles: {
      ...defaultHeadingStyles,
      fontSize: styles.fontSize || '28px',
      fontWeight: styles.fontWeight || 'bold',
      color: styles.color || '#333333',
      fontFamily: styles.fontFamily || 'Arial, sans-serif',
      textAlign: (styles.textAlign as any) || 'left',
      marginTop: styles.marginTop || '0px',
      marginBottom: styles.marginBottom || '16px',
      marginLeft: styles.marginLeft || '0px',
      marginRight: styles.marginRight || '0px',
      backgroundColor: styles.backgroundColor || 'transparent',
      level,
    } as ComponentStyles,
  }
}

function parseText(el: Element): EmailComponent {
  const styles = getStyles(el)

  let content = el.innerHTML
  content = content.replace(/<br\s*\/?>/gi, '\n')
  const tmp = document.createElement('div')
  tmp.innerHTML = content
  content = tmp.textContent || ''

  return {
    id: uuidv4(),
    type: 'text',
    content,
    styles: {
      ...defaultTextStyles,
      fontSize: styles.fontSize || '14px',
      fontWeight: styles.fontWeight || 'normal',
      color: styles.color || '#555555',
      fontFamily: styles.fontFamily || 'Arial, sans-serif',
      lineHeight: styles.lineHeight || '1.6',
      textAlign: (styles.textAlign as any) || 'left',
      marginTop: styles.marginTop || '0px',
      marginBottom: styles.marginBottom || '16px',
      marginLeft: styles.marginLeft || '0px',
      marginRight: styles.marginRight || '0px',
      backgroundColor: styles.backgroundColor || 'transparent',
    } as ComponentStyles,
  }
}

function parseImage(container: Element, img: Element): EmailComponent {
  const containerStyles = getStyles(container)
  const imgStyles = getStyles(img)

  return {
    id: uuidv4(),
    type: 'image',
    content: img.getAttribute('src') || '',
    styles: {
      ...defaultImageStyles,
      width: imgStyles.width || '100%',
      height: imgStyles.height || 'auto',
      borderRadius: imgStyles.borderRadius || '0px',
      textAlign: (containerStyles.textAlign as any) || 'center',
      marginTop: containerStyles.marginTop || '0px',
      marginBottom: containerStyles.marginBottom || '16px',
      marginLeft: containerStyles.marginLeft || '0px',
      marginRight: containerStyles.marginRight || '0px',
      backgroundColor: containerStyles.backgroundColor || 'transparent',
    } as ComponentStyles,
  }
}

function parseButton(container: Element, btn: Element): EmailComponent {
  const containerStyles = getStyles(container)
  const btnStyles = getStyles(btn)

  return {
    id: uuidv4(),
    type: 'button',
    content: btn.textContent || '',
    styles: {
      ...defaultButtonStyles,
      fontSize: btnStyles.fontSize || '14px',
      fontWeight: btnStyles.fontWeight || 'bold',
      color: btnStyles.color || '#ffffff',
      fontFamily: btnStyles.fontFamily || 'Arial, sans-serif',
      backgroundColor: btnStyles.backgroundColor || '#4a90d9',
      borderRadius: btnStyles.borderRadius || '4px',
      paddingTop: btnStyles.paddingTop || '12px',
      paddingBottom: btnStyles.paddingBottom || '12px',
      paddingLeft: btnStyles.paddingLeft || '24px',
      paddingRight: btnStyles.paddingRight || '24px',
      borderWidth: btnStyles.borderWidth || '0px',
      borderColor: btnStyles.borderColor || 'transparent',
      textAlign: (containerStyles.textAlign as any) || 'center',
      marginTop: containerStyles.marginTop || '0px',
      marginBottom: containerStyles.marginBottom || '16px',
      marginLeft: containerStyles.marginLeft || '0px',
      marginRight: containerStyles.marginRight || '0px',
    } as ComponentStyles,
  }
}

function parseDivider(el: Element): EmailComponent {
  const styles = getStyles(el)

  return {
    id: uuidv4(),
    type: 'divider',
    content: '',
    styles: {
      ...defaultDividerStyles,
      borderWidth: styles.borderTopWidth || '1px',
      borderColor: styles.borderTopColor || '#e0e0e0',
      borderStyle: (styles.borderTopStyle as any) || 'solid',
      marginTop: styles.marginTop || '16px',
      marginBottom: styles.marginBottom || '16px',
      marginLeft: styles.marginLeft || '0px',
      marginRight: styles.marginRight || '0px',
      backgroundColor: styles.backgroundColor || 'transparent',
    } as ComponentStyles,
  }
}

function parseTable(el: Element): EmailComponent {
  const styles = getStyles(el)

  const rows: string[] = []
  const headerRow = el.querySelector('thead tr')
  if (headerRow) {
    const cells = Array.from(headerRow.querySelectorAll('th')).map((th) => th.textContent || '')
    rows.push(cells.join(','))
  }

  const bodyRows = el.querySelectorAll('tbody tr')
  bodyRows.forEach((row) => {
    const cells = Array.from(row.querySelectorAll('td')).map((td) => td.textContent || '')
    rows.push(cells.join(','))
  })

  if (!headerRow) {
    const firstRow = el.querySelector('tr')
    if (firstRow) {
      const cells = Array.from(firstRow.children).map((c) => c.textContent || '')
      rows.unshift(cells.join(','))
    }
  }

  const firstTh = el.querySelector('th')
  const thStyles = firstTh ? getStyles(firstTh) : {}

  return {
    id: uuidv4(),
    type: 'table',
    content: rows.join('\n'),
    styles: {
      ...defaultTableStyles,
      fontSize: styles.fontSize || '13px',
      fontFamily: styles.fontFamily || 'Arial, sans-serif',
      borderWidth: thStyles.borderWidth || '1px',
      borderColor: thStyles.borderColor || '#dddddd',
      headerBackgroundColor: thStyles.backgroundColor || '#f5f5f5',
      headerTextColor: thStyles.color || '#333333',
      cellPadding: thStyles.padding || '8px',
      textAlign: (styles.textAlign as any) || 'left',
      marginTop: styles.marginTop || '0px',
      marginBottom: styles.marginBottom || '16px',
      marginLeft: styles.marginLeft || '0px',
      marginRight: styles.marginRight || '0px',
      backgroundColor: styles.backgroundColor || 'transparent',
    } as ComponentStyles,
  }
}
