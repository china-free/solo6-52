import type { ComponentStyles, BaseStyles } from '../types'

export function camelToKebab(str: string): string {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase()
}

export function kebabToCamel(str: string): string {
  return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
}

export function stylesToInline(styles: ComponentStyles | BaseStyles | Record<string, string>): string {
  const s = styles as unknown as Record<string, string>
  const parts: string[] = []

  for (const [key, value] of Object.entries(s)) {
    if (value === undefined || value === null || value === '') continue
    if (value === 'transparent' && key === 'backgroundColor') continue
    const cssKey = camelToKebab(key)
    parts.push(`${cssKey}: ${value}`)
  }

  return parts.join('; ')
}

export function stylesToReact(styles: ComponentStyles | BaseStyles | Record<string, string>): React.CSSProperties {
  const result: Record<string, string> = {}
  const s = styles as unknown as Record<string, string>

  for (const [key, value] of Object.entries(s)) {
    if (value === undefined || value === null) continue
    result[key] = value
  }

  return result as React.CSSProperties
}

export function parseInlineStyles(styleStr: string): Record<string, string> {
  const styles: Record<string, string> = {}
  if (!styleStr) return styles

  const declarations = styleStr.split(';')
  for (const decl of declarations) {
    const trimmed = decl.trim()
    if (!trimmed) continue
    const colonIdx = trimmed.indexOf(':')
    if (colonIdx === -1) continue
    const prop = trimmed.substring(0, colonIdx).trim().toLowerCase()
    const value = trimmed.substring(colonIdx + 1).trim()
    if (prop && value) {
      const camelProp = kebabToCamel(prop)
      styles[camelProp] = value
    }
  }

  return styles
}

export function mergeStyles(base: Record<string, string>, override: Record<string, string>): Record<string, string> {
  return { ...base, ...override }
}

export function pickStyles(styles: Record<string, string>, keys: string[]): Record<string, string> {
  const result: Record<string, string> = {}
  for (const key of keys) {
    if (styles[key] !== undefined) {
      result[key] = styles[key]
    }
  }
  return result
}

const textStyleKeys = [
  'fontSize', 'fontWeight', 'color', 'fontFamily', 'lineHeight', 'textAlign',
]

const spacingStyleKeys = [
  'marginTop', 'marginBottom', 'marginLeft', 'marginRight',
  'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
  'backgroundColor',
]

const boxStyleKeys = [...textStyleKeys, ...spacingStyleKeys]

export function pickTextStyles(styles: Record<string, string>): Record<string, string> {
  return pickStyles(styles, textStyleKeys)
}

export function pickSpacingStyles(styles: Record<string, string>): Record<string, string> {
  return pickStyles(styles, spacingStyleKeys)
}

export function pickBoxStyles(styles: Record<string, string>): Record<string, string> {
  return pickStyles(styles, boxStyleKeys)
}
