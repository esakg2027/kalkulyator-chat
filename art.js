'use strict';
/* Иконки, смайлики и стикеры: только векторная графика, без эмодзи */
const ICONS = {
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  clip: '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
  file: '<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>',
  back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  reply: '<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>',
  more: '<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  drop: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  video: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
  slash: '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
  phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  sticker: '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V9z"/><path d="M15 3v4a2 2 0 0 0 2 2h4"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  chev: '<polyline points="9 18 15 12 9 6"/>'
};
function ic(n, s) {
  s = s || 22;
  return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';
}

/* ---------- Смайлики ---------- */
const INK = '#3b2a1a';
const EYES = {
  dot: '<circle cx="35" cy="42" r="5" fill="' + INK + '"/><circle cx="65" cy="42" r="5" fill="' + INK + '"/>',
  happy: '<path d="M29 46q6-10 12 0M59 46q6-10 12 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>',
  down: '<path d="M29 41q6 9 12 0M59 41q6 9 12 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>',
  wink: '<circle cx="35" cy="42" r="5" fill="' + INK + '"/><path d="M59 43q6-7 12 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>',
  heart: '<path id="h" d="M35 52c-9-6-11-11-7-14 3-2 6 0 7 2 1-2 4-4 7-2 4 3 2 8-7 14z" fill="#ff2d55"/><path d="M65 52c-9-6-11-11-7-14 3-2 6 0 7 2 1-2 4-4 7-2 4 3 2 8-7 14z" fill="#ff2d55"/>',
  shade: '<rect x="22" y="35" width="26" height="15" rx="7" fill="' + INK + '"/><rect x="52" y="35" width="26" height="15" rx="7" fill="' + INK + '"/><path d="M48 41h4" stroke="' + INK + '" stroke-width="3"/>',
  line: '<path d="M29 43h12M59 43h12" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>',
  big: '<ellipse cx="35" cy="42" rx="6" ry="8" fill="' + INK + '"/><ellipse cx="65" cy="42" rx="6" ry="8" fill="' + INK + '"/>',
  angry: '<circle cx="35" cy="45" r="4.5" fill="' + INK + '"/><circle cx="65" cy="45" r="4.5" fill="' + INK + '"/><path d="M26 33l17 6M74 33l-17 6" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
};
const MOUTH = {
  smile: '<path d="M30 62q20 20 40 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>',
  big: '<path d="M28 58h44q-2 24-22 24t-22-24z" fill="' + INK + '"/><path d="M36 74q14-8 28 0q-6 7-14 7t-14-7z" fill="#ff6b81"/>',
  grin: '<path d="M28 58h44q-2 22-22 22t-22-22z" fill="#fff" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M28 68h44M42 58v21M58 58v21" stroke="' + INK + '" stroke-width="3"/>',
  flat: '<path d="M36 70h28" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>',
  sad: '<path d="M32 74q18-16 36 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>',
  o: '<ellipse cx="50" cy="70" rx="7" ry="9" fill="' + INK + '"/>',
  tongue: '<path d="M30 60q20 18 40 0z" fill="' + INK + '"/><path d="M42 68h16v8q-8 8-16 0z" fill="#ff6b81"/>',
  kiss: '<path d="M44 66q6-6 12 0q-6 3-12 0M44 66q6 6 12 0q-6-3-12 0" fill="#ff2d55" stroke="#c4002f" stroke-width="2"/>',
  small: '<path d="M40 66q10 8 20 0" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>',
  angry: '<path d="M33 74q17-12 34 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
};
const EXTRA = {
  blush: '<ellipse cx="24" cy="60" rx="8" ry="5" fill="#ff7a8a" opacity=".6"/><ellipse cx="76" cy="60" rx="8" ry="5" fill="#ff7a8a" opacity=".6"/>',
  tear: '<path d="M34 54q-6 10 0 14q6-4 0-14z" fill="#5ac8fa"/>',
  tears: '<path d="M32 52q-7 12-2 18q9-6 2-18zM68 52q7 12 2 18q-9-6-2-18z" fill="#5ac8fa"/>',
  sweat: '<path d="M80 22q-8 12-1 17q9-5 1-17z" fill="#5ac8fa"/>',
  zzz: '<text x="68" y="30" font-family="Arial,sans-serif" font-weight="700" font-size="22" fill="#4b6cb7">z</text><text x="78" y="18" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#4b6cb7">z</text>'
};
const SMILE_DEF = {
  smile: ['dot', 'smile'], laugh: ['happy', 'big'], grin: ['dot', 'grin'], joy: ['down', 'big', ['tears']],
  wink: ['wink', 'smile'], love: ['heart', 'smile'], cool: ['shade', 'smile'], kiss: ['wink', 'kiss', ['blush']],
  tongue: ['wink', 'tongue'], shy: ['happy', 'small', ['blush']], sad: ['dot', 'sad', ['tear']], cry: ['down', 'sad', ['tears']],
  angry: ['angry', 'angry'], sleep: ['line', 'small', ['zzz']], wow: ['big', 'o'], calm: ['dot', 'flat'], worry: ['dot', 'flat', ['sweat']]
};
function smileSVG(id) {
  const d = SMILE_DEF[id]; if (!d) return '';
  const red = id === 'angry';
  const g = red ? ['#ff8a5c', '#ff3b30'] : ['#ffe27a', '#ffb627'];
  const gid = 'g' + id;
  return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="' + gid + '" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="' + g[0] + '"/><stop offset="1" stop-color="' + g[1] + '"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#' + gid + ')"/>' + (EYES[d[0]] || '') + (MOUTH[d[1]] || '') + (d[2] || []).map(function (k) { return EXTRA[k]; }).join('') + '</svg>';
}
const SMILE_IDS = Object.keys(SMILE_DEF);

