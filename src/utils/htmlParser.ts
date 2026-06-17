import { v4 as uuidv4 } from 'uuid'
import type { Template, EmailComponent, ComponentType, ComponentStyles, TextStyles, HeadingStyles } from '../types'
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
    parseRoot(doc, components)

    if (components.length === 0) {
      return null
    }

    const { width, backgroundColor } = extractTemplateSettings(doc, html)

    return {
      id: uuidv4(),
      name: '导入的模板',
      settings: {
        ...defaultTemplateSettings,
        width,
        backgroundColor,
      },
      components,
    }
  } catch (e) {
    console.error('HTML 解析失败:', e)
    return null
  }
}

function parseRoot(doc: Document, components: EmailComponent[]) {
  const cssSelectors = ['.email-content', '.email-body', '#email-content']
  for (const sel of cssSelectors) {
    const el = doc.querySelector(sel)
    if (el && el.innerHTML.trim()) {
      parseContainerRecursive(el, components)
      return
    }
  }

  const innerPresTable = doc.querySelector('table[role="presentation"] table[role="presentation"]')
  if (innerPresTable) {
    const parsed = parseLayoutTable(innerPresTable)
    components.push(...parsed)
    if (components.length > 0) return
  }

  const presTable = doc.querySelector('table[role="presentation"]')
  if (presTable) {
    const parsed = parseLayoutTable(presTable)
    components.push(...parsed)
    if (components.length > 0) return
  }

  const directTables = doc.querySelectorAll('body > table, body > center > table, body > div > table')
  for (const tbl of directTables) {
    const parsed = parseLayoutTable(tbl)
    if (parsed.length > 0) {
      components.push(...parsed)
      return
    }
  }

  parseContainerRecursive(doc.body, components)
}

function parseLayoutTable(table: Element): EmailComponent[] {
  const components: EmailComponent[] = []
  const tds = collectAllTds(table)

  if (tds.length === 0) {
    parseContainerRecursive(table, components)
    return components
  }

  for (const td of tds) {
    if (td.children.length === 1) {
      const onlyChild = td.children[0]
      if (onlyChild.tagName.toLowerCase() === 'table') {
        const isInnerPres =
          onlyChild.getAttribute('role') === 'presentation' ||
          onlyChild.querySelectorAll('th').length === 0
        if (isInnerPres) {
          const innerComponents = parseLayoutTable(onlyChild)
          components.push(...innerComponents)
          continue
        }
      }
    }

    if (td.innerHTML.trim()) {
      parseContainerRecursive(td, components)
    }
  }

  return components
}

function collectAllTds(table: Element): Element[] {
  const tds: Element[] = []
  const directTrs = table.querySelectorAll(':scope > tbody > tr, :scope > thead > tr, :scope > tr')
  for (const tr of directTrs) {
    const cells = tr.querySelectorAll(':scope > td, :scope > th')
    for (const cell of cells) {
      tds.push(cell)
    }
  }
  return tds
}

function extractTemplateSettings(doc: Document, html: string): { width: string; backgroundColor: string } {
  let width = '600px'
  let backgroundColor = '#f0f0f0'

  const widthSelectors = [
    'table[role="presentation"] table[role="presentation"]',
    'table[role="presentation"] table',
    'table[role="presentation"]',
    'body > table',
    '.email-container',
  ]
  for (const sel of widthSelectors) {
    const el = doc.querySelector(sel)
    if (el) {
      const w = el.getAttribute('width')
      if (w) {
        width = w.includes('px') ? w : `${w}px`
        break
      }
      const styleWidth = getStyles(el).width
      if (styleWidth) {
        width = styleWidth
        break
      }
    }
  }

  if (width === '600px') {
    const widthMatch = html.match(/width:\s*(\d+px)/i)
    if (widthMatch) {
      width = widthMatch[1]
    }
  }

  const bgSelectors = ['body', 'table[role="presentation"]']
  for (const sel of bgSelectors) {
    const el = doc.querySelector(sel)
    if (el) {
      const bg = getStyles(el).backgroundColor
      if (bg && bg !== 'transparent') {
        backgroundColor = bg
        break
      }
    }
  }

  if (backgroundColor === '#f0f0f0') {
    const bgMatch = html.match(/background-color:\s*([^;]+)/i)
    if (bgMatch) {
      backgroundColor = bgMatch[1].trim()
    }
  }

  return { width, backgroundColor }
}

