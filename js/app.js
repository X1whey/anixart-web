/* Anixart web — data from api-s.anixsekai.com, UI from the Anixart APK (Anixart 11.3) */
const API = 'https://api-s.anixsekai.com/'
const view = document.getElementById('view')
const topbar = document.getElementById('topbar')
const tabbar = document.getElementById('tabbar')
const playerEl = document.createElement('div')
playerEl.id = 'player'
document.body.appendChild(playerEl)

let token = localStorage.getItem('anix_token') || ''
let profile = null
try { profile = JSON.parse(localStorage.getItem('anix_profile') || 'null') } catch (e) { profile = null }

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// Подпись клиента, которую Anixart требует для действий (вход, лайки, закладки).
// Порт server/sign.js из открытого клиента arigandores/anix.
const SIGN_VERSION_CODE = 26090418
const SIGN_PACKAGE = 'com.swiftsoft.anixartd'
const SIGN_MD5 = '9aa5c7af74e8cd70c86f7f9587bde23d'
const SIGN_ALNUM = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const randomString = (n) => Array.from({ length: n }, () => SIGN_ALNUM[randInt(0, SIGN_ALNUM.length - 1)]).join('')
const rangeArr = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r }
const pickChars = (n, codes) => Array.from({ length: n }, () => String.fromCharCode(codes[randInt(0, codes.length - 1)])).join('')
const reverseStr = (s) => s.split('').reverse().join('')
const digitShift = (k, s) => s.replace(/[0-9]/g, (ch) => String.fromCharCode((ch.charCodeAt(0) - k < 48) ? ch.charCodeAt(0) - k + 10 : ch.charCodeAt(0) - k))
function caesarShift(k, s) {
  const m = k % 26
  if (m === 0) return s
  return s.replace(/[A-Za-z]/g, (ch) => {
    let c = ch.charCodeAt(0)
    if (c >= 65 && c < 91) { c += m; if (c > 90) c -= 26 }
    else if (c >= 97 && c < 123) { c += m; if (c > 122) c -= 26 }
    return String.fromCharCode(c)
  })
}
const digitCount = (s) => (s.match(/[0-9]/g) || []).length
const b64 = (s) => btoa(unescape(encodeURIComponent(s)))
function signHeader(sdkInt = 34) {
  const a = randomString(4)
  const b = randomString(8)
  const k = randInt(1, 9)
  const p1 = pickChars(6, [...rangeArr(65, 70), ...rangeArr(117, 122), ...rangeArr(48, 50), 43, 33, 38, 60, 41])
  const str4 = '1' + reverseStr(String(Math.floor(Date.now() / 1000)))
  const vc = String(SIGN_VERSION_CODE)
  const ts = (BigInt(str4) + BigInt(vc.slice(-4))).toString()
  const mixCodes = [...rangeArr(78, 90), ...rangeArr(97, 109), ...rangeArr(53, 57), 43, 33, 38, 60, 41]
  let mixed = ''
  for (const d of ts) mixed += d + pickChars(1, mixCodes)
  const p2 = pickChars(7, [...rangeArr(71, 76), ...rangeArr(111, 116), ...rangeArr(51, 52), 63, 94, 40, 46, 47])
  const p3 = pickChars(4, [...rangeArr(77, 82), ...rangeArr(105, 110), ...rangeArr(53, 54), 36, 92, 37, 125, 64])
  const n1 = [99, 74, 49][randInt(0, 2)] - Number(vc.slice(-2))
  const p4 = pickChars(7, [...rangeArr(83, 90), ...rangeArr(97, 104), ...rangeArr(55, 57), 43, 93, 62, 123, 63])
  const sdkLast = Number(String(sdkInt).slice(-1))
  const r = randInt(10, 27)
  const str5 = p1 + mixed + p2 + p3 + String(n1) + p4 + String(sdkLast) + String(r)
  const rs = String(r)
  const first = Number(rs[0])
  const last = Number(rs[rs.length - 1])
  const i5 = first + last
  let str
  if (first === 1) {
    str = b64(caesarShift(last, digitShift(i5 - 1, str5))) + String(last) +
      pickChars(2, [...rangeArr(49, 53), 43, 37, 60, 38, 63]) + pickChars(1, [38, 123, 93, 35, 64])
  } else {
    str = caesarShift(last, digitShift(i5, b64(str5))) + String(last) +
      pickChars(2, [...rangeArr(54, 57), 33, 94, 62, 126, 47]) + pickChars(1, [37, 125, 91, 36, 94])
  }
  const sigPart = caesarShift(digitCount(a) + 1, reverseStr(SIGN_MD5))
  const pkgPart = caesarShift(digitCount(b) + 2, SIGN_PACKAGE)
  return digitShift(k, b64(a + str + sigPart + pkgPart + b)) + String(k) + randomString(7)
}
function codecProfileHeader() {
  const i = 128
  const t = Math.floor(Date.now() / 60000) & 63
  const x = i ^ t
  return `${(x >> 3) + 2}.${x & 7}.${(t * 7 + i * 13 + 90) & 255}`
}
function apiHeaders() {
  return {
    'Content-Type': 'application/json',
    'Sign': signHeader(34),
    'X-Media-Session': '',
    'X-Codec-Profile': codecProfileHeader(),
  }
}

