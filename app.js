(function () {
'use strict';
const CFG = window.CFG;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const S = { token: LS.get('t', null), me: LS.get('me', null), chats: [], tab: 'chats', cur: null, locked: true, picking: 0, hiddenAt: 0, unread: {}, qChats: '' };

const THEMES = [
  { id: 'noir', n: 'Ночь', c: ['#8b7bff', '#4fd1ff'], m: '#0c0d12' }, { id: 'light', n: 'День', c: ['#5b4bff', '#00a3ff'], m: '#f2f3f9' },
  { id: 'love', n: 'Любовь', c: ['#ff3d77', '#ff9bb7'], m: '#170810' }, { id: 'ocean', n: 'Океан', c: ['#27c5ff', '#2ee6c5'], m: '#06121c' },
  { id: 'forest', n: 'Лес', c: ['#43d787', '#b4e84a'], m: '#0a140f' }, { id: 'sunset', n: 'Закат', c: ['#ff8a4c', '#ffc547'], m: '#160b10' },
  { id: 'royal', n: 'Аметист', c: ['#c06bff', '#ff6bd6'], m: '#0f0a1c' }
];
const HEARTP = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cpath d='M45 62C22 46 22 30 34 27c6-1 10 3 11 6 1-3 5-7 11-6 12 3 12 19-11 35z' fill='%23ff3d77' fill-opacity='.09'/%3E%3C/svg%3E\")";
const DOTP = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Ccircle cx='3' cy='3' r='1.6' fill='%23ffffff' fill-opacity='.07'/%3E%3C/svg%3E\")";
const GRIDP = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36'%3E%3Cpath d='M36 0H0v36' fill='none' stroke='%23ffffff' stroke-opacity='.06'/%3E%3C/svg%3E\")";
const BGS = [
  { id: 'p:def', n: 'Тема', css: () => 'radial-gradient(120% 80% at 50% 0%,var(--glow),transparent 60%),var(--bg)' },
  { id: 'p:love', n: 'Любовь', css: () => HEARTP + ',radial-gradient(100% 70% at 50% 0%,rgba(255,61,119,.3),transparent 65%),linear-gradient(180deg,#1d0a14,#10050b)' },
  { id: 'p:dusk', n: 'Сумерки', css: () => 'linear-gradient(160deg,#2b1055,#7597de 130%)' },
  { id: 'p:ocean', n: 'Глубина', css: () => 'linear-gradient(160deg,#021b2b,#0a5c7a 120%)' },
  { id: 'p:forest', n: 'Чаща', css: () => 'linear-gradient(160deg,#07140d,#1d6b45 130%)' },
  { id: 'p:aurora', n: 'Сияние', css: () => 'radial-gradient(80% 60% at 20% 10%,rgba(80,255,200,.35),transparent),radial-gradient(80% 60% at 90% 40%,rgba(160,90,255,.4),transparent),#080a18' },
  { id: 'p:dots', n: 'Точки', css: () => DOTP + ',var(--bg)' },
  { id: 'p:grid', n: 'Сетка', css: () => GRIDP + ',var(--bg)' },
  { id: 'p:ink', n: 'Чернила', css: () => '#000' }
];
const ERR = { auth: 'Сессия истекла. Войдите снова', bad_login: 'Неверный логин или пароль', throttle: 'Слишком много попыток. Подождите несколько минут', taken: 'Это имя пользователя уже занято', bad_username: 'Имя пользователя: 3-24 символа, латиница, цифры и _', weak_password: 'Пароль: минимум 6 символов', bad_name: 'Введите имя', adult: 'Нужно подтвердить, что вам исполнилось 18 лет', blocked: 'Отправка невозможна: пользователь заблокирован', forbidden: 'Нет доступа', not_found: 'Не найдено', empty: 'Пустое сообщение', self: 'Нельзя написать самому себе' };

/* ---------- утилиты ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const tm = d => { d = new Date(d); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const dayStart = a => new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
function dayLabel(d) { const x = new Date(d), n = new Date(); const df = Math.round((dayStart(n) - dayStart(x)) / 864e5); if (df === 0) return 'Сегодня'; if (df === 1) return 'Вчера'; return x.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: x.getFullYear() === n.getFullYear() ? undefined : 'numeric' }); }
function listTime(d) { const x = new Date(d), n = new Date(); const df = Math.round((dayStart(n) - dayStart(x)) / 864e5); if (df === 0) return tm(x); if (df === 1) return 'Вчера'; if (df < 7) return x.toLocaleDateString('ru-RU', { weekday: 'short' }); return pad(x.getDate()) + '.' + pad(x.getMonth() + 1) + '.' + String(x.getFullYear()).slice(2); }
function seenText(u) { if (!u || !u.seen) return ''; const s = Date.now() - new Date(u.seen).getTime(); if (s < 50000) return 'в сети'; const x = new Date(u.seen); const df = Math.round((dayStart(new Date()) - dayStart(x)) / 864e5); if (df === 0) return 'был(а) в ' + tm(x); if (df === 1) return 'был(а) вчера в ' + tm(x); return 'был(а) ' + x.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }); }
const isOnline = u => u && u.seen && Date.now() - new Date(u.seen).getTime() < 50000;
const fmtSize = n => !n ? '' : n < 1024 ? n + ' Б' : n < 1048576 ? (n / 1024).toFixed(0) + ' КБ' : (n / 1048576).toFixed(1) + ' МБ';
const fmtNum = n => String(n || '').replace(/(\d{3})(?=\d)/g, '$1 ');
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const PATH_RE = /^[0-9a-f]{32}\/[0-9a-f]{32}(\.[a-z0-9]{1,8})?$/;
const mediaURL = p => p && PATH_RE.test(p) ? CFG.url + '/storage/v1/object/public/media/' + p : '';
const dataURI = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const _sm = {}, _st = {};
const smileURI = id => _sm[id] || (_sm[id] = dataURI(smileSVG(id)));
const stickerURI = id => _st[id] || (_st[id] = dataURI(stickerSVG(id)));
function grad(id) { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; const a = h % 360; return 'linear-gradient(135deg,hsl(' + a + ' 75% 58%),hsl(' + ((a + 50) % 360) + ' 80% 44%))'; }
function av(u, size, extra) {
  u = u || { id: 'x', name: '?' }; const url = mediaURL(u.avatar); const nm = (u.name || u.title || '?').trim();
  return '<span class="av ' + (extra || '') + '" style="--s:' + size + 'px;background:' + (url ? 'var(--s3)' : grad(u.id)) + '">' + (url ? '<img src="' + url + '" alt="" draggable="false">' : esc(nm.charAt(0).toUpperCase())) + '</span>';
}
const chatName = c => c.alias || (c.kind === 'direct' ? (c.other ? c.other.name : 'Удалённый') : (c.title || 'Группа'));
const chatAv = (c, s) => c.kind === 'direct' && c.other ? av(c.other, s, isOnline(c.other) ? 'on' : '') : av({ id: c.id, name: c.title || 'Г' }, s);
const EMO_G = /(\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*)/gu;
const TW = 'https://cdn.jsdelivr.net/npm/@twemoji/svg@15.0.0/';
function twUrl(ch) { let a = Array.from(ch, c => c.codePointAt(0).toString(16)); if (a.indexOf('200d') < 0) a = a.filter(x => x !== 'fe0f'); return TW + a.join('-') + '.svg'; }
const emImg = (ch, lazy) => '<img class="em" ' + (lazy ? 'loading="lazy" ' : '') + 'src="' + twUrl(ch) + '" alt="' + ch + '" draggable="false" onerror="this.replaceWith(document.createTextNode(this.alt))">';
const emojify = html => html.split(/(<[^>]*>)/).map((p, i) => i % 2 ? p : p.replace(EMO_G, emImg)).join('');
function fmtText(t) {
  let h = esc(t);
  h = h.replace(/(https?:\/\/[^\s<]+)/g, u => '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + '</a>');
  h = h.replace(/:([a-z]{3,8}):/g, (m, id) => SMILE_DEF[id] ? '<img class="sm" src="' + smileURI(id) + '" alt="" draggable="false">' : m);
  return emojify(h);
}
const EMO_RE = /^(\s*(?:\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)\s*){1,3}$/u;
const onlySmiles = t => (/^(\s*:[a-z]{3,8}:\s*){1,3}$/.test(t || '') && (t.match(/:[a-z]{3,8}:/g) || []).every(x => SMILE_DEF[x.slice(1, -1)])) || (!!t && EMO_RE.test(t));
function previewText(c) {
  const l = c.last; if (!l) return 'Нет сообщений'; if (l.deleted) return 'Сообщение удалено';
  const pre = l.sender === S.me.id ? 'Вы: ' : '';
  const k = { image: 'Фото', video: 'Видео', audio: 'Аудио', file: 'Файл', sticker: 'Стикер', smile: 'Смайлик' }[l.kind];
  return pre + (k || (l.body || '').replace(/:([a-z]{3,8}):/g, (m, id) => SMILE_DEF[id] ? '[смайлик]' : m));
}
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }
const errText = e => { const m = (e && e.message) || ''; return ERR[m] || (m && m.length < 80 && !/[{}<]/.test(m) ? m : 'Ошибка соединения'); };

/* ---------- API ---------- */
const H = () => ({ apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' });
async function rpc(fn, args) {
  let r;
  try { r = await fetch(CFG.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: H(), body: JSON.stringify(args || {}) }); }
  catch (e) { throw new Error('Нет соединения с сервером'); }
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { j = t; }
  if (!r.ok) { const m = j && j.message ? j.message : 'err'; if (m === 'auth') { forceLogout(); } throw new Error(m); }
  return j;
}
const T = () => S.token;
function upload(blob, ext, onp) {
  return new Promise((res, rej) => {
    const path = hex(16) + '/' + hex(16) + (ext ? '.' + ext : '');
    const x = new XMLHttpRequest();
    x.open('POST', CFG.url + '/storage/v1/object/media/' + path);
    x.setRequestHeader('apikey', CFG.key); x.setRequestHeader('Authorization', 'Bearer ' + CFG.key);
    x.setRequestHeader('Content-Type', blob.type || 'application/octet-stream'); x.setRequestHeader('x-upsert', 'false');
    x.upload.onprogress = e => { if (e.lengthComputable && onp) onp(e.loaded / e.total); };
    x.onload = () => x.status < 300 ? res(path) : rej(new Error(x.status === 413 ? 'Файл слишком большой (максимум 50 МБ)' : 'Не удалось загрузить файл'));
    x.onerror = () => rej(new Error('Нет соединения с сервером'));
    x.send(blob);
  });
}
const extOf = (name, mime) => { let e = (String(name || '').split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8); if (!e || e === String(name || '').toLowerCase()) e = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'video/mp4': 'mp4' }[mime] || ''); return e; };
async function imgBlob(file, max, square) {
  if (file.type === 'image/gif' && !square) return file;
  let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { bmp = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = URL.createObjectURL(file); }); }
  let w = bmp.width, h = bmp.height, sx = 0, sy = 0, sw = w, sh = h;
  if (square) { const m = Math.min(w, h); sx = (w - m) / 2; sy = (h - m) / 2; sw = sh = m; w = h = Math.min(m, max); }
  else { const k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k); }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h);
  return await new Promise(r => cv.toBlob(r, 'image/jpeg', .86));
}

/* ---------- темы ---------- */
function applyTheme(id) {
  const t = THEMES.find(x => x.id === id) || THEMES[0];
  document.documentElement.dataset.theme = t.id;
  let m = $('meta[name=theme-color]'); if (m) m.content = S.locked ? '#000000' : t.m;
}
function bgCss(id) {
  id = id || (S.me && S.me.settings && S.me.settings.bg) || 'p:def';
  if (id.startsWith('i:')) { const u = mediaURL(id.slice(2)); if (u) return 'linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.28)),url(' + u + ') center/cover fixed'; }
  const b = BGS.find(x => x.id === id) || BGS[0]; return b.css();
}

