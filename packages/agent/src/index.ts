import fetch from 'node-fetch'

const BACKEND = process.env.BACKEND_URL || 'http://localhost:3000'

async function sendNotification(payload: any) {
  const res = await fetch(`${BACKEND}/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  return res.ok
}

async function main() {
  // Simple demo: send a timestamp every 2 seconds, 5 times
  for (let i = 0; i < 5; i++) {
    const payload = { ts: new Date().toISOString(), value: Math.round(1000 * Math.random()) }
    try {
      const ok = await sendNotification(payload)
      console.log('sent', payload, ok)
    } catch (err) {
      console.error('failed to send', err)
    }
    await new Promise((r) => setTimeout(r, 2000))
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
