import { v4 as uuidv4 } from 'uuid'
import type {
  HeadingStyles,
  TextStyles,
  ImageStyles,
  ButtonStyles,
  DividerStyles,
  TableStyles,
  TemplateSettings,
  EmailComponent,
  ComponentType,
  HeadingComponent,
  TextComponent,
  ImageComponent,
  ButtonComponent,
  DividerComponent,
  TableComponent,
} from '../types'

export const defaultBaseStyles = {
  marginTop: '0px',
  marginBottom: '16px',
  marginLeft: '0px',
  marginRight: '0px',
  paddingTop: '0px',
  paddingBottom: '0px',
  paddingLeft: '0px',
  paddingRight: '0px',
  backgroundColor: 'transparent',
  textAlign: 'left' as const,
}

export const defaultHeadingStyles: HeadingStyles = {
  ...defaultBaseStyles,
  fontSize: '28px',
  fontWeight: 'bold',
  color: '#333333',
  fontFamily: 'Arial, sans-serif',
  level: 'h1',
}

export const defaultTextStyles: TextStyles = {
  ...defaultBaseStyles,
  fontSize: '14px',
  fontWeight: 'normal',
  color: '#555555',
  fontFamily: 'Arial, sans-serif',
  lineHeight: '1.6',
}

export const defaultImageStyles: ImageStyles = {
  ...defaultBaseStyles,
  width: '100%',
  height: 'auto',
  borderRadius: '0px',
  textAlign: 'center',
}

export const defaultButtonStyles: ButtonStyles = {
  ...defaultBaseStyles,
  fontSize: '14px',
  fontWeight: 'bold',
  color: '#ffffff',
  fontFamily: 'Arial, sans-serif',
  backgroundColor: '#4a90d9',
  borderRadius: '4px',
  paddingTop: '12px',
  paddingBottom: '12px',
  paddingLeft: '24px',
  paddingRight: '24px',
  borderWidth: '0px',
  borderColor: 'transparent',
  textAlign: 'center',
}

export const defaultDividerStyles: DividerStyles = {
  ...defaultBaseStyles,
  borderWidth: '1px',
  borderColor: '#e0e0e0',
  borderStyle: 'solid',
  marginTop: '16px',
  marginBottom: '16px',
}

export const defaultTableStyles: TableStyles = {
  ...defaultBaseStyles,
  fontSize: '13px',
  fontFamily: 'Arial, sans-serif',
  borderWidth: '1px',
  borderColor: '#dddddd',
  headerBackgroundColor: '#f5f5f5',
  headerTextColor: '#333333',
  cellPadding: '8px',
}

export const defaultTemplateSettings: TemplateSettings = {
  width: '600px',
  backgroundColor: '#f0f0f0',
  fontFamily: 'Arial, sans-serif',
  bodyPadding: '20px',
}

export function createDefaultComponent(type: 'heading'): HeadingComponent
export function createDefaultComponent(type: 'text'): TextComponent
export function createDefaultComponent(type: 'image'): ImageComponent
export function createDefaultComponent(type: 'button'): ButtonComponent
export function createDefaultComponent(type: 'divider'): DividerComponent
export function createDefaultComponent(type: 'table'): TableComponent
export function createDefaultComponent(type: ComponentType): EmailComponent {
  const id = uuidv4()
  switch (type) {
    case 'heading':
      return {
        id,
        type: 'heading',
        content: { text: '标题' },
        styles: { ...defaultHeadingStyles },
      }
    case 'text':
      return {
        id,
        type: 'text',
        content: { text: '在此输入文本内容，支持 {{变量名}} 占位符。' },
        styles: { ...defaultTextStyles },
      }
    case 'image':
      return {
        id,
        type: 'image',
        content: { src: 'https://picsum.photos/600/200', alt: '图片' },
        styles: { ...defaultImageStyles },
      }
    case 'button':
      return {
        id,
        type: 'button',
        content: { text: '立即查看', href: '#' },
        styles: { ...defaultButtonStyles },
      }
    case 'divider':
      return {
        id,
        type: 'divider',
        content: {},
        styles: { ...defaultDividerStyles },
      }
    case 'table':
      return {
        id,
        type: 'table',
        content: {
          headers: ['表头1', '表头2', '表头3'],
          rows: [
            ['数据1', '数据2', '数据3'],
            ['数据4', '数据5', '数据6'],
          ],
        },
        styles: { ...defaultTableStyles },
      }
    default:
      throw new Error(`Unknown component type: ${type}`)
  }
}
