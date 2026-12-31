// Сцены Ракеты, Крана, Пузыря и Каскада из прототипа «Мой UPSOS». Правила лежат в games.js, их же читает сервер. Сцена получает готовый исход и только показывает его.
// Всё внутри одной функции, чтобы имена не пересекались с остальным приложением.
(() => {
const seeded = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const pics = {};
const pic = src => pics[src] ||= Object.assign(new Image(), { src });
const okPic = i => i.complete && i.naturalWidth;
// Кадр рисуется, пока холст на странице. При отключённой анимации время стоит.
function canvas(host, draw, fine = 2) {
  const c = document.createElement('canvas'); c.className = 'cv'; host.prepend(c); const g = c.getContext('2d'); let last = performance.now(), top = Math.min(fine, devicePixelRatio), avg = 16.7, seen = 0;
  (function step(now) {
    if (!c.isConnected && now !== last) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) { last = now; return void requestAnimationFrame(step); } if (seen++ > 20) avg += (Math.min(60, now - last) - avg) * .05; if (avg > 21 && top > 1.25) { top = Math.max(1.25, top - .25); avg = 16.7; seen = -20; } const k = top;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h, calm ? 0 : now / 1000, Math.min(3, (now - last) / 16.7)); last = now; requestAnimationFrame(step);
  })(last);
}
const rnd01 = (R => Array.from({ length: 400 }, R))(seeded(97));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const FX = (() => {
  let ac;
  const on = () => ui.sound && (ac ||= new (window.AudioContext || window.webkitAudioContext)());
  function tone(f, at = 0, len = .12, type = 'triangle', vol = .12, to = f) {
    if (!on()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  function noise(len, freq, vol) {
    if (!on()) return; const n = ac.sampleRate * len, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(ac.destination); s.start();
  }
  // Осколки разлетаются внутри элемента и убираются сами
  function burst(host, colors, n = 60, x, y, size = 1) {
    if (calm || !host) return; const w = host.clientWidth, h = host.clientHeight, k = Math.min(2, devicePixelRatio), c = document.createElement('canvas');
    c.className = 'fx'; c.width = w * k; c.height = h * k; host.append(c); const g = c.getContext('2d'); g.scale(k, k); x ??= w / 2; y ??= h / 2;
    const ps = Array.from({ length: n }, () => { const a = Math.random() * 6.28, v = 3 + Math.random() * 11; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: (4 + Math.random() * 12) * size, a, s: (Math.random() - .5) * .4, c: colors[Math.floor(Math.random() * colors.length)] }; });
    let last = performance.now(), life = 0;
    (function step(t) {
      const dt = Math.min(3, (t - last) / 16.7); last = t; life += dt; g.clearRect(0, 0, w, h); g.globalAlpha = Math.max(0, Math.min(1, (85 - life) / 25));
      for (const p of ps) { p.vy += .38 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.beginPath(); g.moveTo(-p.r, -p.r * .5); g.lineTo(p.r, -p.r * .3); g.lineTo(p.r * .1, p.r); g.fill(); g.restore(); }
      life < 85 && c.isConnected ? requestAnimationFrame(step) : c.remove();
    })(last);
  }
  return {
    burst,
    tick: (i = 0) => tone(520 + i * 45, 0, .06, 'triangle', .07),
    click: () => tone(1500, 0, .022, 'sine', .035, 900),
    crack: i => { noise(.09, 1800 + i * 500, .22); tone(190 + i * 60, 0, .08, 'square', .04); },
    smash: () => { noise(.4, 1200, .35); tone(140, 0, .25, 'sine', .25, 50); },
    // Чем реже подарок, тем длиннее мелодия
    win: t => [523, 659, 784, 1047, 1319, 1568].slice(0, 3 + t).forEach((f, i) => tone(f, .06 + i * .085, .32, 'triangle', .13)),
    lose: () => tone(300, .02, .28, 'triangle', .1, 170),
  };
})();
// Скорость показа: меняет только анимацию, исход уже решён. Нажатие на сцену ускоряет текущий раунд
const PACE = [1, 2.4, 0]; let quick = 1;
const still = () => calm || G === 'cascade' && PACE[ui.pace || 0] === 0, rate = () => (G === 'cascade' && PACE[ui.pace || 0] || 1) * quick;
const wait = ms => new Promise(r => setTimeout(r, still() ? 0 : ms / rate()));
const pace = a => { if (rate() !== 1) a.updatePlaybackRate(rate()); return a; };
const giftImg = g => `<img src="img/${g}.webp" alt="" draggable="false">`, dec = (n, d = 2) => (+n.toFixed(d)).toLocaleString('ru-RU'), ease = 'cubic-bezier(.3,.7,.3,1)';
const mv = (e, k, ms, o = {}) => still() || !e ? Promise.resolve() : pace(e.animate(k, { duration: ms, easing: ease, fill: 'both', ...o })).finished.catch(() => {});
const CRY = '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="var(--c4)" stroke-width="2.500" stroke-linejoin="round"><path d="M16 88L5 54l16-19 18 53z" fill="var(--c3)"/><path d="M21 35l3 22 15 31L5 54z" fill="var(--c2)" stroke="none"/><path d="M84 88l11-38-17-18-18 56z" fill="var(--c3)"/><path d="M78 32l-3 24-15 32 14-52z" fill="var(--c2)" stroke="none"/><path d="M50 3l25 28-5 60-20 7-20-7-5-60z" fill="var(--c2)"/><path d="M50 3L25 31l5 60 14-44z" fill="var(--c1)" stroke="none"/><path d="M50 3l25 28-5 60-14-46z" fill="var(--c3)" stroke="none"/><path d="M50 3L44 47l6 51 6-53z" fill="#fff" fill-opacity=".55" stroke="none"/><path d="M50 3l25 28-5 60-20 7-20-7-5-60z" fill="none"/></g><path d="M34 34l9-13" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
const orb = m => `<span class="orb o${m}">${CRY}<b>×${m}</b></span>`;
const bigCry = `<div class="bigcry" aria-hidden="true"><i></i><span class="orb o25">${CRY}</span><b>до ×${CAS.top}</b></div>`;
const won = m => money(winOf(round?.bet || bet, m)); // выигрыш показываем сразу в звёздах
const symHTML = v => v < 0 ? orb(-v) : giftImg(CAS.sym[v]);
const symEl = (v, x, y) => { const e = document.createElement('div'); e.className = 'sy'; e.dataset.s = v; e.style.left = x * 100 / CAS.cols + '%'; e.style.top = y * 100 / CAS.rows + '%'; e.innerHTML = symHTML(v); return e; };
const tally = (base, mul, got) => { const t = $('.tally'); if (!t) return; t.classList.toggle('on', !!base); t.innerHTML = base ? `<b>${got && mul ? won(+(base * mul).toFixed(2)) : won(base)}</b>${mul ? `<i>×${mul}</i>` : ''}` : `<span>Соберите ${CAS.need} одинаковых</span>`; };
const DEMO = [0, 4, 1, 5, 2, 3, 6, 1, 3, 0, 4, 7, 2, 5, -10, 6, 1, 0, 3, 7, 2, 4, 5, 1, 1, 0, 6, 3, 2, 4];
const spark = (host, x, y) => { if (still()) return; const e = document.createElement('i'); e.className = 'zap'; e.style.left = x + 'px'; e.style.top = y + 'px'; host.append(e); e.animate([{ scale: .2, opacity: 1 }, { scale: 1.5, opacity: 0 }], { duration: 380, easing: 'ease-out' }).finished.then(() => e.remove(), () => e.remove()); };
const casTable = () => `<details class="tbl"><summary>Сколько платит каждый подарок</summary><div class="ct"><span></span><b>8–9</b><b>10–11</b><b>12+</b>${CAS.sym.map((g, i) => [i, g]).reverse().map(([i, g]) => giftImg(g) + CAS.pay[i].map(p => `<span>×${dec(p)}</span>`).join('')).join('')}</div><p>Числа на кристаллах складываются и умножают весь выигрыш вращения. Предел ×${CAS.top} за раунд.</p></details>`;

// ---------- Ракета ----------
let RK = null;
place = m => { if (RK) RK.m = m; };
// Ракета: старт из конфетной долины, облака сладкой ваты, космос со сладостями. Рендеры из Blender, огонь, дым и метеорит рисуются здесь.
// Сцена знает только текущий множитель. Мелкие метеоры на фоне случайные и не связаны с исходом.
const RA = {rock:[0,0,304,580],pl2:[310,0,418,385],pl1:[734,0,440,323],met:[0,586,330,300],cd4:[336,586,228,280],pl3:[570,586,454,272],cd1:[1030,586,270,248],cd2:[0,892,230,222],cd3:[236,892,200,210],cl1:[442,892,428,178],cl2:[876,892,358,176],chk:[1240,892,170,144]}; // место каждой модели на общем листе
const VAL = ['far', 'mid', 'near'].map((n, i) => ({ src: `img/v/r-${n}.webp`, z: [.34, .66, 1][i] })), RSRC = 'img/v/r-obj.webp';
const PADY = .772, CLIMB = .5; // где на рендере верх площадки; экранов в секунду
const riseAt = t => { const x = Math.min(1, Math.max(0, (t - .35) / 2.1)); return CLIMB * (2.1 * (x ** 3 - x ** 4 / 2) + Math.max(0, t - 2.45)); };
const SKIES = [['#35124a', '#c43f62', '#ffc090'], ['#1d0a3a', '#6a1f63', '#e2607c'], ['#080314', '#170a31', '#35124c']];
// Что встречается в космосе: где по ширине, на какой высоте, глубина, размер в долях высоты сцены
const FLY = [['pl1', .84, 1.75, .3, .46, .05], ['cd1', .15, 1.9, .8, .17, .5], ['cd3', .9, 2.75, 1, .13, -.6], ['pl3', .13, 2.9, .28, .5, 0], ['cd2', .86, 3.5, .75, .17, .4], ['chk', .2, 3.75, 1.25, .1, 1.1], ['pl2', .85, 4.2, .32, .44, .06], ['cd4', .12, 4.6, .85, .2, -.3], ['cd3', .88, 5.4, 1.1, .11, .7]], LOOP = 4.6;
const SPK = ['#ff4b33', '#fff0e0', '#ffc23c', '#ff86a4'];
const spr = (g, n, x, y, size, rot = 0, a = 1) => { const i = pic(RSRC), r = RA[n]; if (!r || !okPic(i) || a <= 0) return; const k = size / Math.max(r[2], r[3]); g.save(); g.globalAlpha *= a; g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(i, r[0], r[1], r[2], r[3], -r[2] * k / 2, -r[3] * k / 2, r[2] * k, r[3] * k); g.restore(); };
const glow = (g, x, y, r, c, a = 1) => { if (r <= 0 || a <= 0) return; const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(.35, `rgba(${c},${a * .42})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
function tongue(g, w, l, stops) { const f = g.createLinearGradient(0, 0, 0, l); stops.forEach(([p, c]) => f.addColorStop(p, c)); g.fillStyle = f; g.beginPath(); g.moveTo(-w * .62, 0); g.bezierCurveTo(-w * 1.25, l * .3, -w * .5, l * .62, 0, l); g.bezierCurveTo(w * .5, l * .62, w * 1.25, l * .3, w * .62, 0); g.closePath(); g.fill(); }

function rocketScene(g, w, h, now, dt) {
  const s = RK; if (!s) return; const sec = dt / 60, live = s.st === 'fly';
  if (live) { s.t += sec; s.t += (rocketT(s.m) / 1000 - s.t) * Math.min(1, .06 * dt); }
  if (s.st === 'out') { s.t += sec * 1.6; s.o += sec; } if (s.st === 'hit' || s.st === 'lost') s.q += sec;
  const slow = s.st === 'lost' ? Math.max(0, 1 - s.q * .9) : 1; if (s.st === 'hit' || s.st === 'lost') s.d += CLIMB * smooth(.35, 2.4, s.t) * slow * sec; const c = riseAt(s.t) + s.d;
  const shake = calm ? 0 : s.st === 'lost' ? Math.max(0, 13 - s.q * 26) : live ? 2.6 * (1 - smooth(1.2, 3, s.t)) + .5 : 0; g.save(); if (shake) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  // Небо: закат, верх атмосферы, космос
  const k1 = smooth(.15, 1.15, c), k2 = smooth(1, 2.1, c), sky = g.createLinearGradient(0, 0, 0, h); [0, .5, 1].forEach((p, i) => sky.addColorStop(p, blend(blend(SKIES[0][i], SKIES[1][i], k1), SKIES[2][i], k2))); g.fillStyle = sky; g.fillRect(-20, -20, w + 40, h + 40);
  const W = Math.min(w, h * 2.3), px = x => w / 2 + (x - .5) * W; if (k2 > 0) { glow(g, w * .22, h * (.3 + (c * .05) % .3), h * 1.1, '176,44,104', .26 * k2); glow(g, w * .86, h * .75, h, '92,50,190', .24 * k2); }
  for (let i = 0; i < 90; i++) { const z = .05 + rnd01[i] * .22, y = (rnd01[i + 200] * h + c * h * z) % h, r = .5 + rnd01[i] * 1.2; g.globalAlpha = (.12 + .5 * k1 + .38 * k2) * (.55 + .45 * Math.sin(now * 1.3 + i * 2)) * (y > h * .6 ? .25 + .75 * k2 : 1); g.fillStyle = i % 6 ? '#fff' : '#ffd6a0'; g.beginPath(); g.arc(rnd01[i + 100] * w, y, r, 0, 7); g.fill(); } g.globalAlpha = 1;
  // Далёкий случайный метеор: просто украшение
  if (!calm) { s.am -= sec; if (s.am < 0) { s.am = 2.5 + Math.random() * 4; s.far = c > .9 ? { x: w * (.35 + Math.random() * .8), y: -20, l: 1 } : null; } const f = s.far; if (f && f.l > 0) { f.x -= 3.4 * dt; f.y += 2.1 * dt; f.l -= .012 * dt; const u = g.createLinearGradient(f.x, f.y, f.x + 74, f.y - 46); u.addColorStop(0, `rgba(255,214,170,${.75 * f.l})`); u.addColorStop(1, 'rgba(255,120,90,0)'); g.strokeStyle = u; g.lineWidth = 1.6; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + 74, f.y - 46); g.stroke(); } }
  // Космические сладости
  const obj = front => { for (let n = 0; n < 2; n++) { const lap = Math.max(0, Math.floor((c - 1.2) / LOOP) - 1) + n; for (const [k, x, at, z, size, sp] of FLY) { if (front !== z > .9) continue; const S = size * h, y = -S * .7 + (c - at - lap * LOOP) * z * h; if (y < -S || y > h + S) continue; spr(g, k, px(lap % 2 ? 1 - x : x) + Math.sin(now * .5 + at * 9) * 5, y, S, k === 'pl3' ? 0 : now * sp * .35 + at); } } }; obj(false);
  // В небе над долиной
  if (c < 1) { spr(g, 'cl2', px(.2) + Math.sin(now * .11) * 26, h * .2 + c * h * .25, h * .34, 0, .8); spr(g, 'cl1', px(.86) + Math.sin(now * .09 + 2) * 30, h * .31 + c * h * .3, h * .4, 0, .85); }
  // Долина уходит вниз с разной скоростью
  const sc = Math.max(w / 2000, h * .93 / 760), vw = 2000 * sc, vh = 760 * sc, vy = h - vh + Math.max(0, vh - h) * .5; for (const v of VAL) { const i = pic(v.src), y = vy + c * h * v.z * 1.15; if (y < h && okPic(i)) g.drawImage(i, (w - vw) / 2, y, vw, vh); }
  const pad = vy + vh * PADY + c * h * 1.15;
  // Облака ваты: сквозь них ракета проходит
  const cl = front => { for (let i = 0; i < 9; i++) { const f = i % 3 === 0; if (f !== front) continue; const z = f ? 1.5 : .8, S = h * (f ? .95 : .55 + rnd01[i] * .25), at = .32 + i * .13, y = -S * .4 + (c - at) * z * h * 1.1; if (y > -S && y < h + S) spr(g, i % 2 ? 'cl1' : 'cl2', px([.1, .92, .3, .88, .05, .7, .2, .95, .5][i]) + Math.sin(now * .2 + i) * 8, y, S, 0, f ? .82 : .95); } }; cl(false);
  // Где ракета
  const rh = h * (w > h * 1.6 ? .5 : .47), up = smooth(.1, 2.1, s.t), base = vy + vh * PADY, R = RA.rock || [0, 0, 1, 2]; let x = w / 2 + (live ? Math.sin(now * 1.1) * 5 * up : 0), y = (base - rh * .5) * (1 - up) + h * .55 * up + (live ? Math.sin(now * 2.3) * 3 * up : 0) - (s.st === 'fly' || s.st === 'out' ? smooth(0, .9, s.t) * (1 - up) * h * .06 : 0), rot = live ? Math.sin(now * .9) * .035 * up : 0, al = 1;
  if (s.st === 'out') { y -= h * 1.3 * smooth(0, 1, s.o / .95) * (s.o / .95); al = s.o < 1.2 ? 1 : 0; }
  if (s.st === 'lost') { const q = s.q; x += -q * h * .42 - q * 40; y += -q * h * .18 + q * q * h * .95; rot = -q * 4.4; al = 1 - smooth(.95, 1.35, q); }
  s.x = x; s.y = y; const burn = live || s.st === 'out' || s.st === 'hit', nx = x - Math.sin(rot) * rh * .46, ny = y + Math.cos(rot) * rh * .46;
  // Клубы сладкой ваты на старте, искры-посыпка в полёте
  if (!calm && burn && s.t < 1.5) for (let i = 0; i < 1 && s.p.length < 26; i++) { const d = Math.random() < .5 ? -1 : 1; s.p.push({ k: Math.random() < .5 ? 'cl1' : 'cl2', x: w / 2 + d * Math.random() * 16, y: 0, vx: d * (2 + Math.random() * 4), vy: -.15 - Math.random() * .7, l: 1, r: h * (.15 + Math.random() * .14), a: Math.random() * 6 }); }
  if (!calm && burn && Math.random() < .55 * dt && s.e.length < 44) s.e.push({ x: nx + (Math.random() - .5) * rh * .1, y: ny + rh * .1, vx: (Math.random() - .5) * 2.4, vy: 5 + Math.random() * 5, l: 1, a: Math.random() * 6, c: SPK[s.e.length % 4] });
  for (const p of s.p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .972 ** dt; p.r *= 1.006 ** dt; p.l -= .0095 * dt; spr(g, p.k, p.x, pad + p.y - 4, p.r * 2, Math.sin(p.a) * .4, Math.min(1, p.l * 1.7)); } s.p = s.p.filter(p => p.l > 0);
  // Отсвет огня на площадке
  if (burn && c < .5) { g.globalCompositeOperation = 'lighter'; glow(g, w / 2, pad, h * .5, '255,150,70', .55 * (1 - c * 2)); g.globalCompositeOperation = 'source-over'; }
  for (const p of s.e) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= .024 * dt; p.a += .16 * dt; g.save(); g.globalAlpha = Math.max(0, p.l); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.beginPath(); g.roundRect(-2, -5, 4, 10, 2); g.fill(); g.restore(); } s.e = s.e.filter(p => p.l > 0);
  if (live && c > 1 && !calm) { g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const z = 2.2 + rnd01[i + 50] * 1.4, y2 = (rnd01[i + 60] * 1.6 * h + c * z * h) % (h * 1.6) - h * .3; g.globalAlpha = .06 + rnd01[i] * .1; g.lineWidth = 1 + rnd01[i + 70]; g.beginPath(); const x2_ = rnd01[i + 80] * w; g.moveTo(x2_, y2); g.lineTo(x2_, y2 + h * (.09 + rnd01[i] * .12)); g.stroke(); } g.globalAlpha = 1; }
  // Огонь: три языка, у вывода золотой след
  if (burn && al > 0) { const f = 1 + Math.sin(now * 41) * .07 + Math.sin(now * 23) * .06, big = s.st === 'out' ? 2.1 : .55 + .55 * smooth(.1, 1, s.t) + .22 * Math.min(1, s.m / 10), L = rh * .62 * big * f, Q = rh * .085; g.save(); g.translate(nx, ny - rh * .035); g.rotate(rot); g.globalCompositeOperation = 'lighter'; glow(g, 0, L * .3, rh * .62, '255,120,50', .5); tongue(g, Q * 1.5, L, [[0, 'rgba(255,120,40,.9)'], [.5, 'rgba(255,60,30,.55)'], [1, 'rgba(255,40,60,0)']]); tongue(g, Q * 1.05, L * .74, [[0, 'rgba(255,200,90,1)'], [.6, 'rgba(255,140,40,.7)'], [1, 'rgba(255,90,30,0)']]); tongue(g, Q * .6, L * .46, [[0, '#fff'], [.6, 'rgba(255,240,190,.85)'], [1, 'rgba(255,210,120,0)']]); g.restore(); }
  if (al > 0) spr(g, 'rock', x, y, rh, rot, al);
  // Кольцо на ×2, ×5, ×10 и дальше
  const step = [2, 5, 10, 20, 50].filter(v => s.m >= v).length; if (live && step > s.step) { if (s.t > .2 && s.seen) { s.ring = 0; if (!calm) $('.mult')?.animate([{ scale: 1.22 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); FX.win(0); } s.step = step; } s.seen = true;
  if (s.ring != null && s.ring < 1) { s.ring += .024 * dt; const q = Math.min(1, s.ring), e = 1 - (1 - q) ** 3; g.strokeStyle = `rgba(255,214,130,${(1 - q) * .8})`; g.lineWidth = 3 * (1 - q) + .5; g.beginPath(); g.arc(x, y, rh * (.4 + e * .8), 0, 7); g.stroke(); }
  obj(true); cl(true);
  // Метеорит
  if (s.st === 'hit') { const q = Math.min(1, s.q / HITT), e = q * q * (1.6 - .6 * q), fx = w / 2 + Math.max(w * .5, h * .62) + h * .14, fy = -h * .22, tx = x + rh * .1, ty = y - rh * .12, mx = fx + (tx - fx) * e, my = fy + (ty - fy) * e, an = Math.atan2(fy - ty, fx - tx), S = h * .3; g.globalCompositeOperation = 'lighter'; g.save(); g.translate(mx, my); g.rotate(an - Math.PI / 2); glow(g, 0, 0, S * 1.1, '255,110,40', .75); tongue(g, S * .42, S * 3.1, [[0, 'rgba(255,190,90,.95)'], [.35, 'rgba(255,90,30,.6)'], [1, 'rgba(255,40,60,0)']]); tongue(g, S * .24, S * 1.8, [[0, '#fff'], [.4, 'rgba(255,220,130,.8)'], [1, 'rgba(255,160,60,0)']]); g.restore(); g.globalCompositeOperation = 'source-over'; spr(g, 'met', mx, my, S, s.q * 7); }
  if (s.st === 'lost') { if (!s.bx) { s.bx = x; s.by = y - rh * .1; if (!calm) { for (let i = 0; i < 15; i++) { const a = rnd01[i + 20] * 6.28, v = 2.5 + rnd01[i + 90] * 7.5; s.b.push({ k: i % 3 ? 'chk' : 'met', x: s.bx, y: s.by, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, r: h * (.035 + rnd01[i + 9] * .06), a, s: (rnd01[i] - .5) * .4 }); } for (let i = 0; i < 9; i++) { const a = i * .7; s.f.push({ k: i % 2 ? 'cl1' : 'cl2', x: s.bx, y: s.by, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 1.7, r: h * (.1 + rnd01[i] * .1), l: 1, a }); } } }
    for (const p of s.f) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95 ** dt; p.vy *= .95 ** dt; p.r *= 1.014 ** dt; p.l -= .016 * dt; spr(g, p.k, p.x, p.y, p.r * 2, p.a, Math.max(0, p.l) * .85); }
    for (const p of s.b) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .16 * dt; p.a += p.s * dt; spr(g, p.k, p.x, p.y, p.r * 2, p.a); }
    const q = s.q; g.globalCompositeOperation = 'lighter'; glow(g, s.bx, s.by, h * (.25 + q * .9), '255,190,110', Math.max(0, 1 - q * 2.4)); g.strokeStyle = `rgba(255,226,190,${Math.max(0, .85 - q * 1.6)})`; g.lineWidth = Math.max(.1, 9 - q * 16); g.beginPath(); g.arc(s.bx, s.by, h * q * 1.1, 0, 7); g.stroke(); g.globalCompositeOperation = 'source-over'; if (!calm && q < .12) { g.globalAlpha = .75 * (1 - q / .12); g.fillStyle = '#fff3e0'; g.fillRect(-20, -20, w + 40, h + 40); g.globalAlpha = 1; } }
  // Лёгкое затемнение сверху, чтобы множитель читался
  const v = g.createLinearGradient(0, 0, 0, h * .34); v.addColorStop(0, 'rgba(12,4,20,.42)'); v.addColorStop(1, 'rgba(12,4,20,0)'); g.fillStyle = v; g.fillRect(-20, -20, w + 40, h * .34 + 20); g.restore();
}
const HITT = .46; // сколько летит метеорит, в секундах

STAGE.rocket = r => { $('#stage').classList.remove('boom'); const on = !!r && !r.done; RK = { m: 1, t: on ? r.ms / 1000 : 0, d: 0, o: 0, q: 0, st: on ? 'fly' : 'idle', p: [], e: [], b: [], f: [], am: 2, step: 0, ring: null }; stage('<strong class="mult">×1,00</strong>'); canvas($('#stage'), rocketScene, 1.5); };
SHOW.rocket = async r => {
  const e = $('.mult'), s = RK; if (!e || !s) return; const m = (r.win ? r.m : r.crash) || 1; e.textContent = x2(Number(m).toFixed(2)); place(m);
  if (r.win) { s.st = 'out'; s.ring = 0; return wait(520); }
  // Раунд уже закончен: множитель стоит, и в ракету прилетает метеорит
  $('#stage').classList.add('boom'); if (calm) { s.st = 'lost'; s.q = 9; return; }
  s.st = 'hit'; s.q = 0; await new Promise(q => setTimeout(q, HITT * 1000)); if (RK !== s) return; s.st = 'lost'; s.q = 0; FX.smash(); await new Promise(q => setTimeout(q, 500));
};

const GA = {'p0':['claw',0,1102,404,289,0.0,-0.0086,2.3086],'p1':['claw',598,800,348,292,0.0,0.0,1.8229],'p2':['claw',695,425,366,352,0.0157,-0.0262,1.9171],'p3':['claw',952,800,290,292,0.0343,-0.0571,1.6571],'p4':['claw',1098,0,221,380,-0.0575,0.0548,1.2102],'p5':['claw',0,425,349,369,-0.0811,-0.1035,1.9527],'pt':['claw',0,0,242,419,0.0,-0.0144,1.3962],'ps':['claw',0,1397,366,232,0.0,-0.0152,1.3943],'k0b':['claw',525,425,164,353,0.0,-0.2798,0.9462],'k0f':['claw',1180,1102,410,269,0.0,0.176,2.3654],'k1b':['claw',355,425,164,366,0.0,-0.2423,0.9462],'k1f':['claw',784,1102,390,279,0.0,0.2048,2.25],'k2b':['claw',1325,0,164,378,0.0,-0.2077,0.9462],'k2f':['claw',410,1102,368,286,0.0,0.225,2.1231],'k3b':['claw',928,0,164,388,0.0,-0.1788,0.9462],'k3f':['claw',1248,800,346,292,0.0,0.2423,1.9962],'k4b':['claw',758,0,164,396,0.0,-0.1558,0.9462],'k4f':['claw',0,800,324,296,0.0,0.2538,1.8692],'k5b':['claw',588,0,164,402,0.0,-0.1385,0.9462],'k5f':['claw',1067,425,302,298,0.0,0.2596,1.7423],'k6b':['claw',418,0,164,407,0.0,-0.124,0.9462],'k6f':['claw',1375,425,282,298,0.0,0.2596,1.6269],'k7b':['claw',248,0,164,409,0.0,-0.1183,0.9462],'k7f':['claw',330,800,262,296,0.0,0.2538,1.5115],'b_blow':['bub',706,0,362,565,0.204,0.0167,1.3429],'b_sad':['bub',1074,0,342,562,0.1298,0.026,1.2687],'b_joy':['bub',0,706,335,561,0.1131,0.0278,1.2427],'bub':['bub',0,0,700,700,0.0,0.0,2.0028],'sp0':['bub',487,706,158,90,-0.022,-0.11,1.738],'sp1':['bub',651,706,150,89,0.055,-0.0275,1.65],'sp2':['bub',341,706,140,100,0.132,0.011,1.54]}; // где модель на листе: [лист, x, y, ширина, высота, сдвиг центра по x и y, ширина в единицах сцены]
const G3 = n => `img/v/g-${n}.webp`;
// Рисует модель так, что центр её кадра попадает в (x, y); u: сколько пикселей в единице сцены
const mdl = (g, n, x, y, u, rot = 0, a = 1, sx = 1, sy = 1) => { const r = GA[n], i = r && pic(G3(r[0])); if (!r || !okPic(i) || a <= 0) return; const k = u * r[7] / r[3]; g.save(); g.globalAlpha *= a; g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy); g.drawImage(i, r[1], r[2], r[3], r[4], r[5] * u - r[3] * k / 2, r[6] * u - r[4] * k / 2, r[3] * k, r[4] * k); g.restore(); };
const fillW = (g, src, x, y, w, h) => { const i = pic(src); if (okPic(i)) g.drawImage(i, x, y, w, h); };
// Шаг показа: f получает долю от 0 до 1. Учитывает скорость, ускорение нажатием и выход из игры
const play3 = (ms, f) => new Promise(done => { if (still()) { f(1); return done(); } const my = gen; let t = 0, last = performance.now(); requestAnimationFrame(function s(n) { if (my !== gen) return done(); t += Math.max(0, n - last) * rate(); last = n; const p = Math.min(1, t / ms); f(p); p < 1 ? requestAnimationFrame(s) : done(); }); });
const io = p => p * p * (3 - 2 * p), out3 = p => 1 - (1 - p) ** 3, lerp3 = (a, b, p) => a + (b - a) * p;
const tagText = (g, t, x, y, size, fill = '#fff0e9', line = '#1a0b08') => { g.font = `900 ${size}px Unbounded, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .26; g.strokeStyle = line; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); };
const cap3 = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); };
const unfin = () => document.querySelectorAll('#stage .fin').forEach(e => e.remove());
document.addEventListener('pointerdown', e => { if (busy && ['claw', 'cascade', 'show', 'loto'].includes(G) && e.target.closest('#stage')) quick = 3; });