async function api(path, opts = {}) {
  let url = API + path
  if (token) url += (url.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(token)
  const headers = apiHeaders()
  let body
  if (opts.form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded'
    body = new URLSearchParams(opts.form).toString()
  } else if (opts.body) {
    body = JSON.stringify(opts.body)
  }
  const r = await fetch(url, {
    method: opts.method || 'GET',
    headers,
    body,
  })
  const txt = await r.text()
  let d
  try { d = txt ? JSON.parse(txt) : {} } catch (e) { d = { code: -1, raw: txt.slice(0, 200) } }
  if (!d || typeof d !== 'object') d = { code: -1 }
  if (d && d.code === 401) { logoutLocal(); throw new Error('auth') }
  return d
}

function posterUrl(d) {
  const raw = (d && (d.image || d.poster)) || ''
  if (!raw) return ''
  let u = raw
  if (!u.startsWith('http')) u = 'https://s.anixmirai.com/posters/' + u + '.jpg'
  return 'https://images.weserv.nl/?url=' + encodeURIComponent(u.replace(/^https?:\/\//, ''))
}
const titleOf = (d) => d.title_ru || d.title_original || d.title || 'Без названия'
const gradeOf = (d) => Number(d.grade || 0) > 0 ? Number(d.grade).toFixed(1) : ''
const epText = (d) => `${d.episodes_released ?? 0} из ${d.episodes_total ?? '?'} эп`

function logoutLocal() {
  token = ''; profile = null
  localStorage.removeItem('anix_token'); localStorage.removeItem('anix_profile')
}

const ICON = {
  search: '<svg viewBox="0 0 24 24"><path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.5 4.5-1.4 1.4-4.5-4.5A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15.4 4.6 7.9 12l7.5 7.4-1.4 1.4L5 12l9-8.8 1.4 1.4Z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4 6.4 5Z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12 8 5.2Z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20.3 4.6 13a4.9 4.9 0 0 1 6.9-6.9l.5.5.5-.5A4.9 4.9 0 1 1 19.4 13L12 20.3Z"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M7 5h2v14H7V5Zm10.5 1.6L11 12l6.5 5.4V6.6Z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M15 5h2v14h-2V5ZM6.5 6.6 13 12l-6.5 5.4V6.6Z"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M17 4h4v4h-2V6.4l-4.3 4.3-1.4-1.4L17.6 6H17V4ZM3 6h4.6l9.8 9.8V14h2v4h-4v-1.6l-9.8-9.8H3V6Zm14.4 8.4 1.4 1.4L17.6 17H18v-2h2v4h-4v-1.6l1.4-1.6ZM3 17h2.6l3.2-3.2 1.4 1.4L6.6 19H3v-2Z"/></svg>',
}

function setChrome(title, opts = {}) {
  const left = opts.back ? `<button class="iconbtn" id="backbtn" aria-label="Назад">${ICON.back}</button>` : ''
  const right = (opts.right || '') + `<button class="iconbtn" id="profilebtn" aria-label="Профиль">${profile && profile.avatar ? `<span class="avatar"><img src="${esc(profile.avatar)}" alt=""></span>` : `<span class="avatar">${profile ? esc((profile.login || 'A')[0].toUpperCase()) : 'A'}</span>`}</button>`
  topbar.innerHTML = left + `<h1>${esc(title)}</h1>` + right
  const b = document.getElementById('backbtn')
  if (b) b.onclick = () => history.back()
  document.getElementById('profilebtn').onclick = () => { location.hash = '#/profile' }
  tabbar.classList.toggle('hidden', !!opts.tabsHidden)
}

function setTab(tab) {
  document.querySelectorAll('#tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab))
}

function skeletonGrid(n = 12) {
  return '<div class="sk-row">' + Array.from({ length: n }, () => '<div class="sk-card"><div class="p skel"></div><div class="t skel"></div></div>').join('') + '</div>'
}
const spinner = () => '<div class="spinner"><i></i></div>'
const errorBox = (msg = 'Не удалось загрузить') => `<div class="empty">${esc(msg)}</div>`

function cardHtml(d) {
  return `<a class="card" href="#/release/${d.id}">
    <img class="poster" loading="lazy" src="${esc(posterUrl(d))}" alt="">
    <span class="title">${esc(titleOf(d))}</span>
    <span class="sub">${esc(epText(d))}</span>
  </a>`
}

function rowHtml(d, sub) {
  return `<a class="row" href="#/release/${d.id}">
    <img loading="lazy" src="${esc(posterUrl(d))}" alt="">
    <div class="body">
      <h3>${esc(titleOf(d))}</h3>
      <div class="meta">${esc(sub || [d.year, d.country, epText(d)].filter(Boolean).join(' · '))}</div>
    </div>
    ${gradeOf(d) ? `<span class="grade">${gradeOf(d)}</span>` : ''}
  </a>`
}

const SORTS = [[1, 'Популярное'], [4, 'Новинки'], [3, 'Рейтинг'], [5, 'Обновления']]
const cache = {}
let homeSort = 1
let feedSort = 5
let discoverSort = 3

async function filtered(sort) {
  if (cache[sort]) return cache[sort]
  const d = await api('filter/0', { method: 'POST', body: { sort } })
  if (d.code && d.code !== 0) throw new Error('api')
  cache[sort] = d.content || []
  return cache[sort]
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem('anix_history') || '[]') } catch (e) { return [] }
}
function saveHistory(entry) {
  const list = getHistory().filter((x) => !(x.rid === entry.rid && x.pos === entry.pos))
  list.unshift(entry)
  localStorage.setItem('anix_history', JSON.stringify(list.slice(0, 30)))
}

async function homeView() {
  setChrome('Главная')
  setTab('home')
  const last = getHistory()[0]
  const cont = last ? `<a class="continue" href="#/watch/${last.rid}/${last.tid}/${last.sid}/${last.pos}">
      <img src="${esc(last.poster)}" alt="">
      <div class="body"><h3>${esc(last.title)}</h3><p>${esc(last.ep)} · ${esc(last.voice || '')}</p></div>
      <span class="go">Продолжить</span>
    </a>` : ''
  view.innerHTML = cont + `<div class="chips">${SORTS.map(([id, n]) => `<button class="chip ${id === homeSort ? 'active' : ''}" data-s="${id}">${n}</button>`).join('')}</div><div id="homebody">${skeletonGrid()}</div>`
  view.querySelectorAll('[data-s]').forEach((b) => {
    b.onclick = () => { homeSort = Number(b.dataset.s); homeView() }
  })
  try {
    const list = await filtered(homeSort)
    const body = document.getElementById('homebody')
    if (!body) return
    body.innerHTML = list.length ? `<div class="grid">${list.map(cardHtml).join('')}</div>` : errorBox('Пусто')
  } catch (e) {
    const body = document.getElementById('homebody')
    if (body) body.innerHTML = errorBox('Нет связи с сервером')
  }
}

async function discoverView() {
  setChrome('Обзор', { right: `<button class="iconbtn" id="randbtn" aria-label="Случайный релиз">${ICON.shuffle}</button>` })
  setTab('discover')
  view.innerHTML = `<div class="chips">${SORTS.map(([id, n]) => `<button class="chip ${id === discoverSort ? 'active' : ''}" data-s="${id}">${n}</button>`).join('')}</div><div id="dbody">${skeletonGrid(6)}</div>`
  view.querySelectorAll('[data-s]').forEach((b) => {
    b.onclick = () => { discoverSort = Number(b.dataset.s); discoverView() }
  })
  document.getElementById('randbtn').onclick = async () => {
    const list = await filtered(discoverSort)
    if (list.length) location.hash = `#/release/${list[Math.floor(Math.random() * list.length)].id}`
  }
  try {
    const list = await filtered(discoverSort)
    const body = document.getElementById('dbody')
    if (!body) return
    body.innerHTML = list.length ? `<div class="rows">${list.map((d) => rowHtml(d)).join('')}</div>` : errorBox('Пусто')
  } catch (e) {
    const body = document.getElementById('dbody')
    if (body) body.innerHTML = errorBox('Нет связи с сервером')
  }
}

async function feedView() {
  setChrome('Лента')
  setTab('feed')
  view.innerHTML = `<div class="chips">${[[5, 'Свежее'], [4, 'Новые релизы'], [3, 'Рейтинг']].map(([id, n]) => `<button class="chip ${id === feedSort ? 'active' : ''}" data-s="${id}">${n}</button>`).join('')}</div><div id="fbody">${skeletonGrid(6)}</div>`
  view.querySelectorAll('[data-s]').forEach((b) => {
    b.onclick = () => { feedSort = Number(b.dataset.s); feedView() }
  })
  try {
    const list = await filtered(feedSort)
    const body = document.getElementById('fbody')
    if (!body) return
    body.innerHTML = list.length ? `<div class="rows">${list.map((d) => rowHtml(d)).join('')}</div>` : errorBox('Пусто')
  } catch (e) {
    const body = document.getElementById('fbody')
    if (body) body.innerHTML = errorBox('Нет связи с сервером')
  }
}

function getSearchHistory() {
  try { return JSON.parse(localStorage.getItem('anix_search_history') || '[]') } catch (e) { return [] }
}
async function searchView(q) {
  setChrome('Поиск')
  setTab('search')
  const hist = getSearchHistory()
  view.innerHTML = `
    <form class="searchpill" id="sform" style="padding:0 16px">
      ${ICON.search}
      <input id="q" type="search" placeholder="Поиск аниме" autocomplete="off" value="${esc(q || '')}" style="flex:1;height:100%;border:0;background:0;font-size:15px;color:var(--text);outline:none">
    </form>
    <div id="res"></div>`
  const res = document.getElementById('res')
  const qEl = document.getElementById('q')
  const form = document.getElementById('sform')
  const drawHist = () => {
    const h = getSearchHistory()
    if (h.length) res.innerHTML = `<div class="section">История поиска</div><div class="chips" style="margin:0;padding:6px 0">${h.map((x) => `<button class="chip outline" data-h="${esc(x)}">${esc(x)}</button>`).join('')}</div>`
    else res.innerHTML = ''
    res.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => { qEl.value = b.dataset.h; form.requestSubmit() } })
  }
  const run = async (query) => {
    res.innerHTML = skeletonGrid(6)
    try {
      const d = await api('search/releases/0', { method: 'POST', body: { query } })
      const list = d.content || []
      res.innerHTML = list.length ? `<div class="rows">${list.map((r) => rowHtml(r)).join('')}</div>` : errorBox('Ничего не найдено')
    } catch (e) { res.innerHTML = errorBox('Нет связи с сервером') }
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    const query = qEl.value.trim()
    if (!query) return
    const h = [query, ...getSearchHistory().filter((x) => x !== query)].slice(0, 12)
    localStorage.setItem('anix_search_history', JSON.stringify(h))
    qEl.blur()
    run(query)
  }
  if (q) run(q); else drawHist()
}

