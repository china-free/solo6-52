import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { EmailComponent, Template, ComponentType, ComponentStyles } from '../types'
import { createDefaultComponent, defaultTemplateSettings } from '../constants/defaultStyles'

interface TemplateContextType {
  template: Template
  selectedComponentId: string | null
  setSelectedComponentId: (id: string | null) => void
  addComponent: (type: ComponentType, index?: number) => void
  updateComponent: (id: string, updates: Partial<EmailComponent>) => void
  updateComponentStyles: (id: string, styles: Partial<ComponentStyles>) => void
  deleteComponent: (id: string) => void
  moveComponent: (fromIndex: number, toIndex: number) => void
  updateSettings: (settings: Partial<Template['settings']>) => void
  loadTemplate: (template: Template) => void
  resetTemplate: () => void
}

const TemplateContext = createContext<TemplateContextType | null>(null)

const createNewTemplate = (): Template => ({
  id: uuidv4(),
  name: '新邮件模板',
  settings: { ...defaultTemplateSettings },
  components: [],
})

export function TemplateProvider({ children }: { children: ReactNode }) {
  const [template, setTemplate] = useState<Template>(createNewTemplate())
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null)

  const addComponent = useCallback((type: ComponentType, index?: number) => {
    const createFn = createDefaultComponent as (t: ComponentType) => EmailComponent
    const newComponent = createFn(type)

    setTemplate((prev) => {
      const newComponents = [...prev.components]
      if (typeof index === 'number' && index >= 0) {
        newComponents.splice(index, 0, newComponent)
      } else {
        newComponents.push(newComponent)
      }
      return { ...prev, components: newComponents }
    })

    setSelectedComponentId(newComponent.id)
  }, [])

  const updateComponent = useCallback((id: string, updates: Partial<EmailComponent>) => {
    setTemplate((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === id ? { ...c, ...updates } as EmailComponent : c
      ),
    }))
  }, [])

  const updateComponentStyles = useCallback((id: string, styles: Partial<ComponentStyles>) => {
    setTemplate((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === id ? { ...c, styles: { ...c.styles, ...styles } } as EmailComponent : c
      ),
    }))
  }, [])

  const deleteComponent = useCallback((id: string) => {
    setTemplate((prev) => ({
      ...prev,
      components: prev.components.filter((c) => c.id !== id),
    }))
    setSelectedComponentId(null)
  }, [])

  const moveComponent = useCallback((fromIndex: number, toIndex: number) => {
    setTemplate((prev) => {
      const newComponents = [...prev.components]
      const [moved] = newComponents.splice(fromIndex, 1)
      newComponents.splice(toIndex, 0, moved)
      return { ...prev, components: newComponents }
    })
  }, [])

  const updateSettings = useCallback((settings: Partial<Template['settings']>) => {
    setTemplate((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...settings },
    }))
  }, [])

  const loadTemplate = useCallback((newTemplate: Template) => {
    setTemplate(newTemplate)
    setSelectedComponentId(null)
  }, [])

  const resetTemplate = useCallback(() => {
    setTemplate(createNewTemplate())
    setSelectedComponentId(null)
  }, [])

  return (
    <TemplateContext.Provider
      value={{
        template,
        selectedComponentId,
        setSelectedComponentId,
        addComponent,
        updateComponent,
        updateComponentStyles,
        deleteComponent,
        moveComponent,
        updateSettings,
        loadTemplate,
        resetTemplate,
      }}
    >
      {children}
    </TemplateContext.Provider>
  )
}

export function useTemplate() {
  const context = useContext(TemplateContext)
  if (!context) {
    throw new Error('useTemplate must be used within a TemplateProvider')
  }
  return context
}
