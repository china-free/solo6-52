export type ComponentType = 'heading' | 'text' | 'image' | 'button' | 'divider' | 'table'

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
  textAlign: 'left' | 'center' | 'right'
}

export interface HeadingStyles extends BaseStyles {
  fontSize: string
  fontWeight: string
  color: string
  fontFamily: string
  level: 'h1' | 'h2' | 'h3'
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
  borderStyle: 'solid' | 'dashed' | 'dotted'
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

export type ComponentStyles = HeadingStyles | TextStyles | ImageStyles | ButtonStyles | DividerStyles | TableStyles

export interface EmailComponent {
  id: string
  type: ComponentType
  content: string
  styles: ComponentStyles
}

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