async function releaseView(id) {
  setChrome('', { back: true, tabsHidden: true })
  view.innerHTML = spinner()
  let r
  try {
    const d = await api('release/' + id)
    r = d.release || d
  } catch (e) {
    setChrome('Релиз', { back: true, tabsHidden: true })
    view.innerHTML = errorBox('Не удалось загрузить релиз')
    return
  }
  setChrome(titleOf(r), { back: true, tabsHidden: true })
  const genres = typeof r.genres === 'string' ? r.genres.split(',').map((x) => x.trim()).filter(Boolean) : (Array.isArray(r.genres) ? r.genres : [])
  view.innerHTML = `
    <div class="relhead">
      <div class="backdrop" style="background-image:url('${esc(posterUrl(r))}')"></div>
      <div class="inner">
        <img class="poster" src="${esc(posterUrl(r))}" alt="">
        <div style="min-width:0">
          <h2>${esc(titleOf(r))}</h2>
          ${r.title_original ? `<div class="orig">${esc(r.title_original)}</div>` : ''}
          <div class="facts">
            ${gradeOf(r) ? `<span class="fact grade">${gradeOf(r)}</span>` : ''}
            ${r.year ? `<span class="fact">${esc(r.year)}</span>` : ''}
            ${r.country ? `<span class="fact">${esc(r.country)}</span>` : ''}
            ${r.status && r.status.name ? `<span class="fact">${esc(r.status.name)}</span>` : ''}
            <span class="fact">${esc(epText(r))}</span>
          </div>
        </div>
      </div>
      ${genres.length ? `<div class="chips" style="margin:12px -16px 0;padding:0 16px">${genres.map((g) => `<span class="chip outline" style="display:inline-flex;align-items:center;cursor:default">${esc(g)}</span>`).join('')}</div>` : ''}
    </div>
    <div id="watchbtn"></div>
    <div class="relactions">
      <button class="actionbtn ${r.is_favorite ? 'on' : ''}" id="favbtn">${ICON.heart}<span>${r.is_favorite ? 'В закладках' : 'В закладки'}</span></button>
    </div>
    ${r.description ? `<div class="section" style="margin-top:16px">Описание</div><div class="description clamped" id="desc">${esc(r.description)}</div><button class="morebtn" id="more">Читать далее</button>` : ''}
    <div class="section">Озвучки и серии</div>
    <div id="eps">${spinner()}</div>`
  const desc = document.getElementById('desc')
  const more = document.getElementById('more')
  if (more) more.onclick = () => {
    const cl = desc.classList.toggle('clamped')
    more.textContent = cl ? 'Читать далее' : 'Свернуть'
  }
  const favbtn = document.getElementById('favbtn')
  favbtn.onclick = async () => {
    if (!token) { location.hash = '#/profile'; return }
    const add = !favbtn.classList.contains('on')
    favbtn.disabled = true
    try {
      const d = await api(`favorite/${add ? 'add' : 'delete'}/${Number(r.id)}`)
      if (d.code === 0) {
        favbtn.classList.toggle('on', add)
        favbtn.querySelector('span').textContent = add ? 'В закладках' : 'В закладки'
        delete cache.favorites
      }
    } catch (e) { location.hash = '#/profile' }
    favbtn.disabled = false
  }
  loadEpisodes(r)
}