/* ---------- слои ---------- */
const layer = $('#layer');
const stack = [];
function openLayer(node, opt) {
  opt = opt || {};
  const bk = document.createElement('div'); bk.className = 'bk'; layer.append(bk, node);
  const it = { bk, node, onClose: opt.onClose };
  stack.push(it);
  bk.onclick = () => closeLayer(it);
  layer.style.pointerEvents = 'auto';
  return it;
}
function closeLayer(it) {
  it = it || stack[stack.length - 1]; if (!it) return;
  const i = stack.indexOf(it); if (i < 0) return; stack.splice(i, 1);
  it.bk.remove(); it.node.remove(); if (it.onClose) it.onClose();
  if (!stack.length) layer.style.pointerEvents = 'none';
}
function closeAllLayers() { while (stack.length) closeLayer(); }
function sheet(html, opt) {
  const n = document.createElement('div'); n.className = 'sheet'; n.innerHTML = html;
  const it = openLayer(n, opt); n.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) closeLayer(it); });
  return it;
}
function confirmDlg(title, text, okLabel, danger) {
  return new Promise(res => {
    const n = document.createElement('div'); n.className = 'dlg';
    n.innerHTML = '<h3>' + esc(title) + '</h3><p>' + esc(text || '') + '</p><div class="btns"><button class="btn ghost" data-v="0">Отмена</button><button class="btn ' + (danger ? 'danger' : '') + '" data-v="1">' + esc(okLabel || 'Да') + '</button></div>';
    let done = false; const it = openLayer(n, { onClose: () => { if (!done) { done = true; res(false); } } });
    n.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; done = true; res(b.dataset.v === '1'); closeLayer(it); };
  });
}
function promptDlg(title, ph, val) {
  return new Promise(res => {
    const n = document.createElement('div'); n.className = 'dlg';
    n.innerHTML = '<h3>' + esc(title) + '</h3><div class="fld"><input class="inp" maxlength="300" placeholder="' + esc(ph || '') + '" value="' + esc(val || '') + '"></div><div class="btns"><button class="btn ghost" data-v="0">Отмена</button><button class="btn" data-v="1">Готово</button></div>';
    let done = false; const it = openLayer(n, { onClose: () => { if (!done) { done = true; res(null); } } });
    n.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; done = true; res(b.dataset.v === '1' ? $('input', n).value : null); closeLayer(it); };
    setTimeout(() => $('input', n).focus(), 50);
  });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) closeLayer(); });

/* ---------- калькулятор и блокировка ---------- */
function lock() {
  if (S.locked) return;
  S.locked = true;
  $$('audio,video').forEach(m => { try { m.pause(); } catch (e) {} });
  stopRec(true);
  closeAllLayers();
  $('#app').classList.add('hidden'); $('#auth').classList.add('hidden');
  $('#calc').classList.remove('hidden'); Calc.reset();
  const m = $('meta[name=theme-color]'); if (m) m.content = '#000000';
  if (S.cur) { S.cur = null; $('#main').innerHTML = ''; $('#app').classList.remove('in-chat'); }
}
function unlock() {
  S.locked = false;
  $('#calc').classList.add('hidden');
  if (!S.token) return showAuth();
  showApp();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { S.hiddenAt = Date.now(); if (!S.picking && lockDelay() === 0) lock(); }
  else if (!S.locked) {
    const d = lockDelay(); if (!S.picking && d > 0 && Date.now() - S.hiddenAt > d * 1000) lock();
    else { refreshChats(); pollMsgs(); }
  }
});
const lockDelay = () => LS.get('ld', 0);

/* ---------- вход ---------- */
function showAuth(mode) {
  mode = mode || 'login';
  const a = $('#auth'); a.classList.remove('hidden'); $('#app').classList.add('hidden'); applyTheme('noir');
  a.innerHTML = '<div class="acard"><div class="logo">' + ic('lock', 30) + '</div><h2>Закрытый чат</h2><div class="sub">Личное пространство только для вас</div>' +
    '<div class="seg"><button data-m="login" class="' + (mode === 'login' ? 'on' : '') + '">Вход</button><button data-m="reg" class="' + (mode === 'reg' ? 'on' : '') + '">Регистрация</button></div>' +
    '<form id="af" autocomplete="on">' +
    (mode === 'reg' ? '<div class="fld"><label>Имя</label><input class="inp" name="name" maxlength="40" autocomplete="name" placeholder="Как вас называть"></div>' : '') +
    '<div class="fld"><label>Имя пользователя</label><input class="inp" name="u" maxlength="24" autocapitalize="none" autocomplete="username" placeholder="например, sweet_fox"></div>' +
    '<div class="fld"><label>Пароль</label><input class="inp" name="p" type="password" autocomplete="' + (mode === 'reg' ? 'new-password' : 'current-password') + '" placeholder="Минимум 6 символов"></div>' +
    (mode === 'reg' ? '<div class="fld"><label>Повторите пароль</label><input class="inp" name="p2" type="password" autocomplete="new-password"></div><label class="chk"><input type="checkbox" name="ad"><span>Мне исполнилось 18 лет. Приложение предназначено только для взрослых, внутри есть раздел 18+.</span></label>' : '') +
    '<div class="err" id="aerr"></div><button class="btn" type="submit">' + (mode === 'reg' ? 'Создать аккаунт' : 'Войти') + '</button></form>' +
    '<div class="tiny">Секретный пример для входа можно изменить в профиле.</div>' + (installable() ? '<div class="btns"><button class="btn ghost sm" id="inst" style="width:100%;margin-top:10px">' + ic('phone', 18) + 'Установить как приложение</button></div>' : '') + '</div>';
  $$('.seg button', a).forEach(b => b.onclick = () => showAuth(b.dataset.m));
  const ib = $('#inst'); if (ib) ib.onclick = doInstall;
  $('#af').onsubmit = async e => {
    e.preventDefault(); const f = e.target, err = $('#aerr'), btn = $('.btn', f); err.textContent = '';
    const u = f.u.value.trim(), p = f.p.value;
    if (mode === 'reg') { if (p !== f.p2.value) { err.textContent = 'Пароли не совпадают'; return; } if (!f.ad.checked) { err.textContent = ERR.adult; return; } }
    btn.disabled = true;
    try {
      const r = mode === 'reg' ? await rpc('app_register', { p_username: u, p_password: p, p_name: f.name.value, p_adult: true }) : await rpc('app_login', { p_username: u, p_password: p });
      S.token = r.token; S.me = r.user; LS.set('t', S.token); LS.set('me', S.me);
      $('#auth').classList.add('hidden'); showApp();
    } catch (x) { err.textContent = errText(x); btn.disabled = false; }
  };
}
function forceLogout() {
  if (!S.token) return;
  S.token = null; S.me = null; LS.del('t'); LS.del('me'); S.cur = null; S.chats = [];
  if (!S.locked) { closeAllLayers(); $('#app').classList.add('hidden'); showAuth(); }
}
async function logout() {
  if (!await confirmDlg('Выйти из аккаунта?', 'Чтобы войти снова, понадобятся логин и пароль.', 'Выйти', true)) return;
  try { await rpc('app_logout', { p_token: S.token }); } catch (e) {}
  forceLogout();
}

/* ---------- приложение ---------- */
function showApp() {
  const a = $('#app'); a.classList.remove('hidden'); a.classList.remove('in-chat');
  applyTheme(S.me.theme);
  renderSide(); renderEmpty();
  refreshChats().then(handleInvite);
  rpc('app_me', { p_token: S.token }).then(u => { S.me = u; LS.set('me', u); applyTheme(u.theme); if (S.tab === 'profile') renderTab(); }).catch(() => {});
  startPolling(); pushRefresh();
}
function renderEmpty() {
  $('#main').innerHTML = '<div class="empty show"><div class="big">' + ic('lock', 44) + '</div><b style="color:var(--tx);font-size:19px">Выберите чат</b><span>Сообщения и файлы хранятся только внутри приложения</span></div>';
}
function renderSide() {
  const titles = { chats: 'Чаты', people: 'Люди', profile: 'Профиль' };
  $('#side').innerHTML = '<div class="side-head"><h1 id="st">' + titles[S.tab] + '</h1><div class="ha"><button class="ib" data-act="lock" aria-label="Заблокировать">' + ic('lock', 20) + '</button></div></div>' +
    '<div class="side-body" id="sb"></div>' +
    '<button class="fab" data-act="newgroup" id="fab" aria-label="Новая группа">' + ic('users', 24) + '</button>' +
    '<nav class="tabbar">' + [['chats', 'chat', 'Чаты'], ['people', 'search', 'Люди'], ['profile', 'user', 'Профиль']].map(t => '<button class="tab ' + (S.tab === t[0] ? 'on' : '') + '" data-act="tab" data-t="' + t[0] + '">' + ic(t[1], 23) + '<span>' + t[2] + '</span>' + (t[0] === 'chats' ? '<span class="bd" id="tbd" style="display:none"></span>' : '') + '</button>').join('') + '</nav>';
  renderTab(); updateBadge();
}
function renderTab() {
  const sb = $('#sb'); if (!sb) return;
  $('#st').textContent = { chats: 'Чаты', people: 'Люди', profile: 'Профиль' }[S.tab];
  $('#fab').style.display = S.tab === 'chats' ? '' : 'none';
  $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.t === S.tab));
  if (S.tab === 'chats') {
    sb.innerHTML = '<div class="srch">' + ic('search', 19) + '<input id="qc" placeholder="Поиск по чатам" value="' + esc(S.qChats) + '"></div><div id="cl"></div>';
    $('#qc').oninput = e => { S.qChats = e.target.value; renderChatList(); };
    renderChatList();
  } else if (S.tab === 'people') renderPeople(sb); else renderProfile(sb);
}
function updateBadge() {
  const n = S.chats.reduce((a, c) => a + (+c.unread || 0), 0); const b = $('#tbd'); if (!b) return;
  b.style.display = n ? '' : 'none'; b.textContent = n > 99 ? '99+' : n;
}
function renderChatList() {
  const el = $('#cl'); if (!el) return;
  const q = S.qChats.trim().toLowerCase();
  const list = S.chats.filter(c => !q || chatName(c).toLowerCase().includes(q));
  if (!list.length) {
    el.innerHTML = '<div class="empty-note"><div class="big">' + ic('chat', 38) + '</div><b style="color:var(--tx)">' + (q ? 'Ничего не найдено' : 'Пока нет чатов') + '</b><div style="margin-top:6px">' + (q ? '' : 'Перейдите во вкладку «Люди», найдите друга по номеру или имени пользователя и начните общение.') + '</div></div>'; return;
  }
  el.innerHTML = list.map(c => '<div class="row ' + (S.cur && S.cur.id === c.id ? 'sel' : '') + '" data-act="open" data-id="' + c.id + '">' + chatAv(c, 54) +
    '<div class="rb"><div class="rt"><span class="rn">' + esc(chatName(c)) + (c.adult ? '<span class="tag18">18+</span>' : '') + '</span><span class="rtm">' + (c.last ? listTime(c.last.at) : '') + '</span></div>' +
    '<div class="rs"><span class="rp">' + esc(previewText(c)) + '</span>' + (c.unread > 0 ? '<span class="bd">' + c.unread + '</span>' : '') + '</div></div></div>').join('');
}
let lastSig = '';
async function refreshChats() {
  if (!S.token || S.locked) return;
  try {
    const r = await rpc('app_list_chats', { p_token: S.token });
    const nu = {}; let newer = null;
    r.forEach(c => { nu[c.id] = +c.unread || 0; if (S.unread[c.id] !== undefined && nu[c.id] > S.unread[c.id] && (!S.cur || S.cur.id !== c.id)) newer = c; });
    S.unread = nu;
    const sig = JSON.stringify(r); S.chats = r;
    if (sig !== lastSig) { lastSig = sig; renderChatList(); updateBadge(); }
    if (newer) toast('Новое сообщение: ' + chatName(newer));
    if (S.cur) { const c = r.find(x => x.id === S.cur.id); if (c) { S.cur.other = c.other; S.cur.adult = c.adult; S.cur.alias = c.alias; updateHeadStatus(); } }
  } catch (e) {}
}
let tc = null, tm2 = null;
function startPolling() {
  clearInterval(tc); clearInterval(tm2);
  tc = setInterval(() => { if (!document.hidden && !S.locked) refreshChats(); }, 5000);
  tm2 = setInterval(() => { if (!document.hidden && !S.locked && S.cur) pollMsgs(); }, 2200);
}

