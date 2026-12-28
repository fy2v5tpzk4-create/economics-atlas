// Only built-ins are needed. Rooms and capabilities never leave process memory.
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'
import { performance } from 'node:perf_hooks'

function requireValue(condition, status = 400) {
  if (!condition) throw Object.assign(new Error('Request declined'), {status})
}

const key = () => randomBytes(24).toString('base64url')

async function parseBody(req) {
  requireValue(req.method === 'POST', 405)
  requireValue(/^application\/json(?:;|$)/i.test(req.headers['content-type'] || ''), 415)
  // Cross-origin browsers cannot post JSON without preflight. No CORS opt-in.
  const origin = req.headers.origin
  if (origin) requireValue(['https://','http://'].some(p => p + req.headers.host === origin), 403)
  if (req.headers['sec-fetch-site']) requireValue(req.headers['sec-fetch-site'] === 'same-origin', 403)
  let n = 0
  const parts = []
  for await (const chunk of req) {
    n += chunk.length
    requireValue(n <= 4096, 413)
    parts.push(chunk)
  }
  try {
    const value = JSON.parse(Buffer.concat(parts).toString())
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
  } catch {}
  requireValue(false)
}

import { createWorld, act, step, applyPlan } from './engine.js'

const roles = ['government','enterprise','consumer']
const alive = (seat,t) => seat && t - seat.last < 8000
function members(r,t) {
  const present = roles.filter(role => alive(r.seats.get(role),t))
  const missing = roles.filter(role => !present.includes(role))
  if (String(missing) !== String(r.world.ai)) {
    r.world.ai = missing
    r.revision++
    r.votes.clear() // A membership change requires fresh confirmation.
  }
  if (!present.length) r.paused = true
  if (t >= r.expireVote) r.votes.clear()
  return present
}

export function createAtlasServer({now = () => performance.now(), automatic = true} = {}) {
  const rooms = new Map()
  function tick() {
    const t = now()
    for (const [room,r] of rooms) {
      if (t - r.last > 1800000) {
        rooms.delete(room)
        continue
      }
      members(r,t)
      const dt = Math.max(0, Math.min(1000, t - r.tick))
      r.tick = t
      if (!r.paused && !r.world.over) {
        r.credit += dt * speeds[r.rate - 1]
        while (r.credit >= 1000 && !r.world.over) {
          step(r.world)
          r.revision++
          r.credit -= 1000
        }
        if (r.world.over) r.paused = true
      }
    }
  }

  function request(b) {
    const t = now()
    const {op,role} = b
    const joining = op === 'join' || op === 'create'
    requireValue(roles.includes(role))
    let room = b.room
    if (op === 'create') {
      requireValue(rooms.size < 32,503)
      requireValue(['easy','normal','hard'].includes(b.difficulty))
      room = key()
      const world = createWorld({mode:'coop',role,difficulty:b.difficulty,seed:randomBytes(4).readUInt32LE() || 1})
      rooms.set(room,{world,seats:new Map(),paused:true,rate:1,credit:0,revision:1,
        last:t,tick:t,votes:new Set(),expireVote:0})
    }
    const r = rooms.get(room)
    requireValue(r,404)
    members(r,t)
    if (joining) {
      requireValue(!r.seats.has(role),409)
      r.seats.set(role,{token:key(),last:t,seq:0,next:t})
    }
    const seat = r.seats.get(role)
    requireValue(seat && (joining || seat.token === b.token),403)
    r.last = seat.last = t
    const active = members(r,t)
    if (!joining && op !== 'poll') {
      requireValue(Number.isSafeInteger(b.seq) && b.seq === seat.seq + 1,409)
      if (op === 'leave') {
        r.seats.delete(role)
        members(r,t)
        return {left:true}
      }
      requireValue(!r.world.over,409)
      requireValue(t >= seat.next,429)
      if (op === 'pause') {
        requireValue(b.paused === r.paused,409)
        if (!r.votes.size) r.expireVote = t + 30000
        if (r.votes.has(role)) r.votes.delete(role)
        else r.votes.add(role)
        if (active.every(x => r.votes.has(x))) {
          r.paused = !r.paused
          r.tick = t
          r.votes.clear()
        }
      } else if (op === 'speed') {
        requireValue(Number.isInteger(b.rate) && b.rate >= 1 && b.rate <= 5)
        r.rate = b.rate
      } else if(op==='plan'){
        requireValue(applyPlan(r.world,role,b.items),422)
        r.revision++
      } else {
        requireValue(op === 'act' && validAction(b.action, role))
        requireValue(act(r.world,role,b.action),422)
        r.revision++
      }
      seat.seq++
      seat.next = t + 50
    }
    return {room,token:seat.token,seq:seat.seq,role,paused:r.paused,rate:r.rate,
      active,votes:[...r.votes],revision:r.revision,
      world:joining || b.revision !== r.revision ? r.world : undefined}
  }

  const server = createServer({requestTimeout:10000}, async (req,res) => {
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Referrer-Policy','no-referrer')
    try {
      let payload
      if (req.url === '/api/coop') {
        res.setHeader('Content-Type','application/json')
        payload = JSON.stringify(request(await parseBody(req)))
      } else {
        requireValue(req.method === 'GET' && ['/', '/index.html','/sw.js'].includes(req.url),404)
        const worker=req.url==='/sw.js'
        res.setHeader('Content-Type',worker?'application/javascript':'text/html; charset=utf-8')
        payload = await readFile(new URL(worker?'./dist/sw.js':'./dist/index.html',import.meta.url))
      }
      if (/\bgzip\b/.test(req.headers['accept-encoding'] || '') && payload.length > 2048) {
        res.setHeader('Content-Encoding','gzip')
        payload = gzipSync(payload,{level:1})
      }
      res.end(payload)
    } catch (err) {
      res.statusCode = err.status || 500
      if (!err.status) console.error('Atlas internal error',err.name)
      res.end('{}')
    }
  })
  server.advance = tick
  if (automatic) {
    const timer = setInterval(tick,50)
    server.on('close',() => clearInterval(timer))
  }
  return server
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  createAtlasServer().listen(Number(process.env.PORT || 8787),process.env.HOST || '127.0.0.1',
    () => console.log('Economics Atlas • co-op ready'))

import { policies, firmActions, householdActions } from './bounds.js'
const speeds = [1,3,7,15,30]

function validAction(a,role) {
  if (!a || typeof a.key !== 'string' || !Number.isFinite(a.value)) return false
  if (Object.keys(a).some(k => !['key','value','firm'].includes(k))) return false
  if (role === 'enterprise' && (!Number.isSafeInteger(a.firm) || a.firm < 0)) return false
  if (role !== 'enterprise' && a.firm !== undefined) return false
  if (a.key === 'loan' && role !== 'government') return true
  if (a.key === 'create' && role === 'enterprise') return Number.isSafeInteger(a.value)
  const allowed = role === 'government' ? policies : role === 'enterprise' ? firmActions : householdActions
  if (!Object.hasOwn(allowed,a.key)) return false
  if (['career','seek','hiring'].includes(a.key) && !Number.isInteger(a.value)) return false
  const [min,max] = allowed[a.key]
  return a.value >= min && a.value <= max
}
