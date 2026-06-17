import { useState } from 'react'
import { useTemplate } from '../context/TemplateContext'
import { generateHtml } from '../utils/htmlGenerator'

interface Props {
  onClose: () => void
}

type ClientType = 'gmail' | 'outlook' | 'apple' | 'mobile'

const clients: { id: ClientType; name: string; icon: string }[] = [
  { id: 'gmail', name: 'Gmail', icon: '📧' },
  { id: 'outlook', name: 'Outlook', icon: '📨' },
  { id: 'apple', name: 'Apple Mail', icon: '🍎' },
  { id: 'mobile', name: '移动端', icon: '📱' },
]

export function PreviewModal({ onClose }: Props) {
  const { template } = useTemplate()
  const [activeClient, setActiveClient] = useState<ClientType>('gmail')

  const htmlContent = generateHtml(template)

  const getPreviewWidth = () => {
    if (activeClient === 'mobile') return '375px'
    return template.settings.width
  }

  return (
    <div className="preview-modal-overlay" onClick={onClose}>
      <div className="preview-modal" onClick={(e) => e.stopPropagation()}>
        <div className="preview-modal-header">
          <div className="preview-modal-title">邮件预览</div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: '#666' }}>模拟客户端：</span>
            <div className="client-tabs" style={{ marginBottom: 0 }}>
              {clients.map((client) => (
                <button
                  key={client.id}
                  className={`client-tab ${activeClient === client.id ? 'active' : ''}`}
                  onClick={() => setActiveClient(client.id)}
                >
                  <span style={{ marginRight: '4px' }}>{client.icon}</span>
                  {client.name}
                </button>
              ))}
            </div>
            <button className="btn btn-sm" onClick={onClose} style={{ marginLeft: '8px' }}>
              关闭
            </button>
          </div>
        </div>
        <div className="preview-modal-body">
          <div
            className={`email-client-${activeClient === 'mobile' ? 'apple' : activeClient}`}
            style={{
              maxWidth: getPreviewWidth(),
              margin: '0 auto',
            }}
          >
            <div className="preview-frame">
              <div className="preview-frame-header">
                {activeClient === 'gmail' && (
                  <>
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>📧 {template.name}</div>
                    <div style={{ fontSize: '11px', color: '#999' }}>发件人: noreply@example.com</div>
                  </>
                )}
                {activeClient === 'outlook' && (
                  <>
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>📩 {template.name}</div>
                    <div style={{ fontSize: '11px', color: '#999' }}>发件人: Microsoft Outlook</div>
                  </>
                )}
                {activeClient === 'apple' && (
                  <>
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>✉️ {template.name}</div>
                    <div style={{ fontSize: '11px', color: '#999' }}>发件人: Mail</div>
                  </>
                )}
                {activeClient === 'mobile' && (
                  <>
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>📱 {template.name}</div>
                    <div style={{ fontSize: '11px', color: '#999' }}>移动端预览</div>
                  </>
                )}
              </div>
              <div className="preview-frame-content">
                <iframe
                  title="email-preview"
                  srcDoc={htmlContent}
                  style={{
                    width: '100%',
                    height: activeClient === 'mobile' ? '600px' : '500px',
                    border: 'none',
                    display: 'block',
                  }}
                  sandbox="allow-same-origin"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
