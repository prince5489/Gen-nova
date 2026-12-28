let worker

function localChat(messages, signal, progress) {
  return new Promise((resolve, reject) => {
    worker ??= new Worker(new URL('./local.worker.js', import.meta.url), { type: 'module' })
    const fail = message => {
      worker?.terminate()
      worker = null
      reject(new Error(message))
    }
    const cancel = () => fail('Generation stopped.')
    signal.addEventListener('abort', cancel, { once: true })
    worker.onerror = () => fail('Local AI failed to start. Reload or try OpenRouter in Settings.')
    worker.onmessage = ({ data }) => {
      if (data.status) return progress(data.status)
      signal.removeEventListener('abort', cancel)
      if (data.error) fail(data.error)
      else resolve(data.text)
    }
    progress('Loading the on-device model…')
    worker.postMessage(messages)
  })
}

export async function chat(history, key, signal, progress, image) {
  const messages = history.slice(-11).map(m => ({
    role: m.role === 'user' ? 'user' : 'assistant', content: m.text,
  }))
  if (!key) {
    if (messages.at(-1).content.length > 3000) throw new Error('Shorten your message to 3,000 characters for local chat.')
    while (messages.length > 2 && messages.reduce((sum, m) => sum + m.content.length, 0) > 3200) {
      messages.splice(0, 2)
    }
    return localChat(messages, signal, progress)
  }
  if (image) {
    const last = messages.at(-1)
    last.content = [{ type: 'text', text: last.content }, { type: 'image_url', image_url: { url: image } }]
  }
  progress('Waiting for OpenRouter…')
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key, 'X-Title': 'Gen-Nova' },
    body: JSON.stringify({ model: 'openrouter/free', messages }),
  })
  if (response.status === 401 || response.status === 403) throw new Error('Check your OpenRouter key and permissions in Settings.')
  if (response.status === 429) throw new Error('OpenRouter rate limit reached. Try later or switch to local chat.')
  if (!response.ok) throw new Error('OpenRouter could not process this request. Try again or switch to local chat.')
  const data = await response.json()
  const text = data.choices?.[0]?.message?.content
  if (typeof text !== 'string' || !text.trim()) throw new Error('No answer returned. Try again.')
  return text.trim()
}
