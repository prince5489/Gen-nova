import { useState, useRef } from 'react'
import { context as ChatContext } from './chatContext'
import { chat } from '../config/chat'

const storageKey = 'gemini_chat_history'
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved)) return saved.filter(c =>
      typeof c?.id === 'string' && typeof c.title === 'string' &&
      Array.isArray(c.messages) && c.messages.every(m =>
        ['user', 'model'].includes(m?.role) && typeof m.text === 'string')
    ).slice(0, 50)
  } catch { /* Storage can be disabled. */ }
  return []
}
    const suggestions = [
        { icon: "💡", label: "Explain a concept", prompt: "Explain how neural networks learn in simple terms" },
        { icon: "✍️", label: "Write something",   prompt: "Write a short poem about the ocean at night" },
        { icon: "🧑‍💻", label: "Help with code",  prompt: "How do I debounce a function in JavaScript?" },
        { icon: "📋", label: "Make a plan",       prompt: "Create a 30-day fitness plan for a beginner" },
    ];

export default function ContextProvider({ children }) {
  const [chatHistory, setHistory] = useState(load)
  const [activeChatId, setId] = useState(null)
  const [currentMessages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [image, setImage] = useState('')
  const [panel, setPanel] = useState('')
  const request = useRef(null)
  const history = useRef(chatHistory)

  function persist(chats) {
    history.current = chats.slice(0, 50)
    setHistory(history.current)
    try { localStorage.setItem(storageKey, JSON.stringify(history.current)) }
    catch { setError('History could not be saved on this device.') }
  }
  function stopGeneration() {
    request.current?.abort()
    request.current = null
    setStatus('')
  }
  function loadChat(id) {
    stopGeneration()
    const saved = history.current.find(c => c.id === id)
    setMessages(saved?.messages ?? [])
    setId(saved?.id ?? null)
    setError('')
    setImage('')
    setInput('')
  }
  function newChat() { loadChat(null) }
  function deleteChat(id) {
    if (activeChatId === id) newChat()
    persist(history.current.filter(c => c.id !== id))
  }
  async function onSent(prompt = input, regenerate = false) {
    const text = prompt.trim()
    if (!text || request.current) return
    if (image && !apiKey) return setPanel('Settings')
    const controller = new AbortController()
    request.current = controller
    const timeout = setTimeout(() => controller.abort(), apiKey ? 90000 : 240000)
    const before = regenerate ? currentMessages.slice(0, -2) : currentMessages
    const pending = [...before, { role: 'user', text, hasImage: !!image, timestamp: Date.now() }]
    setMessages(pending)
    setError('')
    try {
      const result = await chat(pending, apiKey, controller.signal, setStatus, image)
      if (request.current !== controller || controller.signal.aborted) return
      const messages = [...pending, { role: 'model', text: result, timestamp: Date.now() }]
      const old = history.current.find(c => c.id === activeChatId)
      const entry = { id: activeChatId || crypto.randomUUID(), title: old?.title || text.slice(0, 60),
        createdAt: old?.createdAt || Date.now(), messages }
      persist([entry, ...history.current.filter(c => c.id !== entry.id)])
      setMessages(messages)
      setId(entry.id)
      setInput('')
      setImage('')
    } catch (err) {
      if (request.current !== controller) return
      setMessages(currentMessages)
      if (!regenerate) setInput(text)
      setError(controller.signal.aborted ? 'Request timed out. Try again.' : err.message)
    } finally {
      clearTimeout(timeout)
      if (request.current === controller) {
        request.current = null
        setStatus('')
      }
    }
  }
  function cancel() {
    stopGeneration()
    setMessages(history.current.find(c => c.id === activeChatId)?.messages ?? [])
    setInput(currentMessages.at(-1)?.text || '')
  }
  return <ChatContext.Provider value={{ chatHistory, activeChatId, currentMessages, newChat, loadChat,
    deleteChat, input, setInput, status, loading: !!status, error, setError, suggestions,
    onSent, stopGeneration: cancel, apiKey, setApiKey, image, setImage, panel, setPanel }}>
    {children}
  </ChatContext.Provider>
}
