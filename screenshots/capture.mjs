import { spawn } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const folder = path.dirname(fileURLToPath(import.meta.url))
const frontend = path.resolve(folder, '../frontend')
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5488', '--strictPort'], { cwd: frontend, stdio: 'ignore', windowsHide: true })
const edge = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-proxy-server', '--remote-debugging-port=9488', `--user-data-dir=${path.join(folder, 'capture-profile')}`, 'about:blank'], { stdio: 'ignore', windowsHide: true })
let socket
try {
  let pages
  for (let i = 0; i < 60; i++) {
    try { pages = await (await fetch('http://127.0.0.1:9488/json/list')).json(); await fetch('http://127.0.0.1:5488/'); break } catch { await delay(500) }
  }
  if (!pages?.[0]) throw new Error('Browser did not start')
  socket = new WebSocket(pages[0].webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  let id = 0
  const pending = new Map()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id)
      pending.delete(message.id)
      message.error ? reject(new Error(message.error.message)) : resolve(message.result)
    }
  }
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id
    pending.set(requestId, { resolve, reject })
    socket.send(JSON.stringify({ id: requestId, method, params }))
  })
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await send('Page.navigate', { url: 'http://127.0.0.1:5488/' })
  let status
  for (let i = 0; i < 45; i++) {
    await delay(1000)
    const result = await send('Runtime.evaluate', { expression: `JSON.stringify({ ready: document.readyState, title: document.querySelector('.hero-caption h1')?.textContent, images: [...document.querySelectorAll('.hero img')].map(i => [i.complete, i.naturalWidth]), fonts: document.fonts.status })`, returnByValue: true })
    try { status = JSON.parse(result.result.value) } catch { continue }
    if (status.title && status.images.length >= 5 && status.images.every(([complete, width]) => complete && width > 0) && status.fonts === 'loaded') break
  }
  if (!status?.images?.every(([complete, width]) => complete && width > 0) || status.images.length < 5) throw new Error(`Hero images did not load: ${JSON.stringify(status)}`)
  await delay(800)
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  await writeFile(path.join(folder, 'homepage.png'), Buffer.from(shot.data, 'base64'))
  console.log('Saved homepage.png', status)
} finally {
  socket?.close()
  edge.kill()
  vite.kill()
}
