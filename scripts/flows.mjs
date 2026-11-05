import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5180'
const OUT = 'C:/Users/TecInfo-02/AppData/Local/Temp/opencode/shots'
const PORT = 9335

mkdirSync(OUT, { recursive: true })

const chrome = spawn(EDGE, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`,
  '--user-data-dir=C:/Users/TecInfo-02/AppData/Local/Temp/opencode/edge-profile3',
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

socket.addEventListener('message', (event) => {
  const payload = JSON.parse(event.data)
  if (payload.id && pending.has(payload.id)) {
    pending.get(payload.id)(payload)
    pending.delete(payload.id)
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

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  return result.result?.result?.value
}

async function shoot(name) {
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(shot.result.data, 'base64'))
  console.log(`saved ${name}.png`)
}

await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride', {
  width: 1440,
  height: 1000,
  deviceScaleFactor: 1,
  mobile: false,
})

await send('Page.navigate', { url: `${BASE}/#/login` })
await sleep(1200)
await evaluate("localStorage.setItem('schoolplay.session','active')")

// 1. Command palette
await send('Page.navigate', { url: `${BASE}/#/inicio` })
await sleep(1200)
await evaluate("localStorage.setItem('schoolplay.session','active')")
await send('Page.reload', { ignoreCache: true })
await sleep(1600)
await evaluate(
  "document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',metaKey:true,bubbles:true}))",
)
await sleep(700)
await shoot('flow-command-palette')
await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))")
await sleep(400)

// 2. Child switcher popover
await evaluate("document.querySelector('.child-switcher__trigger').click()")
await sleep(500)
await shoot('flow-child-switcher')
await evaluate("document.body.click()")
await sleep(300)

// 3. Notifications popover
await evaluate("document.querySelector('.quick-btn').click()")
await sleep(500)
await shoot('flow-notifications')
await evaluate("document.body.click()")
await sleep(300)

// 4. Notice detail modal
await send('Page.navigate', { url: `${BASE}/#/comunicados` })
await sleep(1500)
await evaluate("document.querySelector('.notice-card').click()")
await sleep(700)
await shoot('flow-notice-modal')
await evaluate("document.querySelector('.modal__close').click()")
await sleep(400)

// 5. New task modal
await send('Page.navigate', { url: `${BASE}/#/tarefas` })
await sleep(1500)
await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Nova tarefa')).click()")
await sleep(700)
await shoot('flow-new-task-modal')
await evaluate("document.querySelector('.modal__close').click()")
await sleep(300)

// 6. Agenda lesson detail
await send('Page.navigate', { url: `${BASE}/#/agenda` })
await sleep(1500)
await evaluate("document.querySelector('.schedule-block').click()")
await sleep(700)
await shoot('flow-agenda-modal')

// 7. Task completed state + toast
await send('Page.navigate', { url: `${BASE}/#/tarefas` })
await sleep(1500)
await evaluate("document.querySelector('.task-check').click()")
await sleep(700)
await shoot('flow-task-toast')

// 8. Mobile drawer
await send('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 844,
  deviceScaleFactor: 1,
  mobile: true,
})
await send('Page.navigate', { url: `${BASE}/#/inicio` })
await sleep(1600)
await evaluate("document.querySelector('.mobile-menu').click()")
await sleep(700)
await shoot('flow-mobile-drawer')

socket.close()
chrome.kill()
process.exit(0)
