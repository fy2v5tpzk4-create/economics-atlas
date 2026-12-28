// Browser-only transport. Never tick an online world on the client.
let current = null
let notify = () => {}
let panel
let lang = 'zh'
let timer
let queue = Promise.resolve()
const storageKey = 'atlas.coop.seat'
const tr = (zh,en) => lang === 'zh' ? zh : en
const labels = () => ({government:tr('政府','Government'),enterprise:tr('企业','Enterprise'),consumer:tr('家庭','Consumer')})
export function getSession() { return current }

function remembered() {
  try {return JSON.parse(sessionStorage.getItem(storageKey))} catch {return null}
}
function remember(value) {
  try {sessionStorage.setItem(storageKey,JSON.stringify(value))} catch {}
}
async function post(data) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(),5500)
  try {
    const res = await fetch('/api/coop',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(data),signal:controller.signal,redirect:'error',credentials:'omit'})
    if (!res.ok) throw res.status
    const result = await res.json()
    if (!result.left && !result.token) throw 503
    return result
  } finally { clearTimeout(timeout) }
}
function reason(code) {
  if (code === 409) return tr('席位已占用或操作已过期','Seat reserved or action expired')
  if (code === 403 || code === 404) return tr('房间或凭证无效，请检查服务器和邀请码','Room or credentials unavailable. Check server and invite.')
  if (code === 400 || code === 422) return tr('服务器拒绝该决策','Server rejected this decision')
  if (code === 429) return tr('请稍后重试','Too fast. Try again shortly.')
  return tr('无法连接房间服务器','Room server unreachable')
}
function refresh() {
  if (panel?.isConnected && panel.querySelector('[data-lobby]')) draw()
  notify(current)
}
function detach() {
  clearTimeout(timer)
  remember(null)
  current = null
  document.getElementById('coop-offline')?.remove()
  refresh()
}
function schedule(s) {
  clearTimeout(timer)
  timer = setTimeout(() => submit(s,'poll'),s.offline ? 2000 : 700)
}
function submit(s,op,args={}) {
  if (s !== current || (s.offline && op !== 'poll' && op !== 'leave')) return false
  queue = queue.catch(console.error).then(async () => {
    if (s !== current) return
    clearTimeout(timer)
    const {token,room,role,seq,revision} = s
    let data
    try {
      data = await post({op,token,room,role,seq:seq+1,revision,...args})
    } catch (code) {
      if (code === 403 || code === 404) {
        detach()
        alert(reason(code))
        return
      }
      if (typeof code !== 'number' || code >= 500) {
        s.offline = true
        if (!document.getElementById('coop-offline')) {
          const bar = document.createElement('button')
          bar.id = 'coop-offline'
          bar.className = 'primary'
          bar.style.cssText = 'position:fixed;bottom:1rem;left:1rem;z-index:9999'
          bar.textContent = tr('正在重连 · 点此断开','Reconnecting · tap to disconnect')
          bar.onclick = () => {if (confirm(tr('放弃本机席位凭证？','Discard this seat credential?'))) detach()}
          document.body.append(bar)
        }
      }
      schedule(s)
      if (op !== 'poll') alert(reason(code))
      return
    }
    if (current !== s) return
    if (data.left) return detach()
    document.getElementById('coop-offline')?.remove()
    Object.assign(s,data,{offline:false})
    schedule(s)
    refresh()
  })
  return true
}
async function connect(data) {
  if (current) return
  const response = await post(data)
  const s = current = {...response,
    plan:items => submit(s,'plan',{items}),
    send:action => submit(s,'act',{action}),
    pause:() => submit(s,'pause',{paused:s.paused}),
    speed:rate => submit(s,'speed',{rate}),
    leave:() => submit(s,'leave')}
  const {room,role,token} = s
  remember({room,role,token})
  schedule(s)
  refresh()
}