const state = { r: null, types: [], tid: 0, sources: [], sid: 0, episodes: [], pos: 0 }

async function loadEpisodes(r) {
  state.r = r; state.types = []; state.sources = []; state.episodes = []
  const box = document.getElementById('eps')
  let types = []
  try {
    const d = await api('episode/' + r.id)
    types = d.types || []
  } catch (e) { box.innerHTML = errorBox('Ошибка при загрузке озвучек'); return }
  if (!types.length) { box.innerHTML = errorBox('Серий пока нет'); return }
  state.types = types
  state.tid = types[0].id
  const drawTypes = () => {
    box.innerHTML = `<div class="chips">${types.map((t) => `<button class="voice ${t.id === state.tid ? 'active' : ''}" data-type="${t.id}">${t.icon ? `<img src="${esc(t.icon)}" alt="">` : ''}<span>${esc(t.name || 'Озвучка')}</span></button>`).join('')}</div><div id="srcbox"></div><div id="epbox"></div>`
    box.querySelectorAll('[data-type]').forEach((b) => { b.onclick = () => { state.tid = Number(b.dataset.type); drawTypes(); loadSources() } })
    loadSources()
  }
  const loadSources = async () => {
    const srcbox = document.getElementById('srcbox')
    const epbox = document.getElementById('epbox')
    srcbox.innerHTML = spinner()
    epbox.innerHTML = ''
    try {
      const s = await api(`episode/${r.id}/${state.tid}`)
      state.sources = s.sources || []
    } catch (e) { srcbox.innerHTML = errorBox(); return }
    if (!state.sources.length) { srcbox.innerHTML = errorBox('Источников нет'); return }
    state.sid = state.sources[0].id
    const loadEps = async () => {
      epbox.innerHTML = spinner()
      try {
        const e = await api(`episode/${r.id}/${state.tid}/${state.sid}`)
        state.episodes = (e.episodes || []).slice().sort((a, b) => a.position - b.position)
      } catch (err) { epbox.innerHTML = errorBox(); return }
      if (!state.episodes.length) { epbox.innerHTML = errorBox('Серий нет'); return }
      const lastEp = getHistory().find((h) => h.rid === r.id && h.tid === state.tid && h.sid === state.sid)
      epbox.innerHTML = `<div class="epgrid">${state.episodes.map((e) => `<button class="epbtn" data-pos="${e.position}">${e.position}</button>`).join('')}</div>`
      epbox.querySelectorAll('[data-pos]').forEach((b) => { b.onclick = () => openPlayer(Number(b.dataset.pos)) })
      document.getElementById('watchbtn').innerHTML = `<button class="watchbtn" id="watchnow">${ICON.play}<span>Смотреть</span></button>`
      document.getElementById('watchnow').onclick = () => openPlayer(lastEp ? lastEp.pos : state.episodes[0].position)
      if (lastEp) {
        const cur = epbox.querySelector(`[data-pos="${lastEp.pos}"]`)
        if (cur) cur.classList.add('current')
      }
    }
    const drawSrc = () => {
      srcbox.innerHTML = `<div class="chips">${state.sources.map((x) => `<button class="chip ${x.id === state.sid ? 'active' : 'outline'}" data-src="${x.id}">${esc(x.name || 'Источник')}</button>`).join('')}</div>`
      srcbox.querySelectorAll('[data-src]').forEach((b) => { b.onclick = () => { state.sid = Number(b.dataset.src); drawSrc() } })
      loadEps()
    }
    drawSrc()
  }
  drawTypes()
}