// ---------- Кран ----------
// Шесть столбиков стоят со сдвигом: дальние в просветах между ближними. Поэтому лапа ни к кому не прикасается по пути.
let CW = null;
const CPOS = [[.195, 1], [.439, 1], [.683, 1], [.317, 0], [.561, 0], [.805, 0]]; // доля ширины автомата и ряд (1 ближний)
const cabAt = (w, h) => { const s = Math.min(w * 1.03, h * 1.15); return { s, x: (w - s) / 2, y: (h - s) / 2 + s * .005 }; };
// Место игрушки: x, верх подставки, радиус, центр. fit: масштаб, при котором самая длинная сторона равна двум радиусам
const fit3 = (i, r) => { const m = GA['p' + i], hu = m[7] * m[4] / m[3]; return { u: 2 * r / Math.max(m[7], hu), hu, m }; };
const toyAt = (i, c) => { const [fx, near] = CPOS[i], r = c.s * (near ? .069 : .06), { u, hu, m } = fit3(i, r), base = c.y + c.s * (near ? .774 : .6); return { x: c.x + c.s * fx, base, r, u, y: base - hu * u / 2, hw: m[7] * u / 2 }; };
const toyDraw = (g, i, x, y, u, rot = 0) => { const m = GA['p' + i]; g.save(); g.translate(x, y); if (rot) g.rotate(rot); mdl(g, 'p' + i, -m[5] * u, -m[6] * u, u); g.restore(); };
const clawU = (c, near) => c.s * lerp3(.064, .07, near), HOLD = 1.14, Y0 = .3; // HOLD: насколько центр игрушки ниже центра лапы
// Насколько раскрыть пальцы, чтобы их концы легли на бока игрушки, а не внутрь
const gripAt = (i, c, near) => { const hw = toyAt(i, c).hw * .9 / clawU(c, near); for (let o = 0; o <= 1; o += .02) { const a = (1 + 35 * o) * Math.PI / 180; if (.88 * (.3 - .12 * Math.cos(a) + 1.45 * Math.sin(a)) >= hw) return o; } return 1; };
// Картинки декодируются заранее, сцена проявляется целиком, а не по кускам
const ready3 = (s, names) => { s.al = 0; const l = names.map(n => pic(G3(n))); Promise.all(l.map(i => i.decode ? i.decode().catch(() => {}) : 0)).then(() => { s.ok = true; }); };
const veil3 = (g, w, h, s, dt, c) => { if (s.ok) s.al = calm ? 1 : Math.min(1, s.al + .07 * dt); if (s.al < 1) { g.fillStyle = c; g.globalAlpha = 1 - s.al; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } };
// Неподвижная часть сцены рисуется один раз и потом копируется готовой
const layer3 = (s, key, g, w, h, f) => { const k = g.getTransform().a, id = [w, h, k, !!s.ok].join(); let c = (s.lay ||= {})[key]; if (!c || c.id3 !== id) { c = s.lay[key] = document.createElement('canvas'); c.id3 = id; c.width = Math.round(w * k); c.height = Math.round(h * k); const q = c.getContext('2d'); q.scale(k, k); f(q); } g.drawImage(c, 0, 0, w, h); };
function clawScene(g, w, h, now, dt) {
  const s = CW; if (!s) return; const c = cabAt(w, h), sel = opts.claw;
  const stand = (g, i, near) => { const p = toyAt(i, c), pu = c.s * (near ? .08 : .073), H = near ? .62 : 2.2, y = p.base - pu * .05 + H / 2 * .97 * pu; if (!near) { g.fillStyle = 'rgba(6,24,30,.45)'; g.beginPath(); g.ellipse(p.x, p.base + H * .95 * pu, pu * .72, pu * .2, 0, 0, 7); g.fill(); } mdl(g, near ? 'ps' : 'pt', p.x, y, pu); };
  layer3(s, 'back', g, w, h, g => {
  const bg = g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, Math.max(w, h) * .75); bg.addColorStop(0, '#123c48'); bg.addColorStop(1, '#07141c'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (w > c.s * 1.1) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) glow(g, rnd01[i] * w, rnd01[i + 40] * h, h * (.05 + rnd01[i + 80] * .09), ['255,120,70', '90,220,210', '255,190,90'][i % 3], .16 + .08 * Math.sin(i)); g.globalCompositeOperation = 'source-over'; }
  fillW(g, G3('cback'), c.x, c.y, c.s, c.s);
  // Шарики чуть притушены, чтобы призы читались
  { const b = g.createLinearGradient(0, c.y + c.s * .66, 0, c.y + c.s * .86); b.addColorStop(0, 'rgba(6,34,42,0)'); b.addColorStop(.35, 'rgba(6,34,42,.42)'); b.addColorStop(1, 'rgba(6,34,42,.3)'); g.fillStyle = b; g.fillRect(c.x + c.s * .06, c.y + c.s * .66, c.s * .88, c.s * .2); }
  for (const i of [3, 4, 5]) stand(g, i, 0); });
  // Подсветка выбора перетекает плавно
  CPOS.forEach((_, i) => { s.lit[i] += ((i === sel ? 1 : 0) - s.lit[i]) * Math.min(1, .16 * dt); });
  const toy = i => { const p = toyAt(i, c), l = s.lit[i], up = busy ? 0 : l * (Math.sin(now * 2.6) * .5 + .5) * c.s * .008; if (l > .02) { g.globalCompositeOperation = 'lighter'; glow(g, p.x, p.y, p.r * 2.2, '255,220,140', .6 * l); g.globalCompositeOperation = 'source-over'; } if (s.held === i || s.gone === i) return; g.fillStyle = 'rgba(60,8,14,.4)'; g.beginPath(); g.ellipse(p.x, p.base, p.hw * .62, p.r * .13, 0, 0, 7); g.fill(); toyDraw(g, i, p.x, p.y - up, p.u); };
  const tag = (i, near) => { const p = toyAt(i, c), l = s.lit[i], z = Math.max(12, c.s * .031), y = p.base + c.s * (near ? .042 : .052); g.font = `900 ${z}px Unbounded, sans-serif`; const t = '×' + dec(CLAW[i].m), tw = g.measureText(t).width + z * .9; cap3(g, p.x, y, tw, z * 1.6, blend('#0d1a20', '#ffc93c', l)); g.fillStyle = blend('#fff0e9', '#1a0b08', l); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, p.x, y + 1); };
  // Лапа на тросе качается как маятник: отстаёт на разгоне, успокаивается к спуску
  const vx = (s.x - s.px) / Math.max(.2, dt); s.px = s.x; if (!calm) { s.om += (-(vx - s.pv) * 2.6 - s.th * .016 * dt - s.om * .07 * dt); s.th = Math.max(-.11, Math.min(.11, s.th + s.om * dt)); } s.pv = vx;
  const top = c.y + c.s * .198, cx = c.x + c.s * s.x, u = clawU(c, s.z), y = c.y + c.s * s.y - top, f = Math.round((1 - s.op) * 7);
  const claw = () => {
    g.save(); g.translate(cx, top); g.rotate(s.th * (1 - smooth(Y0, Y0 + .16, s.y) * .85)); g.strokeStyle = '#b8792a'; g.lineCap = 'butt'; g.lineWidth = Math.max(2.4, c.s * .0085); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, y - u * 1.15); g.stroke(); g.strokeStyle = '#ffe2a0'; g.lineWidth *= .4; g.stroke();
    mdl(g, `k${f}b`, 0, y, u); if (s.held != null) { const t = toyAt(s.held, c); toyDraw(g, s.held, 0, y + u * HOLD, t.u); } mdl(g, `k${f}f`, 0, y, u); g.restore();
    const tw = c.s * .052, ty = top - c.s * .017, l = g.createLinearGradient(0, ty - c.s * .02, 0, ty + c.s * .03); l.addColorStop(0, '#ff6a4a'); l.addColorStop(1, '#b3180e'); g.fillStyle = 'rgba(0,20,26,.35)'; g.beginPath(); g.roundRect(cx - tw, ty - c.s * .012, tw * 2, c.s * .046, c.s * .014); g.fill(); g.fillStyle = l; g.beginPath(); g.roundRect(cx - tw, ty - c.s * .02, tw * 2, c.s * .046, c.s * .014); g.fill(); g.fillStyle = '#ffd36a'; g.beginPath(); g.roundRect(cx - tw * .8, ty + c.s * .012, tw * 1.6, c.s * .006, c.s * .003); g.fill();
  };
  for (const i of [3, 4, 5]) { toy(i); tag(i, 0); } if (s.z < .5) claw(); for (const i of [0, 1, 2]) { stand(g, i, 1); toy(i); tag(i, 1); } if (s.z >= .5) claw();
  // Блик стекла и рама
  layer3(s, 'front', g, w, h, g => {
  g.save(); g.beginPath(); g.rect(c.x + c.s * .07, c.y + c.s * .13, c.s * .86, c.s * .72); g.clip(); g.globalAlpha = .06; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(c.x + c.s * .16, c.y + c.s * .12); g.lineTo(c.x + c.s * .3, c.y + c.s * .12); g.lineTo(c.x + c.s * .12, c.y + c.s * .86); g.lineTo(c.x - c.s * .02, c.y + c.s * .86); g.fill(); g.restore();
  fillW(g, G3('cfront'), c.x, c.y, c.s, c.s);
  });
  // Приз летит из лапы к игроку
  if (s.st === 'prize') { const q = s.q, e = io(q), t = toyAt(s.gone, c), x = lerp3(cx, w / 2, e), Y = lerp3(top + y + u * HOLD, h * .45, e) - Math.sin(q * Math.PI) * h * .05, k = lerp3(1, h * .2 / t.r, e); g.fillStyle = `rgba(6,16,22,${.66 * e})`; g.fillRect(0, 0, w, h); g.save(); g.translate(x, Y); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, h * .55 * e, '255,205,110', .75); g.rotate(now * .25); g.fillStyle = `rgba(255,226,160,${.13 * e})`; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-h * .045, -h * .6 * e); g.lineTo(h * .045, -h * .6 * e); g.fill(); } g.restore(); toyDraw(g, s.gone, x, Y, t.u * k, Math.sin(now * 1.8) * .05 * e); }
  veil3(g, w, h, s, dt, '#0a222b');
}
STAGE.claw = () => { const x = CW?.x ?? .5; CW = { st: 'idle', x, px: x, pv: 0, th: 0, om: 0, y: Y0, z: 1, op: 1, held: null, gone: null, q: 0, lit: CPOS.map((_, i) => +(i === opts.claw)) }; ready3(CW, ['cback', 'cfront', 'claw']); stage(''); canvas($('#stage'), clawScene); };
SHOW.claw = async r => {
  unfin(); quick = 1; const my = gen, s = CW, i = r.opt, [tx, near] = CPOS[i], ok = () => my === gen && CW === s; if (!s) return;
  const box = $('#stage'), c = cabAt(box.clientWidth, box.clientHeight), x0 = s.x, t = toyAt(i, c), y1 = (t.y - clawU(c, near) * HOLD - c.y) / c.s, grip = gripAt(i, c, near); Object.assign(s, { st: 'move', held: null, gone: null, q: 0, y: Y0, z: near }); let tk = 0;
  await play3(500 + 1100 * Math.abs(tx - x0), p => { s.x = lerp3(x0, tx, io(p)); const k = Math.floor(p * 7); if (k !== tk) { tk = k; FX.tick(k % 3); } }); if (!ok()) return;
  await wait(160); if (!ok()) return; await play3(880, p => { s.y = lerp3(Y0, y1, io(p)); }); if (!ok()) return;
  await play3(340, p => { s.op = lerp3(1, r.got ? grip : 0, io(p)); }); if (!ok()) return; FX.click(); if (r.got) s.held = i; await wait(140); if (!ok()) return;
  await play3(960, p => { s.y = lerp3(y1, Y0, io(p)); }); if (!ok()) return;
  if (!r.got) { await play3(380, p => { s.op = io(p); }); if (ok()) s.st = 'idle'; return; }
  await wait(140); if (!ok()) return; s.held = null; s.gone = i; s.st = 'prize'; s.q = 0; FX.crack(2); await play3(760, p => { s.q = p; s.op = lerp3(grip, 1, Math.min(1, p * 2.5)); }); await wait(100);
};