function parseContainerRecursive(container: Element, components: EmailComponent[]) {
  const children = Array.from(container.childNodes)
  let skipNextAnchor = false

  for (let i = 0; i < children.length; i++) {
    const node = children[i]

    if (node.nodeType === Node.COMMENT_NODE) {
      const vmlButton = parseVmlButton(node as Comment, container)
      if (vmlButton) {
        components.push(vmlButton)
        skipNextAnchor = true
      }
      continue
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
        const text = node.textContent.trim()
        if (text.length > 2) {
          components.push(createTextComponent(text, getStyles(container)))
        }
      }
      continue
    }

    const el = node as Element

    if (skipNextAnchor && el.tagName.toLowerCase() === 'a') {
      skipNextAnchor = false
      continue
    }
    if (skipNextAnchor) {
      const isWrapperDiv = el.tagName.toLowerCase() === 'div' || el.tagName.toLowerCase() === 'td' || el.tagName.toLowerCase() === 'span'
      if (isWrapperDiv) {
        const innerAnchor = el.querySelector('a')
        const onlyAnchor = !hasChildElementsExcept(el, ['a', 'br', 'span', 'strong', 'em', 'b', 'i'])
        if (innerAnchor && onlyAnchor) {
          skipNextAnchor = false
          continue
        }
      }
    }
    skipNextAnchor = false

    const parsed = parseAnyElement(el)

    if (parsed) {
      if (Array.isArray(parsed)) {
        components.push(...parsed)
      } else {
        components.push(parsed)
      }
    }
  }
}

function parseAnyElement(el: Element): EmailComponent | EmailComponent[] | null {
  const tagName = el.tagName.toLowerCase()

  if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
    return parseHeading(el)
  }

  if (tagName === 'hr') {
    return parseDivider(el)
  }

  if (tagName === 'img') {
    return parseImage(el.parentElement || el, el)
  }

  if (tagName === 'a') {
    return parseButtonFromAnchor(el)
  }

  if (tagName === 'table') {
    return parseTableOrLayout(el)
  }

  if (tagName === 'p' || tagName === 'div' || tagName === 'td' || tagName === 'span' ||
      tagName === 'strong' || tagName === 'b' || tagName === 'em' || tagName === 'i' ||
      tagName === 'font' || tagName === 'li' || tagName === 'ul' || tagName === 'ol' ||
      tagName === 'center' || tagName === 'section' || tagName === 'article') {
    return parseContainerElement(el)
  }

  return null
}

function parseContainerElement(el: Element): EmailComponent | EmailComponent[] | null {
  const tagName = el.tagName.toLowerCase()

  const childElements = Array.from(el.children)
  const hasChildElements = childElements.length > 0
  const textContent = el.textContent?.trim() || ''

  const hasVmlButton = Array.from(el.childNodes).some(
    (n) => n.nodeType === Node.COMMENT_NODE && n.textContent?.includes('v:roundrect')
  )

  if (hasVmlButton) {
    const anchor = el.querySelector('a')
    if (anchor) {
      return parseButtonFromAnchor(anchor)
    }
  }

  const hasImage = el.querySelector('img')
  if (hasImage && !hasChildElementsExcept(el, ['img'])) {
    const img = el.querySelector('img')!
    return parseImage(el, img)
  }

  const hasAnchor = el.querySelector('a')
  if (hasAnchor && !hasChildElementsExcept(el, ['a', 'br', 'span', 'strong', 'em', 'b', 'i'])) {
    const anchor = el.querySelector('a')!
    return parseButton(el, anchor)
  }

  if (tagName === 'ul' || tagName === 'ol') {
    return parseList(el)
  }

  if (tagName === 'li') {
    return parseText(el)
  }

  if (!hasChildElements && textContent) {
    if (tagName === 'strong' || tagName === 'b') {
      const comp = parseText(el)
      ;(comp.styles as TextStyles).fontWeight = 'bold'
      return comp
    }
    if (tagName === 'em' || tagName === 'i') {
      return parseText(el)
    }
    return parseText(el)
  }

  if (hasChildElements) {
    const subComponents: EmailComponent[] = []
    parseContainerRecursive(el, subComponents)
    if (subComponents.length > 0) {
      return subComponents
    }
  }

  if (textContent && textContent.length > 0) {
    return parseText(el)
  }

  return null
}

function hasChildElementsExcept(el: Element, allowedTags: string[]): boolean {
  const children = Array.from(el.children)
  return children.some((c) => !allowedTags.includes(c.tagName.toLowerCase()))
}

function parseList(el: Element): EmailComponent {
  const items = Array.from(el.querySelectorAll(':scope > li'))
  const isOrdered = el.tagName.toLowerCase() === 'ol'
  const lines = items.map((li, i) => {
    const prefix = isOrdered ? `${i + 1}. ` : '• '
    return prefix + (li.textContent?.trim() || '')
  })
  return createTextComponent(lines.join('\n'), getStyles(el))
}

