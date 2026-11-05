import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5180'
const PORT = 9334

const chrome = spawn(EDGE, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`,
  '--user-data-dir=C:/Users/TecInfo-02/AppData/Local/Temp/opencode/edge-profile2',
  'about:blank',
])

async function fetchTargets() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      const targets = await response.json()
      if (targets.length) return targets
    } catch {
      /* retry */
    }
    await sleep(250)
  }
  throw new Error('no targets')
}

const targets = await fetchTargets()
const page = targets.find((t) => t.type === 'page')
const socket = new WebSocket(page.webSocketDebuggerUrl)
let messageId = 0
const pending = new Map()
const logs = []

socket.addEventListener('message', (event) => {
  const payload = JSON.parse(event.data)
  if (payload.id && pending.has(payload.id)) {
    pending.get(payload.id)(payload)
    pending.delete(payload.id)
  }
  if (payload.method === 'Runtime.consoleAPICalled') {
    logs.push(`[${payload.params.type}] ${payload.params.args.map((a) => a.value ?? a.description).join(' ')}`)
  }
  if (payload.method === 'Runtime.exceptionThrown') {
    logs.push(`[error] ${payload.params.exceptionDetails.text} ${payload.params.exceptionDetails.exception?.description ?? ''}`)
  }
})

await new Promise((resolve) => socket.addEventListener('open', resolve))

function send(method, params = {}) {
  messageId += 1
  const id = messageId
  return new Promise((resolve) => {
    pending.set(id, resolve)
    socket.send(JSON.stringify({ id, method, params }))
  })
}

await send('Runtime.enable')
await send('Page.enable')

await send('Page.navigate', { url: `${BASE}/#/login` })
await sleep(1500)
await send('Runtime.evaluate', { expression: "localStorage.setItem('schoolplay.session','active')" })
await send('Page.navigate', { url: `${BASE}/#/inicio` })
await sleep(2500)

const info = await send('Runtime.evaluate', {
  expression: `JSON.stringify({
    url: location.href,
    bodyLength: document.body.innerHTML.length,
    rootLength: document.getElementById('root')?.innerHTML.length ?? -1,
    text: document.body.innerText.slice(0, 400),
  })`,
  returnByValue: true,
})

console.log(info.result?.result?.value)
console.log('--- console ---')
console.log(logs.join('\n'))

socket.close()
chrome.kill()
process.exit(0)
