import { useState } from 'react'
import { TemplateProvider } from './context/TemplateContext'
import { ComponentPanel } from './components/ComponentPanel'
import { CanvasEditor } from './components/CanvasEditor'
import { PropertyPanel } from './components/PropertyPanel'
import { Toolbar } from './components/Toolbar'
import type { ComponentType } from './types'
import './styles/global.css'

function App() {
  const [, setDraggingType] = useState<ComponentType | null>(null)

  return (
    <TemplateProvider>
      <div className="app-layout">
        <ComponentPanel onDragStart={setDraggingType} />
        <div className="main-content">
          <Toolbar />
          <CanvasEditor />
        </div>
        <PropertyPanel />
      </div>
    </TemplateProvider>
  )
}

export default App
