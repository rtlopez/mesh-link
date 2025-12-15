import React, { useEffect, useState } from 'react'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'

type Message = {
  ts: string
  value: number
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([])

  useEffect(() => {
    const s = new EventSource(`${BACKEND_URL}/sse`)
    s.onmessage = (e) => {
      try {
        const parsed = JSON.parse(e.data) as Message
        setMessages((m: Message[]) => [...m, parsed].slice(0, 100))
      } catch (err) {
        // ignore
      }
    }
    s.onerror = () => s.close()
    return () => s.close()
  }, [])

  return (
    <div style={{ padding: 20 }}>
      <h1>MeshCore Public - Realtime</h1>
      <ul>
        {messages.map((msg: Message, i: number) => (
          <li key={i}><pre>{i + 1}: {JSON.stringify(msg)}</pre></li>
        ))}
      </ul>
    </div>
  )
}
