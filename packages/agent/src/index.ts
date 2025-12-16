import fetch from 'node-fetch'
import { Constants, NodeJSSerialConnection } from "@liamcottle/meshcore.js"

const BACKEND = process.env.BACKEND_URL || 'http://localhost:3000'

const usbPort = process.env.USB_PORT || '/dev/ttyUSB0'
const typeNames = ["None", "Contact", "Repeater", "Room"]
let connection: NodeJSSerialConnection

function getTimestamp() {
  return new Date().toISOString().slice(0, -5) + 'Z'
}

async function sendNotification(payload: any) {
  console.log('notify', payload)
  const res = await fetch(`${BACKEND}/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  return res.ok
}

async function onConnection() {
  console.log("Connected")
  try {
    const device = await connection.deviceQuery()
    console.log("Model:", device.manufacturerModel)
    console.log("Firmware build date:", device.firmware_build_date)
  } catch (e) {
    console.error("Error getting device info", e)
  }

  console.log("Sync Clock...")
  try {
    await connection.syncDeviceTime()
  } catch (e) {
    console.error("Error syncing device time", e)
  }

  console.log("Get Contacts...")
  try {
    const contacts = await connection.getContacts();
    for (const contact of contacts) {
      const typeName = typeNames[contact.type] || "Unknown"
      console.log(`${typeName}: ${contact.advName}; Public Key: ${Buffer.from(contact.publicKey).toString('hex')}`)
    }
  } catch (e) {
    console.error("Error getting contacts", e)
  }

  console.log("Get Channels...")
  try {
    const channels = await connection.getChannels()
    for (const channel of channels) {
      console.log(`${channel.channelIdx}: ${channel.name || 'Unknown'}`)
    }
  } catch (e) {
    console.error("Error retrieving channels", e)
  }

  // listen for new messages
  connection.on(Constants.PushCodes.MsgWaiting, async () => {
    try {
      const waitingMessages = await connection.getWaitingMessages()
      for (const message of waitingMessages) {
        if (message.contactMessage) {
          await onContactMessageReceived(message.contactMessage)
        } else if (message.channelMessage) {
          await onChannelMessageReceived(message.channelMessage)
        }
      }
    } catch (e) {
      console.error("Message could not be retrieved", e)
    }
  })
}

async function onContactMessageReceived(message) {
  console.log(`[${getTimestamp()}] Contact message`, message)
}

async function onChannelMessageReceived(message) {
  message.senderTimestampISO = (new Date(message.senderTimestamp * 1000)).toISOString()
  console.log(`[${getTimestamp()}] Channel message`, message)
  if (message.channelIdx >= 0) {
    // forward public channel messages to backend
    try {
      await sendNotification(message)
    } catch (err) {
      console.error('Failed to forward', err)
    }
  } 
  if (message.channelIdx > 0) {
    // respond to commands on other channels
    if (message.text.includes("/ping")) {
      await connection.sendChannelTextMessage(message.channelIdx, `PONG: ${message.pathLen}`)
      return
    }
    else if (message.text.includes("/date")) {
      await connection.sendChannelTextMessage(message.channelIdx, `DATE: ${new Date().toISOString()}`)
      return
    }
  }
}

async function main() {
  console.log(`Connecting to device on ${usbPort}...`)
  connection = new NodeJSSerialConnection(usbPort)
  connection.on("connected", onConnection)
  await connection.connect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