// ---------- Пузырь ----------
let BB = null;
const bubR = k => .16 + .84 * (1 - Math.exp(-k * .2)) / (1 - Math.exp(-3)); // доля наибольшего размера
const lvlHTML = at => { const i0 = Math.max(0, Math.min(at, BUB.length - 5)); return `<div class="lvls" aria-hidden="true">${BUB.slice(i0, i0 + 5).map((m, j) => { const k = i0 + j; return `<span class="${k === at ? 'on' : k < at ? 'was' : ''}"><b>${k ? '×' + dec(m) : 'Старт'}</b><small>${k > at ? pct((at ? BUB[at] : RTP) / m) : k === at ? 'сейчас' : ''}</small></span>`; }).join('')}</div>`; };
const lvls = at => { const e = $('.lvls'); if (e) e.outerHTML = lvlHTML(at); };
const MOUTH = [.52, -.27], BUBY = .845, LIFT = .36, NECK = .15; // губы от центра модели, верх площадки на рендере, наклон пузыря, длина перемычки
const faceTo = (s, f) => { if (s.face !== f) { s.old = s.face; s.face = f; s.fk = 0; s.sq = .1; } };
function bubScene(g, w, h, now, dt) {
  const s = BB; if (!s) return; const k = Math.max(w / 2000, h * 1.02 / 900), pw = 2000 * k, ph = 900 * k, px = (w - pw) / 2, py = h - ph;
  layer3(s, 'back', g, w, h, g => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#062a3a'); sky.addColorStop(.5, '#14606c'); sky.addColorStop(1, '#ff9a86'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.globalAlpha = .25 + rnd01[i] * .6; g.fillStyle = i % 5 ? '#fff' : '#ffe0a0'; g.beginPath(); g.arc(rnd01[i + 90] * w, rnd01[i + 170] * h * .42, .6 + rnd01[i] * 1.2, 0, 7); g.fill(); } g.globalAlpha = 1; glow(g, w * .8, h * .16, h * .34, '255,236,200', .5); fillW(g, G3('park'), px, py, pw, ph);
  });
  // Пружины: размер, приседание мишки, смена мордочки
  const st = Math.min(3, dt * (still() ? 1 : rate())), n = Math.ceil(st), d = st / n; for (let i = 0; i < n; i++) { s.vr += ((s.to - s.r) * .034 - s.vr * .24) * d; s.r += s.vr * d; s.vq += (-s.sq * .09 - s.vq * .17) * d; s.sq += s.vq * d; } s.m += (s.mt - s.m) * Math.min(1, .3 * st); if (Math.abs(s.mt - s.m) < s.mt * .02) s.m = s.mt; s.fk = Math.min(1, s.fk + .14 * dt); if (still()) { s.r = s.to; s.vr = s.sq = s.vq = 0; s.m = s.mt; s.fk = 1; }
  const wide = Math.min(w, h * 1.9), u = h * .262, bx = w / 2 - Math.min(wide * .3, w / 2 - u * .72, pw * .19 - u * .7), foot = py + ph * BUBY + u * .02, br = calm ? 0 : Math.sin(now * 2.1) * .01, sx = 1 + s.sq + br * .5, sy = 1 - s.sq - br * .5, hop = s.st === 'out' && !calm ? Math.abs(Math.sin(s.q * Math.PI * 2)) * u * .17 * (1 - s.q) : 0;
  g.fillStyle = 'rgba(40,10,20,.34)'; g.beginPath(); g.ellipse(bx + u * .1, foot - u * .02, u * (.78 - hop / u * .5), u * .11, 0, 0, 7); g.fill();
  const by = foot - u * .97 * sy - hop, bear = (f, a) => mdl(g, f, bx, by, u, 0, a, sx, sy); if (s.fk < 1 && s.old) bear(s.old, 1); bear(s.face, s.fk < 1 && s.old ? s.fk : 1);
  // Пузырь касается только губ: от головы его отделяет перемычка
  const mx = bx + u * MOUTH[0] * sx, my = by + u * MOUTH[1] * sy, gap = u * NECK, cs = Math.cos(LIFT), sn = Math.sin(LIFT), full = Math.min(h * .325, (w - mx - 12 - gap * cs) / (1 + cs), (my - 60 - gap * sn) / (1 + sn)), R = Math.max(4, full * s.r), wb = calm ? 0 : Math.sin(now * 2.7) * .012 + s.vr * .9, q = s.q, fly = s.st === 'out' ? q * q : 0, x = mx + cs * (R + gap) + Math.sin(q * 5) * 16 * fly * 2, y = my - sn * (R + gap) - h * 1.35 * fly;
  if (s.st !== 'pop') {
    if (s.st !== 'out') { const a = R * .34, nx = mx + cs * gap * 1.25, ny = my - sn * gap * 1.25, wd = Math.min(a, u * .13), f = g.createLinearGradient(mx, my, nx, ny); f.addColorStop(0, '#ff5a94'); f.addColorStop(1, '#ff8ab4'); g.fillStyle = f; g.beginPath(); g.moveTo(mx + sn * u * .045, my + cs * u * .045); g.quadraticCurveTo(mx + cs * gap * .6, my - sn * gap * .6 + u * .03, nx + sn * wd, ny + cs * wd); g.lineTo(nx - sn * wd, ny - cs * wd); g.quadraticCurveTo(mx + cs * gap * .6, my - sn * gap * .6 - u * .03, mx - sn * u * .045, my - cs * u * .045); g.fill(); }
    g.globalCompositeOperation = 'lighter'; glow(g, x, y, R * 1.3, '255,120,170', .26); g.globalCompositeOperation = 'source-over'; mdl(g, 'bub', x, y, R, 0, 1, 1 + wb, 1 - wb);
    if (R > 26 && s.m > 1.02) { const t = '×' + dec(s.m), z = Math.min(R * .5, 62) * Math.min(1, 4.6 / t.length); g.font = `900 ${z}px Unbounded, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(130,12,66,.4)'; g.fillText(t, x, y + z * .1); g.fillStyle = '#fff'; g.fillText(t, x, y + z * .04); }
  } else {
    if (!s.bits) { s.at0 = [x, y, R]; s.bits = Array.from({ length: calm ? 0 : 26 }, (_, i) => { const a = i / 26 * 6.28 + Math.random() * .2, v = 2.5 + Math.random() * 6; return { x: x + Math.cos(a) * R * .85, y: y + Math.sin(a) * R * .85, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, r: R * (.09 + Math.random() * .12), a, s: (Math.random() - .5) * .22, k: 'sp' + i % 3 }; }); }
    for (const p of s.bits) { p.vx *= .985 ** dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .24 * dt; p.a += p.s * dt; mdl(g, p.k, p.x, p.y, p.r, p.a); }
    const [X, Y, r0] = s.at0; s.wave = (s.wave || 0) + .05 * dt; if (s.wave < 1 && !calm) { const v = s.wave; glow(g, X, Y, r0 * (1 + v * .5), '255,190,216', .5 * (1 - v)); g.strokeStyle = `rgba(255,214,230,${(1 - v) * .8})`; g.lineWidth = 6 * (1 - v) + .1; g.beginPath(); g.arc(X, Y, r0 * (1 + out3(v) * .4), 0, 7); g.stroke(); }
  }
  if (!calm) { for (let i = 0; i < 14; i++) { const t = (now * .05 + rnd01[i]) % 1; g.globalAlpha = Math.sin(t * Math.PI) * .7; g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(rnd01[i + 20] * w + Math.sin(now + i) * 14, h * (1 - t * .7), 1.6, 0, 7); g.fill(); } g.globalAlpha = 1; }
  veil3(g, w, h, s, dt, '#0e4654');
}
STAGE.bubble = r => { const at = r && !r.done ? r.at : 0, seen = BB?.ok; BB = { st: 'idle', r: bubR(at), to: bubR(at), vr: 0, sq: 0, vq: 0, m: BUB[at], mt: BUB[at], q: 0, face: 'b_blow', fk: 1 }; ready3(BB, ['park', 'bub']); if (seen) { BB.ok = true; BB.al = 1; } stage(lvlHTML(at)); canvas($('#stage'), bubScene); };
SHOW.bubble = async (r, prev, a) => {
  if (!a) { unfin(); return STAGE.bubble(r); } const my = gen, s = BB, ok = () => my === gen && BB === s; if (!s) return; const out = async () => { faceTo(s, 'b_joy'); s.st = 'out'; s.q = 0; await play3(900, p => { s.q = p; }); };
  if (a.cash) { FX.win(0); return out(); }
  const lost = r.done && !r.win; s.to = bubR(prev.at + 1); s.vq += .012; // до самого хлопка вдох выглядит одинаково
  await wait(lost ? 430 : 620); if (!ok()) return;
  if (lost) { s.st = 'pop'; faceTo(s, 'b_sad'); FX.smash(); await wait(620); return; }
  s.mt = BUB[prev.at + 1]; lvls(prev.at + 1); if (still()) { s.r = s.to; s.m = s.mt; } if (r.done) { await wait(350); if (ok()) await out(); }
};


// ---------- Каскад ----------
STAGE.cascade = r => {
  const x = r?.free?.at(-1) || r?.first, g = x ? x.steps.at(-1)?.grid || x.grid : DEMO; stage(`${bigCry}<div class="tally"></div><div class="brd"></div><div class="fs" role="status"></div>`);
  $('.brd').append(...g.map((v, i) => symEl(v, i % CAS.cols, Math.floor(i / CAS.cols)))); tally(r ? x?.base : 0, x?.mul, true);
};
  const BITS = [['#e9a26a', '#fff0d8'], ['#ffd84a', '#fff'], ['#6fe05a', '#e0ffd0'], ['#ff5a4a', '#5ab8ff'], ['#a86bff', '#f0d9ff'], ['#7ae0ff', '#ff9be8'], ['#ffb04a', '#ff5a3a'], ['#c77bff', '#ffd98a']];
  async function casSpin(r) {
    const my = gen, ok = () => my === gen && $('.brd'), C = CAS.cols, H = CAS.rows; tally(0); let base = 0;
    const old = [...document.querySelectorAll('.sy')]; await Promise.all(old.map((e, i) => mv(e, [{ transform: 'none' }, { transform: `translateY(${H * 110}%)` }], 260, { delay: (i % C) * 28, easing: 'ease-in' }))); if (!ok()) return; old.forEach(e => e.remove());
    let cells = r.grid.map((v, i) => symEl(v, i % C, Math.floor(i / C))); $('.brd').append(...cells);
    const drop = (e, from, x, n = 0) => mv(e, [{ transform: `translateY(${-from * 100}%)` }, { transform: 'translateY(4%)', offset: .82 }, { transform: 'none' }], 360 + from * 26, { delay: x * 42 + n * 16, easing: 'cubic-bezier(.45,0,.75,1)' });
    await Promise.all(cells.map((e, i) => { const x = i % C, y = Math.floor(i / C); return drop(e, H + 1, x, H - y); })); FX.click(); await wait(220);
    let g = r.grid, n = 0;
    for (const s of r.steps) {
      if (!ok()) return; const hits = cells.filter((e, i) => s.hit.includes(g[i])); $('.brd').classList.add('dim'); hits.forEach(e => e.classList.add('w')); FX.tick(n * 2); base += s.pay; await wait(480); if (!ok()) return;
      const tag = document.createElement('b'); tag.className = "cplus"; tag.innerHTML = '+' + won(s.pay); $('.brd').append(tag); tally(base); mv($('.tally'), [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], 260); FX.crack(Math.min(3, n++));
      const b = $('.brd').getBoundingClientRect(); if (rate() < 2 && !still()) hits.slice(0, 10).forEach((e, i) => { const q = e.getBoundingClientRect(); spark($('.brd'), q.left - b.left + q.width / 2, q.top - b.top + q.height / 2); fx.sparks(fx.at(e), 5, BITS[g[cells.indexOf(e)]], 150); });
      await Promise.all(hits.map(e => mv(e, [{ scale: 1.14, opacity: 1 }, { scale: 1.3, opacity: 1, offset: .3 }, { scale: 0, opacity: 0 }], 260))); if (!ok()) return; tag.remove(); $('.brd').classList.remove('dim');
      const next = [], falls = [];
      for (let x = 0; x < C; x++) { const keep = []; for (let y = 0; y < H; y++) { const e = cells[y * C + x]; s.hit.includes(g[y * C + x]) ? e.remove() : keep.push([e, y]); } const add = H - keep.length;
        for (let y = 0; y < add; y++) { const e = symEl(s.grid[y * C + x], x, y); $('.brd').append(e); next[y * C + x] = e; falls.push(drop(e, add + 1, x, add - y)); }
        keep.forEach(([e, y], k) => { const to = add + k; next[to * C + x] = e; if (to !== y) { e.style.top = to * 100 / H + '%'; falls.push(drop(e, to - y, x)); } }); }
      cells = next; g = s.grid; await Promise.all(falls); FX.click(); await wait(160);
    }
    if (!ok()) return;
    if (r.base && r.mul) { let m = 0; for (const e of cells.filter(e => +e.dataset.s < 0)) { if (!ok()) return; e.classList.add('w'); m -= +e.dataset.s; tally(r.base, m); FX.tick(8); if (!still()) { fx.bolt(fx.at($('.tally')), fx.at(e)); fx.sparks(fx.at(e), 12, ['#ffffff', '#ff9be8', '#c9a6ff'], 170); } await mv(e, [{ scale: 1 }, { scale: 1.5 }, { scale: 1.1 }], 420); } await wait(380); }
    if (ok()) tally(r.base, r.mul, true); if (ok() && r.base) mv($('.tally'), [{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], 300); await wait(r.base ? 300 : 120);
  }
SHOW.cascade = async r => {
  unfin(); quick = 1; const my = gen, ok = () => my === gen && $('.brd'), fs = t => { const e = $('.fs'); if (e) e.innerHTML = t; }; let sum = r.first?.m || 0; fs('');
  if (r.first) await casSpin(r.first); if (!ok() || !r.free) return;
  quick = 1; const b = document.createElement('div'); b.className = 'bonus-in'; b.innerHTML = `<div class="bcard">${orb(25)}<small>Бонус</small><b>${CAS.spins}</b><span>бесплатных вращений</span></div>`; $('#stage').append(b); FX.win(2); fx.party(true); await wait(1900); b.remove(); if (!ok()) return;
  const line = (n, m) => fs(`<span>Бесплатные вращения: <b>${n} из ${CAS.spins}</b></span><span>Выигрыш <b>${m ? won(m) : money(0)}</b></span>`); $('#stage').classList.add('free');
  for (const [i, x] of r.free.entries()) { if (!ok()) return; line(i + 1, sum); await casSpin(x); sum = +(sum + x.m).toFixed(2); }
  if (ok()) { line(CAS.spins, Math.min(CAS.top, sum)); await wait(500); $('#stage').classList.remove('free'); }
};

// ---------- Пульт Каскада ----------
const SPIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-3.500L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 3.500L20 15M20 20v-5h-5"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h8v8H8z"/></svg>';
let autoN = 0; const AUTO = 25; // сколько вращений осталось у автоспина
const stepOf = b => b < 100 ? 10 : 25, bigBet = () => maxBet('cascade');
const casHTML = () => `<div class="cp">
  <button class="cp-buy" data-cbuy><span class="cp-ic">${orb(25)}</span><span><b>Купить бонус</b><small></small></span></button>
  <button class="cp-ante" role="switch" data-cante><i class="sw"></i><span><b>Двойной шанс</b><small></small></span></button>
  <div class="cp-bet"><button data-cstep="-1" aria-label="Меньше ставка">−</button><label><input id="bet" inputmode="numeric" autocomplete="off" aria-label="Ставка" value="${bet}"><svg class="ic"><use href="#star"/></svg></label><button data-cstep="1" aria-label="Больше ставка">+</button></div>
  <div class="cp-pace" role="group" aria-label="Скорость"><span>Скорость</span><div>${['Обычная', 'Быстрая', 'Мгновенная'].map((t, i) => `<button data-cpace="${i}" aria-label="${t}"></button>`).join('')}</div></div>
  ${live ? '' : '<button class="cp-auto" role="switch" data-cauto><span>Автоспин</span><i class="sw"></i></button>'}
  <button class="cp-go" id="gg"></button>
</div><p class="how cp-say" role="status"></p><p class="how">${ALLG.cascade.how}</p>${casTable()}`;
casCtl = () => { if (!$('.cp')) $('#ctl').innerHTML = casHTML(); casSync(); };
casSync = () => {
  const c = $('.cp'); if (!c) return; const ok = betOk(bigBet()), b = ok ? bet : LIM.min, a = opts.cascade === 1, g = $('#gg'), sub = (s, t) => { c.querySelector(s).innerHTML = t; };
  sub('.cp-buy small', money(costOf('cascade', b, 2))); sub('.cp-ante small', `Ставка ${money(costOf('cascade', b, 1))}`); c.querySelector('.cp-ante').setAttribute('aria-checked', a); c.querySelector('.cp-auto')?.setAttribute('aria-checked', autoN > 0);
  c.querySelectorAll('[data-cpace]').forEach(e => e.setAttribute('aria-pressed', +e.dataset.cpace === (ui.pace || 0)));
  c.querySelectorAll('.cp-buy,.cp-ante,.cp-bet button,.cp-bet input').forEach(e => { e.disabled = busy || autoN > 0; }); const e = $('#bet'); if (e !== document.activeElement) e.value = bet;
  const run = autoN > 0; g.innerHTML = run ? `${STOP}<small>${autoN}</small>` : SPIN; g.disabled = run ? false : busy || !ok; g.setAttribute('aria-label', run ? 'Остановить автоспин' : `Крутить за ${costOf('cascade', b, opts.cascade)} звёзд`); g.classList.toggle('run', busy && !run);
  $('.cp-say').textContent = !ok ? `Ставка от ${LIM.min} до ${bigBet()}` : a ? 'Шанс бонуса 1 к 30 вместо 1 к 60, ставка дороже на 25%' : 'Бонус выпадает в среднем раз в 60 вращений';
};
// Автоспин: не больше 25 вращений подряд. Останавливается сам на бонусе и когда не хватает звёзд
casNext = r => {
  if (autoN < 1 || G !== 'cascade') return void (autoN = 0); autoN--; const my = gen, cost = costOf('cascade', bet, opts.cascade);
  if (r.free || S.star < cost) { if (autoN && !r.free) toast('Автоспин остановлен: не хватает звёзд'); autoN = 0; } casSync(); if (!autoN) return;
  setTimeout(() => { if (my === gen && autoN > 0 && !busy && !$('#pay').open) startGame(); else { autoN = 0; casSync(); } }, [900, 500, 450][ui.pace || 0]);
};
document.addEventListener('click', e => {
  if (G !== 'cascade') return; const t = e.target.closest('button'), d = t?.dataset; if (!t || t.disabled) return;
  if (t.id === 'gg' && autoN > 0) { autoN = 0; e.stopImmediatePropagation(); casSync(); return; }
  if (d.cpace) { ui.pace = +d.cpace; saveUi(); casSync(); }
  else if ('cauto' in d) { if (autoN > 0) { autoN = 0; casSync(); } else if (betOk(bigBet()) && S.star >= costOf('cascade', bet, opts.cascade)) { autoN = AUTO; if (busy) casSync(); else startGame(); } else toast('Для автоспина не хватает звёзд'); }
  else if (busy) return;
  else if ('cante' in d) { opts.cascade = opts.cascade ? 0 : 1; casSync(); }
  else if (d.cstep) { const s = stepOf(+d.cstep > 0 ? bet : bet - 1), n = +d.cstep > 0 ? (Math.floor(bet / s) + 1) * s : (Math.ceil(bet / s) - 1) * s; bet = Math.min(bigBet(), Math.max(LIM.min, n || LIM.min)); $('#bet').value = bet; casSync(); }
  else if ('cbuy' in d) {
    if (!betOk(bigBet())) return; const c = costOf('cascade', bet, 2);
    $('#res').innerHTML = `<div class="buyb"><div class="sh"><h2>Купить бонус</h2><button class="rb" data-ok aria-label="Закрыть"><svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg></button></div><div class="bpic">${orb(25)}</div><dl><dt>Вы получите</dt><dd>${CAS.spins} бесплатных вращений</dd><dt>Ставка каждого</dt><dd>${money(bet)}</dd><dt>В среднем возвращается</dt><dd>${Math.round(RTP * 100)}%</dd></dl><button class="go" data-cbuyok>Купить за ${money(c)}</button></div>`; $('#res').showModal(); tgBack();
  }
  else if ('cbuyok' in d) { $('#res').close(); startGame(2); }
}, true);
$('#dlg').addEventListener('close', () => { autoN = 0; });

// ---------- Кран: выбор приза ----------
toyRow = () => `<div class="toys" role="group" aria-label="Приз">${CLAW.map((x, i) => `<button data-toy="${i}" aria-pressed="${i === opts.claw}" aria-label="${x.t}, множитель ${dec(x.m)}, шанс ${pct(clawP(i))}"><img src="img/v/i-toy${i}.webp" alt=""><b>${x2(x.m)}</b><small>${pct(clawP(i))}</small></button>`).join('')}</div>`;
const setToy = i => { if (busy) return; opts.claw = i; round = null; unfin(); if (CW && (CW.gone != null || CW.st !== 'idle')) { const seen = CW.ok; STAGE.claw(); if (seen) { CW.ok = true; CW.al = 1; } } FX.click(); controls(); };
document.addEventListener('click', e => {
  if (G !== 'claw' || busy) return; const t = e.target.closest('[data-toy]'); if (t) return setToy(+t.dataset.toy); const st = e.target.closest?.('#stage'); if (!st) return;
  const b = st.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, c = cabAt(b.width, b.height), l = CLAW.map((_, i) => { const p = toyAt(i, c); return [Math.hypot(p.x - x, p.y - y) / p.r, i]; }).sort((a, z) => a[0] - z[0])[0]; if (l[0] < 1.7) setToy(l[1]);
});
const BALLS = ['toybear', 'lolpop', 'poolfloat', 'santahat', 'icecream', 'bunnymuffin', 'springbasket', 'lovecandle', 'crystalball', 'diamondring', 'jollychimp', 'hypnolollipop', 'swagbag', 'stellarrocket', 'tamagadget', 'snowglobe', 'winterwreath', 'skystilettos', 'snoopdogg', 'gingercookie', 'candycane', 'mythmask', 'whipcupcake', 'evileye'];
// ---------- Большое шоу ----------
const SPC = ['#6b2146', '#2467c9', '#e9a516', '#7a35c9', '#ff4b33'], SEG = 360 / WHEEL.length;
const gift = (c = '#ff4b33') => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="44" width="72" height="46" rx="9" fill="${c}"/><path d="M14 78h72v3q0 9-9 9H23q-9 0-9-9z" fill="#0003"/><g class="lid"><rect x="8" y="30" width="84" height="20" rx="7" fill="${c}"/><rect x="8" y="30" width="84" height="7" rx="3.500" fill="#fff4"/><path d="M50 30C22 30 24 6 38 10q9 3 12 20Q53 13 62 10c14-4 16 20-12 20z" fill="#ffc93c" stroke="#a5660c" stroke-width="2"/><rect x="43" y="30" width="14" height="20" fill="#ffc93c"/></g><rect x="43" y="50" width="14" height="40" fill="#ffc93c"/></svg>`;
const wheelSvg = (() => {
  const p = (r, a) => { const t = (a - 90) * Math.PI / 180; return `${(200 + r * Math.cos(t)).toFixed(1)} ${(200 + r * Math.sin(t)).toFixed(1)}`; };
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="wsh"><stop offset=".45" stop-color="#fff" stop-opacity=".22"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".34"/></radialGradient><linearGradient id="wgl" x2="0" y2="1"><stop stop-color="#ffe9a8"/><stop offset=".5" stop-color="#e59a1c"/><stop offset="1" stop-color="#8a4a08"/></linearGradient></defs>
  <circle cx="200" cy="200" r="197" fill="url(#wgl)"/><circle cx="200" cy="200" r="178" fill="#1a0b08"/>${WHEEL.map((s, i) => { const a = i * SEG - SEG / 2; return `<g class="sg" data-i="${i}"><path d="M200 200L${p(176, a)}A176 176 0 0 1 ${p(176, a + SEG)}Z" fill="${SPC[s]}" stroke="#ffd98a" stroke-width="1.600"/><g transform="rotate(${i * SEG} 200 200)">${SPOTS[s].m ? `<text x="200" y="66" text-anchor="middle" font-family="Unbounded" font-weight="900" font-size="${s ? 28 : 24}" fill="#fff">${SPOTS[s].m}</text>` : s === 3 ? `<svg x="182" y="32" width="36" height="36" viewBox="0 0 100 100">${gift('#ff5b8f').replace(/<\/?svg[^>]*>/g, '')}</svg>` : '<image href="img/jollychimp.webp" x="178" y="27" width="44" height="44"/>'}</g></g>`; }).join('')}
  <circle cx="200" cy="200" r="176" fill="url(#wsh)" pointer-events="none"/>${Array.from({ length: 20 }, (_, i) => { const [x, y] = p(187.5, i * SEG + SEG / 2).split(' '); return `<circle class="bl ${i % 2 ? 'b' : ''}" cx="${x}" cy="${y}" r="5.500"/>`; }).join('')}<circle cx="200" cy="200" r="74" fill="url(#wgl)"/><circle cx="200" cy="200" r="66" fill="#4a1022"/></svg>`;
})();
let turn = 0; // угол колеса сохраняется между раундами
const showHTML = () => `<i class="beam"></i><div class="whl"><div class="disc" style="rotate:${turn}deg">${wheelSvg}</div><i class="flap"></i><div class="host">${giftImg('jollychimp')}</div></div><div class="say" role="status"></div>`;
const say = h => { const e = $('.say'); if (e) { e.innerHTML = h; e.classList.toggle('on', !!h); } };
const boxesHTML = (r, live) => `<div class="bbox"><h3>${r.done ? 'Внутри было' : 'Выберите шкатулку'}</h3><div class="bxs">${[0, 1, 2].map(i => `<button data-box="${i}" class="${r.done ? 'open' : ''} ${r.box === i ? 'mine' : ''}" ${r.done || (busy && !live) ? 'disabled' : ''} aria-label="Шкатулка ${i + 1}">${gift(['#ff4b33', '#2f8fe6', '#9a4be0'][i])}<b>${r.done && r.traps ? '×' + r.traps[i] : ''}</b></button>`).join('')}</div><p>${r.done ? '' : 'Внутри ×2, ×3 и ×7. '}${r.opt.length > 1 ? `Здесь 1/${r.opt.length} ставки` : ''}</p></div>`;
// ---------- Автомат ----------
const ballPos = Array.from({ length: 17 }, (_, i) => { const row = i < 7 ? 0 : i < 13 ? 1 : 2, k = i - [0, 7, 13][row], n = [7, 6, 4][row]; return [50 + (k - (n - 1) / 2) * (row === 2 ? 14.5 : 13.6), 80 - row * 21 - Math.abs(k - (n - 1) / 2) * -0 - (row ? 0 : Math.abs(k - 3) * 3.2)]; });
const ball = (g, i = 0) => `<span class="cap c${i % 5}">${giftImg(g)}</span>`;
const paysHTML = r => { const n = (r ? r.opt : opts.loto).length || 1, p = LOTO.pay[n]; return p.map((m, k) => m ? `<span class="${r && r.hits === k ? 'hit' : ''}"><small>${k} из ${n}</small><b>×${dec(m)}</b><em>${lotoP(n, k) < .001 ? (lotoP(n, k) * 100).toFixed(3).replace('.', ',') + '%' : pct(lotoP(n, k))}</em></span>` : '').join(''); };
const lotoHTML = r => `<div class="mach2"><div class="dome">${ballPos.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--r:${(i * 47) % 360}deg;--k:${i}">${ball(BALLS[(i * 7) % 24], i)}</i>`).join('')}</div><div class="neck"></div><div class="outs">${Array.from({ length: LOTO.d }, (_, i) => `<span>${r?.out ? ball(BALLS[r.out[i]], i) : ''}</span>`).join('')}</div></div>
  <div class="pays">${paysHTML(r)}</div><div class="tix">${BALLS.map((g, i) => { const on = (r ? r.opt : opts.loto).includes(i), out = r?.out?.includes(i); return `<button data-ball="${i}" aria-pressed="${on}" class="${out ? on ? 'yes' : 'out' : ''}" aria-label="${nm(g)}">${giftImg(g)}</button>`; }).join('')}</div>`;

Object.assign(STAGE, {
  show(r) { stage(showHTML()); if (r && !r.done && r.at != null) $('#stage').insertAdjacentHTML('beforeend', boxesHTML(r)); },
  loto(r) { stage(lotoHTML(r)); },
});
Object.assign(SHOW, {
  async show(r, prev) {
    unfin(); const my = gen, ok = () => my === gen && $('.whl');
    if (prev?.at != null && !prev.done) { // шкатулка выбрана
      const b = document.querySelector(`[data-box="${r.box}"]`); if (b) { b.classList.add('shake'); await wait(620); } if (!ok()) return;
      $('.bbox').outerHTML = boxesHTML(r); FX.crack(2); const m = $('.mine'); if (m) FX.burst($('#stage'), ['#ffc93c', '#fff0e9', '#ff4b33'], 40, m.offsetLeft + m.offsetWidth / 2, m.offsetTop + 60, .7); await wait(1500); return;
    }
    quick = 1; $('.bbox')?.remove(); say(''); document.querySelectorAll('.sg.lit').forEach(e => e.classList.remove('lit')); const d = $('.disc'), f = $('.flap'); if (!d) return; $('#stage').classList.add('live');
    const from = turn % 360, jit = (rnd() - .5) * SEG * .7, to = from + 360 * 6 + ((-r.at * SEG + jit - from) % 360 + 360) % 360; turn = to % 360;
    if (!still()) { const a = pace(d.animate([{ rotate: from + 'deg' }, { rotate: to + 'deg' }], { duration: 6200, easing: 'cubic-bezier(.13,.62,.12,1)', fill: 'forwards' })); let k = 0;
      const beat = () => { if (!ok() || a.playState !== 'running') return; const p = a.effect.getComputedTiming().progress ?? 0, n = Math.floor((from + (to - from) * p) / SEG + .5); if (n !== k) { k = n; FX.click(); pace(f.animate([{ rotate: '-24deg' }, { rotate: '0deg' }], { duration: 130, easing: 'ease-out' })); } requestAnimationFrame(beat); }; requestAnimationFrame(beat);
      await a.finished.catch(() => {}); a.cancel(); }
    if (!ok()) return; d.style.rotate = turn + 'deg'; $('#stage').classList.remove('live'); const s = WHEEL[r.at], on = r.opt.includes(s); document.querySelector(`.sg[data-i="${r.at}"]`)?.classList.add('lit'); quick = 1;
    say(on ? SPOTS[s].m ? `<b>${SPOTS[s].t}</b>` : `<b>Бонус: ${SPOTS[s].t.toLowerCase()}</b>` : `<b>${SPOTS[s].t}</b><span>на это поле ставки нет</span>`); if (on) { FX.win(0); mv($('.host img'), [{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], 380, { iterations: 2 }); } await wait(on ? 900 : 700); if (!ok()) return;
    if (!on || SPOTS[s].m) return;
    if (r.claps) {
      $('#stage').insertAdjacentHTML('beforeend', `<div class="bbox clap"><h3>Удар тарелок удваивает</h3><div class="bigx">×2</div><div class="mk">${giftImg('jollychimp')}</div><div class="pips">${r.claps.map(() => '<i></i>').join('')}</div></div>`); let m = 2; await wait(700);
      for (let i = 0; i < r.claps.length; i++) { if (!ok()) return; const c = r.claps[i], e = $('.pips').children[i]; await mv($('.mk'), [{ scale: 1, rotate: '0deg' }, { scale: .92, rotate: '-5deg' }, { scale: 1.12, rotate: '5deg' }], 420); if (!ok()) return; e.className = c ? 'y' : 'n'; if (c) { m *= 2; $('.bigx').textContent = '×' + m; FX.smash(); mv($('.bigx'), [{ scale: 1.7 }, { scale: 1 }], 380); FX.burst($('#stage'), ['#ffc93c', '#fff0e9'], 26, undefined, undefined, .6); } else { e.textContent = ''; FX.tick(0); } mv($('.mk'), [{ scale: 1.12, rotate: '5deg' }, { scale: 1, rotate: '0deg' }], 240); await wait(460); }
      await wait(400);
    } else $('#stage').insertAdjacentHTML('beforeend', boxesHTML(r, true));
  },
  async loto(r) {
    unfin(); const my = gen, ok = () => my === gen && $('.mach2'); quick = 1; STAGE.loto({ ...r, out: null, hits: -1 }); $('.dome').classList.add('mix'); await wait(900); let h = 0;
    for (let i = 0; i < r.out.length; i++) {
      if (!ok()) return; const t = $('.outs').children[i], id = r.out[i]; t.innerHTML = ball(BALLS[id], i); FX.click();
      await mv(t.firstChild, [{ transform: `translate(${(2.5 - i) * 100}%,-150%) rotate(-260deg) scale(.7)` }, { transform: `translate(${(2.5 - i) * 100}%,0) rotate(-200deg) scale(1)`, offset: .4 }, { transform: 'none' }], 620); if (!ok()) return;
      const c = document.querySelector(`[data-ball="${id}"]`), y = r.opt.includes(id); c?.classList.add(y ? 'yes' : 'out'); t.classList.add('opened'); if (y) { h++; t.classList.add('good'); FX.win(0); mv(c, [{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], 340); [...$('.pays').children].forEach(e => e.classList.toggle('hit', e.querySelector('small').textContent.startsWith(h + ' '))); } else FX.tick(0); await wait(y ? 340 : 170);
    }
    $('.dome')?.classList.remove('mix'); await wait(260);
  },

});
// Выбор полей и подарков
spotRow = () => `<div class="spots" role="group" aria-label="Поля для ставки">${SPOTS.map((s, i) => `<button data-spot="${i}" aria-pressed="${opts.show.includes(i)}" aria-label="${s.m ? `Поле ${s.t}` : `${s.t}, ${i === 3 ? 'от ×2 до ×7' : 'до ×32'}`}, шанс ${s.n * 5}%" style="--c:${SPC[i]}"><b>${s.m ? s.t : i === 3 ? '×2–7' : 'до ×32'}</b><small>${s.n * 5}%</small></button>`).join('')}</div>`;
luckRow = () => `<div class="luck"><span>Случайно</span>${[1, 3, 5].map(n => `<button data-luck="${n}" aria-label="Выбрать случайно: ${n}">${n}</button>`).join('')}<button data-luck="0" ${opts.loto.length ? '' : 'disabled'}>Сброс</button></div>`;
const again = () => { round = null; STAGE[G](null); controls(); };
document.addEventListener('click', e => {
  if (!['show', 'loto'].includes(G) || busy) return; const t = e.target.closest('button'), d = t?.dataset; if (!t || t.disabled) return;
  if (d.box) return moveGame({ i: +d.box }); if (round && !round.done) return;
  if (d.spot) { const i = +d.spot; opts.show = opts.show.includes(i) ? opts.show.filter(x => x !== i) : [...opts.show, i]; FX.click(); round?.done ? again() : controls(); }
  else if (d.ball) { const i = +d.ball, had = opts.loto.includes(i); if (!had && opts.loto.length >= LOTO.max) return toast(`Можно выбрать до ${LOTO.max} подарков`); opts.loto = had ? opts.loto.filter(x => x !== i) : [...opts.loto, i]; FX.click(); again(); }
  else if (d.luck) { const a = [...Array(LOTO.n).keys()]; opts.loto = Array.from({ length: +d.luck }, () => a.splice(Math.floor(rnd() * a.length), 1)[0]); FX.click(); again(); }
});
// ---------- «Линии» ----------
// Слот 4×4: четыре барабана, золотые линии, строка итога. Правила в games.js, ход раунда в play.js.
const LNP = [...LNS.sym.map(g => `img/${g}.webp`), 'img/lolly-gold.svg'], lnName = s => nm(LNS.sym[s]);
const LNDEMO = [0, 4, 1, 5, 2, 6, 3, 0, 7, 1, 4, 2, 3, 5, 0, 1]; // поле до первого спина, без выигрышных линий
const lnAll = s => [...document.querySelectorAll(s)], lnX = m => '×' + dec(m), lnMany = n => n + (n % 10 === 1 && n !== 11 ? ' линия' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? ' линии' : ' линий');
const lnCell = s => `<span class="ln-c ${s > 3 && s < 7 ? 'ln-lux' : ''}" data-s="${s}"><img src="${LNP[s]}" alt="" decoding="sync" draggable="false"></span>`;
const lnReady = () => Promise.all(LNP.map(s => pic(s).decode().catch(() => {}))); // картинки раскодированы до первого спина
const lnRow = (l, x) => l.map((y, i) => [i * 100 + 50, y * 100 + 50]).slice(0, x);
// Линия идёт от края поля через центры своих клеток. Рисуется сдвигом двух слоёв навстречу: только transform
const lnPath = w => { const l = LNS.line[w.line - 1], p = lnRow(l, w.n), d = `M4 ${p[0][1]}L${p.map(a => a.join(' ')).join('L')}${w.n === LNS.n ? `L396 ${p.at(-1)[1]}` : ''}`; return `<i class="ln-w" data-l="${w.line}"><svg viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="lng" gradientUnits="userSpaceOnUse" x2="0" y2="400"><stop stop-color="#fff1c9"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#e3a03c"/></linearGradient></defs><path d="${d}"/><path d="${d}"/></svg></i>`; };
const lnNums = side => `<div class="ln-no" aria-hidden="true">${[0, 1, 2, 3].map(y => `<p>${LNS.line.map((l, i) => l[side] === y ? `<span data-n="${i + 1}">${i + 1}</span>` : '').join('')}</p>`).join('')}</div>`;
const lnTextOf = w => `Линия ${w.line}: ${w.n} × ${lnName(w.s)}, ${lnX(w.pay)}`;
const lnTotal = r => r.lines.length === 1 && r.m === r.lines[0].pay ? lnTextOf(r.lines[0]) : `${lnMany(r.lines.length)}, ${r.lines.reduce((a, w) => a + w.pay, 0) > LNS.top ? 'предел ' : ''}${lnX(r.m)}`;
const lnSay = (t, sum = null, cls = '') => { const e = $('.ln-say'); if (e) { e.className = 'ln-say ' + cls; e.innerHTML = `<span>${t}</span>${sum == null ? '' : `<span class="sr">, выигрыш ${sum}</span><b aria-hidden="true">${money(sum)}</b>`}`; } };
let lnLast = null; // прошлый спин, пока открыто приложение
let lnT = 0; // очередь перебора линий после раунда

STAGE.lines = () => {
  clearTimeout(lnT); lnReady(); const was = lnLast, g = was?.grid || LNDEMO; // на поле остаётся прошлый спин
  stage(`<div class="ln-box"><i class="ln-glow"></i>${lnNums(0)}<div class="ln-fr"><div class="ln-in"><div class="ln-bed">${'<i></i>'.repeat(16)}</div><div class="ln-reels">${[0, 1, 2, 3].map(x => `<div class="ln-col"><div class="ln-st">${[0, 1, 2, 3].map(y => lnCell(g[y * 4 + x])).join('')}</div></div>`).join('')}</div><i class="ln-sh"></i><div class="ln-ov"></div></div></div>${lnNums(3)}</div><div class="ln-say" role="status" aria-atomic="true"></div>`);
  lnSay(was?.win ? `Прошлый спин: ${lnX(was.m)}` : 'Три или четыре подряд слева направо');
};
// Клетка выигравшей линии на экране: столбец x, ряд y
const lnAt = (x, y) => $('.ln-reels')?.children[x]?.firstChild.children[y];
// Показать линии ws: их подарки ярче, остальные тускнеют
function lnShow(ws, draw = true) {
  const box = $('.ln-fr'); if (!box) return; lnAll('.ln-c.on').forEach(e => e.classList.remove('on')); lnAll('.ln-x2').forEach(e => e.remove());
  for (const w of ws) { const l = LNS.line[w.line - 1]; let two = w.wild; for (let x = 0; x < w.n; x++) { const e = lnAt(x, l[x]); e.classList.add('on'); if (two && +e.dataset.s === LNS.wild) { two = false; if (!e.querySelector('.ln-x2')) e.insertAdjacentHTML('beforeend', '<b class="ln-x2">×2</b>'); } } }
  box.classList.toggle('dim', ws.length > 0); $('.ln-ov').innerHTML = ws.map(lnPath).join(''); lnAll('.ln-no span').forEach(e => e.classList.toggle('on', ws.some(w => w.line === +e.dataset.n)));
  if (draw) lnAll('.ln-w').forEach(e => { mv(e, [{ transform: 'translateX(-100%)' }, { transform: 'none' }], 460, { easing: 'ease-in-out' }); mv(e.firstChild, [{ transform: 'translateX(100%)' }, { transform: 'none' }], 460, { easing: 'ease-in-out' }); });
}
const lnClear = () => { clearTimeout(lnT); lnShow([]); $('.ln-big')?.remove(); $('.ln-box')?.classList.remove('lit'); lnSay(''); };
const lnHold = ms => mv($('.ln-ov'), [{ opacity: 1 }, { opacity: 1 }], ms); // пауза, которую ускоряют нажатие и скорость пульта

// ---------- Барабаны ----------
// Скорость у всех одна: разгон, ровный ход, остановка с лёгкой пружиной. Каждый следующий едет на две клетки, то есть на 250 мс, дольше
const LNV = { v: 2 / 250, up: 240, k: 11, w: .022, g: .0145, tail: 320 };
const lnStop = i => (LNV.k + i * 2) / LNV.v + LNV.up / 2; // когда барабан i пришёл на место, мс
const lnPos = (t, i) => { const { v, up, w, g } = LNV, T = lnStop(i); return t < up ? v * t * t / up / 2 : t < T ? v * (t - up / 2) : LNV.k + i * 2 + v / w * Math.exp(-g * (t - T)) * Math.sin(w * (t - T)); };
function lnSpin(strip, grid, x) {
  const n = LNV.k + x * 2, T = lnStop(x), all = T + LNV.tail, old = [...strip.children].map(e => +e.dataset.s);
  // сверху вниз: запас для пружины, итог, лента по тем же весам, прошлое поле
  strip.innerHTML = [lnOne(rnd), ...[0, 1, 2, 3].map(y => grid[y * 4 + x]), ...Array.from({ length: n - 4 }, () => lnOne(rnd)), ...old].map(lnCell).join('');
  const ts = [0, .25, .5, .75, 1].map(p => p * LNV.up).concat(Array.from({ length: 17 }, (_, j) => T + j / 16 * LNV.tail));
  return pace(strip.animate(ts.map(t => ({ offset: t / all, transform: `translateY(${((t === all ? n : lnPos(t, x)) - n - 1) * 25}%)` })), { duration: all, fill: 'both' }));
}
const lnSet = (strip, grid, x) => { strip.innerHTML = [0, 1, 2, 3].map(y => lnCell(grid[y * 4 + x])).join(''); };

SHOW.lines = async r => {
  lnLast = r;
  const my = gen, ok = () => my === gen && $('.ln-fr'); quick = 1; lnClear(); await lnReady(); if (!ok()) return;
  const strips = lnAll('.ln-st');
  if (still()) strips.forEach((e, x) => lnSet(e, r.grid, x));
  else {
    const run = strips.map((e, x) => lnSpin(e, r.grid, x)); let n = 0;
    (function beat() { if (!ok() || n > 3) return; while (n < 4 && (run[n].playState === 'finished' || run[n].currentTime >= lnStop(n))) { FX.click(); n++; } requestAnimationFrame(beat); })();
    await Promise.all(run.map(a => a.finished.catch(() => {}))); if (!ok()) return;
    strips.forEach((e, x) => { const c = [...e.children]; c.forEach((k, i) => (i < 1 || i > 4) && k.remove()); run[x].cancel(); }); // остаются те же четыре картинки, без мигания
  }
  if (!r.lines.length) return;
  if (r.lines.length > 3 || still()) { lnShow(r.lines); FX.tick(4); lnSay(lnTotal(r)); await lnHold(1000); return; }
  for (const [i, w] of r.lines.entries()) { if (!ok()) return; lnShow([w]); FX.tick(i * 2); lnSay(lnTextOf(w)); await lnHold(r.lines.length > 1 ? 1050 : 850); }
};

// ---------- Итог ----------
// Меньше ставки: спокойный счёт. От ×1 свет и звук, от ×10 короткие частицы, от ×50 крупная сумма
{
  lnFin = r => {
    const my = gen, live = () => my === gen && round === r && $('.ln-fr');
    if (!r.win) { lnSay('В этот раз без линий'); FX.lose(); return; }
    if (r.lines.length > 1) lnShow(r.lines, r.lines.length < 4); const won = r.win >= r.bet; lnSay(lnTotal(r), r.win, won ? 'won' : ''); lnCount($('.ln-say b'), r.win);
    if (!won) { FX.tick(0); } else { $('.ln-box').classList.add('lit'); FX.win(r.m >= 10 ? 3 : r.m >= 3 ? 1 : 0); }
    if (r.m >= 10) { const s = $('#stage'), f = $('.ln-fr'); FX.burst(s, ['#ffc93c', '#fff0e9', '#ff4b33'], 44, s.clientWidth / 2, f.offsetParent === s ? f.offsetTop + f.offsetHeight / 2 : s.clientHeight * .45, .6); }
    let pause = 1700;
    if (r.m >= 50) { pause = 3400; const e = document.createElement('div'); e.className = 'ln-big'; e.innerHTML = `<b>${lnX(r.m)}</b><span>${money(r.win)}</span>`; $('.ln-in').append(e); setTimeout(() => e.classList.add('out'), 2600); }
    if (r.lines.length < 4 || calm) return;
    // Перебор: каждая линия по очереди, потом снова все. Два круга, дальше поле стоит спокойно
    let i = 0; const seq = [...r.lines, null, ...r.lines, null], step = () => { if (!live()) return; const w = seq[i++]; if (w) { lnShow([w]); lnSay(lnTextOf(w), winOf(r.bet, w.pay)); } else { lnShow(r.lines, false); lnSay(lnTotal(r), r.win, won ? 'won' : ''); } if (i < seq.length) lnT = setTimeout(step, w ? 1500 : 2400); };
    lnT = setTimeout(step, pause);
  };
}
// Сумма досчитывает меньше чем за секунду
function lnCount(e, to) {
  if (!e || still()) return; const t0 = performance.now(), ms = 900 / rate(), put1 = n => { e.innerHTML = money(n); };
  (function f(t) { if (!e.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / ms)); put1(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(f); })(t0);
}

// ---------- Таблица выплат и схема линий ----------
const lnMini = (l, i) => `<li><svg viewBox="0 0 48 48" role="img" aria-label="Линия ${i + 1}">${Array.from({ length: 16 }, (_, k) => `<rect x="${k % 4 * 12 + 1}" y="${Math.floor(k / 4) * 12 + 1}" width="10" height="10" rx="3" class="${l[k % 4] === Math.floor(k / 4) ? 'on' : ''}"/>`).join('')}<path d="M${l.map((y, x) => `${x * 12 + 6} ${y * 12 + 6}`).join('L')}"/></svg><b>${i + 1}</b></li>`;
lnInfo = () => `<details class="tbl"><summary>Таблица выплат</summary><div class="ln-pays"><span></span><b>3 подряд</b><b>4 подряд</b><b>Шанс в клетке</b>${LNS.sym.map((g, s) => [g, s]).reverse().map(([g, s]) => `<img src="${LNP[s]}" alt="${nm(g)}">${LNS.pay[s].map(p => `<span>${lnX(p)}</span>`).join('')}<small>${LNS.w[s]}%</small>`).join('')}</div><p class="ln-wild"><img src="${LNP[7]}" alt=""><span>Леденец UPSOS заменяет любой подарок, линия с ним платит вдвое. Четыре леденца считаются как ${lnName(6)}. Шанс в клетке ${LNS.w[7]}%.</span></p><p>Выплаты указаны в долях всей ставки. Выигрыши линий складываются, предел за спин ×${LNS.top}.</p></details>
<details class="tbl"><summary>Схема 10 линий</summary><ol class="ln-map">${LNS.line.map(lnMini).join('')}</ol><p>Подарки считаются подряд, начиная с левого столбца.</p></details>`;

// Нажатие на поле ускоряет показ. Вышли посреди спина: показ заканчивается сразу, раунд уже сохранён
document.addEventListener('pointerdown', e => { if (busy && G === 'lines' && e.target.closest('#stage')) { quick = 3; $('#stage').getAnimations({ subtree: true }).forEach(a => a.updatePlaybackRate?.(3)); } });
$('#dlg').addEventListener('close', () => { clearTimeout(lnT); const s = $('#stage'); if (s?.querySelector('.ln-fr')) setTimeout(() => s.getAnimations({ subtree: true }).forEach(a => a.cancel())); });
// Звуки итога
gameEnd = r => { if (r.win > r.cost) FX.win(r.m >= 5 ? 3 : 1); else if (!r.win) FX.lose(); };
})();
