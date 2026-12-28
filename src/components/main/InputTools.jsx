import { useRef, useState, useEffect } from 'react'
import { assets } from '../../assets/assets'

export default function InputTools({ apiKey, setImage, setPanel, setError, setInput, loading }) {
  const file = useRef(null)
  const speech = useRef(null)
  const [listening, setListening] = useState(false)
  useEffect(() => () => speech.current?.abort(), [])
  function dictate() {
    if (listening) return speech.current.stop()
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) return setError('Voice input is unavailable in this browser.')
    const mic = new Recognition()
    speech.current = mic
    mic.onresult = e => setInput(prev => (prev + ' ' + e.results[0][0].transcript).trim())
    mic.onerror = () => setError('Voice input failed. Check microphone access or type your message.')
    mic.onend = () => setListening(false)
    setError('')
    try { mic.start(); setListening(true) } catch { setError('Unable to start voice input.') }
  }
  return <div className="input-tools">
    <input hidden type="file" ref={file} accept="image/jpeg,image/png,image/webp" onChange={e => {
      const selected = e.target.files[0]
      e.target.value = ''
      if (!selected) return
      if (!['image/jpeg','image/png','image/webp'].includes(selected.type) || selected.size > 4000000)
        return setError('Choose a PNG, JPEG or WebP up to 4 MB.')
      const reader = new FileReader()
      reader.onload = () => { setImage(reader.result); setError('') }
      reader.onerror = () => setError('Unable to read image.')
      reader.readAsDataURL(selected)
    }} />
    <button disabled={loading} title="Attach image" className="tool-btn" onClick={() => apiKey ? file.current.click() : setPanel('Settings')}><img src={assets.gallery_icon} alt="Attach image" /></button>
    <button disabled={loading} title="Voice input" className="tool-btn" aria-pressed={listening} onClick={dictate}><img src={assets.mic_icon} alt="Voice input" /></button>
  </div>
}