function draw() {
  const s = current
  const names = labels()
  const el = panel
  if (s) {
    if (!el.querySelector('[data-members]')) {
      el.innerHTML = `<section class="card" data-lobby><h3>${tr('私人房间','Private room')}</h3>
        <label>${tr('邀请码','Invite code')} <input readonly size="32" value="${s.room}"></label>
        <p data-members></p><p data-votes></p><div class="row"><button class="primary" data-vote></button>
        <button data-leave>${tr('退出并释放席位','Leave and release seat')}</button></div>
        <p class="muted">${tr('全体在线成员同意才能暂停或继续，30 秒内再次点击撤票。断线 8 秒后 AI 接管。','All connected players must agree to pause or resume. Tap again within 30s to retract. AI takes over after 8s offline.')}</p></section>`
      el.querySelector('input').onclick = e => e.target.select()
      el.querySelector('[data-vote]').onclick = s.pause
      el.querySelector('[data-leave]').onclick = s.leave
    }
    el.querySelector('[data-members]').textContent = Object.keys(names).map(k =>
      names[k]+' · '+(s.role === k ? tr('你','You') : s.active.includes(k) ? tr('在线','Online') : 'AI')).join(' / ')
    el.querySelector('[data-votes]').textContent = tr('已确认 ','Confirmed ')+s.votes.length+'/'+s.active.length+' · '+s.votes.map(k=>names[k]).join(', ')
    el.querySelector('[data-vote]').textContent = s.votes.includes(s.role) ? tr('撤票','Retract') :
      s.paused ? tr('同意继续','Vote to run') : tr('同意暂停','Vote to pause')
    return
  }
  if (location.protocol === 'file:') {
    el.innerHTML = '<p>'+tr('离线包仅支持本地游戏。联机请从 Atlas 服务器打开。','Offline package supports local play. Open the Atlas server URL for co-op.')+'</p>'
    return
  }
  const saved = remembered()
  el.innerHTML = `<section class="card" data-lobby><h3>${tr('三人合作','Three-player co-op')}</h3>
    <p>${tr('需要 Atlas 房间服务器。席位凭证保留在此标签页。关闭前请主动退出以释放席位。','Requires an Atlas room server. This tab stores your seat credential. Leave before closing to release the seat.')}</p>
    <div class="row"><select>${Object.keys(names).map(k=>'<option value="'+k+'">'+names[k]+'</option>').join('')}</select>
    <select><option value="easy">${tr('简单','Easy')}</option><option selected value="normal">${tr('普通','Normal')}</option><option value="hard">${tr('困难','Hard')}</option></select>
    <button data-op="create" class="primary">${tr('创建房间','Create room')}</button></div>
    <div class="row"><input placeholder="${tr('邀请码','Invite code')}" autocapitalize="off" autocomplete="off" spellcheck="false">
    <button data-op="join">${tr('加入','Join')}</button>
    ${saved ? '<button data-op="poll">'+tr('重新连接','Reconnect')+'</button>' : ''}</div><p role="status"></p></section>`
  const buttons = el.querySelectorAll('[data-op]')
  for (const btn of buttons) btn.onclick = async () => {
    const op = btn.dataset.op
    if (saved && op !== 'poll' && !confirm(tr('这会替换已保存的席位凭证。继续？','Replace stored seat credential?'))) return
    const [role,difficulty] = el.querySelectorAll('select')
    buttons.forEach(b => b.disabled = true)
    try {
      await connect(op === 'poll' ? {op,...saved} : {op,role:role.value,difficulty:difficulty.value,room:el.querySelector('input').value.trim()})
    } catch (code) {
      const status = el.querySelector('[role=status]')
      if (status) status.textContent = reason(code)
    } finally {buttons.forEach(b => b.disabled = false)}
  }
}
export function renderCoop(element,language,onChange) {
  panel = element
  lang = language
  notify = onChange
  panel.replaceChildren()
  draw()
}
