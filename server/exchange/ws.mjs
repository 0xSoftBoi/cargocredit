// Minimal RFC 6455 WebSocket server (zero dependencies): text frames,
// fragmentation, ping/pong, close, 1 MiB max message, permessage-deflate off.

import { createHash } from 'node:crypto'
import { EventEmitter } from 'node:events'

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
const MAX_MSG = 1 << 20

export class WsConn extends EventEmitter {
  constructor(socket, req) {
    super()
    this.socket = socket
    this.req = req
    this.buf = Buffer.alloc(0)
    this.frag = null
    this.open = true
    this.lastSeen = Date.now()
    socket.setNoDelay(true)
    socket.on('data', (d) => this.onData(d))
    socket.on('close', () => this.terminate())
    socket.on('error', () => this.terminate())
  }

  onData(chunk) {
    this.lastSeen = Date.now()
    this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk
    while (this.open) {
      if (this.buf.length < 2) return
      const b0 = this.buf[0], b1 = this.buf[1]
      const fin = (b0 & 0x80) !== 0
      const op = b0 & 0x0f
      const masked = (b1 & 0x80) !== 0
      let len = b1 & 0x7f
      let off = 2
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4 }
      else if (len === 127) {
        if (this.buf.length < 10) return
        const hi = this.buf.readUInt32BE(2)
        if (hi) return this.close(1009, 'message too big')
        len = this.buf.readUInt32BE(6); off = 10
      }
      if (len > MAX_MSG) return this.close(1009, 'message too big')
      if (!masked) return this.close(1002, 'client frames must be masked')
      if (this.buf.length < off + 4 + len) return
      const mask = this.buf.subarray(off, off + 4)
      const payload = Buffer.from(this.buf.subarray(off + 4, off + 4 + len))
      for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3]
      this.buf = this.buf.subarray(off + 4 + len)
      if (op === 0x8) { this.close(1000); return }
      if (op === 0x9) { this.frame(0xa, payload); continue }
      if (op === 0xa) continue
      if (op === 0x1 || op === 0x2) {
        if (fin) this.emit('message', payload.toString('utf8'))
        else this.frag = [payload]
        continue
      }
      if (op === 0x0 && this.frag) {
        this.frag.push(payload)
        const total = this.frag.reduce((n, b) => n + b.length, 0)
        if (total > MAX_MSG) return this.close(1009, 'message too big')
        if (fin) { const m = Buffer.concat(this.frag).toString('utf8'); this.frag = null; this.emit('message', m) }
        continue
      }
      return this.close(1002, 'protocol error')
    }
  }

  frame(op, payload) {
    if (!this.open || this.socket.destroyed) return
    const len = payload.length
    let head
    if (len < 126) { head = Buffer.alloc(2); head[1] = len }
    else if (len < 65536) { head = Buffer.alloc(4); head[1] = 126; head.writeUInt16BE(len, 2) }
    else { head = Buffer.alloc(10); head[1] = 127; head.writeUInt32BE(0, 2); head.writeUInt32BE(len, 6) }
    head[0] = 0x80 | op
    // Back-pressure: drop slow consumers rather than buffer unboundedly.
    if (this.socket.writableLength > 8 * MAX_MSG) return this.terminate()
    this.socket.write(Buffer.concat([head, payload]))
  }

  send(obj) { this.frame(0x1, Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj))) }
  ping() { this.frame(0x9, Buffer.alloc(0)) }

  close(code = 1000, reason = '') {
    if (!this.open) return
    const r = Buffer.from(reason)
    const p = Buffer.alloc(2 + r.length)
    p.writeUInt16BE(code, 0); r.copy(p, 2)
    this.frame(0x8, p)
    this.open = false
    this.socket.end()
    this.emit('close')
  }

  terminate() {
    if (this.open) { this.open = false; this.emit('close') }
    this.socket.destroy()
  }
}

/** Complete the HTTP upgrade handshake; returns a WsConn or null. */
export function acceptUpgrade(req, socket) {
  const key = req.headers['sec-websocket-key']
  if (req.headers.upgrade?.toLowerCase() !== 'websocket' || typeof key !== 'string') {
    socket.end('HTTP/1.1 400 Bad Request\r\n\r\n')
    return null
  }
  const accept = createHash('sha1').update(key + GUID).digest('base64')
  socket.write([
    'HTTP/1.1 101 Switching Protocols',
    'Upgrade: websocket',
    'Connection: Upgrade',
    `Sec-WebSocket-Accept: ${accept}`,
    '', '',
  ].join('\r\n'))
  return new WsConn(socket, req)
}
