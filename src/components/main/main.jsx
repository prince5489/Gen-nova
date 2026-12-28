import React, { useContext, useRef, useEffect } from 'react'
import './main.css'
import { assets } from '../../assets/assets.js'
import { context } from '../../contex/chatContext.js';

import InputTools from './InputTools'

const Main = () => {
  const {
    input, setInput,
    onSent,
    loading, error, status, apiKey, image, setImage, setPanel, setError,
    currentMessages,
    suggestions,
    newChat,
    stopGeneration,
  } = useContext(context);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const hasMessages = currentMessages.length > 0;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, loading]);

  const handleSend = () => {
    if (input.trim() && !loading) {
      onSent();
      if (inputRef.current) inputRef.current.style.height = 'auto';
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <main className='main-workspace-elite'>
      {/* ── Top Navigation ── */}
      <header className="main-header-elite">
        <div className="header-left">
          <p className="breadcrumb">Workspace / Gen-Nova</p>
        </div>
        <div className="header-right">
          <button className="header-icon-btn-elite" onClick={newChat} title="New Chat">
            <img src={assets.plus_icon} alt="+" />
          </button>
          <div className="user-pill-elite">
            <span>{apiKey ? 'OpenRouter' : 'On device'}</span>
            <img src={assets.user_icon} alt="User" />
          </div>
        </div>
      </header>

      <div className="content-area-elite">
        {!hasMessages ? (
          /* ── Welcome Screen ── */
          <div className="welcome-view">
            <div className="hero-section">
              <h1 className="hero-title">
                Define the next breakthrough.
              </h1>
              <p className="hero-subtitle">Premium AI Assistant for Elite Workflows and Innovation.</p>
            </div>

            <div className="suggestion-grid">
              {suggestions.map((s, i) => (
                <button key={i} className="elite-glass-card suggestion-card" onClick={() => { onSent(s.prompt); }}>
                  <div className="card-top">
                    <span className="card-icon">{s.icon}</span>
                  </div>
                  <p>{s.prompt}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* ── Active Chat Stream ── */
          <div className="chat-stream">
            {currentMessages.map((msg, i) => (
              <div key={i} className={`message-row ${msg.role}`}>
                <div className="message-box">
                  {msg.role === 'model' && (
                    <div className="bot-avatar-wrapper">
                      <img src={assets.gemini_icon} alt="AI" className="elite-border-avatar" />
                    </div>
                  )}
                  <div className="text-bubble">
                    <p>{msg.hasImage && <small>Image attached<br /></small>}{msg.text}</p>
                  </div>
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="message-row model">
                <div className="message-box">
                  <div className="bot-avatar-wrapper">
                    <img src={assets.gemini_icon} alt="AI" className="elite-border-avatar spinning-elite" />
                  </div>
                  <div className="loading-shimmer-elite">
                    <div className="shimmer-line"></div>
                    <div className="shimmer-line short"></div>
                  </div>
                </div>
              </div>
            )}
            {loading && <p role="status">{status}</p>}
            {!loading && !input && !image && currentMessages.at(-1)?.role === "model" && !currentMessages.at(-2)?.hasImage && currentMessages.at(-2)?.role === "user" &&
              <button className="retry" onClick={() => onSent(currentMessages.at(-2).text, true)}>Regenerate</button>}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* ── Fixed Bottom Input ── */}
      <footer className="input-section">
        <div className="input-outer-container">
          {error && <p role="alert">{error}</p>}
          {image && <button disabled={loading} className="retry" onClick={() => setImage('')}>Remove image ×</button>}
          <div className="elite-input-panel">
            <InputTools {...{ apiKey, setImage, setPanel, setError, setInput, loading }} />
            <textarea
              ref={inputRef}
              rows={1} disabled={loading} aria-label="Message"
              placeholder="Message Gen-Nova..."
              value={loading ? '' : input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 150) + 'px';
              }}
              onKeyDown={handleKey}
            />
            <button 
              className={`elite-send-btn ${input.trim() ? 'ready' : ''}`} 
              aria-label={loading ? 'Stop' : 'Send'}
              onClick={loading ? stopGeneration : handleSend}
              disabled={!loading && !input.trim()}
            >
              {loading ? <div className="stop-icon" /> : <img src={assets.send_icon} alt="Send" />}
            </button>
          </div>
          <p className="footer-disclaimer">{apiKey ? 'Messages and attachments go to OpenRouter. Check important answers.' : 'On-device AI · The first message downloads a model. Check important answers.'}</p>
        </div>
      </footer>
    </main>
  );
};

export default Main;