let playerState = { pos: 0 }

async function openPlayer(pos) {
  playerState.pos = pos
  playerEl.classList.add('on')
  tabbar.classList.add('hidden')
  document.body.style.overflow = 'hidden'
  playerEl.innerHTML = `
    <div class="stage">
      <div class="loader"><i></i><span>Загрузка серии…</span></div>
      <div class="ptop">
        <button id="pclose" aria-label="Закрыть">${ICON.close}</button>
        <div class="ptitle" id="ptitle"></div>
      </div>
    </div>
    <div class="pbar">
      <div class="prow">
        <button class="pnav" id="pprev">${ICON.prev}<span>Пред.</span></button>
        <div class="pep" id="pep"></div>
        <button class="pnav" id="pnext"><span>След.</span>${ICON.next}</button>
      </div>
      <div class="qrow" id="qrow"></div>
      <div class="pnote" id="pnote"></div>
    </div>`
  document.getElementById('pclose').onclick = closePlayer
  document.getElementById('pprev').onclick = () => { if (playerState.pos > 1) playPos(playerState.pos - 1) }
  document.getElementById('pnext').onclick = () => {
    const lastPos = state.episodes.length ? state.episodes[state.episodes.length - 1].position : 0
    if (playerState.pos < lastPos) playPos(playerState.pos + 1)
  }
  playPos(pos)
}

