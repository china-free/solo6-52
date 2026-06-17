import type { ComponentStyles, BaseStyles } from '../types'

export function stylesToInline(styles: ComponentStyles | BaseStyles): string {
  const styleMap: Record<string, string> = {}
  const s = styles as unknown as Record<string, string>

  if (s.marginTop) styleMap['margin-top'] = s.marginTop
  if (s.marginBottom) styleMap['margin-bottom'] = s.marginBottom
  if (s.marginLeft) styleMap['margin-left'] = s.marginLeft
  if (s.marginRight) styleMap['margin-right'] = s.marginRight
  if (s.paddingTop) styleMap['padding-top'] = s.paddingTop
  if (s.paddingBottom) styleMap['padding-bottom'] = s.paddingBottom
  if (s.paddingLeft) styleMap['padding-left'] = s.paddingLeft
  if (s.paddingRight) styleMap['padding-right'] = s.paddingRight
  if (s.backgroundColor && s.backgroundColor !== 'transparent') {
    styleMap['background-color'] = s.backgroundColor
  }
  if (s.textAlign) styleMap['text-align'] = s.textAlign
  if (s.fontSize) styleMap['font-size'] = s.fontSize
  if (s.fontWeight) styleMap['font-weight'] = s.fontWeight
  if (s.color) styleMap['color'] = s.color
  if (s.fontFamily) styleMap['font-family'] = s.fontFamily
  if (s.lineHeight) styleMap['line-height'] = s.lineHeight
  if (s.width) styleMap['width'] = s.width
  if (s.height) styleMap['height'] = s.height
  if (s.borderRadius) styleMap['border-radius'] = s.borderRadius
  if (s.borderWidth) styleMap['border-width'] = s.borderWidth
  if (s.borderColor) styleMap['border-color'] = s.borderColor
  if (s.borderStyle) styleMap['border-style'] = s.borderStyle

  return Object.entries(styleMap)
    .map(([key, value]) => `${key}: ${value}`)
    .join('; ')
}

export function stylesToReact(styles: ComponentStyles | BaseStyles): React.CSSProperties {
  const result: React.CSSProperties = {}
  const s = styles as unknown as Record<string, string>

  if (s.marginTop) result.marginTop = s.marginTop
  if (s.marginBottom) result.marginBottom = s.marginBottom
  if (s.marginLeft) result.marginLeft = s.marginLeft
  if (s.marginRight) result.marginRight = s.marginRight
  if (s.paddingTop) result.paddingTop = s.paddingTop
  if (s.paddingBottom) result.paddingBottom = s.paddingBottom
  if (s.paddingLeft) result.paddingLeft = s.paddingLeft
  if (s.paddingRight) result.paddingRight = s.paddingRight
  if (s.backgroundColor) result.backgroundColor = s.backgroundColor
  if (s.textAlign) result.textAlign = s.textAlign as React.CSSProperties['textAlign']
  if (s.fontSize) result.fontSize = s.fontSize
  if (s.fontWeight) result.fontWeight = s.fontWeight as React.CSSProperties['fontWeight']
  if (s.color) result.color = s.color
  if (s.fontFamily) result.fontFamily = s.fontFamily
  if (s.lineHeight) result.lineHeight = s.lineHeight
  if (s.width) result.width = s.width
  if (s.height) result.height = s.height
  if (s.borderRadius) result.borderRadius = s.borderRadius
  if (s.borderWidth) result.borderWidth = s.borderWidth
  if (s.borderColor) result.borderColor = s.borderColor
  if (s.borderStyle) result.borderStyle = s.borderStyle as React.CSSProperties['borderStyle']

  return result
}
