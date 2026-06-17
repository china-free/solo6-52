import type { HeadingStyles, TextStyles, ImageStyles, ButtonStyles, DividerStyles, TableStyles, TemplateSettings } from '../types'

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