function closePlayer() {
  playerEl.classList.remove('on')
  playerEl.innerHTML = ''
  document.body.style.overflow = ''
  tabbar.classList.toggle('hidden', view.dataset.notabs === '1')
  if (location.hash.startsWith('#/watch/')) location.hash = state.r ? `#/release/${state.r.id}` : '#/home'
}

async function playPos(pos) {
  playerState.pos = pos
  const r = state.r
  const voice = (state.types.find((t) => t.id === state.tid) || {}).name || ''
  const src = (state.sources.find((x) => x.id === state.sid) || {}).name || ''
  document.getElementById('ptitle').textContent = titleOf(r)
  document.getElementById('pep').textContent = `Серия ${pos} из ${state.episodes.length}`
  document.getElementById('pprev').disabled = pos <= 1
  const lastPos = state.episodes.length ? state.episodes[state.episodes.length - 1].position : pos
  document.getElementById('pnext').disabled = pos >= lastPos
  document.querySelectorAll('.epbtn').forEach((b) => b.classList.toggle('current', Number(b.dataset.pos) === pos))
  const stage = playerEl.querySelector('.stage')
  let loader = playerEl.querySelector('.loader')
  if (loader) loader.style.display = 'flex'
  const old = stage.querySelector('iframe')
  if (old) old.remove()
  let epData = null
  try {
    const d = await api(`episode/target/${r.id}/${state.sid}/${pos}`)
    epData = d.episode
  } catch (e) { epData = null }
  if (!epData || !epData.url) {
    if (loader) loader.innerHTML = '<span>Не удалось получить ссылку на видео</span>'
    return
  }
  let url = epData.url
  if (/kodik/i.test(url)) url = url.split('?')[0]
  const iframe = document.createElement('iframe')
  iframe.src = url
  iframe.allow = 'autoplay *; fullscreen *; encrypted-media *; picture-in-picture *'
  iframe.allowFullscreen = true
  iframe.setAttribute('referrerpolicy', 'origin')
  iframe.onload = () => { if (loader) loader.style.display = 'none' }
  stage.appendChild(iframe)
  const qrow = document.getElementById('qrow')
  const qm = url.match(/\/(\d{3,4})p/)
  const q = qm ? Number(qm[1]) : (epData.quality || 0)
  qrow.innerHTML = q ? `<span class="qtag ${q >= 1080 ? 'q-uhd' : q >= 720 ? 'q-fhd' : 'q-sd'}">${q >= 1080 ? 'FHD' : q >= 720 ? 'HD' : 'SD'} · ${q}p</span>` : ''
  document.getElementById('pnote').textContent = `Источник: ${src}${voice ? ' · ' + voice : ''}`
  saveHistory({
    rid: r.id, tid: state.tid, sid: state.sid, pos,
    ep: `Серия ${pos}`, voice: `${voice}${src ? ' · ' + src : ''}`,
    title: titleOf(r), poster: posterUrl(r), ts: Date.now(),
  })
}

