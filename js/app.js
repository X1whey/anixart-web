const API = 'https://api-s.anixsekai.com/'
const view = document.getElementById('view')
const topbar = document.getElementById('topbar')

let token = localStorage.getItem('anix_token') || ''

async function api(path, opts = {}) {
  let url = API + path
  if (token) url += (url.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(token)
  const r = await fetch(url, {
    method: opts.method || 'GET',
    headers: { 'User-Agent': 'Anixart/11.0', 'Content-Type': 'application/json' },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  })
  return r.json()
}

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

function imgSrc(d) {
  const raw = d.image || d.poster || ''
  if (!raw) return ''
  let u = raw
  if (!u.startsWith('http')) u = 'https://s.anixmirai.com/posters/' + u + '.jpg'
  return 'https://images.weserv.nl/?url=' + encodeURIComponent(u.replace(/^https?:\/\//, ''))
}

function titleOf(d) {
  return d.title_ru || d.title_original || d.title || 'Без названия'
}

function cardHtml(d) {
  return `<a class="card" href="#/release/${d.id}"><img class="poster" loading="lazy" src="${esc(imgSrc(d))}" alt=""><span class="title">${esc(titleOf(d))}</span><span class="sub">${d.episodes_released ?? 0} из ${d.episodes_total ?? '?'} эп</span></a>`
}

function rowHtml(d) {
  return `<a class="row" href="#/release/${d.id}"><img class="poster" loading="lazy" src="${esc(imgSrc(d))}" alt=""><div><div class="title" style="font-size:14px;font-weight:600">${esc(titleOf(d))}</div><div class="sub">${d.episodes_released ?? 0} из ${d.episodes_total ?? '?'} эп • ${Number(d.grade || 0).toFixed(1)}★</div></div></a>`
}

function spinner() { view.innerHTML = '<div class="spinner"><i></i></div>' }

function setTop(title, back) {
  topbar.innerHTML = (back ? '<button class="iconbtn" id="backbtn">‹</button>' : '') + `<h1>${esc(title)}</h1>`
  const b = document.getElementById('backbtn')
  if (b) b.onclick = () => history.back()
}

function setTab(tab) {
  document.querySelectorAll('#tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab))
}

let catalogCache = []

async function homeView() {
  setTop('Главная')
  setTab('home')
  spinner()
  if (!catalogCache.length) {
    const d = await api('filter/0', { method: 'POST', body: { sort: 1 } })
    catalogCache = d.content || []
  }
  const list = catalogCache
  const top = list.slice(0, 1)[0]
  let html = ''
  if (top) {
    html += `<a class="hero" href="#/release/${top.id}"><img class="poster" src="${esc(imgSrc(top))}" alt=""><div><h2>${esc(titleOf(top))}</h2><div class="sub">${esc(top.year || '')} • ${esc(top.country || '')}</div><div class="sub" style="margin-top:6px">${esc((top.description || '').slice(0, 140))}…</div><div class="sub" style="margin-top:6px">${top.episodes_released ?? 0} из ${top.episodes_total ?? '?'} эп • ${Number(top.grade || 0).toFixed(1)}★</div></div></a>`
  }
  html += '<div class="section">Популярное</div><div class="grid">' + list.slice(1, 19).map(cardHtml).join('') + '</div>'
  view.innerHTML = html
}

const sorts = [[1, 'Популярные'], [2, 'Ранние/По алфавиту'], [4, 'Новые релизы'], [3, 'Рейтинговые'], [5, 'Дата обновления']]
let sortId = 1

async function catalogView() {
  setTop('Каталог')
  setTab('catalog')
  const d = await api('filter/0', { method: 'POST', body: { sort: sortId } })
  const list = d.content || []
  view.innerHTML = '<div class="chips">' + sorts.map(([id, n]) => `<button class="chip ${id === sortId ? 'active' : ''}" data-sort="${id}">${n}</button>`).join('') + '</div><div class="grid">' + list.map(cardHtml).join('') + '</div>'
  view.querySelectorAll('[data-sort]').forEach((b) => {
    b.onclick = () => { sortId = Number(b.dataset.sort); catalogView() }
  })
}

async function searchView() {
  setTop('Поиск')
  setTab('search')
  view.innerHTML = '<form class="search"><input id="q" type="search" placeholder="Название аниме" autocomplete="off"><button class="iconbtn" type="submit">→</button></form><div id="res"></div>'
  const form = view.querySelector('form')
  const res = document.getElementById('res')
  form.onsubmit = async (e) => {
    e.preventDefault()
    const q = document.getElementById('q').value.trim()
    if (!q) return
    res.innerHTML = '<div class="spinner"><i></i></div>'
    const d = await api('search/releases/0', { method: 'POST', body: { query: q } })
    const list = d.content || []
    res.innerHTML = list.length ? list.map(rowHtml).join('') : '<div class="empty">Ничего не найдено</div>'
  }
}

async function releaseView(id) {
  setTop('Загрузка', true)
  setTab('')
  spinner()
  const d = await api('release/' + id)
  const r = d.release || d
  setTop(titleOf(r), true)
  let html = `<div class="hero"><img class="poster" src="${esc(imgSrc(r))}" alt=""><div><h2>${esc(titleOf(r))}</h2><div class="sub">${esc(r.title_original || '')}</div><div class="sub" style="margin-top:6px">${esc(r.year || '')} • ${esc(r.country || '')} • ${esc(r.status?.name || '')}</div><div class="sub" style="margin-top:6px">${r.episodes_released ?? 0} из ${r.episodes_total ?? '?'} эп • ${Number(r.grade || 0).toFixed(1)}★</div></div></div>`
  if (r.genres) html += `<div class="sub" style="margin-bottom:10px">${esc(r.genres)}</div>`
  if (r.description) html += `<div class="section">Описание</div><div class="desc">${esc(r.description)}</div>`
  html += '<div class="section">Озвучки и серии</div><div id="eps"><div class="spinner"><i></i></div></div>'
  view.innerHTML = html
  loadTypes(r.id)
}

async function loadTypes(rid) {
  const box = document.getElementById('eps')
  if (!box) return
  const d = await api('episode/' + rid)
  const types = d.types || []
  if (!types.length) { box.innerHTML = '<div class="empty">Серий пока нет</div>'; return }
  let tid = types[0].id
  let sid = 0
  const draw = async () => {
    const s = await api(`episode/${rid}/${tid}`)
    const sources = s.sources || []
    let eps = []
    if (sources.length) {
      if (!sources.some((x) => x.id === sid)) sid = sources[0].id
      const e = await api(`episode/${rid}/${tid}/${sid}`)
      eps = e.episodes || []
    }
    box.innerHTML =
      '<div class="seg">' + types.map((t) => `<button class="chip ${t.id === tid ? 'active' : ''}" data-type="${t.id}">${esc(t.name || t.title || 'Озвучка')}</button>`).join('') + '</div>' +
      (sources.length ? '<div class="seg">' + sources.map((x) => `<button class="chip ${x.id === sid ? 'active' : ''}" data-src="${x.id}">${esc(x.name || 'Источник')}</button>`).join('') + '</div>' : '') +
      (eps.length ? '<div class="seg">' + eps.map((e) => `<button class="epbtn" data-pos="${e.position ?? e.id}">${e.position ?? e.name ?? '?'}</button>`).join('') + '</div>' : '<div class="empty">Серий нет</div>')
    box.querySelectorAll('[data-type]').forEach((b) => { b.onclick = () => { tid = Number(b.dataset.type); sid = 0; draw() } })
    box.querySelectorAll('[data-src]').forEach((b) => { b.onclick = () => { sid = Number(b.dataset.src); draw() } })
    box.querySelectorAll('[data-pos]').forEach((b) => { b.onclick = () => { location.hash = `#/watch/${rid}/${sid}/${b.dataset.pos}` } })
  }
  await draw()
}

async function watchView(rid, sid, pos) {
  setTop('Плеер', true)
  setTab('')
  spinner()
  const ep = await api(`episode/target/${rid}/${sid}/${pos}`)
  let url = (ep.episode && ep.episode.url) || ep.url || ''
  if (url.includes('kodik')) url = url.split('?')[0]
  if (!url) { view.innerHTML = '<div class="empty">Не удалось получить ссылку на видео</div>'; return }
  view.innerHTML = `<div style="position:relative;padding-top:56.25%;background:#000;border-radius:12px;overflow:hidden"><iframe src="${esc(url)}" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay *; fullscreen *; encrypted-media *" allowfullscreen></iframe></div>`
}

async function bookmarksView() {
  setTop('Закладки')
  setTab('bookmarks')
  if (!token) { view.innerHTML = '<div class="empty">Войди в профиль, чтобы видеть закладки</div>'; return }
  spinner()
  const d = await api('favorite/all/0')
  const list = d.content || []
  view.innerHTML = list.length ? list.map(rowHtml).join('') : '<div class="empty">Закладок пока нет</div>'
}

function profileView() {
  setTop('Профиль')
  setTab('profile')
  if (token) {
    view.innerHTML = '<div class="empty">Ты вошёл</div><button class="btn" id="logout">Выйти</button>'
    document.getElementById('logout').onclick = () => { token = ''; localStorage.removeItem('anix_token'); profileView() }
  } else {
    view.innerHTML = '<form id="loginform" style="max-width:420px;margin:40px auto"><div class="search"><input id="login" placeholder="Логин или почта" autocomplete="username"></div><div class="search"><input id="pass" type="password" placeholder="Пароль" autocomplete="current-password"></div><button class="btn" type="submit">Войти</button><div id="err" class="sub" style="text-align:center;margin-top:10px;color:#f4515d"></div></form>'
    document.getElementById('loginform').onsubmit = async (e) => {
      e.preventDefault()
      const d = await api('auth/signIn', { method: 'POST', body: { login: document.getElementById('login').value, password: document.getElementById('pass').value } })
      if (d.token) { token = d.token; localStorage.setItem('anix_token', token); profileView() }
      else document.getElementById('err').textContent = d.detail || d.error || 'Не удалось войти'
    }
  }
}

function route() {
  const h = (location.hash || '#/home').slice(2)
  const p = h.split('/')
  window.scrollTo(0, 0)
  if (p[0] === 'catalog') return catalogView()
  if (p[0] === 'search') return searchView()
  if (p[0] === 'release') return releaseView(p[1])
  if (p[0] === 'watch') return watchView(p[1], p[2], p[3])
  if (p[0] === 'bookmarks') return bookmarksView()
  if (p[0] === 'profile') return profileView()
  return homeView()
}

window.addEventListener('hashchange', route)
route()
