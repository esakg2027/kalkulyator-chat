'use strict';
/* Рабочий калькулятор. Секретный пример (по умолчанию 28+5) открывает скрытое приложение. */
const Calc = (function () {
  const KEY = 'cc';
  let el, onUnlock, expr = '', done = false, shown = '';

  function getCode() { try { return localStorage.getItem(KEY) || '28+5'; } catch (e) { return '28+5'; } }
  function setCode(c) { try { localStorage.setItem(KEY, c); } catch (e) {} }

  function evaluate(s) {
    let i = 0;
    function peek() { return s[i]; }
    function num() {
      let sign = 1;
      while (peek() === '-' || peek() === '+') { if (peek() === '-') sign = -sign; i++; }
      const st = i;
      while (i < s.length && /[0-9.]/.test(s[i])) i++;
      if (st === i) throw new Error('n');
      let v = parseFloat(s.slice(st, i));
      if (isNaN(v)) throw new Error('n');
      let pct = false;
      while (peek() === '%') { v /= 100; i++; pct = true; }
      return { v: sign * v, pct: pct };
    }
    function term() {
      let a = num();
      while (peek() === '*' || peek() === '/') {
        const o = s[i++]; const b = num();
        if (o === '*') a = { v: a.v * b.v, pct: false };
        else { if (b.v === 0) throw new Error('z'); a = { v: a.v / b.v, pct: false }; }
      }
      return a;
    }
    function ex() {
      let a = term().v;
      while (peek() === '+' || peek() === '-') {
        const o = s[i++]; const b = term();
        const r = b.pct ? a * b.v : b.v;
        a = o === '+' ? a + r : a - r;
      }
      return a;
    }
    const r = ex();
    if (i < s.length) throw new Error('x');
    return r;
  }

  function fmt(n) {
    if (!isFinite(n)) return 'Ошибка';
    n = parseFloat(n.toPrecision(12));
    let t = String(n);
    if (Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-9 && n !== 0)) t = n.toExponential(6).replace(/\.?0+e/, 'e');
    return t;
  }
  function pretty(s) { return s.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−').replace(/\./g, ','); }
  function lastNum() { const m = expr.match(/[0-9.]+%*$/); return m ? m[0] : ''; }
  const isOp = c => c === '+' || c === '-' || c === '*' || c === '/';

  function render() {
    const main = el.querySelector('.cd-main'), top = el.querySelector('.cd-top');
    let m = expr === '' ? '0' : pretty(expr);
    let t = '';
    if (!done && /[0-9%][+\-*/]\-?[0-9.]/.test(expr)) {
      try { t = '= ' + pretty(fmt(evaluate(expr))); } catch (e) {}
    }
    if (done) t = shown;
    main.textContent = m; top.textContent = t;
    const L = m.length;
    main.style.fontSize = L > 14 ? '34px' : L > 10 ? '46px' : L > 7 ? '62px' : '84px';
  }

  function press(k) {
    if (k === 'ac') { expr = ''; done = false; shown = ''; return render(); }
    if (k === 'bs') { if (done) { expr = ''; done = false; shown = ''; } else expr = expr.slice(0, -1); return render(); }
    if (/^[0-9]$/.test(k)) {
      if (done) { expr = ''; done = false; shown = ''; }
      const ln = lastNum();
      if (ln === '0' && !expr.endsWith('%')) expr = expr.slice(0, -1);
      if (expr.endsWith('%')) return;
      expr += k; return render();
    }
    if (k === '.') {
      if (done) { expr = ''; done = false; shown = ''; }
      const ln = lastNum();
      if (ln.indexOf('.') >= 0) return;
      if (!ln) expr += '0';
      expr += '.'; return render();
    }
    if (isOp(k)) {
      done = false; shown = '';
      if (expr === '') { if (k === '-') expr = '-'; return render(); }
      if (expr === '-') return;
      if (isOp(expr.slice(-1))) {
        if (k === '-' && (expr.slice(-1) === '*' || expr.slice(-1) === '/')) expr += '-';
        else expr = expr.replace(/[+\-*/]+$/, '') + k;
      } else expr += k;
      return render();
    }
    if (k === '%') {
      if (/[0-9]$/.test(expr)) { expr += '%'; done = false; shown = ''; }
      return render();
    }
    if (k === 'pm') {
      if (expr === '') return;
      const m = expr.match(/^(.*?)(-?)([0-9.]+%*)$/);
      if (!m) return;
      let before = m[1], neg = m[2], n = m[3];
      if (neg && (before === '' || isOp(before.slice(-1)))) expr = before + n;
      else if (neg) expr = before + '+' + n;
      else expr = before + '-' + n;
      return render();
    }
    if (k === '=') {
      if (expr === '') return;
      const wasCode = expr === getCode();
      let r;
      try { r = fmt(evaluate(expr)); } catch (e) { expr = ''; done = false; el.querySelector('.cd-main').textContent = 'Ошибка'; el.querySelector('.cd-top').textContent = ''; return; }
      shown = pretty(expr) + ' =';
      expr = r; done = true; render();
      if (wasCode) setTimeout(function () { reset(); onUnlock(); }, 260);
    }
  }

  function reset() { expr = ''; done = false; shown = ''; if (el) render(); }

  function mount(root, cb) {
    el = root; onUnlock = cb;
    const keys = [
      ['ac', 'AC', 'fn'], ['bs', '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5H9l-7 7 7 7h12z"/><line x1="12" y1="9" x2="18" y2="15"/><line x1="18" y1="9" x2="12" y2="15"/></svg>', 'fn'], ['%', '%', 'fn'], ['/', '÷', 'op'],
      ['7', '7', ''], ['8', '8', ''], ['9', '9', ''], ['*', '×', 'op'],
      ['4', '4', ''], ['5', '5', ''], ['6', '6', ''], ['-', '−', 'op'],
      ['1', '1', ''], ['2', '2', ''], ['3', '3', ''], ['+', '+', 'op'],
      ['pm', '±', 'fn'], ['0', '0', ''], ['.', ',', ''], ['=', '=', 'op eq']
    ];
    el.innerHTML = '<div class="cwrap"><div class="cd"><div class="cd-top"></div><div class="cd-main">0</div></div><div class="ck">' +
      keys.map(function (k) { return '<button type="button" class="k ' + k[2] + '" data-k="' + k[0] + '" aria-label="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div></div>';
    el.addEventListener('click', function (e) {
      const b = e.target.closest('.k'); if (!b) return;
      press(b.dataset.k);
    });
    window.addEventListener('keydown', function (e) {
      if (el.classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (/^[0-9]$/.test(k) || k === '.' || k === '+' || k === '-' || k === '*' || k === '/' || k === '%') press(k);
      else if (k === ',') press('.');
      else if (k === 'Enter' || k === '=') { e.preventDefault(); press('='); }
      else if (k === 'Backspace') press('bs');
      else if (k === 'Escape' || k === 'Delete') press('ac');
    });
    render();
  }
  return { mount: mount, reset: reset, getCode: getCode, setCode: setCode, evaluate: evaluate, fmt: fmt };
})();