/* ---------- люди ---------- */
function inviteURL() { return location.origin + location.pathname + '?i=' + S.me.num; }
async function shareInvite() {
  const url = inviteURL(), text = 'Добавь меня. Мой номер: ' + fmtNum(S.me.num);
  if (navigator.share) { try { await navigator.share({ title: 'Калькулятор', text: text, url: url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  copyText(url, 'Ссылка скопирована');
}
async function copyText(t, msg) { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (x) {} a.remove(); } toast(msg || 'Скопировано'); }
function renderPeople(sb) {
  sb.innerHTML = '<div class="card"><h3>Ваш номер</h3><div class="numbig">' + fmtNum(S.me.num) + '</div><div style="color:var(--mu);font-size:13px;margin-top:4px">Поделитесь номером или ссылкой, чтобы друзья и партнёр нашли вас</div><div class="btns"><button class="btn sm" data-act="sharei">' + ic('share', 18) + 'Поделиться ссылкой</button><button class="btn sm ghost" data-act="copynum">' + ic('copy', 18) + 'Номер</button></div></div>' +
    '<div class="srch">' + ic('search', 19) + '<input id="qp" placeholder="Номер, имя или @пользователь" inputmode="search" autocapitalize="none"></div><div id="pl"><div class="empty-note" style="padding:30px">Введите минимум 2 символа</div></div>';
  let tmr; $('#qp').oninput = e => { clearTimeout(tmr); const q = e.target.value; tmr = setTimeout(() => findUsers(q), 280); };
}
async function findUsers(q) {
  const el = $('#pl'); if (!el) return; q = q.trim().replace(/^@/, '');
  if (q.length < 2) { el.innerHTML = '<div class="empty-note" style="padding:30px">Введите минимум 2 символа</div>'; return; }
  try {
    const r = await rpc('app_find', { p_token: S.token, p_q: q }); if (!$('#pl')) return;
    el.innerHTML = r.length ? r.map(userRow).join('') : '<div class="empty-note" style="padding:30px">Никого не найдено</div>';
  } catch (e) { el.innerHTML = '<div class="empty-note">' + esc(errText(e)) + '</div>'; }
}
const userRow = (u, act) => '<div class="row" data-act="' + (act || 'profile') + '" data-id="' + u.id + '">' + av(u, 50, isOnline(u) ? 'on' : '') + '<div class="rb"><div class="rn">' + esc(u.name) + '</div><div class="rp">@' + esc(u.username) + ' · ' + fmtNum(u.num) + '</div></div>' + ic('chev', 18) + '</div>';

async function showUser(id, opt) {
  let u; try { u = await rpc('app_get_user', { p_token: S.token, p_id: id }); } catch (e) { return toast(errText(e)); }
  userSheet(u, opt);
}
function userSheet(u, opt) {
  const mine = u.id === S.me.id;
  const it = sheet('<div class="pfhead">' + av(u, 104, isOnline(u) ? 'on' : '') + '<h2>' + esc(u.name) + '</h2><p>@' + esc(u.username) + '</p><p>' + esc(seenText(u)) + '</p></div>' +
    (u.bio ? '<div class="card" style="margin:14px 0 8px"><h3>О себе</h3>' + esc(u.bio) + '</div>' : '') +
    '<div class="card" style="margin:10px 0"><h3>Номер</h3><div class="numbig" style="font-size:22px">' + fmtNum(u.num) + '</div></div>' +
    '<div class="btns">' + (mine ? '' : '<button class="btn" data-x="msg">' + ic('chat', 19) + 'Написать</button>') +
    '<button class="btn ghost" data-x="share">' + ic('share', 19) + 'Поделиться</button><button class="btn ghost" data-x="copy">' + ic('copy', 19) + 'Копировать номер</button>' +
    (mine ? '' : '<button class="btn danger" data-x="block">' + ic('slash', 19) + (u.blocked ? 'Разблокировать' : 'Заблокировать') + '</button>') + '</div>');
  it.node.onclick = async e => {
    const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x;
    if (x === 'msg') { closeAllLayers(); startChatWith(u.id); }
    else if (x === 'copy') copyText(u.num, 'Номер скопирован');
    else if (x === 'share') { const url = location.origin + location.pathname + '?i=' + u.num; if (navigator.share) { try { await navigator.share({ title: 'Калькулятор', text: 'Контакт: ' + u.name + ', номер ' + fmtNum(u.num), url: url }); } catch (e2) {} } else copyText(url, 'Ссылка скопирована'); }
    else if (x === 'block') { try { await rpc('app_block', { p_token: S.token, p_user: u.id, p_on: !u.blocked }); toast(u.blocked ? 'Разблокирован' : 'Заблокирован'); closeLayer(it); } catch (e2) { toast(errText(e2)); } }
  };
}
async function startChatWith(uid) {
  try { const id = await rpc('app_start_chat', { p_token: S.token, p_other: uid }); await refreshChats(); S.tab = 'chats'; renderSide(); openChat(id); } catch (e) { toast(errText(e)); }
}
async function handleInvite() {
  const n = LS.get('inv', null); if (!n) return; LS.del('inv');
  if (String(n) === String(S.me.num)) return toast('Это ваш собственный номер');
  try { const u = await rpc('app_get_by_num', { p_token: S.token, p_num: String(n) }); userSheet(u); } catch (e) { toast('Пользователь по ссылке не найден'); }
}

/* ---------- группы ---------- */
function newGroup() {
  const sel = new Map(); let adult = false;
  const it = sheet('<h3>Новая группа</h3><div class="fld"><input class="inp" id="gn" maxlength="60" placeholder="Название группы"></div><div class="chips" id="gc"></div>' +
    '<div class="srch" style="margin:0 0 8px">' + ic('search', 19) + '<input id="gq" placeholder="Добавить участников"></div><div id="gr"></div>' +
    '<div class="it" id="g18" style="margin-top:6px"><span class="ic">' + ic('shield', 22) + '</span><span class="grow">Режим 18+<small>Медиа скрыты, пока не нажмёте</small></span><span class="sw"></span></div>' +
    '<button class="btn" id="gok" style="margin-top:12px">Создать</button>');
  const n = it.node;
  const chips = () => { $('#gc', n).innerHTML = Array.from(sel.values()).map(u => '<span class="chip" data-r="' + u.id + '">' + av(u, 24) + esc(u.name) + ic('x', 16) + '</span>').join(''); };
  let tmr; $('#gq', n).oninput = e => { clearTimeout(tmr); const q = e.target.value.trim(); tmr = setTimeout(async () => { if (q.length < 2) { $('#gr', n).innerHTML = ''; return; } try { const r = await rpc('app_find', { p_token: S.token, p_q: q }); $('#gr', n).innerHTML = r.map(u => userRow(u, 'pick')).join(''); n._r = r; } catch (e) {} }, 280); };
  n.onclick = async e => {
    const r = e.target.closest('[data-act=pick]'); if (r) { const u = (n._r || []).find(x => x.id === r.dataset.id); if (u) { sel.set(u.id, u); chips(); } return; }
    const c = e.target.closest('[data-r]'); if (c) { sel.delete(c.dataset.r); chips(); return; }
    if (e.target.closest('#g18')) { adult = !adult; $('.sw', n).classList.toggle('on', adult); return; }
    if (e.target.closest('#gok')) {
      const name = $('#gn', n).value.trim(); if (!name) return toast('Введите название');
      try { const id = await rpc('app_create_group', { p_token: S.token, p_title: name, p_members: Array.from(sel.keys()), p_adult: adult }); closeLayer(it); await refreshChats(); openChat(id); } catch (x) { toast(errText(x)); }
    }
  };
}

/* ---------- профиль ---------- */
function renderProfile(sb) {
  const me = S.me, st = me.settings || {};
  sb.innerHTML = '<div class="pfhead"><div class="avedit" data-act="avatar">' + av(me, 108) + '<span class="cam">' + ic('image', 17) + '</span></div><h2>' + esc(me.name) + '</h2><p>@' + esc(me.username) + '</p></div>' +
    '<div class="card"><h3>Ваш номер</h3><div class="numbig">' + fmtNum(me.num) + '</div><div class="btns"><button class="btn sm" data-act="sharei">' + ic('share', 18) + 'Поделиться ссылкой</button><button class="btn sm ghost" data-act="copynum">' + ic('copy', 18) + 'Копировать</button></div></div>' +
    '<div class="card"><div class="fld"><label>Имя</label><input class="inp" id="pn" maxlength="40" value="' + esc(me.name) + '"></div><div class="fld"><label>О себе</label><textarea class="inp" id="pb" maxlength="200" placeholder="Расскажите о себе">' + esc(me.bio || '') + '</textarea></div><button class="btn" data-act="savep">Сохранить</button></div>' +
    '<div class="sec">Тема оформления</div><div class="set"><div class="themes">' + THEMES.map(t => '<button class="th ' + (me.theme === t.id ? 'on' : '') + '" data-act="theme" data-id="' + t.id + '"><i style="background:linear-gradient(135deg,' + t.c[0] + ',' + t.c[1] + ')"></i>' + t.n + '</button>').join('') + '</div></div>' +
    '<div class="sec">Чаты</div><div class="set"><div class="it" data-act="defbg">' + ic('image', 22) + '<span class="l">Фон чатов по умолчанию<small>Можно задать отдельно для каждого чата</small></span>' + ic('chev', 18) + '</div></div>' +
    '<div class="sec">Безопасность</div><div class="set">' +
    '<div class="it" data-act="code">' + ic('key', 22) + '<span class="l">Секретный пример<small>Сейчас: ' + esc(Calc.getCode().replace(/\*/g, '×').replace(/\//g, '÷')) + ' =</small></span>' + ic('chev', 18) + '</div>' +
    '<div class="it" data-act="autolock">' + ic('lock', 22) + '<span class="l">Автоблокировка<small>' + ({ 0: 'Сразу при сворачивании', 30: 'Через 30 секунд', 120: 'Через 2 минуты' }[lockDelay()] || 'Сразу') + '</small></span>' + ic('chev', 18) + '</div>' +
    '<div class="it" data-act="push">' + ic('bell', 22) + '<span class="l">Скрытые уведомления<small>Приходят как «обновление Калькулятора»</small></span><span class="sw ' + (pushOn() ? 'on' : '') + '"></span></div>' +
    '<div class="it" data-act="pass">' + ic('shield', 22) + '<span class="l">Сменить пароль</span>' + ic('chev', 18) + '</div></div>' +
    (installable() ? '<div class="sec">Приложение</div><div class="set"><div class="it" data-act="install">' + ic('phone', 22) + '<span class="l">Установить на устройство</span>' + ic('chev', 18) + '</div></div>' : '') +
    '<div class="set" style="margin-top:18px"><div class="it red" data-act="logout">' + ic('logout', 22) + '<span class="l">Выйти из аккаунта</span></div></div><div class="tiny" style="padding:0 20px 24px">Эмодзи: Twemoji, лицензия MIT / CC-BY 4.0</div>';
}
async function saveProfile(args) {
  try { const u = await rpc('app_update_profile', Object.assign({ p_token: S.token }, args)); S.me = u; LS.set('me', u); applyTheme(u.theme); if (S.tab === 'profile') renderTab(); return true; } catch (e) { toast(errText(e)); return false; }
}
function pickFile(accept, multiple, cb) {
  const p = $('#pick'); p.value = ''; p.accept = accept || ''; p.multiple = !!multiple;
  S.picking++; const done = () => setTimeout(() => { S.picking = Math.max(0, S.picking - 1); }, 1500);
  const safety = setTimeout(() => { S.picking = Math.max(0, S.picking - 1); }, 180000);
  p.onchange = () => { clearTimeout(safety); done(); const f = Array.from(p.files || []); if (f.length) cb(f); };
  p.oncancel = () => { clearTimeout(safety); done(); };
  p.click();
}
function changeAvatar() {
  pickFile('image/*', false, async f => {
    try { toast('Загрузка...'); const b = await imgBlob(f[0], 512, true); const path = await upload(b, 'jpg'); if (await saveProfile({ p_avatar: path })) toast('Фото обновлено'); } catch (e) { toast(errText(e)); }
  });
}
function bgSheet(forChat) {
  const cur = forChat ? (S.cur.bg || '') : ((S.me.settings && S.me.settings.bg) || 'p:def');
  const it = sheet('<h3>' + (forChat ? 'Фон этого чата' : 'Фон чатов по умолчанию') + '</h3><div class="bgs">' + BGS.map(b => '<button class="bgp ' + (cur === b.id ? 'on' : '') + '" data-b="' + b.id + '" style="background:' + b.css() + '">' + b.n + '</button>').join('') + '<button class="bgp" data-b="upload" style="background:var(--s2);color:var(--tx);text-shadow:none;flex-direction:column;align-items:center;justify-content:center;gap:6px">' + ic('image', 26) + 'Своё фото</button></div>' + (forChat ? '<button class="btn ghost" data-b="reset" style="margin-top:14px">Как в настройках</button>' : ''));
  it.node.onclick = async e => {
    const b = e.target.closest('[data-b]'); if (!b) return; let id = b.dataset.b;
    if (id === 'upload') {
      pickFile('image/*', false, async f => { try { toast('Загрузка...'); const bl = await imgBlob(f[0], 1600, false); const path = await upload(bl, 'jpg'); await setBg('i:' + path, forChat); closeLayer(it); } catch (x) { toast(errText(x)); } });
      return;
    }
    if (id === 'reset') id = '';
    await setBg(id, forChat); closeLayer(it);
  };
}
async function setBg(id, forChat) {
  if (forChat) { try { await rpc('app_set_bg', { p_token: S.token, p_chat: S.cur.id, p_bg: id || null }); S.cur.bg = id || null; applyChatBg(); } catch (e) { toast(errText(e)); } }
  else { await saveProfile({ p_settings: { bg: id || 'p:def' } }); if (S.cur) applyChatBg(); }
}
function applyChatBg() { const m = $('.msgs'); if (m) m.style.background = bgCss(S.cur.bg); }
async function changeCode() {
  const v = await promptDlg('Секретный пример', 'Например: 12+7', Calc.getCode().replace(/\*/g, '×').replace(/\//g, '÷')); if (v == null) return;
  const c = v.replace(/\s/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.').replace(/=$/, '');
  if (!/^[0-9.]+([+\-*/][0-9.]+)+$/.test(c)) return toast('Нужен пример с действием, например 12+7');
  try { Calc.evaluate(c); } catch (e) { return toast('Пример введён неверно'); }
  Calc.setCode(c); toast('Сохранено. Результат: ' + Calc.fmt(Calc.evaluate(c))); renderTab();
}
function autoLockSheet() {
  const it = sheet('<h3>Автоблокировка</h3>' + [[0, 'Сразу при сворачивании'], [30, 'Через 30 секунд'], [120, 'Через 2 минуты']].map(x => '<div class="it" data-v="' + x[0] + '"><span class="grow">' + x[1] + '</span>' + (lockDelay() === x[0] ? ic('check', 20) : '') + '</div>').join(''));
  it.node.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; LS.set('ld', +b.dataset.v); closeLayer(it); renderTab(); };
}
function passSheet() {
  const it = sheet('<h3>Сменить пароль</h3><div class="fld"><label>Текущий пароль</label><input class="inp" type="password" id="po" autocomplete="current-password"></div><div class="fld"><label>Новый пароль</label><input class="inp" type="password" id="pnw" autocomplete="new-password"></div><div class="err" id="pe"></div><button class="btn" id="pok">Сохранить</button>');
  $('#pok', it.node).onclick = async () => { try { await rpc('app_change_password', { p_token: S.token, p_old: $('#po', it.node).value, p_new: $('#pnw', it.node).value }); toast('Пароль изменён'); closeLayer(it); } catch (e) { $('#pe', it.node).textContent = errText(e); } };
}

/* ---------- установка и пуши ---------- */
let deferred = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installable = () => !standalone() && (!!deferred || isIOS());
async function doInstall() {
  if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; return; }
  sheet('<h3>Установка на iPhone и iPad</h3><div class="it"><span class="ic">' + ic('share', 22) + '</span><span class="grow">1. Откройте меню «Поделиться» в Safari</span></div><div class="it"><span class="ic">' + ic('plus', 22) + '</span><span class="grow">2. Выберите «На экран Домой»</span></div><div class="it"><span class="ic">' + ic('check', 22) + '</span><span class="grow">3. Откройте иконку «Калькулятор» с экрана</span></div>');
}
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushOn = () => pushSupported() && Notification.permission === 'granted' && LS.get('push', false);
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function pushSubscribe() {
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(CFG.vapid) });
  await rpc('app_save_push', { p_token: S.token, p_sub: sub.toJSON() });
}
async function pushToggle() {
  if (!pushSupported()) { if (isIOS() && !standalone()) return toast('На iPhone сначала установите приложение на экран Домой'); return toast('Это устройство не поддерживает уведомления'); }
  if (pushOn()) { try { const reg = await navigator.serviceWorker.ready; const s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) {} LS.set('push', false); toast('Уведомления выключены'); return renderTab(); }
  const p = await Notification.requestPermission(); if (p !== 'granted') return toast('Разрешение не выдано');
  try { await pushSubscribe(); LS.set('push', true); toast('Уведомления включены'); } catch (e) { toast('Не удалось включить уведомления'); }
  renderTab();
}
function pushRefresh() { if (pushOn()) pushSubscribe().catch(() => {}); }

/* ---------- чат ---------- */
async function openChat(id) {
  let c = S.chats.find(x => x.id === id); if (!c) { await refreshChats(); c = S.chats.find(x => x.id === id); } if (!c) return;
  S.cur = { id: id, kind: c.kind, title: c.title, other: c.other, adult: c.adult, bg: c.bg, alias: c.alias, msgs: new Map(), ts: null, members: {}, blocked: [], last: null, reveal: new Set(), reply: null, edit: null };
  const cur = S.cur;
  $('#app').classList.add('in-chat'); if (!history.state || !history.state.c) history.pushState({ c: 1 }, '');
  renderChatView(); renderChatList();
  try { const inf = await rpc('app_chat_info', { p_token: S.token, p_chat: id }); if (S.cur !== cur) return; cur.members = {}; inf.members.forEach(m => cur.members[m.id] = m); cur.blocked = inf.blocked || []; cur.adult = inf.adult; cur.bg = inf.bg; cur.alias = inf.alias; applyChatBg(); updateHeadStatus(); updateBlocked(); } catch (e) {}
  await pollMsgs(true);
  rpc('app_mark_read', { p_token: S.token, p_chat: id }).then(refreshChats).catch(() => {});
}
function closeChat(fromPop) {
  if (!S.cur) return; stopRec(true); $$('audio,video', $('#main')).forEach(m => { try { m.pause(); } catch (e) {} });
  S.cur = null; $('#app').classList.remove('in-chat');
  setTimeout(() => { if (!S.cur) renderEmpty(); }, 330);
  if (!fromPop && history.state && history.state.c) history.back();
  renderChatList();
}
window.addEventListener('popstate', () => { if (stack.length) { closeLayer(); history.pushState({ c: 1 }, ''); return; } if (S.cur) closeChat(true); });
function chatTitle() { return chatName(S.cur); }
function renderChatView() {
  const c = S.cur;
  $('#main').innerHTML = '<section class="chat"><header class="chat-head"><button class="ib flat back" data-act="back" aria-label="Назад">' + ic('back', 24) + '</button><span id="hav" data-act="info" style="cursor:pointer">' + (c.kind === 'direct' && c.other ? av(c.other, 42) : av({ id: c.id, name: c.title || 'Г' }, 42)) + '</span><div class="tt" data-act="info"><b><span id="htn">' + esc(chatTitle()) + '</span><span id="h18"></span></b><small id="hst"></small></div><button class="ib flat" data-act="lock" aria-label="Заблокировать">' + ic('lock', 21) + '</button><button class="ib flat" data-act="cmenu" aria-label="Меню">' + ic('more', 22) + '</button></header>' +
    '<div class="msgs" id="msgs"><div class="mi" id="mi"></div></div><button class="dn hidden" data-act="down">' + ic('chev', 22) + '</button>' +
    '<div id="banner"></div><div id="blk"></div>' +
    '<footer class="composer" id="comp"><div class="cin"><button class="ib" data-act="picker" aria-label="Смайлики">' + ic('smile', 24) + '</button><textarea id="ti" rows="1" placeholder="Сообщение" enterkeyhint="send"></textarea><button class="ib" data-act="camera" aria-label="Камера">' + ic('camera', 23) + '</button><button class="ib" data-act="attach" aria-label="Прикрепить">' + ic('clip', 23) + '</button></div><button class="sendb" id="sb2" data-act="sendmic">' + ic('mic', 22) + '</button></footer><div id="pk"></div></section>';
  applyChatBg(); updateHeadStatus();
  const ti = $('#ti');
  ti.oninput = () => { ti.style.height = '44px'; ti.style.height = Math.min(140, ti.scrollHeight) + 'px'; syncSend(); };
  ti.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); sendText(); } };
  const ms = $('#msgs'); ms.onscroll = () => { const far = ms.scrollHeight - ms.scrollTop - ms.clientHeight > 300; $('.dn').classList.toggle('hidden', !far); };
  if (matchMedia('(pointer:fine)').matches) setTimeout(() => ti.focus(), 350);
}
function syncSend() { const b = $('#sb2'); if (!b) return; const has = $('#ti').value.trim().length > 0 || S.cur.edit; b.innerHTML = ic(has ? 'send' : 'mic', 22); b.dataset.has = has ? '1' : ''; }
function updateHeadStatus() {
  const c = S.cur; if (!c || !$('#hst')) return;
  let t = '', on = false;
  if (c.kind === 'direct') { t = seenText(c.other); on = isOnline(c.other); } else { const n = Object.keys(c.members).length; t = n ? n + ' ' + plural(n, 'участник', 'участника', 'участников') : 'Группа'; }
  const s = $('#hst'); s.textContent = t; s.className = on ? 'on' : '';
  $('#h18').innerHTML = c.adult ? '<span class="tag18">18+</span>' : '';
  if (c.kind === 'direct' && c.other) { $('#hav').innerHTML = av(c.other, 42, on ? 'on' : ''); }
  $('#htn').textContent = chatName(c);
}
const plural = (n, a, b, c) => { n = Math.abs(n) % 100; const k = n % 10; return n > 10 && n < 20 ? c : k > 1 && k < 5 ? b : k === 1 ? a : c; };
function updateBlocked() {
  const c = S.cur; if (!c) return; const b = $('#blk'), comp = $('#comp'); if (!b) return;
  const other = c.kind === 'direct' && c.other ? c.other.id : null;
  const bl = other && c.blocked.includes(other);
  b.innerHTML = bl ? '<div class="blkb">Вы заблокировали этого пользователя. <a href="#" data-act="unblock" style="color:var(--ac)">Разблокировать</a></div>' : '';
  comp.style.display = bl ? 'none' : '';
}
async function pollMsgs(initial) {
  const cur = S.cur; if (!cur || cur.polling) return; cur.polling = true;
  try {
    const since = cur.ts && !initial ? new Date(new Date(cur.ts).getTime() - 6000).toISOString() : null;
    const r = await rpc('app_get_messages', { p_token: S.token, p_chat: cur.id, p_since: since });
    if (S.cur !== cur) return; cur.ts = r.ts; cur.dl = Date.parse(r.dl) || 0; cur.rd = Date.parse(r.rd) || 0; mergeMsgs(r.msgs, !since); refreshTicks();
  } catch (e) { if (e.message === 'forbidden' && S.cur === cur) { closeChat(); refreshChats(); } } finally { cur.polling = false; }
}
function nearBottom() { const m = $('#msgs'); return !m || m.scrollHeight - m.scrollTop - m.clientHeight < 140; }
function toBottom(smooth) { const m = $('#msgs'); if (m) m.scrollTo({ top: m.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); }
function mergeMsgs(list, initial) {
  const cur = S.cur; if (!cur) return; const add = [], upd = [];
  list.forEach(m => { const o = cur.msgs.get(m.id); if (!o) { cur.msgs.set(m.id, m); add.push(m); } else if (o.updated_at !== m.updated_at) { cur.msgs.set(m.id, m); upd.push(m); } });
  if (initial) {
    const mi = $('#mi'); mi.innerHTML = ''; cur.last = null;
    Array.from(cur.msgs.values()).sort((a, b) => a.created_at < b.created_at ? -1 : 1).forEach(appendMsg); toBottom(); return;
  }
  const stick = nearBottom(); let fromOther = false;
  upd.forEach(m => { const el = $('[data-id="' + m.id + '"]', $('#mi')); if (el) el.replaceWith(msgEl(m, el.classList.contains('cont'))); });
  add.sort((a, b) => a.created_at < b.created_at ? -1 : 1).forEach(m => { $$('.tmp', $('#mi')).forEach(t => { if (t.dataset.tmp === m.id) t.remove(); }); appendMsg(m); if (m.sender_id !== S.me.id) fromOther = true; });
  if (add.length && (stick || add.some(m => m.sender_id === S.me.id))) toBottom(true);
  if (fromOther && !document.hidden) rpc('app_mark_read', { p_token: S.token, p_chat: cur.id }).catch(() => {});
}
function appendMsg(m) {
  const cur = S.cur, mi = $('#mi'), p = cur.last; const d = new Date(m.created_at);
  const same = p && new Date(p.created_at).toDateString() === d.toDateString();
  if (!same) { const s = document.createElement('div'); s.className = 'sep'; s.textContent = dayLabel(d); mi.append(s); }
  const cont = !!(same && p.sender_id === m.sender_id && d - new Date(p.created_at) < 300000);
  mi.append(msgEl(m, cont)); cur.last = m;
}
const TK1 = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
const TK2 = '<svg viewBox="0 0 24 24" width="19" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12.5L6 17l9.5-10"/><path d="M10 15.5l1.5 1.5L21 7"/></svg>';
const TKW = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path class="ch" d="M12 7v5l3 2"/></svg>';
const tickWait = () => '<span class="tk wait" aria-label="Отправляется">' + TKW + '</span>';
function tickSt(m) { const c = S.cur, t = Date.parse(m.created_at); return c && c.rd && t <= c.rd ? 3 : c && c.dl && t <= c.dl ? 2 : 1; }
function tickEl(m) { const st = tickSt(m); return '<span class="tk s' + st + '" data-t="' + Date.parse(m.created_at) + '" aria-label="' + ['', 'Отправлено', 'Доставлено', 'Прочитано'][st] + '">' + (st === 1 ? TK1 : TK2) + '</span>'; }
function refreshTicks() {
  const c = S.cur; if (!c) return;
  $$('.tk[data-t]', $('#mi')).forEach(e => {
    const t = +e.dataset.t, st = c.rd && t <= c.rd ? 3 : c.dl && t <= c.dl ? 2 : 1;
    if (e.classList.contains('s' + st)) return;
    e.className = 'tk s' + st; e.innerHTML = st === 1 ? TK1 : TK2; e.setAttribute('aria-label', ['', 'Отправлено', 'Доставлено', 'Прочитано'][st]);
  });
}
function msgEl(m, cont) {
  const cur = S.cur, mine = m.sender_id === S.me.id; const el = document.createElement('div');
  el.className = 'msg ' + (mine ? 'out' : 'in') + (cont ? ' cont' : ''); el.dataset.id = m.id;
  const url = mediaURL(m.media_path); const rxs = {}; (m.reactions || []).forEach(r => { const g = rxs[r.e] || (rxs[r.e] = { n: 0, me: false }); g.n++; if (r.u === S.me.id) g.me = true; });
  const rxh = m.deleted || !Object.keys(rxs).length ? '' : '<div class="rx">' + Object.keys(rxs).map(e => '<button class="rc ' + (rxs[e].me ? 'me' : '') + '" data-act="react" data-id="' + m.id + '" data-e="' + esc(e) + '"><span>' + emImg(e) + '</span>' + (rxs[e].n > 1 ? '<b>' + rxs[e].n + '</b>' : '') + '</button>').join('') + '</div>';
  const meta = rxh + '<div class="meta">' + (m.edited ? '<span>изменено</span>' : '') + '<span>' + tm(m.created_at) + '</span>' + (mine ? tickEl(m) : '') + '</div>';
  let who = ''; if (!mine && cur.kind === 'group' && !cont) { const u = cur.members[m.sender_id]; who = '<div class="who">' + esc(u ? u.name : 'Участник') + '</div>'; }
  let q = ''; if (m.reply_to) { const r = cur.msgs.get(m.reply_to); if (r) { const ru = r.sender_id === S.me.id ? 'Вы' : (cur.members[r.sender_id] ? cur.members[r.sender_id].name : 'Участник'); q = '<div class="quote" data-act="goto" data-id="' + r.id + '"><b>' + esc(ru) + '</b><span>' + esc(r.deleted ? 'Сообщение удалено' : replyText(r)) + '</span></div>'; } }
  let h;
  if (m.deleted) h = '<div class="bub del">Сообщение удалено</div>';
  else if (m.kind === 'text') { const big = onlySmiles(m.body); h = '<div class="bub' + (big ? ' nb' : '') + '" data-act="mmenu">' + who + q + '<div class="tx' + (big ? ' big' : '') + '">' + fmtText(m.body) + '</div>' + meta + '</div>'; }
  else if (m.kind === 'sticker') h = '<div class="bub nb" data-act="mmenu">' + who + q + '<img class="st" src="' + stickerURI(m.body) + '" alt="" draggable="false">' + meta + '</div>';
  else if (m.kind === 'smile') h = '<div class="bub nb" data-act="mmenu"><div class="tx big"><img class="sm" src="' + smileURI(m.body) + '" alt=""></div>' + meta + '</div>';
  else if (m.kind === 'video' && /^round/.test(m.media_name || '')) {
    const veil = cur.adult && !cur.reveal.has(m.id);
    h = '<div class="bub nb" data-act="mmenu">' + who + q + '<div class="rv veilw ' + (veil ? 'v' : '') + '" data-act="rplay"><video src="' + url + '#t=0.1" playsinline preload="metadata"></video><span class="rpl">' + ic('play', 40) + '</span><div class="vl" data-act="reveal" data-id="' + m.id + '">' + ic('eye', 28) + '<span>18+</span></div></div>' + meta + '</div>';
  }
  else if (m.kind === 'image' || m.kind === 'video') {
    const veil = cur.adult && !cur.reveal.has(m.id);
    const inner = m.kind === 'image' ? '<img class="mimg" loading="lazy" src="' + url + '" alt="" draggable="false" data-act="img" data-id="' + m.id + '">' : '<video class="mvid" src="' + url + '#t=0.1" controls playsinline preload="metadata" controlslist="nodownload noremoteplayback" disablepictureinpicture></video>';
    h = '<div class="bub mm" data-act="mmenu">' + who + q + '<div class="veilw ' + (veil ? 'v' : '') + '">' + inner + '<div class="vl" data-act="reveal" data-id="' + m.id + '">' + ic('eye', 28) + '<span>18+ · Нажмите, чтобы показать</span></div></div>' + meta + '</div>';
  }
  else if (m.kind === 'audio') h = '<div class="bub" data-act="mmenu">' + who + q + '<div class="aud" data-src="' + url + '"><button class="pb" data-act="play">' + ic('play', 20) + '</button><div class="bar" data-act="seek"><i></i></div><span class="du">0:00</span></div>' + meta + '</div>';
  else h = '<div class="bub" data-act="mmenu">' + who + q + '<div class="fil"><span class="fi" data-act="dl" data-id="' + m.id + '">' + ic('download', 22) + '</span><div class="fn"><b>' + esc(m.media_name || 'Файл') + '</b><small>' + fmtSize(m.media_size) + '</small></div></div>' + meta + '</div>';
  el.innerHTML = h; return el;
}
const replyText = r => ({ image: 'Фото', video: 'Видео', audio: 'Аудио', file: 'Файл: ' + (r.media_name || ''), sticker: 'Стикер', smile: 'Смайлик' }[r.kind] || (r.body || '').replace(/:([a-z]{3,8}):/g, (m, id) => SMILE_DEF[id] ? '[смайлик]' : m));

/* отправка */
async function sendText() {
  const cur = S.cur, ti = $('#ti'); const t = ti.value.trim(); if (!t) return;
  if (cur.edit) { const id = cur.edit; clearBanner(); ti.value = ''; ti.style.height = '44px'; syncSend(); try { await rpc('app_edit', { p_token: S.token, p_id: id, p_body: t }); pollMsgs(); } catch (e) { toast(errText(e)); } return; }
  const reply = cur.reply; ti.value = ''; ti.style.height = '44px'; clearBanner(); syncSend();
  const tmp = tmpMsg('text', t, reply); const tid = tmp.dataset.tmp;
  try { const m = await rpc('app_send', { p_token: S.token, p_chat: cur.id, p_kind: 'text', p_body: t, p_reply: reply }); tmp.dataset.tmp = m.id; if (S.cur === cur) mergeMsgs([m], false); tmp.remove(); }
  catch (e) { tmp.remove(); if (S.cur === cur) { ti.value = t; syncSend(); } toast(errText(e)); }
}
function tmpMsg(kind, text, reply) {
  const el = document.createElement('div'); el.className = 'msg out tmp'; el.dataset.tmp = 'x' + Date.now(); el.innerHTML = '<div class="bub"><div class="tx">' + fmtText(text || '') + '</div><div class="meta">' + tickWait() + '</div></div>';
  $('#mi').append(el); toBottom(true); return el;
}
async function sendKind(kind, body) {
  const cur = S.cur; const reply = cur.reply; clearBanner();
  try { const m = await rpc('app_send', { p_token: S.token, p_chat: cur.id, p_kind: kind, p_body: body, p_reply: reply }); if (S.cur === cur) mergeMsgs([m], false); } catch (e) { toast(errText(e)); }
}
async function sendFile(file, forced) {
  const cur = S.cur; if (!cur) return;
  if (file.size > 52428800) return toast('Файл слишком большой (максимум 50 МБ)');
  let kind = forced || (/^image\/(?!svg)/.test(file.type) ? 'image' : /^video\//.test(file.type) ? 'video' : /^audio\//.test(file.type) ? 'audio' : 'file');
  const reply = cur.reply; clearBanner();
  const el = document.createElement('div'); el.className = 'msg out tmp'; el.innerHTML = '<div class="bub"><div class="tx">' + esc(file.name || 'Файл') + '</div><div class="prog"><i></i></div><div class="meta">' + tickWait() + '</div></div>';
  $('#mi').append(el); toBottom(true); const bar = $('.prog i', el);
  try {
    let blob = file, ext = extOf(file.name, file.type), name = file.name;
    if (kind === 'image' && file.type !== 'image/gif') { blob = await imgBlob(file, 1920, false); ext = 'jpg'; name = (name || 'photo').replace(/\.[^.]+$/, '') + '.jpg'; }
    const path = await upload(blob, ext, p => bar.style.width = Math.round(p * 100) + '%');
    const m = await rpc('app_send', { p_token: S.token, p_chat: cur.id, p_kind: kind, p_path: path, p_name: name || 'file', p_size: blob.size, p_mime: blob.type || file.type || null, p_reply: reply });
    el.remove(); if (S.cur === cur) mergeMsgs([m], false);
  } catch (e) { el.remove(); toast(errText(e)); }
}
function attachSheet() {
  const it = sheet('<h3>Отправить</h3><div class="it" data-k="cam"><span class="ic">' + ic('camera', 24) + '</span><span class="grow">Снять на камеру</span></div><div class="it" data-k="media"><span class="ic">' + ic('image', 24) + '</span><span class="grow">Фото или видео</span></div><div class="it" data-k="audio"><span class="ic">' + ic('music', 24) + '</span><span class="grow">Аудио</span></div><div class="it" data-k="file"><span class="ic">' + ic('file', 24) + '</span><span class="grow">Документ</span></div>');
  it.node.onclick = e => {
    const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; closeLayer(it);
    if (k === 'cam') return openCamera();
    pickFile(k === 'media' ? 'image/*,video/*' : k === 'audio' ? 'audio/*' : '*/*', true, async fs => { for (const f of fs) await sendFile(f, k === 'file' ? 'file' : null); });
  };
}
/* голосовые */
const Rec = { mr: null, st: null, ch: [], t0: 0, tm: null, cancel: false };
async function startRec() {
  if (Rec.mr) return;
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Запись голоса не поддерживается на этом устройстве');
  S.picking++; let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { S.picking = Math.max(0, S.picking - 1); return toast('Нет доступа к микрофону'); }
  const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t)) || '';
  Rec.st = st; Rec.ch = []; Rec.cancel = false; Rec.mr = new MediaRecorder(st, mime ? { mimeType: mime } : undefined);
  Rec.mr.ondataavailable = e => { if (e.data.size) Rec.ch.push(e.data); };
  Rec.mr.onstop = () => {
    st.getTracks().forEach(t => t.stop()); clearInterval(Rec.tm); S.picking = Math.max(0, S.picking - 1);
    const type = Rec.mr.mimeType || mime || 'audio/webm'; const ch = Rec.ch; Rec.mr = null; recUI(false);
    if (Rec.cancel || !ch.length || Date.now() - Rec.t0 < 600) return;
    const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
    sendFile(new File([new Blob(ch, { type: type.split(';')[0] })], 'voice.' + ext, { type: type.split(';')[0] }), 'audio');
  };
  Rec.t0 = Date.now(); Rec.mr.start(); recUI(true);
}
function stopRec(cancel) { if (!Rec.mr) return; Rec.cancel = !!cancel; try { Rec.mr.stop(); } catch (e) {} }
function recUI(on) {
  const c = $('#comp'); if (!c) return;
  if (on) {
    c.dataset.old = c.innerHTML;
    c.innerHTML = '<button class="ib" data-act="reccancel" aria-label="Отмена">' + ic('trash', 22) + '</button><div class="rec"><i></i><span id="rt">0:00</span><span style="color:var(--mu);font-weight:400">Идёт запись</span></div><button class="sendb" data-act="recsend">' + ic('send', 22) + '</button>';
    Rec.tm = setInterval(() => { const s = Math.floor((Date.now() - Rec.t0) / 1000); const e = $('#rt'); if (e) e.textContent = Math.floor(s / 60) + ':' + pad(s % 60); }, 250);
  } else if (c.dataset.old) { c.innerHTML = c.dataset.old; c.dataset.old = ''; const ti = $('#ti'); ti.oninput = () => { ti.style.height = '44px'; ti.style.height = Math.min(140, ti.scrollHeight) + 'px'; syncSend(); }; ti.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); sendText(); } }; syncSend(); }
}
/* смайлики */
function togglePicker() {
  const pk = $('#pk'); if (pk.innerHTML) { pk.innerHTML = ''; return; }
  const draw = tab => {
    pk.innerHTML = '<div class="picker' + (tab === 'e' ? ' big' : '') + '"><div class="pt"><button data-pt="e" class="' + (tab === 'e' ? 'on' : '') + '">Эмодзи</button><button data-pt="s" class="' + (tab === 's' ? 'on' : '') + '">Смайлики</button><button data-pt="t" class="' + (tab === 't' ? 'on' : '') + '">Стикеры</button></div>' +
      (tab === 'e' ? '<div id="epb" style="flex:1;min-height:0"></div>' : '<div class="pg ' + tab + '">' + (tab === 's' ? SMILE_IDS.map(i => '<button data-sm="' + i + '"><img src="' + smileURI(i) + '" alt=""></button>').join('') : STICKER_IDS.map(i => '<button data-st="' + i + '"><img src="' + stickerURI(i) + '" alt=""></button>').join('')) + '</div>') + '</div>';
    if (tab === 'e') emojiPanel($('#epb', pk), ch => { const ti = $('#ti'); const p = ti.selectionStart == null ? ti.value.length : ti.selectionStart; ti.value = ti.value.slice(0, p) + ch + ti.value.slice(ti.selectionEnd == null ? p : ti.selectionEnd); ti.selectionStart = ti.selectionEnd = p + ch.length; ti.oninput(); });
  };
  draw('e');
  pk.onclick = e => {
    const t = e.target.closest('[data-pt]'); if (t) return draw(t.dataset.pt);
    const em = e.target.closest('[data-em]'); if (em) { const ti = $('#ti'); const p = ti.selectionStart == null ? ti.value.length : ti.selectionStart; ti.value = ti.value.slice(0, p) + em.dataset.em + ti.value.slice(ti.selectionEnd == null ? p : ti.selectionEnd); ti.selectionStart = ti.selectionEnd = p + em.dataset.em.length; ti.oninput(); return; }
    const s = e.target.closest('[data-sm]'); if (s) { const ti = $('#ti'); const p = ti.selectionStart == null ? ti.value.length : ti.selectionStart; const tok = ':' + s.dataset.sm + ':'; ti.value = ti.value.slice(0, p) + tok + ti.value.slice(ti.selectionEnd == null ? p : ti.selectionEnd); ti.focus(); ti.selectionStart = ti.selectionEnd = p + tok.length; ti.oninput(); return; }
    const k = e.target.closest('[data-st]'); if (k) { sendKind('sticker', k.dataset.st); pk.innerHTML = ''; }
  };
}
function clearBanner() { const c = S.cur; if (!c) return; c.reply = null; c.edit = null; const b = $('#banner'); if (b) b.innerHTML = ''; syncSend(); }
function setBanner(label, text, edit) {
  $('#banner').innerHTML = '<div class="banner"><div class="bi"><b>' + esc(label) + '</b><span>' + esc(text) + '</span></div><button class="ib flat" data-act="bannerx">' + ic('x', 20) + '</button></div>';
  const ti = $('#ti'); if (!edit) ti.focus();
}
function replyTo(m) {
  const cur = S.cur; if (!cur || m.deleted) return; cur.reply = m.id; cur.edit = null;
  const u = m.sender_id === S.me.id ? 'Вы' : (cur.members[m.sender_id] ? cur.members[m.sender_id].name : 'Участник');
  setBanner('Ответ: ' + u, replyText(m));
}
async function react(id, emoji) {
  const cur = S.cur; const m = cur && cur.msgs.get(id); if (!m || m.deleted) return;
  const list = (m.reactions || []).filter(r => r.u !== S.me.id); const mine = (m.reactions || []).find(r => r.u === S.me.id);
  if (!mine || mine.e !== emoji) list.push({ u: S.me.id, e: emoji });
  m.reactions = list; const el = $('[data-id="' + id + '"]', $('#mi')); if (el) el.replaceWith(msgEl(m, el.classList.contains('cont')));
  try { await rpc('app_react', { p_token: S.token, p_msg: id, p_emoji: emoji }); pollMsgs(); } catch (e) { toast(errText(e)); pollMsgs(); }
}
function emojiPanel(box, pick) {
  let cat = LS.get('rec', []).length ? -1 : 0, q = '', tone = LS.get('tone', 0);
  const names = [['Недавние', -1]].concat(EMO.map((g, i) => [g[0], i]));
  const TONES = ['#ffcc33', '#f7dcc4', '#e5b98f', '#c58f5e', '#9b6a3f', '#5b3b24'];
  box.innerHTML = '<div class="ep"><div class="eps"><input placeholder="Поиск эмодзи" autocomplete="off"><div class="tones">' + TONES.map((c, i) => '<button data-tn="' + i + '" style="background:' + c + '" aria-label="Оттенок кожи"></button>').join('') + '</div></div><div class="epc">' + names.map(n => '<button data-ct="' + n[1] + '">' + n[0] + '</button>').join('') + '</div><div class="pg e"></div></div>';
  const grid = $('.pg', box), inp = $('input', box);
  const tn = en => tone && en[2] ? en[2].split('|')[tone - 1] : en[0];
  function draw() {
    let list;
    if (q) { list = []; EMO.forEach(g => g[1].forEach(en => { if (en[1].indexOf(q) >= 0) list.push(tn(en)); })); }
    else if (cat === -1) list = LS.get('rec', []);
    else list = EMO[cat][1].map(tn);
    grid.innerHTML = list.length ? list.map(c => '<button data-e="' + c + '">' + emImg(c, true) + '</button>').join('') : '<div class="eh">' + (q ? 'Ничего не найдено' : 'Пока пусто') + '</div>';
    grid.scrollTop = 0;
    $$('[data-ct]', box).forEach(b => b.classList.toggle('on', !q && +b.dataset.ct === cat));
    $$('[data-tn]', box).forEach(b => b.classList.toggle('on', +b.dataset.tn === tone));
  }
  inp.oninput = () => { q = inp.value.trim().toLowerCase(); draw(); };
  box.onclick = e => {
    const c = e.target.closest('[data-ct]'); if (c) { cat = +c.dataset.ct; q = ''; inp.value = ''; return draw(); }
    const t = e.target.closest('[data-tn]'); if (t) { tone = +t.dataset.tn; LS.set('tone', tone); return draw(); }
    const b = e.target.closest('[data-e]'); if (b) { const ch = b.dataset.e; LS.set('rec', [ch].concat(LS.get('rec', []).filter(x => x !== ch)).slice(0, 32)); pick(ch); }
  };
  draw();
}
function emojiSheet(cb) {
  const it = sheet('<h3>Выберите реакцию</h3><div id="eps"></div>');
  emojiPanel($('#eps', it.node), ch => { closeLayer(it); cb(ch); });
}
function msgMenu(id) {
  const cur = S.cur, m = cur.msgs.get(id); if (!m || m.deleted) return; const mine = m.sender_id === S.me.id;
  const items = [['reply', 'reply', 'Ответить']];
  if (m.kind === 'text') items.push(['copy', 'copy', 'Копировать']);
  if (m.media_path) items.push(['dl', 'download', 'Сохранить на устройство']);
  if (mine && m.kind === 'text') items.push(['edit', 'edit', 'Изменить']);
  if (mine) items.push(['del', 'trash', 'Удалить', 1]);
  if (!mine) items.push(['rep', 'flag', 'Пожаловаться', 1]);
  const mineR = (m.reactions || []).find(r => r.u === S.me.id);
  const qr = '<div class="qr">' + QUICK_REACT.map(e => '<button data-q="' + e + '" class="' + (mineR && mineR.e === e ? 'me' : '') + '">' + emImg(e) + '</button>').join('') + '<button data-q="+" class="more">' + ic('plus', 22) + '</button></div>';
  const it = sheet(qr + items.map(x => '<div class="it ' + (x[3] ? 'red' : '') + '" data-m="' + x[0] + '"><span class="ic">' + ic(x[1], 22) + '</span><span class="grow">' + x[2] + '</span></div>').join(''));
  it.node.onclick = async e => {
    const q = e.target.closest('[data-q]'); if (q) { closeLayer(it); if (q.dataset.q === '+') emojiSheet(em => react(m.id, em)); else react(m.id, q.dataset.q); return; }
    const b = e.target.closest('[data-m]'); if (!b) return; const a = b.dataset.m; closeLayer(it);
    if (a === 'reply') replyTo(m);
    else if (a === 'copy') copyText(m.body);
    else if (a === 'dl') downloadMsg(m);
    else if (a === 'edit') { cur.edit = m.id; cur.reply = null; setBanner('Изменение сообщения', m.body, true); const ti = $('#ti'); ti.value = m.body; ti.oninput(); ti.focus(); }
    else if (a === 'del') { if (await confirmDlg('Удалить сообщение?', 'Оно исчезнет у всех участников чата.', 'Удалить', true)) { try { await rpc('app_delete', { p_token: S.token, p_id: m.id }); pollMsgs(); } catch (x) { toast(errText(x)); } } }
    else if (a === 'rep') { try { await rpc('app_report', { p_token: S.token, p_msg: m.id, p_reason: 'Жалоба пользователя' }); toast('Жалоба отправлена'); } catch (x) { toast(errText(x)); } }
  };
}
async function downloadMsg(m) {
  const url = mediaURL(m.media_path); if (!url) return;
  try { toast('Сохранение...'); const r = await fetch(url); const b = await r.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = m.media_name || ('file.' + (m.media_path.split('.').pop() || 'bin')); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000); }
  catch (e) { toast('Не удалось сохранить'); }
}
function lightbox(m) {
  const n = document.createElement('div'); n.className = 'lb';
  n.innerHTML = '<img src="' + mediaURL(m.media_path) + '" alt="" draggable="false"><div class="lbt"><button class="ib" data-d>' + ic('download', 22) + '</button><button class="ib" data-c>' + ic('x', 22) + '</button></div>';
  const it = openLayer(n); n.oncontextmenu = e => e.preventDefault();
  n.onclick = e => { if (e.target.closest('[data-d]')) downloadMsg(m); else if (!e.target.closest('img')) closeLayer(it); };
}
function chatMenu() {
  const c = S.cur; const other = c.kind === 'direct' && c.other ? c.other : null;
  const it = sheet('<div class="it" data-c="info"><span class="ic">' + ic(c.kind === 'direct' ? 'user' : 'users', 22) + '</span><span class="grow">' + (c.kind === 'direct' ? 'Профиль' : 'Участники') + '</span></div>' +
    '<div class="it" data-c="rename"><span class="ic">' + ic('edit', 22) + '</span><span class="grow">Переименовать чат<small>Имя увидите только вы</small></span></div>' +
    '<div class="it" data-c="bg"><span class="ic">' + ic('image', 22) + '</span><span class="grow">Фон чата</span></div>' +
    '<div class="it" data-c="adult"><span class="ic">' + ic('shield', 22) + '</span><span class="grow">Режим 18+<small>Фото и видео скрыты, пока не нажмёте</small></span><span class="sw ' + (c.adult ? 'on' : '') + '"></span></div>' +
    (c.kind === 'group' ? '<div class="it" data-c="add"><span class="ic">' + ic('plus', 22) + '</span><span class="grow">Добавить участника</span></div>' : '') +
    (other ? '<div class="it red" data-c="block"><span class="ic">' + ic('slash', 22) + '</span><span class="grow">' + (c.blocked.includes(other.id) ? 'Разблокировать' : 'Заблокировать') + '</span></div>' : '') +
    '<div class="it red" data-c="leave"><span class="ic">' + ic('logout', 22) + '</span><span class="grow">Покинуть чат</span></div>');
  it.node.onclick = async e => {
    const b = e.target.closest('[data-c]'); if (!b) return; const a = b.dataset.c; closeLayer(it);
    if (a === 'info') chatInfo();
    else if (a === 'rename') renameChat();
    else if (a === 'bg') bgSheet(true);
    else if (a === 'adult') { try { await rpc('app_set_adult', { p_token: S.token, p_chat: c.id, p_on: !c.adult }); c.adult = !c.adult; $('#mi').innerHTML = ''; c.last = null; Array.from(c.msgs.values()).sort((x, y) => x.created_at < y.created_at ? -1 : 1).forEach(appendMsg); updateHeadStatus(); toBottom(); refreshChats(); } catch (x) { toast(errText(x)); } }
    else if (a === 'add') addMember();
    else if (a === 'block') { try { const on = !c.blocked.includes(other.id); await rpc('app_block', { p_token: S.token, p_user: other.id, p_on: on }); c.blocked = on ? c.blocked.concat(other.id) : c.blocked.filter(x => x !== other.id); updateBlocked(); toast(on ? 'Заблокирован' : 'Разблокирован'); } catch (x) { toast(errText(x)); } }
    else if (a === 'leave') { if (await confirmDlg('Покинуть чат?', 'Переписка пропадёт из вашего списка.', 'Покинуть', true)) { try { await rpc('app_leave_chat', { p_token: S.token, p_chat: c.id }); closeChat(); refreshChats(); } catch (x) { toast(errText(x)); } } }
  };
}
async function renameChat() {
  const c = S.cur; const orig = c.kind === 'direct' ? (c.other ? c.other.name : '') : (c.title || '');
  const v = await promptDlg('Название чата (видно только вам)', 'Пусто: вернуть «' + orig + '»', c.alias || orig); if (v == null) return;
  const a = v.trim() === orig ? '' : v.trim();
  try { await rpc('app_set_alias', { p_token: S.token, p_chat: c.id, p_alias: a }); c.alias = a || null; updateHeadStatus(); await refreshChats(); toast(a ? 'Имя сохранено' : 'Исходное имя возвращено'); } catch (e) { toast(errText(e)); }
}
function chatInfo() {
  const c = S.cur; if (c.kind === 'direct' && c.other) return showUser(c.other.id);
  const us = Object.values(c.members);
  const it = sheet('<div class="pfhead">' + av({ id: c.id, name: c.title }, 90) + '<h2>' + esc(chatName(c)) + '</h2><p>' + us.length + ' ' + plural(us.length, 'участник', 'участника', 'участников') + '</p></div><div style="margin-top:12px">' + us.map(u => userRow(u)).join('') + '</div>');
  it.node.onclick = e => { const r = e.target.closest('[data-act=profile]'); if (r) { closeLayer(it); showUser(r.dataset.id); } };
}
function addMember() {
  const c = S.cur; const it = sheet('<h3>Добавить участника</h3><div class="srch" style="margin:0 0 8px">' + ic('search', 19) + '<input id="aq" placeholder="Номер, имя или @пользователь"></div><div id="ar"></div>');
  let tmr; $('#aq', it.node).oninput = e => { clearTimeout(tmr); const q = e.target.value.trim(); tmr = setTimeout(async () => { if (q.length < 2) return; try { const r = await rpc('app_find', { p_token: S.token, p_q: q }); $('#ar', it.node).innerHTML = r.map(u => userRow(u, 'pick')).join(''); } catch (x) {} }, 280); };
  it.node.onclick = async e => { const r = e.target.closest('[data-act=pick]'); if (!r) return; try { await rpc('app_add_member', { p_token: S.token, p_chat: c.id, p_user: r.dataset.id }); toast('Добавлен'); closeLayer(it); const inf = await rpc('app_chat_info', { p_token: S.token, p_chat: c.id }); c.members = {}; inf.members.forEach(m => c.members[m.id] = m); updateHeadStatus(); } catch (x) { toast(errText(x)); } };
}
/* аудио */
let curAudio = null;
function togglePlay(box) {
  const btn = $('.pb', box), bar = $('.bar i', box), du = $('.du', box);
  if (box._a && curAudio === box._a && !box._a.paused) { box._a.pause(); btn.innerHTML = ic('play', 20); return; }
  if (curAudio) { curAudio.pause(); }
  if (!box._a) {
    const a = new Audio(box.dataset.src); a.preload = 'auto'; box._a = a;
    a.ontimeupdate = () => { if (isFinite(a.duration) && a.duration) { bar.style.width = (a.currentTime / a.duration * 100) + '%'; const r = Math.max(0, a.duration - a.currentTime); du.textContent = Math.floor(r / 60) + ':' + pad(Math.floor(r % 60)); } };
    a.onended = () => { btn.innerHTML = ic('play', 20); bar.style.width = '0'; };
    a.onpause = () => { btn.innerHTML = ic('play', 20); };
    a.onplay = () => { btn.innerHTML = ic('pause', 20); };
  }
  curAudio = box._a; box._a.play().catch(() => toast('Не удалось воспроизвести'));
}
/* ---------- камера ---------- */
function openCamera() {
  if (!S.cur) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return toast('Камера не поддерживается на этом устройстве');
  const st = { facing: 'user', mode: 'photo', stream: null, mr: null, chunks: [], t0: 0, timer: null, held: false, locked: false, holdT: null, ignoreUp: false, max: 120 };
  const n = document.createElement('div'); n.className = 'cam';
  const RING = 2 * Math.PI * 44;
  n.innerHTML = '<div class="cam-top"><button class="ib" data-cx="close" aria-label="Закрыть">' + ic('x', 24) + '</button><div class="cmodes"><button data-cm="photo" class="on">Обычное</button><button data-cm="round">Круглое</button></div><button class="ib" data-cx="flip" aria-label="Сменить камеру">' + ic('flip', 24) + '</button></div>' +
    '<div class="vfw"><video muted playsinline autoplay></video></div>' +
    '<div class="cam-bot"><div class="ctime"></div><div class="shw"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="5"/><circle class="pr" cx="50" cy="50" r="44" fill="none" stroke="#ff3b4e" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + RING + '" stroke-dashoffset="' + RING + '" transform="rotate(-90 50 50)"/></svg><button class="shut" aria-label="Снять"></button></div><div class="chint"></div></div>' +
    '<div class="cprev hidden"><div class="vfw pv"></div><div class="cam-bot"><div class="btns" style="padding:0 20px;max-width:420px;margin:0 auto;width:100%"><button class="btn ghost" data-cx="redo">Заново</button><button class="btn" data-cx="send">Отправить</button></div></div></div>';
  S.picking++;
  const stopStream = () => { if (st.stream) { st.stream.getTracks().forEach(t => t.stop()); st.stream = null; } };
  const it = openLayer(n, { onClose: () => { stopStream(); clearInterval(st.timer); clearTimeout(st.holdT); try { if (st.mr && st.mr.state !== 'inactive') { st.mr.onstop = null; st.mr.stop(); } } catch (e) {} S.picking = Math.max(0, S.picking - 1); if (st.url) URL.revokeObjectURL(st.url); } });
  const vid = $('.vfw video', n);
  const hint = () => { $('.chint', n).textContent = st.mode === 'photo' ? 'Нажмите: фото. Удерживайте: видео' : 'Нажмите, чтобы начать и закончить запись, или удерживайте'; n.classList.toggle('round', st.mode === 'round'); st.max = st.mode === 'round' ? 60 : 120; };
  async function start() {
    stopStream();
    try { st.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: st.facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: true }); }
    catch (e) { try { st.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: st.facing } }); } catch (e2) { toast('Нет доступа к камере'); closeLayer(it); return; } }
    vid.srcObject = st.stream; vid.style.transform = st.facing === 'user' ? 'scaleX(-1)' : ''; vid.play().catch(() => {});
  }
  function photo() {
    const w = vid.videoWidth, h = vid.videoHeight; if (!w) return;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d');
    if (st.facing === 'user') { cx.translate(w, 0); cx.scale(-1, 1); } cx.drawImage(vid, 0, 0, w, h);
    cv.toBlob(b => preview({ kind: 'image', blob: b, name: 'photo.jpg' }), 'image/jpeg', .9);
  }
  function startRec() {
    if (st.mr || !st.stream) return;
    const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
    const round = st.mode === 'round'; st.chunks = [];
    try { st.mr = new MediaRecorder(st.stream, Object.assign(mime ? { mimeType: mime } : {}, { videoBitsPerSecond: round ? 1500000 : 2000000 })); } catch (e) { return toast('Не удалось начать запись'); }
    const mr = st.mr; mr.ondataavailable = e => { if (e.data.size) st.chunks.push(e.data); };
    mr.onstop = () => {
      clearInterval(st.timer); n.classList.remove('recing'); st.mr = null;
      const type = (mr.mimeType || mime || 'video/webm').split(';')[0]; const dur = Date.now() - st.t0;
      if (dur < 700 || !st.chunks.length) { toast('Слишком короткая запись'); return; }
      const ext = type.includes('mp4') ? 'mp4' : 'webm';
      preview({ kind: 'video', blob: new Blob(st.chunks, { type: type }), name: (round ? 'round.' : 'video.') + ext, round: round });
    };
    st.t0 = Date.now(); mr.start(250); n.classList.add('recing');
    const pr = $('.pr', n), tt = $('.ctime', n);
    st.timer = setInterval(() => { const sec = (Date.now() - st.t0) / 1000; tt.textContent = Math.floor(sec / 60) + ':' + pad(Math.floor(sec % 60)); pr.style.strokeDashoffset = RING * (1 - Math.min(1, sec / st.max)); if (sec >= st.max) stopRec(); }, 100);
  }
  function stopRec() { if (st.mr && st.mr.state !== 'inactive') { try { st.mr.stop(); } catch (e) {} } st.locked = false; st.held = false; }
  function preview(r) {
    st.res = r; stopStream(); if (st.url) URL.revokeObjectURL(st.url); st.url = URL.createObjectURL(r.blob);
    const box = $('.pv', n); box.className = 'vfw pv' + (r.round ? ' roundp' : '');
    box.innerHTML = r.kind === 'image' ? '<img src="' + st.url + '" alt="">' : '<video src="' + st.url + '" autoplay loop playsinline></video>';
    $('.cprev', n).classList.remove('hidden');
  }
  n.addEventListener('click', e => {
    const cm = e.target.closest('[data-cm]'); if (cm) { if (st.mr) return; st.mode = cm.dataset.cm; $$('[data-cm]', n).forEach(b => b.classList.toggle('on', b === cm)); hint(); return; }
    const c = e.target.closest('[data-cx]'); if (!c) return; const a = c.dataset.cx;
    if (a === 'close') closeLayer(it);
    else if (a === 'flip') { if (st.mr) return; st.facing = st.facing === 'user' ? 'environment' : 'user'; start(); }
    else if (a === 'redo') { $('.cprev', n).classList.add('hidden'); $('.pv', n).innerHTML = ''; $('.ctime', n).textContent = ''; $('.pr', n).style.strokeDashoffset = RING; start(); }
    else if (a === 'send') { const r = st.res; if (!r) return; const file = new File([r.blob], r.name, { type: r.blob.type }); closeLayer(it); sendFile(file, r.kind); }
  });
  const shut = $('.shut', n);
  shut.style.touchAction = 'none';
  shut.onpointerdown = e => {
    e.preventDefault(); try { shut.setPointerCapture(e.pointerId); } catch (x) {}
    if (st.mr) { if (st.locked) { st.ignoreUp = true; stopRec(); } return; }
    st.held = false; clearTimeout(st.holdT); st.holdT = setTimeout(() => { st.held = true; startRec(); }, 380);
  };
  shut.onpointerup = shut.onpointercancel = () => {
    clearTimeout(st.holdT);
    if (st.ignoreUp) { st.ignoreUp = false; return; }
    if (st.held) { st.held = false; stopRec(); return; }
    if (st.mr) return;
    if (st.mode === 'photo') photo(); else { st.locked = true; startRec(); }
  };
  shut.oncontextmenu = e => e.preventDefault();
  hint(); start();
}