async function bookmarksView() {
  setChrome('Закладки')
  setTab('bookmarks')
  if (!token) {
    view.innerHTML = `<div class="empty">Войди в профиль, чтобы видеть закладки<br><br><a class="btn" style="display:inline-flex;align-items:center;padding:0 26px" href="#/profile">Войти</a></div>`
    return
  }
  view.innerHTML = skeletonGrid(6)
  try {
    if (!cache.favorites) {
      const d = await api('favorite/all/0')
      cache.favorites = d.content || []
    }
    const list = cache.favorites
    view.innerHTML = list.length ? `<div class="rows" style="padding-top:8px">${list.map((d) => rowHtml(d)).join('')}</div>` : `<div class="empty">Закладок пока нет</div>`
  } catch (e) {
    view.innerHTML = errorBox('Не удалось загрузить закладки')
  }
}

async function profileView() {
  setChrome('Профиль', { back: true, tabsHidden: true })
  setTab('')
  if (token) {
    if (!profile) {
      try {
        const d = await api('profile/info')
        const p = d.profile || d
        profile = {
          login: p.login || p.nickname || '',
          avatar: p.avatar_original || p.avatar || '',
          status: p.status && p.status.name ? p.status.name : '',
        }
        localStorage.setItem('anix_profile', JSON.stringify(profile))
      } catch (e) { profile = { login: 'Аккаунт' } }
    }
    view.innerHTML = `<div class="profile">
        <span class="avatar">${profile.avatar ? `<img src="${esc(profile.avatar)}" alt="">` : esc((profile.login || 'A')[0].toUpperCase())}</span>
        <h2>${esc(profile.login)}</h2>
        ${profile.status ? `<p>${esc(profile.status)}</p>` : ''}
      </div>
      <button class="btn ghost" id="logout" style="margin-top:20px">Выйти</button>`
    document.getElementById('logout').onclick = () => { logoutLocal(); cache.favorites = null; location.hash = '#/home' }
    return
  }
  view.innerHTML = `<form class="form" id="loginform">
      <input class="field" id="login" placeholder="Логин или почта" autocomplete="username" autocapitalize="off">
      <input class="field" id="pass" type="password" placeholder="Пароль" autocomplete="current-password">
      <button class="btn" type="submit">Войти</button>
      <div class="err" id="err"></div>
    </form>`
  document.getElementById('loginform').onsubmit = async (e) => {
    e.preventDefault()
    const err = document.getElementById('err')
    err.textContent = ''
    const login = document.getElementById('login').value.trim()
    const password = document.getElementById('pass').value
    if (!login || !password) { err.textContent = 'Введи логин и пароль'; return }
    try {
      const d = await api('auth/signIn', { method: 'POST', form: { login, password } })
      const tk = d.token || (d.profileToken && d.profileToken.token)
      if (tk) {
        token = tk
        localStorage.setItem('anix_token', token)
        cache.favorites = null
        profile = { login }
        try {
          const p = await api('profile/info')
          const pr = p.profile || p
          profile = { login: pr.login || login, avatar: pr.avatar_original || pr.avatar || '', status: pr.status && pr.status.name ? pr.status.name : '' }
        } catch (e2) {}
        localStorage.setItem('anix_profile', JSON.stringify(profile))
        profileView()
      } else {
        err.textContent = (d.detail || d.error || 'Не удалось войти') + (d.code != null ? ' (код ' + d.code + ')' : '')
      }
    } catch (e3) {
      err.textContent = 'Не удалось войти'
    }
  }
}

