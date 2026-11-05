import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5180'
const OUT = process.env.OUT_DIR || 'C:/Users/TecInfo-02/AppData/Local/Temp/opencode/shots'
const PORT = 9333

mkdirSync(OUT, { recursive: true })

const profiles = [
  { name: 'desktop', width: 1440, height: 1000, mobile: false },
  { name: 'tablet', width: 900, height: 1000, mobile: false },
  { name: 'mobile', width: 390, height: 844, mobile: true },
]

const routes = [
  { name: 'login', hash: '#/login', auth: false },
  { name: 'inicio', hash: '#/inicio', auth: true },
  { name: 'agenda', hash: '#/agenda', auth: true },
  { name: 'tarefas', hash: '#/tarefas', auth: true },
  { name: 'comunicados', hash: '#/comunicados', auth: true },
  { name: 'mensagens', hash: '#/mensagens', auth: true },
  { name: 'calendario', hash: '#/calendario', auth: true },
  { name: 'desempenho', hash: '#/desempenho', auth: true },
  { name: 'perfil', hash: '#/perfil', auth: true },
]

const only = process.argv[2]

const chrome = spawn(EDGE, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`,
  '--user-data-dir=C:/Users/TecInfo-02/AppData/Local/Temp/opencode/edge-profile',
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
  throw new Error('Could not connect to Edge debugging port')
}

const targets = await fetchTargets()
const page = targets.find((target) => target.type === 'page')
if (!page) throw new Error('No page target')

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

for (const profile of profiles) {
  if (only && only !== profile.name) continue

  await send('Emulation.setDeviceMetricsOverride', {
    width: profile.width,
    height: profile.height,
    deviceScaleFactor: 1,
    mobile: profile.mobile,
  })

  for (const route of routes) {
    await send('Page.navigate', { url: `${BASE}/#/login` })
    await sleep(800)

    if (route.auth) {
      await evaluate("localStorage.setItem('schoolplay.session', 'active')")
      await evaluate(`location.hash = '${route.hash}'`)
      await send('Page.reload', { ignoreCache: true })
      await sleep(1800)
    } else {
      await evaluate("localStorage.removeItem('schoolplay.session')")
      await evaluate(`location.hash = '${route.hash}'`)
      await send('Page.reload', { ignoreCache: true })
      await sleep(1400)
    }

    const check = await evaluate(
      `JSON.stringify({ url: location.hash, text: document.body.innerText.slice(0, 80) })`,
    )
    console.log(`  ${profile.name}-${route.name} -> ${check}`)

    const metrics = await send('Page.getLayoutMetrics')
    const contentHeight = Math.min(
      Math.ceil(metrics.result.cssContentSize.height),
      4200,
    )

    // Resize the viewport to the full content height so the whole page is painted.
    await send('Emulation.setDeviceMetricsOverride', {
      width: profile.width,
      height: Math.max(contentHeight, profile.height),
      deviceScaleFactor: 1,
      mobile: profile.mobile,
    })
    await sleep(500)

    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
    })

    writeFileSync(`${OUT}/${profile.name}-${route.name}.png`, Buffer.from(shot.result.data, 'base64'))
    console.log(`saved ${profile.name}-${route.name}.png (${contentHeight}px)`)
  }
}

socket.close()
chrome.kill()
process.exit(0)
