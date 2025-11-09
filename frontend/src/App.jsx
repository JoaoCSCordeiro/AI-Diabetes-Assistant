import React, { useState } from 'react'

export default function App() {
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState(null)
  const [loading, setLoading] = useState(false)

  async function send() {
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      const data = await res.json()
      setReply(data.reply)
    } catch (e) {
      setReply('Error: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: 24 }}>
      <h1>Health Literacy Assistant</h1>
      <div>
        <textarea value={message} onChange={e => setMessage(e.target.value)} rows={6} cols={60} />
      </div>
      <div style={{ marginTop: 8 }}>
        <button onClick={send} disabled={loading || !message.trim()}>
          {loading ? 'Sending...' : 'Send'}
        </button>
      </div>
      <div style={{ marginTop: 16 }}>
        <h3>Reply</h3>
        <div style={{ whiteSpace: 'pre-wrap', border: '1px solid #eee', padding: 12, minHeight: 60 }}>{reply}</div>
      </div>
    </div>
  )
}