function route() {
  const h = (location.hash || '#/home').slice(2)
  const p = h.split('/')
  window.scrollTo(0, 0)
  view.dataset.notabs = ''
  if (p[0] === 'discover') return discoverView()
  if (p[0] === 'bookmarks') return bookmarksView()
  if (p[0] === 'feed') return feedView()
  if (p[0] === 'search') return searchView(decodeURIComponent(p[1] || ''))
  if (p[0] === 'profile') return profileView()
  if (p[0] === 'release') return releaseView(p[1])
  if (p[0] === 'watch') {
    const [, rid, tid, sid, pos] = p
    setChrome('', { back: true, tabsHidden: true })
    view.innerHTML = spinner()
    if (state.r && String(state.r.id) === String(rid)) {
      state.tid = Number(tid); state.sid = Number(sid)
      return openPlayer(Number(pos))
    }
    return (async () => {
      try {
        const d = await api('release/' + rid)
        const r = d.release || d
        const types = (await api('episode/' + rid)).types || []
        const sources = (await api(`episode/${rid}/${tid}`)).sources || []
        const eps = (await api(`episode/${rid}/${tid}/${sid}`)).episodes || []
        state.r = r
        state.types = types
        state.tid = Number(tid)
        state.sources = sources
        state.sid = Number(sid)
        state.episodes = eps.slice().sort((a, b) => a.position - b.position)
        return openPlayer(Number(pos))
      } catch (e) { view.innerHTML = errorBox('Не удалось открыть серию') }
    })()
  }
  return homeView()
}

window.addEventListener('hashchange', route)
route()