/* ---------- события ---------- */
let menuT = null, swipeBlock = 0;
document.addEventListener('dblclick', e => {
  const b = e.target.closest('.msg:not(.tmp) .bub'); if (!b || !S.cur || e.target.closest('a,video,.aud,.rc')) return;
  clearTimeout(menuT); closeAllLayers(); const id = b.closest('.msg').dataset.id; const m = S.cur.msgs.get(id);
  if (m && !m.deleted) { const mine = (m.reactions || []).find(r => r.u === S.me.id); if (!mine) react(id, '❤️'); }
});
/* свайп по сообщению влево или вправо: ответить */
(function () {
  let st = null;
  document.addEventListener('pointerdown', e => {
    if (S.locked || !S.cur || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const m = e.target.closest('.msg:not(.tmp)'); if (!m || e.target.closest('video,.bar,a,.rc,button.pb')) return;
    st = { m: m, x: e.clientX, y: e.clientY, dx: 0, go: false, id: e.pointerId, bub: m.querySelector('.bub'), hint: null };
  });
  document.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id || !st.bub) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.go) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { st = null; return; }
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        st.go = true; try { st.m.setPointerCapture(e.pointerId); } catch (x) {}
        st.hint = document.createElement('span'); st.hint.className = 'swh'; st.hint.innerHTML = ic('reply', 22); st.m.append(st.hint); st.bub.style.transition = 'none';
      } else return;
    }
    st.dx = dx; const t = Math.max(-90, Math.min(90, dx)) * .8; st.bub.style.transform = 'translateX(' + t + 'px)';
    const k = Math.min(1, Math.abs(dx) / 60); st.hint.style.opacity = k; st.hint.style.transform = 'scale(' + (.5 + k * .5) + ')';
    st.hint.style[dx > 0 ? 'left' : 'right'] = '10px'; st.hint.style[dx > 0 ? 'right' : 'left'] = 'auto';
    if (Math.abs(dx) >= 60 && !st.fired) { st.fired = true; if (navigator.vibrate) navigator.vibrate(12); } else if (Math.abs(dx) < 60) st.fired = false;
  });
  const end = e => {
    if (!st || (e.pointerId !== undefined && e.pointerId !== st.id)) return; const s = st; st = null;
    if (!s.go) return;
    swipeBlock = Date.now() + 350; clearTimeout(menuT);
    s.bub.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)'; s.bub.style.transform = '';
    if (s.hint) { s.hint.style.opacity = 0; setTimeout(() => s.hint.remove(), 250); }
    if (Math.abs(s.dx) >= 60 && S.cur) { const m = S.cur.msgs.get(s.m.dataset.id); if (m) { replyTo(m); } }
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-act]'); if (!t) return; const a = t.dataset.act; const cur = S.cur;
  switch (a) {
    case 'lock': return lock();
    case 'tab': S.tab = t.dataset.t; return renderTab();
    case 'open': return openChat(t.dataset.id);
    case 'profile': return showUser(t.dataset.id);
    case 'back': return closeChat();
    case 'newgroup': return newGroup();
    case 'sharei': return shareInvite();
    case 'copynum': return copyText(S.me.num, 'Номер скопирован');
    case 'avatar': return changeAvatar();
    case 'savep': { const ok = await saveProfile({ p_name: $('#pn').value, p_bio: $('#pb').value }); if (ok) toast('Сохранено'); return; }
    case 'theme': return saveProfile({ p_theme: t.dataset.id });
    case 'defbg': return bgSheet(false);
    case 'code': return changeCode();
    case 'autolock': return autoLockSheet();
    case 'push': return pushToggle();
    case 'pass': return passSheet();
    case 'install': return doInstall();
    case 'logout': return logout();
    case 'info': return chatInfo();
    case 'cmenu': return chatMenu();
    case 'down': return toBottom(true);
    case 'unblock': e.preventDefault(); { const o = cur.other; try { await rpc('app_block', { p_token: S.token, p_user: o.id, p_on: false }); cur.blocked = cur.blocked.filter(x => x !== o.id); updateBlocked(); } catch (x) { toast(errText(x)); } } return;
    case 'picker': return togglePicker();
    case 'attach': return attachSheet();
    case 'camera': return openCamera();
    case 'rplay': { const v = $('video', t); if (!v.paused) { v.pause(); return; } $$('.rv video').forEach(x => { if (x !== v) x.pause(); }); v.muted = false; v.play().then(() => t.classList.add('play')).catch(() => toast('Не удалось воспроизвести')); v.onended = v.onpause = () => t.classList.remove('play'); return; }
    case 'sendmic': if (t.dataset.has) return sendText(); return startRec();
    case 'reccancel': return stopRec(true);
    case 'recsend': return stopRec(false);
    case 'bannerx': return clearBanner();
    case 'goto': { const el = $('[data-id="' + t.dataset.id + '"]', $('#mi')); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], 900); } return; }
    case 'reveal': cur.reveal.add(t.dataset.id); t.closest('.veilw').classList.remove('v'); return;
    case 'img': { const m = cur.msgs.get(t.dataset.id); if (m) lightbox(m); return; }
    case 'dl': { const m = cur.msgs.get(t.dataset.id); if (m) downloadMsg(m); return; }
    case 'play': return togglePlay(t.closest('.aud'));
    case 'seek': { const box = t.closest('.aud'); if (box._a && isFinite(box._a.duration)) { const r = t.getBoundingClientRect(); box._a.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * box._a.duration; } return; }
    case 'react': return react(t.dataset.id, t.dataset.e);
    case 'mmenu': { if (e.target.closest('a,video,audio,.aud,.fi,.quote,.mimg,.vl,.rc,.rv')) return; if (Date.now() < swipeBlock) return; const id = t.closest('.msg').dataset.id; clearTimeout(menuT); menuT = setTimeout(() => msgMenu(id), 250); return; }
  }
});
document.addEventListener('contextmenu', e => {
  if (e.target.closest('input,textarea')) return; e.preventDefault();
  const b = e.target.closest('.msg:not(.tmp)'); if (b && S.cur && !S.locked) msgMenu(b.dataset.id);
});
document.addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => { e.preventDefault(); if (S.cur && e.dataTransfer && e.dataTransfer.files.length) Array.from(e.dataTransfer.files).forEach(f => sendFile(f)); });
document.addEventListener('paste', e => { if (S.cur && !S.locked && e.clipboardData && e.clipboardData.files.length && !stack.length) Array.from(e.clipboardData.files).forEach(f => sendFile(f)); });

/* ---------- запуск ---------- */
(function init() {
  try { const q = new URLSearchParams(location.search); const i = (q.get('i') || '').replace(/\D/g, ''); if (i) { LS.set('inv', i); history.replaceState(null, '', location.pathname); } } catch (e) {}
  applyTheme('noir');
  Calc.mount($('#calc'), unlock);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