function parseButtonFromAnchor(anchor: Element): EmailComponent {
  const container = anchor.parentElement || anchor
  return parseButton(container, anchor)
}

function parseVmlButton(comment: Comment, container: Element): EmailComponent | null {
  const text = comment.textContent || ''
  if (!text.includes('v:roundrect')) return null

  const colorMatch = text.match(/fillcolor="([^"]+)"/)
  const textColorMatch = text.match(/color:([^;]+);/)
  const fontSizeMatch = text.match(/font-size:([^;]+);/)
  const fontFamilyMatch = text.match(/font-family:([^;]+);/)
  const fontWeightMatch = text.match(/font-weight:([^;]+);/)
  const contentMatch = text.match(/<center[^>]*>([\s\S]*?)<\/center>/) ||
                       text.match(/>([^<]+)<\/center>/)

  const containerStyles = getStyles(container)

  return {
    id: uuidv4(),
    type: 'button',
    content: contentMatch?.[1]?.trim() || '按钮',
    styles: {
      ...defaultButtonStyles,
      backgroundColor: colorMatch?.[1] || '#4a90d9',
      color: textColorMatch?.[1]?.trim() || '#ffffff',
      fontSize: fontSizeMatch?.[1]?.trim() || '14px',
      fontFamily: fontFamilyMatch?.[1]?.trim() || 'Arial, sans-serif',
      fontWeight: fontWeightMatch?.[1]?.trim() || 'bold',
      textAlign: (containerStyles.textAlign as any) || 'center',
      marginTop: containerStyles.marginTop || '0px',
      marginBottom: containerStyles.marginBottom || '16px',
      marginLeft: containerStyles.marginLeft || '0px',
      marginRight: containerStyles.marginRight || '0px',
    } as ComponentStyles,
  }
}

function parseTableOrLayout(el: Element): EmailComponent | EmailComponent[] | null {
  const hasInnerTable = el.querySelector('table') !== null
  const isPresentationTable =
    el.getAttribute('role') === 'presentation' ||
    (el.querySelectorAll('th').length === 0 &&
      el.querySelectorAll('tr').length <= 5 &&
      (hasInnerTable || el.getAttribute('border') === '0'))

  if (isPresentationTable || hasInnerTable) {
    const layoutComponents = parseLayoutTable(el)
    if (layoutComponents.length > 0) {
      return layoutComponents
    }
  }

  const thCount = el.querySelectorAll('th').length
  const tdCount = el.querySelectorAll('td').length
  if (thCount === 0 && tdCount <= 2 && !el.getAttribute('border')) {
    const innerComponents: EmailComponent[] = []
    parseContainerRecursive(el, innerComponents)
    if (innerComponents.length > 0) {
      return innerComponents
    }
  }

  return parseTable(el)
}

function createTextComponent(text: string, baseStyles: Record<string, string>): EmailComponent {
  return {
    id: uuidv4(),
    type: 'text',
    content: text,
    styles: {
      ...defaultTextStyles,
      fontSize: baseStyles.fontSize || '14px',
      fontWeight: baseStyles.fontWeight || 'normal',
      color: baseStyles.color || '#555555',
      fontFamily: baseStyles.fontFamily || 'Arial, sans-serif',
      lineHeight: baseStyles.lineHeight || '1.6',
      textAlign: (baseStyles.textAlign as any) || 'left',
      marginTop: baseStyles.marginTop || '0px',
      marginBottom: baseStyles.marginBottom || '16px',
      marginLeft: baseStyles.marginLeft || '0px',
      marginRight: baseStyles.marginRight || '0px',
      backgroundColor: baseStyles.backgroundColor || 'transparent',
    } as ComponentStyles,
  }
}

function getStyles(el: Element): Record<string, string> {
  const style = el.getAttribute('style') || ''
  const styles: Record<string, string> = {}

  const declarations = style.split(';').filter((d) => d.trim())
  for (const decl of declarations) {
    const colonIdx = decl.indexOf(':')
    if (colonIdx === -1) continue
    const prop = decl.substring(0, colonIdx).trim().toLowerCase()
    const value = decl.substring(colonIdx + 1).trim()
    if (prop && value) {
      const camelProp = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
      styles[camelProp] = value
    }
  }

  if (el.hasAttribute('align')) {
    const align = el.getAttribute('align')
    if (align && !styles.textAlign) {
      styles.textAlign = align
    }
  }

  if (el.hasAttribute('width') && !styles.width) {
    const w = el.getAttribute('width')
    if (w) {
      styles.width = w.includes('px') || w.includes('%') ? w : `${w}px`
    }
  }

  if (el.hasAttribute('bgcolor') && !styles.backgroundColor) {
    styles.backgroundColor = el.getAttribute('bgcolor') || ''
  }

  if (el.tagName.toLowerCase() === 'font') {
    if (el.hasAttribute('color') && !styles.color) {
      styles.color = el.getAttribute('color') || ''
    }
    if (el.hasAttribute('face') && !styles.fontFamily) {
      styles.fontFamily = el.getAttribute('face') || ''
    }
    if (el.hasAttribute('size') && !styles.fontSize) {
      const sizeMap: Record<string, string> = {
        '1': '10px', '2': '12px', '3': '14px', '4': '16px',
        '5': '18px', '6': '24px', '7': '32px',
      }
      styles.fontSize = sizeMap[el.getAttribute('size') || ''] || '14px'
    }
  }

  return styles
}

