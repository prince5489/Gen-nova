import React, { useState, useContext } from 'react'
import './sidebar.css'
import { assets } from '../../assets/assets.js'
import { context } from '../../contex/chatContext.js'

const Sidebar = () => {
  const [extended, setExtended] = useState(false)
  const {
    chatHistory, setPanel, panel, apiKey, setApiKey, loading, setImage, newChat: reset,
    activeChatId,

    loadChat,
    deleteChat,
  } = useContext(context)

  const formatTime = (ts) => {
    if (!ts) return ''
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  return (
    <aside className={`sidebar-elite ${extended ? 'extended' : 'collapsed'}`}>
      {/* ── Header ── */}
      <div className="sidebar-header">
        <button aria-label="Toggle history" className="menu-wrapper" onClick={() => setExtended(prev => !prev)}>
          <img src={assets.menu_icon} alt="Toggle" className="menu-icon" />
        </button>
        {extended && <h1 className="sidebar-logo elite-text-accent">Gen-Nova</h1>}
      </div>

      {/* ── Primary Actions ── */}
      <div className="sidebar-actions">
        <button className="new-session-btn elite-action-btn" aria-label="New session" onClick={() => { reset(); setExtended(false) }}>
          <div className="btn-overlay"></div>
          <img src={assets.plus_icon} alt="+" />
          {extended && <span>New Session</span>}
        </button>
      </div>

      {/* ── Recent History ── */}
      <div className="sidebar-scroll-area">
        {extended && <p className="section-label">Recents</p>}

        <div className="history-list">
          {chatHistory.map((chat) => (
            <div
              key={chat.id}
              className={`history-item ${chat.id === activeChatId ? 'active' : ''}`}
              title={chat.title} onClick={() => { loadChat(chat.id); setExtended(false) }}
            >
              <div className="item-icon-box">
                <img src={assets.message_icon} alt="" />
              </div>

              {extended && (
                <>
                  <div className="item-content">
                    <p className="item-title">{chat.title}</p>
                    <span className="item-meta">{formatTime(chat.createdAt)}</span>
                  </div>
                  <button
                    aria-label="Delete chat" className="item-delete"
                    onClick={(e) => { e.stopPropagation(); deleteChat(chat.id); }}
                  >
                    ×
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer Tools ── */}
      <div className="sidebar-footer">
        {[
          { icon: assets.question_icon, label: 'Help' },
          { icon: assets.setting_icon, label: 'Settings' },
        ].map((item, i) => (
          <button key={i} onClick={() => setPanel(item.label)} className="footer-item" title={item.label}>
            <img src={item.icon} alt={item.label} />
            {extended && <span>{item.label}</span>}
          </button>
        ))}
      </div>
      {panel && <dialog open className="settings">
        <button className="close" onClick={() => setPanel('')} aria-label="Close">×</button>
        <h2>{panel}</h2>
        {panel === 'Help' ? <p>Enter sends a message. Shift + Enter adds a line. Stop cancels a reply. Open the sidebar to revisit or delete chats. Up to 50 chats are saved in this browser. Local AI works best with short prompts.</p> :
        <form onSubmit={e => {
          e.preventDefault()
          const key = new FormData(e.currentTarget).get('key').trim()
          setApiKey(key)
          if (!key) setImage('')
          setPanel('')
        }}>
          <p>Leave the key empty for on-device chat. For cloud chat and images, use a personal OpenRouter key. Messages and images are sent to OpenRouter’s free model router. The key stays in memory until reload.</p>
          <label>OpenRouter API key<input name="key" type="password" autoComplete="off" defaultValue={apiKey} /></label>
          <button disabled={loading}>Save settings</button>
        </form>}
      </dialog>}
    </aside>
  )
}

export default Sidebar