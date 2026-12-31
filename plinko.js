// Экран Plinko. Правила и исход в games.js: здесь только показ уже решённых бросков.
const pkMix = (h, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k + to * (1 - k)).toString(16).padStart(2, '0')).join('');
const pkPics = {}, pkPic = src => pkPics[src] ||= Object.assign(new Image(), { src }), pkOk = i => i.complete && i.naturalWidth;
const pkPut = (e, h) => { if (!e || e.innerHTML0 === h) return; e.innerHTML = e.innerHTML0 = h; return true; };
const pkDec = (n, d = 2) => (+n.toFixed(d)).toLocaleString('ru-RU'), pkPct = p => (p * 100 >= 10 ? (p * 100).toFixed(0) : p * 100 >= 1 ? (p * 100).toFixed(1) : (p * 100).toFixed(2)).replace('.', ',') + '%', pkTop = m => x2(m >= 100 ? Math.floor(m) : m);
const PKPACE = [['Обычная', .6], ['Быстрая', 1], ['Сразу', 0]], pkStill = () => calm || pkS.speed === 2, pkRate = () => PKPACE[pkS.speed]?.[1] || PKPACE[0][1];
let pkWay = 0; // выигрыш шаров, которые ещё летят: он уже на счету, но на экране пока не показан
const pkPurse = () => S.star - pkWay;
const pkBetOk = max => Number.isInteger(bet) && bet >= LIM.min && bet <= max && bet % PK.step === 0, pkClamp = n => Math.max(LIM.min, Math.floor(Math.min(maxBet('plinko'), n) / PK.step) * PK.step);
// Звук: все голоса идут через один ограничитель, поэтому залп шаров не хрипит
const pkFX = (() => {
  let ac, bus; const on = () => ui.sound && (ac ||= new (window.AudioContext || window.webkitAudioContext)());
  const out = () => { if (!bus) { const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12; bus = ac.createGain(); bus.gain.value = .8; bus.connect(lim).connect(ac.destination); } return bus; };
  function tone(f, at = 0, len = .12, type = 'triangle', vol = .12, to = f) { if (!on()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out()); o.start(t); o.stop(t + len); }
  return { tone, wake: () => on() && ac.resume?.(), click: () => tone(1500, 0, .022, 'sine', .035, 900), win: n => [523, 659, 784, 1047, 1319, 1568].slice(0, 3 + n).forEach((f, i) => tone(f, i * .07, .34, 'triangle', .12)) };
})();
// Модуль ничего не знает о деньгах и правилах: ему дают поле (pkGeo), тему и положение шаров.
const PKTH = [{ a: '#7c1f1c', b: '#1d0708', ball: 'ff4b33', peg: ['#fff3cf', '#e9b352', '#7a4a12'], art: 'r-near', tint: '#c2352a', lamp: '#ffe3b0', cup: [['#ff8a66', '#d8210f', '#fff'], ['#f26a45', '#a92a14', '#fff'], ['#ffdc8a', '#d08d1f', '#2a1205'], ['#fff6ea', '#e9c9a4', '#7a1409']] }];
// Леденец, нарисованный кодом: шесть закрученных полос
function pkSwirl(g, c, r, [a, b]) {
  g.save(); g.translate(c, c); g.fillStyle = b; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.clip(); g.fillStyle = a; const e = Math.PI / 6;
  for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .42, -r * .52, r, 0); g.arc(0, 0, r, 0, e); g.quadraticCurveTo(r * .62 * Math.cos(e - .55), r * .62 * Math.sin(e - .55), 0, 0); g.fill(); g.restore(); }
  g.fillStyle = pkRad(g, -r * .2, -r * .3, r * 1.3, [[.5, '#0000'], [1, '#0007']]); g.fillRect(-r, -r, r * 2, r * 2); g.restore();
}
const PKV = { W: 0, H: 0, u: 0, ox: 0, oy: 0, k: 1, geo: null, c: null, th: null, cv: [], g: null, balls: null, glow: null, cups: [] }; // текущий вид поля
const pkX = x => PKV.ox + x * PKV.u, pkY = y => PKV.oy + y * PKV.u;
const pkSheet = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * PKV.k)); c.height = Math.max(1, Math.ceil(h * PKV.k)); const g = c.getContext('2d'); g.scale(PKV.k, PKV.k); f(g); c.w = c.width / PKV.k; c.h = c.height / PKV.k; return c; };
const pkRad = (g, x, y, r, stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([a, c]) => q.addColorStop(a, c)); return q; }, pkLin = (g, y0, y1, stops) => { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([a, c]) => q.addColorStop(a, c)); return q; };
const pkPath = (g, rail) => { g.beginPath(); rail.q.forEach(([x, y], i) => i ? g.lineTo(pkX(x), pkY(y)) : g.moveTo(pkX(x), pkY(y))); };
const pkFont = px => `700 ${px}px Onest,sans-serif`;