function parseHeading(el: Element): EmailComponent {
  const styles = getStyles(el)
  const tagName = el.tagName.toLowerCase()
  let level: 'h1' | 'h2' | 'h3' = 'h2'
  if (tagName === 'h1') level = 'h1'
  else if (tagName === 'h3') level = 'h3'

  const fontSizeMap: Record<string, string> = {
    h1: '32px', h2: '24px', h3: '18px', h4: '16px', h5: '14px', h6: '12px',
  }

  let content = el.innerHTML
  content = content.replace(/<br\s*\/?>/gi, '\n')
  const tmp = document.createElement('div')
  tmp.innerHTML = content
  content = tmp.textContent || ''

  return {
    id: uuidv4(),
    type: 'heading',
    content: content || '标题',
    styles: {
      ...defaultHeadingStyles,
      fontSize: styles.fontSize || fontSizeMap[tagName] || '28px',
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
    content: content || '',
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

  const src = img.getAttribute('src') || ''
  const width = img.getAttribute('width')
  const height = img.getAttribute('height')

  return {
    id: uuidv4(),
    type: 'image',
    content: src,
    styles: {
      ...defaultImageStyles,
      width: imgStyles.width || (width ? (width.includes('px') || width.includes('%') ? width : `${width}px`) : '100%'),
      height: imgStyles.height || (height ? (height.includes('px') || height.includes('%') ? height : `${height}px`) : 'auto'),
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

  let content = btn.innerHTML
  const tmp = document.createElement('div')
  tmp.innerHTML = content
  content = tmp.textContent?.trim() || ''

  return {
    id: uuidv4(),
    type: 'button',
    content: content || '按钮',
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
      borderWidth: styles.borderTopWidth || styles.borderWidth || '1px',
      borderColor: styles.borderTopColor || styles.borderColor || '#e0e0e0',
      borderStyle: (styles.borderTopStyle || styles.borderStyle || 'solid') as any,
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

  const allRows = Array.from(el.querySelectorAll('tr'))
  if (allRows.length === 0) {
    return createTextComponent('', styles)
  }

  allRows.forEach((row) => {
    const cells = Array.from(row.children).filter(
      (c) => c.tagName.toLowerCase() === 'th' || c.tagName.toLowerCase() === 'td'
    )
    if (cells.length === 0) return

    const cellTexts = cells.map((cell) => {
      let text = cell.innerHTML
      text = text.replace(/<br\s*\/?>/gi, ' ')
      const tmp = document.createElement('div')
      tmp.innerHTML = text
      return (tmp.textContent || '').trim().replace(/,/g, '，')
    })
    rows.push(cellTexts.join(','))
  })

  const firstTh = el.querySelector('th') || el.querySelector('td')
  const thStyles = firstTh ? getStyles(firstTh) : {}

  return {
    id: uuidv4(),
    type: 'table',
    content: rows.join('\n'),
    styles: {
      ...defaultTableStyles,
      fontSize: styles.fontSize || '13px',
      fontFamily: styles.fontFamily || 'Arial, sans-serif',
      borderWidth: thStyles.borderWidth || styles.borderWidth || '1px',
      borderColor: thStyles.borderColor || styles.borderColor || '#dddddd',
      headerBackgroundColor: thStyles.backgroundColor || '#f5f5f5',
      headerTextColor: thStyles.color || '#333333',
      cellPadding: thStyles.padding || (firstTh?.getAttribute('padding') ? `${firstTh?.getAttribute('padding')}px` : '8px'),
      textAlign: (styles.textAlign as any) || 'left',
      marginTop: styles.marginTop || '0px',
      marginBottom: styles.marginBottom || '16px',
      marginLeft: styles.marginLeft || '0px',
      marginRight: styles.marginRight || '0px',
      backgroundColor: styles.backgroundColor || 'transparent',
    } as ComponentStyles,
  }
}
