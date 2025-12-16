import express from 'express'
import path from 'path'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000

app.use(cors())
app.use(express.json())

// Serve frontend build if present
const frontendDist = path.resolve(__dirname, '..', '..', 'frontend', 'dist')
app.use(express.static(frontendDist))

// SSE clients
const clients: Array<express.Response> = []

app.get('/sse', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  })
  res.flushHeaders()

  res.write('\n')
  clients.push(res)

  req.on('close', () => {
    const idx = clients.indexOf(res)
    if (idx !== -1) clients.splice(idx, 1)
  })
})

app.post('/notify', (req, res) => {
  const payload = req.body
  const data = JSON.stringify(payload)
  console.log("/notify", payload)
  // Broadcast to SSE clients
  clients.forEach((c) => {
    try {
      c.write(`data: ${data}\n\n`)
    } catch (e) {
      // ignore
    }
  })
  res.status(200).json({ ok: true })
})

// fallback for SPA
app.get('/*path', (_req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`)
})