// Подогнать поле под размер рамки и нарисовать постоянные слои. Зовётся при смене размера, темы или настроек
function pkFit(box, c, th) {
  const V = PKV, o = pkGeo(c), { clientWidth: W, clientHeight: H } = box.firstElementChild; if (!W || !H) return false; V.W = W; V.H = H; V.k = Math.min(2, devicePixelRatio || 1); V.geo = o; V.c = c; V.th = th;
  V.u = Math.min((W - 6) / (2 * o.half), (H - 8) / (o.bottom - o.top)); V.ox = W / 2; V.oy = (H - (o.bottom - o.top) * V.u) / 2 - o.top * V.u;
  V.cv = [...box.querySelectorAll('canvas:not(.pk-old)')]; for (const e of V.cv) { e.width = Math.round(W * V.k); e.height = Math.round(H * V.k); } V.g = V.cv[1].getContext('2d');
  pkSprites(); const [b, , f] = V.cv.map(e => { const g = e.getContext('2d'); g.setTransform(V.k, 0, 0, V.k, 0, 0); return g; }); pkBoard(b); pkGlass(f); return true;
}
// Заготовки: шар, гвоздик, свечение, лунки. В кадре они только копируются
function pkSprites() {
  const V = PKV, r = PKF.ball * V.u, s = r * 2 + 4, im = V.th.ball && pkPic(`img/c/${V.th.ball}.webp`);
  V.balls = pkSheet(s, s, g => { g.fillStyle = pkRad(g, s / 2, s / 2, s / 2, [[.7, '#0007'], [1, '#0000']]); g.fillRect(0, 0, s, s); if (im && pkOk(im)) { g.imageSmoothingQuality = 'high'; g.drawImage(im, 2, 2, r * 2, r * 2); } else pkSwirl(g, s / 2, r, V.th.sw || ['#ff4b33', '#fff0e9']); if (V.th.rim) { g.strokeStyle = V.th.rim; g.lineWidth = Math.max(1, r * .14); g.beginPath(); g.arc(s / 2, s / 2, r - g.lineWidth / 2, 0, 7); g.stroke(); } });
  V.shine = pkSheet(s, s, g => { g.fillStyle = pkRad(g, s / 2 - r * .34, s / 2 - r * .42, r * .62, [[0, '#fffd'], [.5, '#fff4'], [1, '#fff0']]); g.beginPath(); g.arc(s / 2, s / 2, r, 0, 7); g.fill(); });
  const q = V.u * 1.1; V.glow = pkSheet(q * 2, q * 2, g => { g.fillStyle = pkRad(g, q, q, q, [[0, '#ffe9b8'], [.18, '#ffd27acc'], [.5, '#ffb04a44'], [1, '#ffb04a00']]); g.fillRect(0, 0, q * 2, q * 2); });
  V.cups = V.c.pay.map((p, j) => pkCup(p, V.c.lift.includes(j)));
}
// Лунка: стаканчик с множителем. Цвет зависит только от выплаты
function pkCup(p, up) {
  const V = PKV, w = V.u, h = V.geo.deep * V.u, m = p / 10, [a, b, t] = up ? V.th.cup[3] : m >= 10 ? V.th.cup[0] : m >= 2 ? V.th.cup[1] : m >= 1 ? V.th.cup[2] : [pkMix(V.th.a, 255, .72), pkMix(V.th.a, 0, .78), '#fff0e9'];
  return pkSheet(w, h, g => {
    const x0 = 1, x1 = w - 1, n = w * (w < 25 ? .03 : .07), R = Math.min(6, w * .2); g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.lineTo(x1 - n, h - R); g.quadraticCurveTo(x1 - n, h, x1 - n - R, h); g.lineTo(x0 + n + R, h); g.quadraticCurveTo(x0 + n, h, x0 + n, h - R); g.closePath(); g.fillStyle = pkLin(g, 0, h, [[0, a], [.2, a], [1, b]]); g.fill();
    g.save(); g.clip(); g.fillStyle = '#0005'; g.fillRect(0, 0, w, Math.max(2, h * .1)); g.fillStyle = '#ffffff38'; g.fillRect(x0 + n + 1.5, h * .18, Math.max(1.2, w * .06), h * .62); g.restore();
    const px = Math.max(13, Math.min(19, w * .44)); g.font = pkFont(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = t;
    if (up && h > 38) { const s = 6; g.beginPath(); g.moveTo(w / 2 - s, h * .36); g.lineTo(w / 2, h * .36 - s); g.lineTo(w / 2 + s, h * .36); g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#d8210f'; g.stroke(); g.fillText('×' + PK.up, w / 2, h * .66, w - 2); } else g.fillText(up ? '×' + PK.up : String(m).replace('.', ','), w / 2, h * .56, w - 2);
  });
}
// Постоянный слой: мир темы, свет, труба, гвоздики
function pkBoard(g) {
  const { W, H, u, geo: o, th, c } = PKV, im = th.art && pkPic(`img/v/${th.art}.webp`); g.clearRect(0, 0, W, H); g.fillStyle = pkRad(g, W / 2, H * .16, Math.max(W, H) * .86, [[0, th.a], [.55, pkMix(th.a, 0, .5)], [1, th.b]]); g.fillRect(0, 0, W, H);
  if (th.line) { g.strokeStyle = th.line; g.lineWidth = 1; const cy = pkY(PKF.start); for (let q = u * 3; q < H * 1.3; q += u * .9) { g.beginPath(); g.arc(W / 2, cy, q, .25, Math.PI - .25); g.stroke(); } } // тонкие дуги вместо картинки
  if (im && pkOk(im)) { // картинка из Ракеты, Пузыря и Гонки, приглушена до цвета темы
    const s = Math.max(W / im.naturalWidth, H * .62 / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, L = pkSheet(W, h, q => { q.imageSmoothingQuality = 'high'; q.drawImage(im, (W - w) / 2, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .72; q.fillStyle = th.tint; q.fillRect(0, 0, W, h); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.fillStyle = pkLin(q, 0, h, [[0, '#000'], [.55, '#000c'], [1, '#0000']]); q.fillRect(0, 0, W, h); }); g.globalAlpha = .3; g.drawImage(L, 0, H - h * .98, W, h); g.globalAlpha = 1;
  }
  g.fillStyle = pkLin(g, 0, H, [[0, '#0000'], [.6, '#0000'], [1, '#0009']]); g.fillRect(0, 0, W, H); g.fillStyle = pkRad(g, W / 2, pkY(-1.4), u * 5, [[0, th.lamp + '3a'], [1, th.lamp + '00']]); g.fillRect(0, 0, W, H);
  if (o.lift) for (const [col, w] of [['#0007', .76], [pkMix(th.a, 255, .5), .66], [pkMix(th.a, 0, .42), .57]]) for (const j of c.lift) { pkPath(g, o.rails[j]); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = u * w; g.stroke(); }
  const r = PKF.peg * u, R = Math.max(r, 2.2); for (let i = 0; i < o.n; i++) for (let p = 0; p < i + 3; p++) {
    const x = pkX(o.pegX(i, p)), y = pkY(i * PKF.h), two = c.split.some(s => s[0] === i && s[1] + 1 === p); g.fillStyle = '#0006'; g.beginPath(); g.ellipse(x + r * .5, y + r * .9, R * 1.05, R * .95, 0, 0, 7); g.fill();
    if (two) { g.fillStyle = pkRad(g, x, y, u * .52, [[0, '#ffcf6acc'], [.45, '#ff9a3c55'], [1, '#ff9a3c00']]); g.fillRect(x - u, y - u, u * 2, u * 2); }
    const [a, b, d] = two ? ['#fff', '#ff6a4a', '#a3150a'] : th.peg; g.fillStyle = pkRad(g, x - R * .35, y - R * .4, R * 1.5, [[0, a], [.42, b], [1, d]]); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    if (two) { const w = u * .2, z = u * .17; g.strokeStyle = '#ffe9b8'; g.lineWidth = Math.max(1.4, u * .055); g.lineCap = g.lineJoin = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * w * 1.1, y + z * .9); g.lineTo(x + s * w * 1.9, y + z * 1.9); g.moveTo(x + s * w * 1.9, y + z * .9); g.lineTo(x + s * w * 1.9, y + z * 1.9); g.lineTo(x + s * w * 1.05, y + z * 1.9); g.stroke(); } } // стрелки: отсюда выйдут два шара
  }
}
// Верхний слой: воронка и блик трубы. Шары проходят под ним
function pkGlass(g) {
  const { W, H, u, geo: o, c } = PKV, x = pkX(0), y = pkY(PKF.start - .5), w = u * .62, h = u * .86; g.clearRect(0, 0, W, H);
  if (o.lift) for (const j of c.lift) { g.save(); g.translate(-u * .13, -u * .06); pkPath(g, o.rails[j]); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#ffffff30'; g.lineWidth = u * .09; g.stroke(); g.restore(); }
  g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.lineTo(x + w * .58, y + h); g.lineTo(x - w * .58, y + h); g.closePath(); g.lineJoin = 'round'; g.fillStyle = pkLin(g, y, y + h, [[0, '#ffe9bb'], [.35, '#c48d3e'], [.7, '#7a4d1c'], [1, '#d9a95a']]); g.fill(); g.strokeStyle = '#3b2009'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#ff4b33'; g.fillRect(x - w * .8, y + h * .36, w * 1.6, h * .24); g.fillStyle = '#fff0e9'; for (let i = 0; i < 3; i++) { g.beginPath(); const q = x - w * .62 + i * w * .5; g.moveTo(q, y + h * .36); g.lineTo(q + w * .22, y + h * .36); g.lineTo(q + w * .1, y + h * .6); g.lineTo(q - w * .12, y + h * .6); g.fill(); }
  g.fillStyle = '#ffffff55'; g.fillRect(x - w * .95, y, w * 1.9, Math.max(1, u * .06));
}

// ---------- Живой слой ----------
// Вспышки гвоздиков, нажатие лунок и искры лежат в готовых массивах: в кадре память не выделяется
const PKN = 220, pkLit = new Float32Array(15 * 13), pkDip = new Float32Array(13), pkSpark = { x: new Float32Array(PKN), y: new Float32Array(PKN), vx: new Float32Array(PKN), vy: new Float32Array(PKN), r: new Float32Array(PKN), life: new Float32Array(PKN), c: new Uint8Array(PKN), at: 0 }, PKCOL = ['#ffd27a', '#fff0e9', '#ff6a4a'];
const pkPop = { m: '', x: 0, life: 0 }; // крупный множитель над лункой
function pkBurst(x, y, n, v) { const p = pkSpark; for (let q = 0; q < n; q++) { const i = p.at = (p.at + 1) % PKN, a = Math.random() * 6.283, s = v * (.35 + Math.random() * .65); p.x[i] = x; p.y[i] = y; p.vx[i] = Math.cos(a) * s; p.vy[i] = Math.sin(a) * s - v * .5; p.r[i] = .05 + Math.random() * .07; p.life[i] = .75 + Math.random() * .25; p.c[i] = q % 3; } }
const pkQuiet = () => { pkLit.fill(0); pkDip.fill(0); pkSpark.life.fill(0); pkPop.life = 0; };
// Кадр. dt: настоящие секунды с прошлого кадра. each(рисовать): перебор шаров. Возвращает, осталось ли что-то живое кроме шаров
function pkFrame(dt, each) {
  const V = PKV, g = V.g, o = V.geo, u = V.u; let busy1 = false; g.setTransform(V.k, 0, 0, V.k, 0, 0); g.clearRect(0, 0, V.W, V.H);
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < o.n; i++) for (let p = 0; p < i + 3; p++) { const q = pkLit[i * 15 + p]; if (q <= 0) continue; busy1 = true; pkLit[i * 15 + p] = q - dt * 3.6; g.globalAlpha = q * q; g.drawImage(V.glow, pkX(o.pegX(i, p)) - V.glow.w * .36, pkY(i * PKF.h) - V.glow.h * .36, V.glow.w * .72, V.glow.h * .72); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  each(g);
  for (let j = 0; j < V.cups.length; j++) { const s = V.cups[j], q = pkDip[j], x = pkX(o.pocketX(j)), y = pkY(o.pocket) + (q > 0 ? Math.sin(q * 3.14) * u * .16 : 0); if (q > 0) { busy1 = true; pkDip[j] = Math.max(0, q - dt * 4); g.globalAlpha = q * .9; g.globalCompositeOperation = 'lighter'; g.drawImage(V.glow, x - V.glow.w / 2, y - V.glow.h * .45, V.glow.w, V.glow.h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } g.drawImage(s, x - s.w / 2, y, s.w, s.h); }
  const p = pkSpark; for (let i = 0; i < PKN; i++) { if (p.life[i] <= 0) continue; busy1 = true; p.life[i] -= dt * 1.7; p.vy[i] += dt * 26; p.x[i] += p.vx[i] * dt; p.y[i] += p.vy[i] * dt; if (p.life[i] <= 0) continue; g.globalAlpha = Math.min(1, p.life[i] * 1.6); g.fillStyle = PKCOL[p.c[i]]; g.beginPath(); g.arc(pkX(p.x[i]), pkY(p.y[i]), Math.max(1, p.r[i] * u), 0, 6.283); g.fill(); } g.globalAlpha = 1;
  if (pkPop.life > 0) { busy1 = true; pkPop.life -= dt * .9; const z = pkPop.life, k = Math.min(1, (1 - z) * 7), px = Math.min(44, Math.max(26, u * 1.5)); g.globalAlpha = Math.max(0, Math.min(1, z * 3)); g.font = `900 ${px * (.7 + .3 * k)}px Unbounded,Onest,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(pkPop.m).width / 2 + 6, x = Math.min(V.W - w, Math.max(w, pkX(pkPop.x))), y = pkY(o.last - .4) - (1 - z) * u * .8; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#1a0b08d9'; g.strokeText(pkPop.m, x, y); g.fillStyle = '#ffd98a'; g.fillText(pkPop.m, x, y); g.globalAlpha = 1; }
  return busy1;
}
// Один шар: size меньше единицы у только что разделившихся, alpha гаснет в лунке, mul: накопленный подъёмом множитель
function pkBall(g, x, y, a, size, alpha, mul) {
  const V = PKV, s = V.balls, w = s.w * size, X = pkX(x), Y = pkY(y); g.globalAlpha = alpha; if (mul > 1) { g.globalCompositeOperation = 'lighter'; g.drawImage(V.glow, X - V.glow.w * .4, Y - V.glow.h * .4, V.glow.w * .8, V.glow.h * .8); g.globalCompositeOperation = 'source-over'; }
  const c = Math.cos(a) * V.k, d = Math.sin(a) * V.k; g.setTransform(c, d, -d, c, X * V.k, Y * V.k); g.drawImage(s, -w / 2, -w / 2, w, w); g.setTransform(V.k, 0, 0, V.k, 0, 0); g.drawImage(V.shine, X - w / 2, Y - w / 2, w, w); g.globalAlpha = 1;
}
const PKMUL = { 2: '×2', 4: '×4', 8: '×8' };
function pkTag(g, x, y, mul) { const V = PKV; g.font = pkFont(13); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = '#1a0b08'; const X = pkX(x) + PKF.ball * V.u + 3, Y = pkY(y) - 6; g.strokeText(PKMUL[mul], X, Y); g.fillStyle = '#ffd98a'; g.fillText(PKMUL[mul], X, Y); }

// Единица длины: расстояние между гвоздиками. Начало координат: средний гвоздик верхнего ряда, y растёт вниз. Время в секундах показа.
// Между ударами шар летит по параболе с одним и тем же ускорением. Удар допустим, только если его даёт трение не больше mu
// и упругость не больше e, то есть шар не получает лишней скорости. Так путь совпадает с исходом и остаётся похожим на настоящий.
// Положение считается формулой от времени, поэтому от частоты кадров и от скорости показа путь не зависит.
const PKF = { h: .8, ball: .25, peg: .1, g: 92, mu: .5, e: .82, gap: .003, start: -1.35, rail: 21 }, PKD = PKF.ball + PKF.peg;

// ---------- Размеры поля ----------
const pkGeos = new Map();
function pkGeo(c) {
  if (pkGeos.has(c)) return pkGeos.get(c);
  const n = c.n, lift = c.lift.length > 0, last = (n - 1) * PKF.h, pocket = last + .64, side = n / 2 + 1.04;
  const o = { n, last, pocket, deep: 1.02, lift, half: lift ? side + .38 : n / 2 + .72, top: lift ? -2.38 : -1.85, bottom: pocket + (lift ? 1.72 : 1.1), rails: {} };
  o.pegX = (i, p) => p - (i + 2) / 2; o.pocketX = j => j - n / 2;
  // Труба подъёма: под лунками вбок, вдоль края поля вверх и в воронку. Углы скруглены
  if (lift) for (const j of c.lift) { const s = j < n / 2 ? -1 : 1, x = o.pocketX(j); o.rails[j] = pkRail([[x, pocket + .42], [x, pocket + 1.38], [s * side, pocket + 1.38], [s * side, last + .1], [s * 1.02, -1.42], [s * .62, -2.02], [0, -2.02], [0, PKF.start]]); }
  pkGeos.set(c, o); return o;
}
function pkRail(pts) {
  const q = [pts[0]], r = .42; for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], u = Math.hypot(a[0] - b[0], a[1] - b[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, u / 2), m = Math.min(r, v / 2), A = [b[0] + (a[0] - b[0]) * k / u, b[1] + (a[1] - b[1]) * k / u], C = [b[0] + (c[0] - b[0]) * m / v, b[1] + (c[1] - b[1]) * m / v]; for (let s = 0; s <= 8; s++) { const t = s / 8; q.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * b[0] + t * t * C[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * b[1] + t * t * C[1]]); } } q.push(pts.at(-1));
  const at = [0]; for (let i = 1; i < q.length; i++) at.push(at[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, at, len: at.at(-1) };
}

// ---------- Построение полёта ----------
// Летит ли шар от точки до точки за время T, не задев гвоздики рядов i и i + 1
function pkClear(o, x, y, vx, vy, T, i) {
  const S = 18, lim = (PKD - PKF.gap) ** 2; for (let s = 1; s < S; s++) { const t = T * s / S, px = x + vx * t, py = y + vy * t + PKF.g * t * t / 2; for (let r = Math.max(0, i - 1); r <= Math.min(o.n - 1, i + 1); r++) { const dy = py - r * PKF.h; if (dy > PKD || dy < -PKD) continue; const f = px + (r + 2) / 2, p = Math.round(f); if (p >= 0 && p <= r + 2 && (f - p) ** 2 + dy * dy < lim) return false; } } return true;
}
// Удар: vin до, vout после, nx ny нормаль от гвоздика к шару. Возвращает упругость или -1, если так отскочить нельзя
function pkBounce(ux, uy, vx, vy, nx, ny) {
  const a = -(ux * nx + uy * ny), b = vx * nx + vy * ny; if (a <= 0 || b < .25 || b > a * PKF.e) return -1; const j = a + b, t = Math.abs((vx - ux) * -ny + (vy - uy) * nx); return t <= PKF.mu * j && vx * vx + vy * vy <= ux * ux + uy * uy ? b / a : -1;
}
let pkRetry = 0; // сколько раз пришлось вернуться на шаг назад: видно в тестах
// Отрезок пути. from: { x, y, ux, uy } шар касается гвоздика и летит со скоростью u; без from шар падает из воронки. kick: выброс из делителя
function pkLeg(o, leg, from, R) {
  const m = leg.dirs.length, rows = j => leg.i + j, ks = [leg.k]; leg.dirs.forEach(d => ks.push(ks.at(-1) + d)); const segs = [], hits = []; let budget = 900;
  const angle = j => { if (j === m) return (R() - .5) * .3; const d = leg.dirs[j] ? 1 : -1; return d * (.1 + R() * .75); }; // куда шар полетит дальше, с той стороны он и ударит
  const spot = (j, a) => [ks[j] - rows(j) / 2 + PKD * Math.sin(a), rows(j) * PKF.h - PKD * Math.cos(a)];
  // Шар касается гвоздика j под углом a. Ищем отскок к следующему гвоздику, из которого тоже есть продолжение
  function go(j, x, y, ux, uy, a, kick) {
    const nx = Math.sin(a), ny = -Math.cos(a), land = j + 1 > m - (leg.end === 'split' ? 0 : 1), up = leg.end === 'lift', found = [];
    for (let q = 0; q < 70 && found.length < 6; q++) {
      const T = .145 + R() * .13, b = land ? 0 : angle(j + 1), [tx, ty] = land ? up ? [o.pocketX(leg.at), o.pocket + .42] : [o.pocketX(leg.at) + (R() - .5) * .24, o.pocket + .2] : spot(j + 1, b), vx = (tx - x) / T, vy = (ty - y) / T - PKF.g * T / 2;
      const e = kick ? vx * nx + vy * ny > .3 && Math.hypot(vx, vy) < 12 ? .4 : -1 : pkBounce(ux, uy, vx, vy, nx, ny); if (e < 0) continue;
      const wx = vx, wy = vy + PKF.g * T; if (!land && wx * Math.sin(b) - wy * Math.cos(b) > -3) continue; // следующий удар должен быть ударом, а не касанием вскользь
      if (!pkClear(o, x, y, vx, vy, T, rows(j))) continue; found.push([Math.abs(e - .42) + R() * .35, T, b, tx, ty, vx, vy, wx, wy]);
    }
    found.sort((p, q) => p[0] - q[0]);
    for (const [, T, b, tx, ty, vx, vy, wx, wy] of found) {
      segs.push({ T, x, y, vx, vy }); if (land) return true; hits.push({ i: rows(j + 1), k: ks[j + 1], v: Math.hypot(wx, wy) });
      if (j + 1 === m || go(j + 1, tx, ty, wx, wy, b)) { if (j + 1 === m) o.tip = { x: tx, y: ty, a: b }; return true; }
      segs.pop(); hits.pop(); pkRetry++; if (--budget < 0) return false;
    }
    return false;
  }
  for (let tryN = 0; tryN < 40; tryN++) {
    segs.length = hits.length = 0; budget = 900; let ok;
    if (from) ok = go(0, from.x, from.y, 0, 0, from.a, true);
    else { // падение из воронки на первый гвоздик
      const a = angle(0), [x, y] = spot(0, a), v = 2, T = (Math.sqrt(v * v + 2 * PKF.g * (y - PKF.start)) - v) / PKF.g; segs.push({ T, x: 0, y: PKF.start, vx: x / T, vy: v }); hits.push({ i: 0, k: 0, v: v + PKF.g * T }); ok = m === 0 || go(0, x, y, x / T, v + PKF.g * T, a);
    }
    if (ok) return { segs, hits, tip: leg.end === 'split' ? o.tip : null };
  }
  throw new Error('Plinko: путь не построен');
}
// Весь полёт шара: части с временем начала и конца от броска. ev: события, по которым звучит звук и вспыхивают гвоздики
function pkFlight(c, legs, R) {
  const o = pkGeo(c), parts = [];
  legs.forEach((leg, id) => {
    const p = leg.from < 0 ? null : parts[leg.from], r = pkLeg(o, leg, leg.kind === 'split' ? p.tip : null, R); let t = p ? p.t1 : 0; const t0 = t, segs = [], ev = [];
    if (leg.kind === 'lift') { const rail = o.rails[p.leg.at], T = rail.len / PKF.rail; segs.push({ t, T, rail }); t += T; }
    let spin = 0; r.segs.forEach((s, i) => { segs.push({ ...s, t, a: spin, w: s.vx * 1.6 }); spin += s.vx * 1.6 * s.T; t += s.T; const h = r.hits[i]; if (h) ev.push({ t, k: i === r.hits.length - 1 && leg.end === 'split' ? 'split' : 'hit', i: h.i, p: h.k + 1, v: h.v }); });
    if (leg.end !== 'split') ev.push({ t, k: leg.end, j: leg.at }); parts.push({ id, leg, segs, ev, t0, t1: t, tip: r.tip });
  });
  return { parts, end: Math.max(...parts.map(p => p.t1)) };
}
// Где часть полёта в момент t. Пишет в out, чтобы не создавать объекты в каждом кадре
function pkAt(part, t, out) {
  const s = part.segs; let i = out.i | 0; if (i >= s.length || s[i].t > t) i = 0; while (i < s.length - 1 && t >= s[i + 1].t) i++; out.i = i; const g = s[i], d = Math.min(g.T, Math.max(0, t - g.t));
  if (g.rail) { const { q, at, len } = g.rail, z = d / g.T; const u = pkEase(z) * len; let lo = 0, hi = at.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; at[m] <= u ? lo = m : hi = m; } const f = (u - at[lo]) / (at[hi] - at[lo] || 1); out.x = q[lo][0] + (q[hi][0] - q[lo][0]) * f; out.y = q[lo][1] + (q[hi][1] - q[lo][1]) * f; out.a = u * 2; out.rail = true; return out; }
  out.x = g.x + g.vx * d; out.y = g.y + g.vy * d + PKF.g * d * d / 2; out.a = g.a + g.w * d; out.rail = false; return out;
}
// Плавный разгон и торможение в трубе
const pkEase = z => z < .5 ? .5 * (2 * z) ** 1.35 : 1 - .5 * (2 * (1 - z)) ** 1.35;

// Бросок списывает ставку и начисляет выигрыш одной записью, ещё до полёта. Показ потом только отмечает бросок показанным.
// pkS: настройки, seq (номер последнего броска), open (начислены, но не показаны), log (показанные), st (статистика), ep (номер сброса статистики).
const PKLOG = 20, pkZero = () => ({ n: 0, cost: 0, win: 0, best: 0 });
// Настройки, статистика и история лежат в телефоне отдельно от баланса: на звёзды баланс ведёт сервер
let pkMem = {}; try { pkMem = JSON.parse(localStorage.getItem('upsos-pk') || '{}') || {}; } catch {}
const pkS = (() => {
  const d = { mode: 0, risk: 1, rows: 10, balls: 1, seq: 0, ep: 0, speed: 0, open: [], log: [], st: pkZero() }, o = pkMem, pick1 = (k, list) => { if (list.includes(o[k])) d[k] = o[k]; };
  pick1('mode', [0, 1, 2, 3]); pick1('risk', [0, 1, 2]); pick1('rows', PK.rows); pick1('balls', PK.balls); pick1('speed', [0, 1, 2]);
  for (const k of ['seq', 'ep']) if (Number.isInteger(o[k])) d[k] = o[k]; for (const k of ['open', 'log']) if (Array.isArray(o[k])) d[k] = o[k]; if (o.st && Object.keys(d.st).every(k => Number.isFinite(o.st[k]))) d.st = o.st; return d;
})();
const pkNow = () => pkCfg(pkS.mode, pkS.risk, pkS.rows);
const pkSave = () => { try { localStorage.setItem('upsos-pk', JSON.stringify(pkS)); } catch {} };

// Бросок. На звёзды его решает и записывает сервер, в демо те же правила считает приложение
async function pkBuy(b, n) {
  const opt = { mode: pkS.mode, risk: pkS.risk, rows: pkS.rows, n }; let r;
  if (live) r = (await ask('game_start', { k: 'plinko', bet: b, opt })).round;
  else { if (pkPurse() < b * n) no('Не хватает звёзд'); r = begin('plinko', b, opt, rnd, Date.now()); S.star += r.win - r.cost; save(); }
  const t = { id: `${Date.now().toString(36)}-${pkS.seq + 1}`, no: pkS.seq + 1, ep: pkS.ep, live, mode: r.mode, risk: r.risk, rows: r.rows, bet: r.bet, cost: r.cost, win: r.win, balls: r.balls }; pkS.seq++; pkS.open.push(t); pkSave();
  pkWay += t.win; return t;
}
// Бросок показан: уходит из open в log и в статистику. Второй вызов с тем же id ничего не делает, баланс здесь не меняется
function pkShown(id, keep = true) {
  const i = pkS.open.findIndex(t => t.id === id); if (i < 0) return null; const t = pkS.open.splice(i, 1)[0]; pkS.log.unshift(t); pkS.log.length = Math.min(pkS.log.length, PKLOG);
  if (t.ep === pkS.ep) { const s = pkS.st; s.n += t.balls.length; s.cost += t.cost; s.win += t.win; for (const b of t.balls) s.best = Math.max(s.best, b.sum / 10); } // броски до сброса в новую статистику не попадают
  if (keep) pkSave(); return t;
}
function pkClear0() { pkS.st = pkZero(); pkS.ep++; pkSave(); }
// Страницу закрыли посреди полёта: деньги уже на счету, остаётся отметить броски и сказать об этом
let pkBack = null;
if (pkS.open.length) { pkBack = { n: 0, cost: 0, win: 0 }; for (const t of [...pkS.open]) { const r = pkShown(t.id, false); pkBack.n += r.balls.length; pkBack.cost += r.cost; pkBack.win += r.win; } pkSave(); }
// Проверка записанного броска: путь каждого шара считается заново по его ходам
function pkCheck(t) { const c = pkCfg(t.mode, t.risk, t.rows); let sum = 0; const balls = t.balls.map(b => { const r = pkReplay(c, b.bits); sum += pkPay(t.bet, r.sum); return { bits: b.bits, sum: r.sum, legs: r.legs, ok: r.sum === b.sum }; }); return { balls, ok: sum === t.win && balls.every(b => b.ok) }; }

// Чем больше шаров стучит одновременно, тем тише каждый удар: общая громкость не растёт вместе с залпом.
const pkSnd = (() => {
  let heat = 0, at = 0; const last = {};
  const may = (k, gap) => { const t = performance.now(); if (t - (last[k] ?? -1e9) < gap) return false; last[k] = t; heat *= Math.exp((at - t) / 160); at = t; heat++; return true; }, soft = v => v / Math.sqrt(Math.max(1, heat));
  return {
    peg: (i, v) => may('peg', 24) && pkFX.tone(620 + i * 34, 0, .045, 'triangle', soft(.03 + Math.min(.05, v * .003))),
    split: () => may('split', 60) && (pkFX.tone(880, 0, .09, 'triangle', soft(.09), 1320), pkFX.tone(660, .03, .1, 'sine', soft(.07), 440)),
    lift: () => may('lift', 90) && pkFX.tone(330, 0, .42, 'sine', soft(.1), 990),
    // чем больше множитель, тем выше звук лунки; крупный выигрыш играет мелодию, но не чаще раза в 0,7 с
    cup: m => { if (m >= 10 && may('big', 700)) return pkFX.win(m >= 50 ? 3 : 1); if (may('cup', 40)) pkFX.tone(m >= 1 ? 440 + Math.min(8, m) * 55 : 250, 0, m >= 1 ? .16 : .1, 'triangle', soft(m >= 1 ? .11 : .07), m >= 1 ? 520 + Math.min(8, m) * 60 : 190); },
  };
})();

// Один цикл кадров на всё. Когда в воздухе пусто и ничего не гаснет, цикл стоит. Свои имена начинаются с pk, стили в plinko.css.
Object.defineProperty(GAMES, 'plinko', { value: { t: 'Plinko', get top() { return LIM.win / (pkMax(pkNow()) + .5); } } }); // maxBet() из games.js получает отсюда предел ставки для выбранных настроек
const PKGAP = { 1: 0, 10: .17, 30: .11, 50: .075 }; // через сколько секунд выходит следующий шар
let pkClock = 0, pkLast = 0, pkRaf = 0, pkPaceNow = 0, pkLate = false; // часы показа идут со скоростью пульта, кадры по ним только смотрят
const pkFly = [], pkWait = [], pkAir = new Map(); // части полёта в кадре, шары в очереди, id броска → сколько его шаров ещё не показано
const pkRun = { left: 0, cost: 0, win: 0 }, pkTops = []; // серия: от первого шара до пустого поля
const pkInAir = () => pkRun.left;

// ---------- Полёт ----------
function pkPlan(b) { // путь строится перед самым выходом шара, чтобы залп не подвешивал кадр
  const c = pkCfg(b.t.mode, b.t.risk, b.t.rows), ball = b.t.balls[b.i], f = pkFlight(c, pkReplay(c, ball.bits).legs, Math.random); b.todo = f.parts.filter(p => p.leg.end === 'pay').length; b.f = f; pkUp(b, f.parts[0]);
}
const pkUp = (b, part) => pkFly.push({ b, part, ev: 0, i: 0, x: 0, y: 0, a: 0, rail: false, done: 0 });
// Событие пути: здесь и только здесь рождаются звук и вспышка
function pkEvent(b, part, e, loud) {
  if (e.k === 'hit') { if (loud) { pkLit[e.i * 15 + e.p] = Math.min(1, .45 + e.v * .035); pkSnd.peg(e.i, e.v); } }
  else if (e.k === 'pay') return pkLand(b, part.leg, loud);
  else { if (loud && e.k === 'split') { pkLit[e.i * 15 + e.p] = 1; pkBurst(PKV.geo.pegX(e.i, e.p), e.i * PKF.h, 9, 5); pkSnd.split(); } if (loud && e.k === 'lift') { pkDip[e.j] = 1; pkSnd.lift(); } for (const p of b.f.parts) if (p.leg.from === part.id) pkUp(b, p); }
}
// Шар в лунке. Деньги начислены ещё при броске, здесь открывается только то, что игрок уже увидел
function pkLand(b, leg, loud) {
  const m = leg.pay / 10, win = pkPay(b.t.bet, leg.pay); pkWay -= win; pkRun.win += win; pkTops.unshift(m); if (pkTops.length > 8) pkTops.length = 8;
  if (loud) { pkDip[leg.at] = 1; pkSnd.cup(m); if (m >= 2) pkBurst(PKV.geo.pocketX(leg.at), PKV.geo.pocket, m >= 10 ? 44 : 10, m >= 10 ? 11 : 6); if (m >= 5 && (pkPop.life <= 0 || m >= pkPop.v)) { pkPop.m = x2(m); pkPop.v = m; pkPop.x = PKV.geo.pocketX(leg.at); pkPop.life = 1; } }
  pkLate = true; if (--b.todo) return; pkRun.left--; const n = pkAir.get(b.t.id) - 1; if (n) pkAir.set(b.t.id, n); else { pkAir.delete(b.t.id); pkShown(b.t.id); pkBook(); }
}
function pkTick(now) {
  pkRaf = 0; if (!PKV.g || !PKV.g.canvas.isConnected) return pkLeave(); if (pkStill() && pkInAir()) pkFlush();
  const dt = pkLast ? (now - pkLast) / 1000 : 0; pkLast = now; const late = !pkWait.length && pkFly.length && pkFly.every(f => f.part.leg.lvl > 1), goal = late ? Math.max(1, pkRate()) : pkRate(); pkPaceNow = late ? pkPaceNow + (goal - pkPaceNow) * Math.min(1, dt * 1.5) : goal; pkClock += dt * pkPaceNow; // настоящее время: просевшие кадры не замедляют полёт
  while (pkWait.length && pkWait[0].at <= pkClock) pkPlan(pkWait.shift());
  for (let i = 0; i < pkFly.length; i++) { const f = pkFly[i], t = pkClock - f.b.at, ev = f.part.ev; while (f.ev < ev.length && ev[f.ev].t <= t) pkEvent(f.b, f.part, ev[f.ev++], true); if (t >= f.part.t1) f.done = t - f.part.t1 + 1e-6; }
  for (let i = pkFly.length - 1; i >= 0; i--) if (pkFly[i].done && (pkFly[i].part.leg.end !== 'pay' || pkFly[i].done > .16)) { pkFly[i] = pkFly.at(-1); pkFly.pop(); }
  const more = pkFrame(Math.min(.1, dt), pkEach); if (pkLate) { pkLate = false; pkSay(); }
  if (more || pkFly.length || pkWait.length) pkRaf = requestAnimationFrame(pkTick); else pkLast = 0;
}
const PKAT = { i: 0, x: 0, y: 0, a: 0, rail: false }; // общий черновик для хвоста
function pkEach(g) {
  const tail = pkFly.length > 24 ? 2 : 4;
  for (const f of pkFly) { const t = pkClock - f.b.at, p = f.part; for (let k = tail; k; k--) { const z = t - k * .02; if (z <= p.t0 || f.done) continue; pkAt(p, z, PKAT); g.globalAlpha = .2 - k * .04; const w = PKV.balls.w * (1 - k * .1); g.drawImage(PKV.balls, pkX(PKAT.x) - w / 2, pkY(PKAT.y) - w / 2, w, w); } }
  for (const f of pkFly) { const t = pkClock - f.b.at, p = f.part; pkAt(p, t, f); const s = f.done, born = p.leg.kind === 'split' ? Math.min(1, .72 + (t - p.t0) * 2.6) : 1; if (s && p.leg.end !== 'pay') continue; pkBall(g, f.x, f.y + s * 5, f.a, born, s ? Math.max(0, 1 - s / .16) : 1, PK.up ** p.leg.lvl); }
  if (pkFly.length < 30) for (const f of pkFly) if (f.part.leg.lvl && !f.done) pkTag(g, f.x, f.y, PK.up ** f.part.leg.lvl);
}
const pkGo = () => { if (!pkRaf) { pkLast = 0; pkRaf = requestAnimationFrame(pkTick); } };
// Показать всё, что ещё летит, сразу: мгновенная скорость, смена поля, выход. Результаты те же, меняется только показ
function pkFlush() {
  const had = pkInAir(); if (!had) return 0; while (pkWait.length) pkPlan(pkWait.shift()); let last = null;
  while (pkFly.length) { const f = pkFly.shift(); while (f.ev < f.part.ev.length) { const e = f.part.ev[f.ev++]; pkEvent(f.b, f.part, e, false); if (e.k === 'pay') { last = Math.max(last ?? 0, f.part.leg.pay / 10); if (!calm && G === 'plinko') pkDip[e.j] = 1; } } }
  if (G === 'plinko' && last != null) pkSnd.cup(last); pkLate = false; pkSay(); return had;
}
// Уход из игры: досчитать показ, остановить цикл
function pkLeave() {
  if (pkRaf) cancelAnimationFrame(pkRaf); pkRaf = pkLast = 0; const had = pkInAir(), g = G; if (had) { G = null; pkFlush(); G = g; toast(`Шары досчитаны: выигрыш ${pkRun.win.toLocaleString('ru-RU')}`); } pkQuiet(); PKV.g = null;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (pkRaf) cancelAnimationFrame(pkRaf); pkRaf = pkLast = 0; } else if (G === 'plinko' && PKV.g) pkGo(); }); // пока вкладка скрыта, часы показа стоят
$('#dlg').addEventListener('close', () => { if (PKV.g || pkInAir()) pkLeave(); });

// ---------- Бросок ----------
const pkCost = () => bet * pkS.balls;
let pkTap = -1e9, pkAsk = false;
async function pkThrow() {
  if (pkAsk) return; if (live && !S.accepted) return openRules();
  if (performance.now() - pkTap < 60) return; pkTap = performance.now(); // второе событие того же нажатия
  if (!pkBetOk(maxBet(G)) || pkInAir() + pkS.balls > PK.air) return; if (pkPurse() < pkCost()) return openPay(); if (document.activeElement?.tagName === 'INPUT') document.activeElement.blur();
  let t; pkAsk = true; try { t = await pkBuy(bet, pkS.balls); } catch (e) { oops(e); if (G === 'plinko') pkSay(); return; } finally { pkAsk = false; }
  if (G !== 'plinko' || !PKV.g) { pkWay -= t.win; pkShown(t.id); draw(); toast(`Шары досчитаны: выигрыш ${t.win.toLocaleString('ru-RU')}`); return; } // вышли из игры, пока ждали ответ
  if (!pkInAir()) pkRun.cost = pkRun.win = 0; pkRun.left += t.balls.length; pkRun.cost += t.cost; pkAir.set(t.id, t.balls.length);
  const at = pkClock; t.balls.forEach((_, i) => pkWait.push({ t, i, at: at + i * PKGAP[pkS.balls], f: null, todo: 0 })); pkWait.sort((a, b) => a.at - b.at);
  pkSay(); if (innerWidth < 1000 && $('#dlg').scrollTop > 60) $('#dlg').scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); if (pkStill()) pkFlush(); pkGo();
}
// Удержание Enter или пробела не бросает снова и снова: одно нажатие, один бросок
document.addEventListener('keydown', e => { if (e.repeat && G === 'plinko' && e.target.id === 'gg') e.preventDefault(); });

// ---------- Поле и настройки ----------
STAGE.plinko = () => {
  stage('<div class="pk-wrap"><div class="pk-fr"><canvas></canvas><canvas></canvas><canvas></canvas><ol class="pk-last" aria-label="Последние множители"></ol><p class="pk-sum"></p></div>' + pkOrn() + '</div><span class="sr" id="pksr" role="status"></span>');
  pkTops.length = 0; pkRun.left = pkRun.cost = pkRun.win = 0; bet = pkBetOk(maxBet('plinko')) ? bet : pkClamp(bet); pkWish = pkSet = bet; pkDraw(); pkSee.disconnect(); pkSee.observe($('.pk-fr')); pkSay();
  if (pkBack) { toast(`Шары долетели без вас: выигрыш ${pkBack.win.toLocaleString('ru-RU')} из ${pkBack.cost.toLocaleString('ru-RU')}`); pkBack = null; }
};
// Оформление вокруг поля растёт со стоимостью броска. Поле, шансы и выплаты от уровня не зависят
const PKTIER = [0, 200, 1000, 5000]; let pkTier = 0;
const pkTierOf = () => { const c = (Number.isFinite(bet) ? Math.min(bet, maxBet('plinko')) : 0) * pkS.balls; let i = 0; while (PKTIER[i + 1] <= c) i++; return i; };
const PKGEM = '<svg viewBox="0 0 12 14"><path class="g" d="M6 .8L11.200 7 6 13.200.8 7z"/><path class="s" d="M6 .8L11.200 7H.8z"/></svg>';
const pkOrn = () => `<div class="pk-orn" aria-hidden="true">${[0, 1, 2, 3].map(i => `<svg class="pk-cor c${i}" viewBox="0 0 60 60"><path d="M2.500 54V31A28.500 28.500 0 0131 2.500H54"/><circle cx="2.500" cy="56" r="2.500"/><circle cx="56" cy="2.500" r="2.500"/><path class="r" d="M10.800 5.300l5 5.500-5 5.500-5-5.500z"/></svg>`).join('')}${['l', 'r'].map(s => `<div class="pk-bul ${s}">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`).join('')}<svg class="pk-crown" viewBox="0 0 150 30"><path class="w" d="M2 26H48M102 26H148"/><path class="k" d="M57 27L53 9l10.500 7.500L75 3l11.500 13.500L97 9l-4 18z"/><circle class="j" cx="75" cy="19.500" r="3"/><circle class="b" cx="53" cy="8" r="2.200"/><circle class="b" cx="75" cy="2.800" r="2.200"/><circle class="b" cx="97" cy="8" r="2.200"/></svg><div class="pk-gems">${PKGEM.repeat(4)}</div></div>`;
function pkLook() {
  const e = $('#scene'), was = pkTier; if (!e || G !== 'plinko') return; pkTier = pkTierOf(); if (+e.dataset.tier === pkTier) return; const first = e.dataset.tier == null; e.dataset.tier = pkTier; e.classList.remove('pk-up');
  if (!first && pkTier > was) { void e.offsetWidth; e.classList.add('pk-up'); pkFX.tone(660 + pkTier * 110, 0, .16, 'triangle', .07); pkFX.tone(990 + pkTier * 165, .07, .22, 'triangle', .06); }
}
function pkDraw() { const box = $('.pk-fr'); if (!box || G !== 'plinko') return; pkLoad(PKTH[0]); if (pkFit(box, pkNow(), PKTH[0])) pkFrame(0, pkEach); }
// Размер рамки меняется вместе с окном. Шары остаются на своих местах: их путь задан в долях поля
const pkSee = new ResizeObserver(() => { const c = $('.pk-fr canvas'); if (c && (PKV.W !== c.clientWidth || PKV.H !== c.clientHeight)) pkDraw(); });
// Картинки темы и шрифт берутся при первом показе. Когда догрузятся, поле перерисуется
let pkInk = false; const pkAsked = new Set();
function pkLoad(t) {
  for (const s of [t.ball && `img/c/${t.ball}.webp`, t.art && `img/v/${t.art}.webp`].filter(Boolean)) if (!pkOk(pkPic(s)) && !pkAsked.has(s)) { pkAsked.add(s); pkPic(s).addEventListener('load', pkDraw, { once: true }); }
  if (!pkInk) { pkInk = true; document.fonts?.load(pkFont(13), '×2').then(pkDraw).catch(() => {}); }
}
// Режим, риск, ряды, число шаров, тема. Ставку игрока помним: если новый режим её не пускает, она вернётся вместе со старым
let pkWish = 50, pkSet = 50;
function pkChange(k, v) {
  if (pkS[k] === v || pkAsk) return; const field = ['mode', 'risk', 'rows'].includes(k); let had = 0; if (field) { had = pkFlush(); pkFly.length = 0; pkQuiet(); }
  if (bet !== pkSet) pkWish = bet; pkS[k] = v; pkSave(); if (field) { const max = maxBet('plinko'); bet = pkSet = Math.min(pkWish, max); if (bet < pkWish) toast(`В этом режиме ставка до ${max}`); }
  if (had) toast(`Шары досчитаны по прежним правилам: выигрыш ${pkRun.win.toLocaleString('ru-RU')}`);
  pkFX.click(); if (field || k === 'theme') pkDraw(); if (field) pkPut($('.pk-info'), pkInfo()); controls();
}

// ---------- Пульт ----------
const pkSeg = (k, label, list, name, cls = '') => `<div class="dk-seg ${cls}" role="group" aria-label="${label}">${list.map((v, i) => `<button data-pk="${k}" data-v="${v}" aria-pressed="${pkS[k] === v}" aria-label="${label}: ${name(v, i, 1)}">${name(v, i, pkS[k] === v)}</button>`).join('')}</div>`;
const pkOwn = () => pkSeg('mode', 'Режим', [0, 1, 2, 3], v => PK.modes[v].t) + pkSeg('risk', 'Риск', [0, 1, 2], v => PK.risks[v]) + `<div class="pk-two">${pkSeg('rows', 'Ряды', PK.rows, (v, i, on) => on ? `${v}<small> ${v === 12 || v === 10 || v === 8 ? 'рядов' : ''}</small>` : v)}${pkSeg('balls', 'Шары за бросок', PK.balls, (v, i, on) => on ? `${v}<small> ${v === 1 ? 'шар' : 'шаров'}</small>` : v)}</div>`;
// Что написано на кнопке броска: всегда видно, сколько шаров уйдёт и сколько это стоит
function pkGoText() { const n = pkS.balls; return pkInAir() + n > PK.air ? 'Поле полное, подождите' : n === 1 ? `Бросить за ${money(bet)}` : `Бросить ${n} за ${money(pkCost())}`; }
const pkFull = () => pkInAir() + pkS.balls > PK.air;

// Итог серии и последние множители поверх поля
const pkTone = m => m >= 10 ? 'big' : m >= 2 ? 'hot' : m >= 1 ? 'ok' : '';
function pkSay() {
  const n = pkInAir(), r = pkRun, e = $('.pk-sum'); showBal(pkPurse()); if (!e) return;
  pkPut($('.pk-last'), pkTops.slice(0, 5).map(m => `<li class="${pkTone(m)}">${x2(m)}</li>`).join('')); e.className = 'pk-sum ' + (!n && r.cost && r.win >= r.cost ? 'won' : '');
  pkPut(e, !r.cost ? '' : `<small>${n ? `В полёте ${n}` : 'Выигрыш'}</small><b>${money(r.win)}</b><small>из ${money(r.cost)}</small>`); if (!n && r.cost) pkPut($('#pksr'), `Выигрыш ${r.win} из ${r.cost}`); pkLabel();
}

// ---------- Шансы, статистика, история ----------
function pkInfo() {
  const c = pkNow(), o = pkOdds(c), h = c.n / 2, half = [...Array(h + 1).keys()], w = PK.modes[c.mode];
  return `<details class="tbl"><summary>Шансы и выплаты</summary><div class="pk-odds"><b>Лунка</b><b>Платит</b><b>Шанс</b>${half.map(j => { const up = c.lift.includes(j), p = j === h ? o.share[j] : o.share[j] * 2; return `<span>${j ? j === h ? 'середина' : `${j + 1}-я с краю` : 'крайние'}</span><span class="${up ? 'up' : pkTone(c.pay[j] / 10)}">${up ? `Подъём ×${PK.up}` : x2(c.pay[j] / 10)}</span><span>${pkPct(p)}</span>`; }).join('')}</div>
    ${w.split ? `<p>Красный гвоздик со стрелками делит шар на два, каждый платит по полной ставке. ${c.mode === 3 ? 'Поднятый шар не делится. ' : ''}В среднем из одного падения выходит ${pkDec(o.hits, 2)} выплаты.</p>` : ''}${w.lift ? `<p>Лунка со стрелкой удваивает множитель и бросает шар ещё раз. Подъёмов не больше трёх, до ×${PK.up ** PK.lifts}. На четвёртый раз она платит ×1 от накопленного.</p>` : ''}<p>В среднем возвращается ${pkDec(o.rtp * 100, 1)}% ставки. Наибольшая выплата за шар ${pkTop(o.top)}. Шансы у каждого шара свои, прошлые броски на них не влияют.</p></details>`;
}
const pkPath1 = b => b.legs.map(l => (l.kind === 'lift' ? '↑ ' : l.kind === 'split' ? '⋔ ' : '') + l.dirs.map(d => ui.lang === 'en' ? 'LR'[d] : 'ЛП'[d]).join('')).join(' ');
function pkLogHTML() {
  const s = pkS.st, cells = [['Шаров', s.n.toLocaleString('ru-RU')], ['Поставлено', money(s.cost)], ['Выиграно', money(s.win)], ['Вернулось', s.cost ? pkDec(s.win / s.cost * 100, 1) + '%' : 'нет данных'], ['Лучший шар', s.best ? x2(s.best) : 'нет данных']];
  return `<dl class="pk-st">${cells.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${pkS.log.length ? `<ul class="pk-log">${pkS.log.map(t => `<li><button data-pkno="${t.id}" aria-expanded="${pkOpen === t.id}"><span>№ ${t.no}</span><small>${PK.modes[t.mode].t}, ${PK.risks[t.risk].toLowerCase()}, ${t.rows}</small><b class="${t.win >= t.cost ? 'won' : ''}">${money(t.win)}</b><small>${t.balls.length} × ${t.bet}</small></button>${pkOpen === t.id ? pkProof(t) : ''}</li>`).join('')}</ul>` : '<p>Здесь появятся ваши броски.</p>'}<button class="dk-txt pk-wipe" data-pkwipe ${s.n ? '' : 'disabled'}>Сбросить статистику</button>`;
}
// Проверка броска: путь каждого шара пересчитан по записанным ходам
let pkOpen = '';
function pkProof(t) { const r = pkCheck(t); return `<div class="pk-proof"><p>${r.ok ? 'Пересчитано по ходам: выплата совпала' : 'Пересчёт не совпал с записью'}</p><ol>${r.balls.map(b => `<li><span>${pkPath1(b)}</span><b>${x2(b.sum / 10)}</b></li>`).join('')}</ol><p>Л: влево, П: вправо${t.mode === 0 ? '' : ', ⋔: деление, ↑: подъём'}. Записано до полёта.</p></div>`; }
const pkBook = () => { const e = $('.pk-book'); if (e?.open) pkPut(e.querySelector('div'), pkLogHTML()); };
const pkMore = () => `<div class="pk-info">${pkInfo()}</div><details class="tbl pk-book"><summary>Статистика и проверка бросков</summary><div></div></details>`;
document.addEventListener('toggle', e => { if (e.target.classList?.contains('pk-book')) pkBook(); }, true);
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled || G !== 'plinko') return; const d = t.dataset;
  if (d.pk) pkChange(d.pk, +d.v); else if (d.pkno) { pkOpen = pkOpen === d.pkno ? '' : d.pkno; pkBook(); pkFX.click(); } else if ('pkwipe' in d) { pkClear0(); pkBook(); pkFX.click(); toast('Статистика сброшена'); }
});

// ---------- Пульт новой версии ----------
function pkCtl() {
  const max = maxBet('plinko');
  $('#ctl').innerHTML = `<div class="pk-ctl">${pkOwn()}<div class="bet"><button data-pkb="half" aria-label="Вдвое меньше">½</button><label><svg class="ic"><use href="#star"/></svg><input id="pkbet" inputmode="numeric" autocomplete="off" aria-label="Ставка за шар" value="${bet}"></label><button data-pkb="dbl" aria-label="Вдвое больше">×2</button><button data-pkb="max">Макс</button></div>
    <button class="go" id="gg"></button><p class="how">${ALLG.plinko.how}</p>
    <div class="pk-look"><div class="dk-seg pk-pace" role="group" aria-label="Скорость">${PKPACE.map(([t], i) => `<button data-pkspeed="${i}" aria-pressed="${pkS.speed === i}">${t}</button>`).join('')}</div><button class="pk-snd" data-pksnd aria-pressed="${ui.sound}" aria-label="Звук"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${ui.sound ? '<path d="M16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>' : '<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg></button></div>
    ${pkMore()}</div>`; pkLabel(max);
}
function pkLabel(max = maxBet('plinko')) {
  const b = $('#gg'); if (!b || G !== 'plinko') return; const good = pkBetOk(max); b.disabled = !good || pkFull();
  pkLook(); pkPut(b, !good ? `Ставка от ${LIM.min} до ${max}, кратно ${PK.step}` : pkFull() ? 'Поле полное, подождите' : pkPurse() < pkCost() ? 'Пополнить баланс' : pkGoText());
}
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled || G !== 'plinko') return; const d = t.dataset;
  if (d.pkb) { const max = maxBet(G); bet = pkClamp(d.pkb === 'half' ? bet / 2 : d.pkb === 'dbl' ? bet * 2 : Math.min(max, pkPurse() / pkS.balls)); $('#pkbet').value = bet; pkFX.click(); pkLabel(); }
  else if (d.pkspeed) { pkS.speed = +d.pkspeed; pkSave(); pkFX.click(); t.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); if (pkStill()) pkFlush(); pkGo(); }
  else if ('pksnd' in d) { ui.sound = !ui.sound; saveUi(); pkFX.wake(); pkFX.win(0); const open = [...document.querySelectorAll('.pk-ctl details')].map(x => x.open), y = $('#dlg').scrollTop; pkCtl(); document.querySelectorAll('.pk-ctl details').forEach((x, i) => { x.open = open[i]; }); $('#dlg').scrollTop = y; }
});
document.addEventListener('input', e => { if (e.target.id === 'pkbet') { bet = Number(e.target.value.replace(/\s/g, '')) || 0; pkLabel(); } });
document.addEventListener('change', e => { if (e.target.id === 'pkbet') { bet = pkClamp(bet); e.target.value = bet; pkLabel(); } });
