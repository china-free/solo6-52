import { v4 as uuidv4 } from 'uuid'
import type {
  Template,
  EmailComponent,
  HeadingComponent,
  TextComponent,
  ImageComponent,
  ButtonComponent,
  DividerComponent,
  TableComponent,
  TemplateSettings,
  HeadingStyles,
  TextStyles,
  ImageStyles,
  ButtonStyles,
  DividerStyles,
  TableStyles,
  HeadingLevel,
} from '../types'
import {
  defaultHeadingStyles,
  defaultTextStyles,
  defaultImageStyles,
  defaultButtonStyles,
  defaultDividerStyles,
  defaultTableStyles,
  defaultTemplateSettings,
} from '../constants/defaultStyles'
import { parseInlineStyles, mergeStyles } from './styleUtils'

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

    const settings = extractTemplateSettings(doc, html)

    return {
      id: uuidv4(),
      name: '导入的模板',
      settings,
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

function extractTemplateSettings(doc: Document, html: string): TemplateSettings {
  let width = '600px'
  let backgroundColor = '#f0f0f0'
  let fontFamily = 'Arial, sans-serif'
  let bodyPadding = '20px'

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

  const bodyEl = doc.body
  if (bodyEl) {
    const bodyStyles = getStyles(bodyEl)
    if (bodyStyles.fontFamily) {
      fontFamily = bodyStyles.fontFamily
    }
  }

  const outerTd = doc.querySelector('table[role="presentation"] > tbody > tr > td')
  if (outerTd) {
    const tdStyles = getStyles(outerTd)
    if (tdStyles.padding) {
      bodyPadding = tdStyles.padding
    }
  }

  return {
    ...defaultTemplateSettings,
    width,
    backgroundColor,
    fontFamily,
    bodyPadding,
  }
}

function getStyles(el: Element): Record<string, string> {
  const inlineStyles = parseInlineStyles(el.getAttribute('style') || '')

  if (el.hasAttribute('align')) {
    const align = el.getAttribute('align')
    if (align && !inlineStyles.textAlign) {
      inlineStyles.textAlign = align
    }
  }

  if (el.hasAttribute('width') && !inlineStyles.width) {
    const w = el.getAttribute('width')
    if (w) {
      inlineStyles.width = w.includes('px') || w.includes('%') ? w : `${w}px`
    }
  }

  if (el.hasAttribute('bgcolor') && !inlineStyles.backgroundColor) {
    inlineStyles.backgroundColor = el.getAttribute('bgcolor') || ''
  }

  if (el.tagName.toLowerCase() === 'font') {
    if (el.hasAttribute('color') && !inlineStyles.color) {
      inlineStyles.color = el.getAttribute('color') || ''
    }
    if (el.hasAttribute('face') && !inlineStyles.fontFamily) {
      inlineStyles.fontFamily = el.getAttribute('face') || ''
    }
    if (el.hasAttribute('size') && !inlineStyles.fontSize) {
      const sizeMap: Record<string, string> = {
        '1': '10px', '2': '12px', '3': '14px', '4': '16px',
        '5': '18px', '6': '24px', '7': '32px',
      }
      inlineStyles.fontSize = sizeMap[el.getAttribute('size') || ''] || '14px'
    }
  }

  return inlineStyles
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
    const tagName = el.tagName.toLowerCase()

    if (skipNextAnchor && tagName === 'a') {
      skipNextAnchor = false
      continue
    }
    if (skipNextAnchor) {
      const isWrapper = ['div', 'td', 'span', 'p'].includes(tagName)
      if (isWrapper) {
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

  if (/^h[1-6]$/.test(tagName)) {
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

  if (['p', 'div', 'td', 'span', 'strong', 'b', 'em', 'i', 'font', 'li', 'ul', 'ol', 'center', 'section', 'article'].includes(tagName)) {
    return parseContainerElement(el)
  }

  return null
}

function parseContainerElement(el: Element): EmailComponent | EmailComponent[] | null {
  const tagName = el.tagName.toLowerCase()
  const elementStyles = getStyles(el)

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
    return parseList(el, elementStyles)
  }

  if (tagName === 'li') {
    return createTextComponent(textContent, elementStyles)
  }

  if (!hasChildElements && textContent) {
    const comp = createTextComponent(textContent, elementStyles)
    if (tagName === 'strong' || tagName === 'b') {
      comp.styles.fontWeight = 'bold'
    }
    return comp
  }

  if (hasChildElements) {
    const subComponents: EmailComponent[] = []
    parseContainerRecursive(el, subComponents)
    if (subComponents.length > 0) {
      return subComponents
    }
  }

  if (textContent && textContent.length > 0) {
    return createTextComponent(textContent, elementStyles)
  }

  return null
}

function hasChildElementsExcept(el: Element, allowedTags: string[]): boolean {
  const children = Array.from(el.children)
  return children.some((c) => !allowedTags.includes(c.tagName.toLowerCase()))
}

function parseList(el: Element, baseStyles: Record<string, string>): TextComponent {
  const items = Array.from(el.querySelectorAll(':scope > li'))
  const isOrdered = el.tagName.toLowerCase() === 'ol'
  const lines = items.map((li, i) => {
    const prefix = isOrdered ? `${i + 1}. ` : '• '
    return prefix + (li.textContent?.trim() || '')
  })
  return createTextComponent(lines.join('\n'), baseStyles)
}

function parseVmlButton(comment: Comment, container: Element): ButtonComponent | null {
  const text = comment.textContent || ''
  if (!text.includes('v:roundrect')) return null

  const colorMatch = text.match(/fillcolor="([^"]+)"/)
  const textColorMatch = text.match(/color:([^;]+);/)
  const fontSizeMatch = text.match(/font-size:([^;]+);/)
  const fontFamilyMatch = text.match(/font-family:([^;]+);/)
  const fontWeightMatch = text.match(/font-weight:([^;]+);/)
  const contentMatch = text.match(/<center[^>]*>([\s\S]*?)<\/center>/) ||
                       text.match(/>([^<]+)<\/center>/)
  const hrefMatch = text.match(/href="([^"]+)"/)

  const containerStyles = getStyles(container)

  const styles: ButtonStyles = {
    ...defaultButtonStyles,
    backgroundColor: colorMatch?.[1] || defaultButtonStyles.backgroundColor,
    color: textColorMatch?.[1]?.trim() || defaultButtonStyles.color,
    fontSize: fontSizeMatch?.[1]?.trim() || defaultButtonStyles.fontSize,
    fontFamily: fontFamilyMatch?.[1]?.trim() || defaultButtonStyles.fontFamily,
    fontWeight: fontWeightMatch?.[1]?.trim() || defaultButtonStyles.fontWeight,
    textAlign: (containerStyles.textAlign as any) || defaultButtonStyles.textAlign,
    marginTop: containerStyles.marginTop || defaultButtonStyles.marginTop,
    marginBottom: containerStyles.marginBottom || defaultButtonStyles.marginBottom,
    marginLeft: containerStyles.marginLeft || defaultButtonStyles.marginLeft,
    marginRight: containerStyles.marginRight || defaultButtonStyles.marginRight,
  }

  return {
    id: uuidv4(),
    type: 'button',
    content: {
      text: contentMatch?.[1]?.trim() || '按钮',
      href: hrefMatch?.[1] || '#',
    },
    styles,
  }
}

function parseButtonFromAnchor(anchor: Element): ButtonComponent {
  const container = anchor.parentElement || anchor
  return parseButton(container, anchor)
}

function parseButton(container: Element, anchor: Element): ButtonComponent {
  const containerStyles = getStyles(container)
  const btnStyles = getStyles(anchor)

  const text = anchor.textContent?.trim() || '按钮'
  const href = anchor.getAttribute('href') || '#'

  const merged = mergeStyles(defaultButtonStyles as unknown as Record<string, string>, btnStyles)
  const styles: ButtonStyles = {
    ...defaultButtonStyles,
    ...merged,
    textAlign: (containerStyles.textAlign as any) || defaultButtonStyles.textAlign,
    marginTop: containerStyles.marginTop || defaultButtonStyles.marginTop,
    marginBottom: containerStyles.marginBottom || defaultButtonStyles.marginBottom,
    marginLeft: containerStyles.marginLeft || defaultButtonStyles.marginLeft,
    marginRight: containerStyles.marginRight || defaultButtonStyles.marginRight,
  } as ButtonStyles

  return {
    id: uuidv4(),
    type: 'button',
    content: { text, href },
    styles,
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

function parseHeading(el: Element): HeadingComponent {
  const elementStyles = getStyles(el)
  const tagName = el.tagName.toLowerCase()
  let level: HeadingLevel = 'h2'
  if (tagName === 'h1') level = 'h1'
  else if (tagName === 'h3') level = 'h3'

  const fontSizeMap: Record<string, string> = {
    h1: '32px', h2: '24px', h3: '18px', h4: '16px', h5: '14px', h6: '12px',
  }

  let content = el.innerHTML
  content = content.replace(/<br\s*\/?>/gi, '\n')
  const tmp = document.createElement('div')
  tmp.innerHTML = content
  const text = tmp.textContent || ''

  const styles: HeadingStyles = {
    ...defaultHeadingStyles,
    ...elementStyles,
    level,
    fontSize: elementStyles.fontSize || fontSizeMap[tagName] || defaultHeadingStyles.fontSize,
  } as HeadingStyles

  return {
    id: uuidv4(),
    type: 'heading',
    content: { text },
    styles,
  }
}

function createTextComponent(text: string, baseStyles: Record<string, string>): TextComponent {
  const styles: TextStyles = {
    ...defaultTextStyles,
    ...baseStyles,
  } as TextStyles

  return {
    id: uuidv4(),
    type: 'text',
    content: { text },
    styles,
  }
}

function parseImage(container: Element, img: Element): ImageComponent {
  const containerStyles = getStyles(container)
  const imgStyles = getStyles(img)

  const src = img.getAttribute('src') || ''
  const alt = img.getAttribute('alt') || '图片'
  const width = img.getAttribute('width')
  const height = img.getAttribute('height')

  const merged = mergeStyles(defaultImageStyles as unknown as Record<string, string>, imgStyles)
  const styles: ImageStyles = {
    ...defaultImageStyles,
    ...merged,
    width: imgStyles.width || (width ? (width.includes('px') || width.includes('%') ? width : `${width}px`) : defaultImageStyles.width),
    height: imgStyles.height || (height ? (height.includes('px') || height.includes('%') ? height : `${height}px`) : defaultImageStyles.height),
    textAlign: (containerStyles.textAlign as any) || defaultImageStyles.textAlign,
    marginTop: containerStyles.marginTop || defaultImageStyles.marginTop,
    marginBottom: containerStyles.marginBottom || defaultImageStyles.marginBottom,
    marginLeft: containerStyles.marginLeft || defaultImageStyles.marginLeft,
    marginRight: containerStyles.marginRight || defaultImageStyles.marginRight,
    backgroundColor: containerStyles.backgroundColor || defaultImageStyles.backgroundColor,
  } as ImageStyles

  return {
    id: uuidv4(),
    type: 'image',
    content: { src, alt },
    styles,
  }
}

function parseDivider(el: Element): DividerComponent {
  const elementStyles = getStyles(el)

  const styles: DividerStyles = {
    ...defaultDividerStyles,
    borderWidth: elementStyles.borderTopWidth || elementStyles.borderWidth || defaultDividerStyles.borderWidth,
    borderColor: elementStyles.borderTopColor || elementStyles.borderColor || defaultDividerStyles.borderColor,
    borderStyle: (elementStyles.borderTopStyle || elementStyles.borderStyle || defaultDividerStyles.borderStyle) as any,
    marginTop: elementStyles.marginTop || defaultDividerStyles.marginTop,
    marginBottom: elementStyles.marginBottom || defaultDividerStyles.marginBottom,
    marginLeft: elementStyles.marginLeft || defaultDividerStyles.marginLeft,
    marginRight: elementStyles.marginRight || defaultDividerStyles.marginRight,
    backgroundColor: elementStyles.backgroundColor || defaultDividerStyles.backgroundColor,
  }

  return {
    id: uuidv4(),
    type: 'divider',
    content: {},
    styles,
  }
}

function parseTable(el: Element): TableComponent {
  const tableStyles = getStyles(el)

  const allRows = Array.from(el.querySelectorAll('tr'))
  const headers: string[] = []
  const rows: string[][] = []

  if (allRows.length === 0) {
    return {
      id: uuidv4(),
      type: 'table',
      content: { headers: [''], rows: [] },
      styles: { ...defaultTableStyles },
    }
  }

  const hasTh = el.querySelector('th') !== null

  for (let i = 0; i < allRows.length; i++) {
    const row = allRows[i]
    const cells = Array.from(row.children).filter(
      (c) => c.tagName.toLowerCase() === 'th' || c.tagName.toLowerCase() === 'td'
    )
    if (cells.length === 0) continue

    const cellTexts = cells.map((cell) => {
      let text = cell.innerHTML
      text = text.replace(/<br\s*\/?>/gi, ' ')
      const tmp = document.createElement('div')
      tmp.innerHTML = text
      return (tmp.textContent || '').trim()
    })

    if (i === 0 && hasTh) {
      headers.push(...cellTexts)
    } else if (i === 0 && !hasTh) {
      headers.push(...cellTexts)
    } else {
      rows.push(cellTexts)
    }
  }

  const firstCell = el.querySelector('th') || el.querySelector('td')
  const cellStyles = firstCell ? getStyles(firstCell) : {}

  const styles: TableStyles = {
    ...defaultTableStyles,
    ...tableStyles,
    borderWidth: cellStyles.borderWidth || tableStyles.borderWidth || defaultTableStyles.borderWidth,
    borderColor: cellStyles.borderColor || tableStyles.borderColor || defaultTableStyles.borderColor,
    headerBackgroundColor: cellStyles.backgroundColor || defaultTableStyles.headerBackgroundColor,
    headerTextColor: cellStyles.color || defaultTableStyles.headerTextColor,
    cellPadding: cellStyles.padding || (firstCell?.getAttribute('cellpadding') ? `${firstCell?.getAttribute('cellpadding')}px` : defaultTableStyles.cellPadding),
  } as TableStyles

  return {
    id: uuidv4(),
    type: 'table',
    content: { headers, rows },
    styles,
  }
}
