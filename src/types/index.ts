export type ComponentType = 'heading' | 'text' | 'image' | 'button' | 'divider' | 'table'

export type TextAlign = 'left' | 'center' | 'right'

export type BorderStyle = 'solid' | 'dashed' | 'dotted'

export type HeadingLevel = 'h1' | 'h2' | 'h3'

export interface BaseStyles {
  marginTop: string
  marginBottom: string
  marginLeft: string
  marginRight: string
  paddingTop: string
  paddingBottom: string
  paddingLeft: string
  paddingRight: string
  backgroundColor: string
  textAlign: TextAlign
}

export interface HeadingStyles extends BaseStyles {
  fontSize: string
  fontWeight: string
  color: string
  fontFamily: string
  level: HeadingLevel
}

export interface TextStyles extends BaseStyles {
  fontSize: string
  fontWeight: string
  color: string
  fontFamily: string
  lineHeight: string
}

export interface ImageStyles extends BaseStyles {
  width: string
  height: string
  borderRadius: string
}

export interface ButtonStyles extends BaseStyles {
  fontSize: string
  fontWeight: string
  color: string
  fontFamily: string
  backgroundColor: string
  borderRadius: string
  paddingTop: string
  paddingBottom: string
  paddingLeft: string
  paddingRight: string
  borderWidth: string
  borderColor: string
}

export interface DividerStyles extends BaseStyles {
  borderWidth: string
  borderColor: string
  borderStyle: BorderStyle
}

export interface TableStyles extends BaseStyles {
  fontSize: string
  fontFamily: string
  borderWidth: string
  borderColor: string
  headerBackgroundColor: string
  headerTextColor: string
  cellPadding: string
}

export type ComponentStyles =
  | HeadingStyles
  | TextStyles
  | ImageStyles
  | ButtonStyles
  | DividerStyles
  | TableStyles

export interface HeadingContent {
  text: string
}

export interface TextContent {
  text: string
}

export interface ImageContent {
  src: string
  alt: string
}

export interface ButtonContent {
  text: string
  href: string
}

export interface DividerContent {
  // 无内容字段
}

export interface TableContent {
  headers: string[]
  rows: string[][]
}

export type ComponentContent =
  | HeadingContent
  | TextContent
  | ImageContent
  | ButtonContent
  | DividerContent
  | TableContent

interface BaseComponent {
  id: string
  type: ComponentType
}

export interface HeadingComponent extends BaseComponent {
  type: 'heading'
  content: HeadingContent
  styles: HeadingStyles
}

export interface TextComponent extends BaseComponent {
  type: 'text'
  content: TextContent
  styles: TextStyles
}

export interface ImageComponent extends BaseComponent {
  type: 'image'
  content: ImageContent
  styles: ImageStyles
}

export interface ButtonComponent extends BaseComponent {
  type: 'button'
  content: ButtonContent
  styles: ButtonStyles
}

export interface DividerComponent extends BaseComponent {
  type: 'divider'
  content: DividerContent
  styles: DividerStyles
}

export interface TableComponent extends BaseComponent {
  type: 'table'
  content: TableContent
  styles: TableStyles
}

export type EmailComponent =
  | HeadingComponent
  | TextComponent
  | ImageComponent
  | ButtonComponent
  | DividerComponent
  | TableComponent

export interface TemplateSettings {
  width: string
  backgroundColor: string
  fontFamily: string
  bodyPadding: string
}

export interface Template {
  id: string
  name: string
  settings: TemplateSettings
  components: EmailComponent[]
}

export function isHeadingComponent(c: EmailComponent): c is HeadingComponent {
  return c.type === 'heading'
}

export function isTextComponent(c: EmailComponent): c is TextComponent {
  return c.type === 'text'
}

export function isImageComponent(c: EmailComponent): c is ImageComponent {
  return c.type === 'image'
}

export function isButtonComponent(c: EmailComponent): c is ButtonComponent {
  return c.type === 'button'
}

export function isDividerComponent(c: EmailComponent): c is DividerComponent {
  return c.type === 'divider'
}

export function isTableComponent(c: EmailComponent): c is TableComponent {
  return c.type === 'table'
}

export interface VariableRef {
  name: string
}

export function extractVariables(text: string): VariableRef[] {
  const matches = text.match(/\{\{([^}]+)\}\}/g) || []
  const seen = new Set<string>()
  const vars: VariableRef[] = []
  for (const m of matches) {
    const name = m.slice(2, -2)
    if (!seen.has(name)) {
      seen.add(name)
      vars.push({ name })
    }
  }
  return vars
}

export function replaceVariables(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{([^}]+)\}\}/g, (_, name) => values[name] ?? '')
}