/* ---------- Стикеры ---------- */
const HEART = 'M50 90C8 60 6 26 30 18c12-4 20 3 20 8 0-5 8-12 20-8 24 8 22 42-20 72z';
function defs(id, a, b) { return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>'; }
const STICKER_DEF = {
  heart: function () { return defs('a', '#ff7aa2', '#e0114f') + '<path d="' + HEART + '" fill="url(#a)"/><path d="M26 30q4-8 12-8" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" fill="none"/>'; },
  twin: function () { return defs('a', '#ff9bb8', '#e0114f') + '<g transform="translate(-4 8) scale(.66)"><path d="' + HEART + '" fill="url(#a)"/></g><g transform="translate(34 -2) scale(.6) rotate(12 50 50)"><path d="' + HEART + '" fill="#ff4d79" opacity=".9"/></g>'; },
  arrow: function () { return defs('a', '#ff7aa2', '#e0114f') + '<path d="' + HEART + '" fill="url(#a)"/><path d="M8 12L92 84" stroke="#5b3a29" stroke-width="5" stroke-linecap="round"/><path d="M88 74l8 12-14-2zM12 8l-6 0 2 7 6-1z" fill="#5b3a29"/><path d="M8 12l6-2-1 8z" fill="#f2c94c"/>'; },
  star: function () { return defs('a', '#ffe680', '#ff9f0a') + '<path d="M50 6l13 28 30 4-22 21 6 30-27-15-27 15 6-30L7 38l30-4z" fill="url(#a)" stroke="#fff3b0" stroke-width="2" stroke-linejoin="round"/>'; },
  flame: function () { return defs('a', '#ffd23f', '#ff3b30') + '<path d="M52 4c4 18 24 26 24 52 0 20-12 38-28 38S22 78 22 60c0-12 6-18 10-24 2 8 6 10 8 10-2-16 4-30 12-42z" fill="url(#a)"/><path d="M50 94c-10 0-16-8-16-18 0-8 6-14 10-20 2 6 6 8 8 8 6 6 14 10 14 18 0 8-6 12-16 12z" fill="#ffe680" opacity=".85"/>'; },
  lips: function () { return defs('a', '#ff4d6d', '#b0002f') + '<path d="M6 50q22-24 44-12q22-12 44 12q-22 36-44 36T6 50z" fill="url(#a)"/><path d="M10 50q40 6 80 0" stroke="#7a0020" stroke-width="3" fill="none"/><path d="M30 42q10-6 20 0" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" fill="none"/>'; },
  crown: function () { return defs('a', '#ffe680', '#e09a00') + '<path d="M10 78L6 28l24 22 20-34 20 34 24-22-4 50z" fill="url(#a)" stroke="#fff3b0" stroke-width="2" stroke-linejoin="round"/><rect x="10" y="80" width="80" height="10" rx="3" fill="#c98200"/><circle cx="50" cy="62" r="6" fill="#ff2d55"/><circle cx="28" cy="64" r="4" fill="#5ac8fa"/><circle cx="72" cy="64" r="4" fill="#5ac8fa"/>'; },
  diamond: function () { return defs('a', '#9be7ff', '#3b82f6') + '<path d="M26 16h48l22 26-46 48L4 42z" fill="url(#a)"/><path d="M4 42h92M26 16l24 74M74 16L50 90M38 16l-12 26M62 16l12 26" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none"/>'; },
  bolt: function () { return defs('a', '#fff27a', '#ff9f0a') + '<path d="M58 4L18 54h26l-8 42 44-56H54z" fill="url(#a)" stroke="#fff6b0" stroke-width="2" stroke-linejoin="round"/>'; },
  moon: function () { return defs('a', '#fff3b0', '#f2b705') + '<path d="M64 8a42 42 0 1 0 28 62A34 34 0 0 1 64 8z" fill="url(#a)"/><circle cx="34" cy="44" r="5" fill="#e5a800" opacity=".5"/><circle cx="46" cy="70" r="7" fill="#e5a800" opacity=".4"/>'; },
  gift: function () { return defs('a', '#ff7aa2', '#c2185b') + '<rect x="12" y="38" width="76" height="52" rx="6" fill="url(#a)"/><rect x="8" y="28" width="84" height="16" rx="5" fill="#ff9bb8"/><rect x="44" y="28" width="12" height="62" fill="#ffe680"/><path d="M50 28c-14-18-32-10-24 0 6 6 24 0 24 0zM50 28c14-18 32-10 24 0-6 6-24 0-24 0z" fill="none" stroke="#ffe680" stroke-width="5" stroke-linejoin="round"/>'; },
  ring: function () { return defs('a', '#ffe680', '#e09a00') + '<circle cx="50" cy="64" r="26" fill="none" stroke="url(#a)" stroke-width="9"/><path d="M36 22l8-10h12l8 10-14 16z" fill="#9be7ff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'; },
  spark: function () { return defs('a', '#fff3b0', '#ffb627') + '<path d="M50 6q4 34 38 44-34 10-38 44-4-34-38-44 34-10 38-44z" fill="url(#a)"/><path d="M80 8q1 10 10 12-9 2-10 12-1-10-10-12 9-2 10-12z" fill="#ffe680"/><path d="M18 70q1 8 8 10-7 2-8 10-1-8-8-10 7-2 8-10z" fill="#ffe680"/>'; },
  rose: function () { return defs('a', '#ff5c7a', '#a00032') + '<path d="M50 10c-18 0-30 14-30 28 0 16 14 26 30 26s30-10 30-26C80 24 68 10 50 10z" fill="url(#a)"/><path d="M50 18c-10 0-18 8-14 16 6-6 14-2 14 4 0-8 12-10 16-4 4-8-4-16-16-16z" fill="#ff8aa2" opacity=".7"/><path d="M50 64v30" stroke="#2f9e44" stroke-width="5" stroke-linecap="round"/><path d="M50 82q-20-2-24-16 18 0 24 16zM50 76q16-2 20-14-16 0-20 14z" fill="#37b24d"/>'; }
};
const STICKER_IDS = Object.keys(STICKER_DEF);
function stickerSVG(id) {
  const f = STICKER_DEF[id]; if (!f) return '';
  return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' + f().replace(/id="a"/g, 'id="s' + id + '"').replace(/url\(#a\)/g, 'url(#s' + id + ')') + '</svg>';
}

/* ---------- Эмодзи (системные: на iPhone и Mac выглядят как у Apple) ---------- */
const EMOJI_CATS = [
  ['Лица', '😀 😃 😄 😁 😆 😅 😂 🤣 🥲 ☺️ 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🫢 🤫 🫠 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 💀 🤡 👻 👽 🤖'],
  ['Любовь', '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❤️‍🔥 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 💋 💌 💍 💐 🌹 🥀 🌷 😍 🥰 😘 😻 💏 💑 🫂 🔥 ✨ ⭐ 🌟 💫 💦 🫶 🫰'],
  ['Жесты', '👍 👎 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 🖐️ ✋ 🖖 👏 🙌 🤝 🙏 ✍️ 💅 💪 🦾 👀 👅 👄 🫦'],
  ['Природа', '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🦄 🐝 🦋 🐢 🐙 🐬 🐳 🌸 🌼 🌻 🌈 ☀️ 🌙 ❄️ 🍀'],
  ['Еда', '🍎 🍌 🍓 🍉 🍒 🍑 🥭 🍕 🍔 🍟 🌭 🍿 🍣 🍰 🎂 🍫 🍩 🍪 ☕ 🍵 🍷 🍸 🍹 🍺 🥂 🍾'],
  ['Разное', '⚽ 🏀 🎮 🎧 🎤 🎬 🎁 🎉 🎊 🎈 💎 👑 💄 👗 👠 🕶️ 📱 💻 📷 🔒 🔑 💡 ⏰ 💰 ✈️ 🚗 🏖️ 🏠 ✅ ❌ ⚠️ 💯 💥 💤 🎵 🎶']
].map(function (c) { return [c[0], c[1].split(' ')]; });
const QUICK_REACT = ['❤️', '👍', '😂', '😮', '😢', '🙏', '🔥'];
