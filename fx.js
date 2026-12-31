// Спецэффекты: частицы на холсте поверх сцены. Если в телефоне включено «Уменьшение движения», ничего не рисуется.
const HOT = ['#ff4b33', '#ffb21c', '#fff0e9'], PARTY = ['#ff4b33', '#ffb21c', '#fff0e9', '#45bbff', '#ff69aa', '#35dfa3'];
// Фон каждой игры: сколько частиц, куда летят (точек в секунду), длина следа, цвета
const AIR = {
  cascade: { n: 26, vx: 5, vy: -12, c: ['#ffffff', '#ffd0ff', '#d9b8ff'] },
  rocket: { n: 46, vx: -34, vy: 46, len: .16, c: ['#ffffff', '#9fc4ff'] }, storm: { n: 44, vx: -60, vy: 420, len: .035, c: ['#8fb2ff'] },
  flight: { n: 16, vx: -90, vy: 4, len: .3, c: ['#ffffff'] }, mines: { n: 22, vx: 6, vy: -34, c: ['#ff7a4d', '#ffb21c'] },
  plinko: { n: 24, vx: 4, vy: -12, c: ['#c9b3ff', '#ffffff'] }, road: { n: 14, vx: -26, vy: -8, c: ['#ffe7a8'] },
  house: { n: 22, vx: 10, vy: -9, c: ['#c4a2ff', '#ffd98a'] }, blackjack: { n: 20, vx: 5, vy: -14, c: ['#ffd98a'] },
  upgrade: { n: 30, vx: 0, vy: -14, c: ['#f5cf5f', '#8f9bff'] }, merge: { n: 26, vx: 14, vy: -22, c: ['#ffb3d1', '#ffd98a'] },
  battle: { n: 28, vx: 0, vy: -46, c: ['#ff7a66', '#7db4ff'] }, arena: { n: 20, vx: 8, vy: -16, c: ['#ffd98a', '#ffffff'] },
};
function makeFx() {
  const off = matchMedia('(prefers-reduced-motion:reduce)').matches, R = Math.random, any = a => a[Math.floor(R() * a.length)];
  let host, cv, cx, w = 0, h = 0, ps = [], air = [], conf = null, raf = 0, last = 0, speed = 1;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); w = host.offsetWidth; h = host.offsetHeight; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  const add = p => { if (ps.length < 380) ps.push({ life: 1, g: 0, drag: 1, size: 3, ...p }); };
  function frame(t) {
    if (!cv.isConnected || !host.offsetWidth) { raf = 0; ps = []; return; }
    const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t;
    if (host.offsetWidth !== w || host.offsetHeight !== h) size();
    cx.clearRect(0, 0, w, h); cx.globalCompositeOperation = 'lighter';
    for (const a of air) {
      const vx = conf.vx * a.v * speed, vy = conf.vy * a.v * speed; a.x += vx * dt; a.y += vy * dt;
      if (a.x < -20) a.x = w + 15; if (a.x > w + 20) a.x = -15; if (a.y < -20) a.y = h + 15; if (a.y > h + 20) a.y = -15;
      cx.globalAlpha = a.a; cx.fillStyle = cx.strokeStyle = a.c;
      if (conf.len) { cx.lineWidth = a.s; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(a.x - vx * conf.len, a.y - vy * conf.len); cx.stroke(); } else { cx.beginPath(); cx.arc(a.x, a.y, a.s, 0, 7); cx.fill(); }
    }
    ps = ps.filter(p => (p.life -= dt / p.t) > 0);
    for (const p of ps) {
      p.vx *= p.drag ** (dt * 60); p.vy = p.vy * p.drag ** (dt * 60) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      cx.globalAlpha = Math.min(1, p.life * (p.a || 1.6)); cx.fillStyle = cx.strokeStyle = p.c; cx.globalCompositeOperation = p.k === 'bit' || p.k === 'smoke' ? 'source-over' : 'lighter';
      if (p.k === 'ring') { cx.lineWidth = 5 * p.life; cx.beginPath(); cx.arc(p.x, p.y, p.size * (1 - p.life), 0, 7); cx.stroke(); }
      else if (p.k === 'bit') { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r += p.vr * dt); cx.scale(1, Math.cos(p.r * 1.7)); cx.fillRect(-p.size, -p.size * .6, p.size * 2, p.size * 1.2); cx.restore(); }
      else { cx.beginPath(); cx.arc(p.x, p.y, p.k === 'smoke' ? p.size * (1.7 - p.life) : p.size * p.life, 0, 7); cx.fill(); }
    }
    cx.globalAlpha = 1; raf = air.length || ps.length ? requestAnimationFrame(frame) : 0; // рисовать нечего: не тратим батарею
  }
  const wake = () => { if (!raf && cv) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const api = {
    // Привязать холст к блоку. game: какой фон включить
    on(el, game) {
      if (!el) return; host = el; ps = []; speed = 1; if (off) return; cancelAnimationFrame(raf); raf = 0;
      cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true'); el.append(cv); cx = cv.getContext('2d'); size();
      conf = AIR[game]; air = conf ? Array.from({ length: conf.n }, () => ({ x: R() * w, y: R() * h, v: .4 + R(), s: .7 + R() * 1.5, a: .15 + R() * .5, c: any(conf.c) })) : []; wake();
    },
    speed(v) { speed = v; },
    // Середина элемента в координатах холста
    at(el, dx = .5, dy = .5) { if (!el || !host) return [w / 2, h / 2]; const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return [a.left - b.left + a.width * dx, a.top - b.top + a.height * dy]; },
    sparks([x, y], n = 18, c = HOT, pow = 190) { if (off || !cv) return; for (let i = 0; i < n; i++) { const a = R() * 6.28, v = pow * (.25 + R()); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 160, drag: .96, t: .35 + R() * .55, size: 1.5 + R() * 3, c: any(c) }); } wake(); },
    ring([x, y], r = 90, c = '#ffb21c') { if (off || !cv) return; add({ k: 'ring', x, y, vx: 0, vy: 0, t: .55, size: r, c }); wake(); },
    smoke([x, y], n = 10) { if (off || !cv) return; for (let i = 0; i < n; i++) add({ k: 'smoke', x: x + (R() - .5) * 30, y, vx: (R() - .5) * 60, vy: -30 - R() * 50, t: .8 + R() * .7, size: 9 + R() * 14, a: .35, c: any(['#5b5052', '#3a3132', '#7d7072']) }); wake(); },
    trail([x, y], c = HOT, vx = 0, vy = 0) { if (off || !cv) return; for (let i = 0; i < 2; i++) add({ x: x + (R() - .5) * 8, y: y + (R() - .5) * 8, vx: vx + (R() - .5) * 40, vy: vy + (R() - .5) * 40, t: .25 + R() * .35, size: 2 + R() * 4.5, c: any(c) }); wake(); },
    boom(p) { api.sparks(p, 60, HOT, 420); api.ring(p, 150, '#ff4b33'); api.ring(p, 90, '#ffb21c'); api.smoke(p, 14); api.shake(); },
    party(big) { if (off || !cv) return; const n = big ? 90 : 44; for (let i = 0; i < n; i++) { const l = i % 2; add({ k: 'bit', x: l ? 0 : w, y: h, vx: (l ? 1 : -1) * (60 + R() * 330), vy: -(230 + R() * 420), g: 620, drag: .985, t: 1.3 + R() * 1.1, size: 3 + R() * 4, r: R() * 6, vr: (R() - .5) * 14, c: any(PARTY) }); } api.ring([w / 2, h / 2], big ? 240 : 150); wake(); },
    shake(k = 9) { if (!off) host?.animate([0, -k, k * .8, -k * .6, k * .4, -k * .2, 0].map(x => ({ transform: `translate(${x}px,${x * .4}px)` })), { duration: 420 }); },
    flash(c = '#fff') { if (off || !host) return; const e = document.createElement('i'); e.className = 'flash'; e.style.background = c; host.append(e); e.animate([{ opacity: .75 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' }).finished.catch(() => {}).then(() => e.remove()); },
    // Молния ломаной линией от точки к точке
    bolt(a, b, c = '#cfe0ff') { if (off || !cv) return; for (let i = 0; i <= 26; i++) { const t = i / 26, j = Math.sin(t * Math.PI) * 26; add({ x: a[0] + (b[0] - a[0]) * t + (R() - .5) * j, y: a[1] + (b[1] - a[1]) * t + (R() - .5) * j, vx: 0, vy: 0, t: .4, size: 5, c }); } api.flash('#9fc4ff'); wake(); },
  };
  return api;
}
const fx = makeFx(), prizeFx = makeFx();

// Звук без файлов: короткие щелчки и аккорд. Включается кнопкой, по умолчанию выключен.
const sound = (() => {
  let ac, last = 0;
  const note = (hz, at, len, vol, type = 'triangle') => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
  const ok = () => ui.sound && ac?.state === 'running';
  return {
    wake() { if (!ui.sound) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} },
    tick(k = .5) { if (!ok() || performance.now() - last < 34) return; last = performance.now(); note(500 + 500 * k, 0, .04, .05, 'square'); },
    land() { if (ui.sound && ac) ac.resume().then(() => [523, 659, 784].forEach((h, i) => note(h, i * .07, .35, .09))).catch(() => {}); },
  };
})();
