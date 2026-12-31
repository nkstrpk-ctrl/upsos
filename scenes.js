// Рисованные фоны игр: одни и те же на обложке и внутри игры. Холст 200 на 250, цвета фона заданы в index.html (классы s-…).
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i, (i * 73 + 29) % 200, (i * 127 + 41) % 250)).join('');
const stars = (n, c = '#fff', to = 250) => many(n, (i, x, y) => `<circle cx="${x}" cy="${y * to / 250}" r="${.5 + i % 3 * .5}" fill="${c}" opacity="${.35 + i % 4 * .18}"/>`);
const twinkle = (x, y, r, c = '#fff') => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const cloud = (x, y, k, c, o = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}" opacity="${o}"><circle cx="0" cy="0" r="16"/><circle cx="20" cy="-8" r="20"/><circle cx="44" cy="0" r="17"/><rect x="-14" y="0" width="74" height="17" rx="8"/></g>`;
const rays = (x, y, n, r, c, o) => `<g fill="${c}" opacity="${o}">${Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, b = a + 3.1416 / n; return `<path d="M${x} ${y}L${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}L${(x + r * Math.cos(b)).toFixed(1)} ${(y + r * Math.sin(b)).toFixed(1)}Z"/>`; }).join('')}</g>`;
const SCENE = {
  upgrade: () => `${rays(100, 108, 18, 240, '#f2c955', .1)}<circle cx="100" cy="108" r="78" fill="none" stroke="#3a121c" stroke-width="14"/><circle cx="100" cy="108" r="78" fill="none" stroke="#f2c955" stroke-width="14" stroke-dasharray="170 500" stroke-linecap="round" transform="rotate(140 100 108)"/>${Array.from({ length: 36 }, (_, i) => `<path d="M100 44v${i % 3 ? 5 : 10}" stroke="#ffe0d6" stroke-width="2" opacity=".55" transform="rotate(${i * 10} 100 108)"/>`).join('')}`,
  battle: () => `<path d="M0 0H128L72 250H0Z" fill="#c22a1c"/><path d="M128 0H200V250H72Z" fill="#1e4fb8"/><g opacity=".5">${rays(100, 110, 16, 240, '#fff', .16)}</g><path d="M128 0L72 250" stroke="#fff0e9" stroke-width="5"/>${twinkle(30, 40, 11, '#ffd98a')}${twinkle(172, 190, 13, '#ffd98a')}`,
  rocket: () => `${stars(46)}<circle cx="178" cy="60" r="34" fill="#ff8a5c"/><path d="M146 48q34 16 65 2M147 70q30 14 63 4" stroke="#d95a33" stroke-width="5" fill="none"/><ellipse cx="178" cy="60" rx="56" ry="11" fill="none" stroke="#ffd98a" stroke-width="4" transform="rotate(-18 178 60)"/><circle cx="26" cy="104" r="11" fill="#7db4ff"/><path d="M-10 214Q60 176 210 226V260H-10Z" fill="#4a62d8" opacity=".7"/>${cloud(6, 236, 1.2, '#8fa6ff', .8)}${cloud(120, 244, 1.3, '#8fa6ff', .8)}`,
  flight: () => `<circle cx="100" cy="118" r="62" fill="#ffd98a"/><circle cx="100" cy="118" r="78" fill="#ffd98a" opacity=".25"/>${cloud(12, 58, .8, '#fff', .8)}${cloud(140, 38, .7, '#fff', .7)}<path d="M0 176q25-14 50 0t50 0 50 0 50 0v80H0Z" fill="#1f7fc4"/><path d="M0 196q25-14 50 0t50 0 50 0 50 0v60H0Z" fill="#145f9c"/><path d="M80 184h40M88 194h24" stroke="#ffd98a" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
  mines: () => `${rays(100, 90, 14, 240, '#ffb21c', .13)}<g stroke="#2a0705" stroke-width="3">${[0, 1, 2].map(r => [0, 1, 2, 3, 4].map(c => { const y = 168 + r * 26, y2 = y + 26, k = .62 + r * .19, k2 = k + .19, X = (v, q) => 100 + (v - 2.5) * 40 * q; return `<path d="M${X(c, k)} ${y}H${X(c + 1, k)}L${X(c + 1, k2)} ${y2}H${X(c, k2)}Z" fill="${(r + c) % 2 ? '#8c1f14' : '#d63a26'}"/>`; }).join('')).join('')}</g>${twinkle(28, 40, 10, '#ffd98a')}${twinkle(170, 62, 13, '#ffd98a')}`,
  plinko: () => `${stars(26, '#c9b3ff')}<path d="M100 8L186 206H14Z" fill="#fff" opacity=".07" stroke="#c9b3ff" stroke-width="4" stroke-linejoin="round"/>${['#ff4b33', '#ffb21c', '#35dfa3', '#35dfa3', '#ffb21c', '#ff4b33'].map((c, i) => `<rect x="${16 + i * 28.300}" y="208" width="25" height="46" rx="6" fill="${c}"/>`).join('')}`,
  storm: () => `${many(26, (i, x, y) => `<path d="M${x} ${y}l-6 22" stroke="#9fc4ff" stroke-width="1.500" opacity=".35"/>`)}<path d="M38 40L20 92h16L22 140 60 78H42L56 40ZM168 30l-14 44h13l-11 40 32-54h-16l12-30Z" fill="#ffd98a"/>${cloud(-6, 26, 1.5, '#4b46a8')}${cloud(100, 20, 1.6, '#3a3690')}${cloud(60, 34, 1.1, '#5f59c9')}`,
  road: () => `<circle cx="158" cy="44" r="20" fill="#ffd98a"/>${[[0, 70, 34], [38, 52, 28], [70, 78, 36], [110, 60, 30], [144, 82, 28], [176, 66, 30]].map(([x, y, b], i) => `<rect x="${x}" y="${y}" width="${b}" height="90" fill="${i % 2 ? '#0f5a45' : '#0b4837'}"/><g fill="#ffe7a8" opacity=".8"><rect x="${x + 6}" y="${y + 9}" width="6" height="7"/><rect x="${x + 17}" y="${y + 9}" width="6" height="7"/><rect x="${x + 6}" y="${y + 24}" width="6" height="7"/></g>`).join('')}<path d="M58 132H142L236 260H-36Z" fill="#2b2d38"/><path d="M97 138h6l2 16h-10zM94 168h12l3 24H91zM89 206h22l4 44H85z" fill="#fff0e9"/><path d="M58 132L-36 260M142 132L236 260" stroke="#ffd98a" stroke-width="4"/>`,
  house: () => `${stars(24, '#e2d2ff', 130)}<circle cx="154" cy="46" r="26" fill="#ffe7a8"/><circle cx="144" cy="40" r="24" fill="#4a2a86"/><path d="M22 250V120L62 84l38 34 40-46 38 44V250Z" fill="#1c0d3a"/><path d="M12 126L62 78l40 38M94 122l46-56 48 56" fill="none" stroke="#7a4fd0" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><g fill="#ffb21c"><path d="M50 118a12 12 0 0 1 24 0v18H50ZM128 108a12 12 0 0 1 24 0v18h-24Z"/><rect x="38" y="158" width="18" height="24" rx="3"/><rect x="148" y="158" width="18" height="24" rx="3"/></g>`,
  blackjack: () => `<ellipse cx="100" cy="210" rx="150" ry="96" fill="#0c6b45"/><ellipse cx="100" cy="210" rx="132" ry="80" fill="none" stroke="#ffd98a" stroke-width="3" opacity=".7"/><g fill="#ffd98a" opacity=".28" font-size="40" font-family="serif" text-anchor="middle"><text x="26" y="52">♠</text><text x="176" y="60">♦</text><text x="24" y="140">♥</text><text x="180" y="146">♣</text></g>${twinkle(60, 30, 10, '#ffd98a')}${twinkle(146, 26, 8, '#fff')}`,
  merge: () => `${Array.from({ length: 5 }, (_, i) => `<path d="M100 112m0-${26 + i * 22}a${26 + i * 22} ${26 + i * 22} 0 0 1 ${26 + i * 22} ${26 + i * 22}" fill="none" stroke="${i % 2 ? '#ffd98a' : '#fff'}" stroke-width="${11 - i}" stroke-linecap="round" opacity="${.55 - i * .08}" transform="rotate(${i * 58} 100 112)"/><path d="M100 112m0-${26 + i * 22}a${26 + i * 22} ${26 + i * 22} 0 0 1 ${26 + i * 22} ${26 + i * 22}" fill="none" stroke="#fff" stroke-width="${11 - i}" stroke-linecap="round" opacity="${.4 - i * .06}" transform="rotate(${180 + i * 58} 100 112)"/>`).join('')}${twinkle(34, 34, 12)}${twinkle(168, 196, 12, '#ffd98a')}`,
  arena: () => `<path d="M20-10L70 190H-30ZM180-10L230 190H130ZM100-20L150 200H50Z" fill="#fff" opacity=".12"/>${many(46, (i, x) => `<circle cx="${x}" cy="${84 + i % 3 * 11}" r="6" fill="${['#ffb21c', '#ff4b33', '#fff0e9', '#7a2c0c'][i % 4]}" opacity=".75"/>`)}<path d="M-10 118H210V136H-10Z" fill="#7a2c0c"/><ellipse cx="100" cy="196" rx="128" ry="54" fill="#ffb21c"/><path d="M100 196L22 154A128 54 0 0 1 150 146Z" fill="#ff4b33"/><path d="M100 196L150 146A128 54 0 0 1 206 226Z" fill="#fff0e9"/><ellipse cx="100" cy="196" rx="128" ry="54" fill="none" stroke="#fff" stroke-width="5"/>`,
};
const scene = k => `<svg class="bgs" viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENE[k]?.() || ''}</svg>`;
const NEWS = [
  { c: 'd1', tag: 'Каждый день', t: 'Бесплатный кейс', p: 'Бесплатный кейс каждый день: звёзды, мишка или подарок. Без проигрыша', b: () => `<button class="go white" data-free="daily">${freeLeft('daily') ? `Через <span data-left="daily">${clock('daily')}</span>` : 'Крутить'}</button>`, art: () => `<i class="lol"></i>${img('snoopdogg', 'a1')}${img('springbasket', 'a2')}` },
  { c: 'd2', tag: '11 игр', t: 'Долетит или взорвётся?', p: 'Ракета, мины, дорога и ещё восемь игр', b: () => '<button class="go white" data-game="rocket">В ракету</button>', art: () => `${scene('rocket')}${img('stellarrocket', 'a3')}` },
  { c: 'd3', tag: 'PvP', t: 'Арена на двоих и больше', p: 'Общий банк, живые соперники, один победитель', b: () => '<button class="go white" data-game="arena">На арену</button>', art: () => `${scene('arena')}<svg class="a4" viewBox="0 0 28 28">${`<circle cx="14" cy="14" r="13" fill="#fff" stroke="#000" stroke-width="1.500"/>`}</svg>` },
];
// Дайджест наверху главной: листается пальцем и сам
let page = 0;
// Видео на первом экране: сразу фото, поверх него плавно появляется видео. Грузится с самого запуска, а не после загрузки.
// В режиме энергосбережения телефон не даёт видео стартовать без касания. Тогда вместо него ставится живая картинка, а после первого касания видео.
let film, calmPic;
const lively = () => $('.hero') && !calmed;
function swapPic() { const h = $('.hero'); if (!lively() || calmPic === false) return; calmPic ||= Object.assign(new Image(), { className: 'hv film on', alt: '', src: 'img/v/hero-a.webp' }); if (calmPic.parentNode !== h) h.querySelector('.hv').after(calmPic); }
function playFilm() { if (film && !document.hidden) film.play().catch(e => { if (e.name === 'NotAllowedError') swapPic(); }); }
const filmSee = 'IntersectionObserver' in window && new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? playFilm() : film?.pause()));
function putFilm() {
  const h = $('.hero'); if (!lively()) return; const n = navigator.connection;
  if (n && (n.saveData || /2g/.test(n.effectiveType || ''))) return;
  if (!film) {
    film = document.createElement('video'); film.className = 'hv film'; film.muted = film.defaultMuted = film.loop = film.playsInline = film.autoplay = true; film.preload = 'auto'; for (const a of ['muted', 'playsinline', 'autoplay']) film.setAttribute(a, ''); film.setAttribute('aria-hidden', 'true');
    film.addEventListener('playing', () => { film.classList.add('on'); calmPic && calmPic.remove(); calmPic = false; }); film.addEventListener('canplay', playFilm);
    film.src = 'img/v/hero.mp4';
  }
  if (film.parentNode !== h) { h.querySelector('.hv').after(film); filmSee && (filmSee.disconnect(), filmSee.observe(film)); } if (calmPic) swapPic(); playFilm();
}
document.addEventListener('touchend', () => { if (film?.paused && film.isConnected) playFilm(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && film?.isConnected) playFilm(); });
// Круг апгрейда на плитке: тот же, что внутри игры
const upWheel = () => `<i class="tw" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" fill="#2a0c14" stroke="#ffd98a" stroke-width="2.500"/>${Array.from({ length: 36 }, (_, i) => `<path d="M60 6v${i % 3 ? 3 : 6}" stroke="#ffd9c9" stroke-width="1.500" opacity=".7" transform="rotate(${i * 10} 60 60)"/>`).join('')}<circle cx="60" cy="60" r="42" fill="#7a1c30" stroke="#5a2430" stroke-width="11"/><circle cx="60" cy="60" r="42" fill="none" stroke="#ffce3a" stroke-width="11" stroke-dasharray="92 400" transform="rotate(27 60 60)"/></svg>${img('diamondring')}<svg viewBox="0 0 120 120"><path d="M60 113l-9-25 9 5 9-5z" fill="#fff6d0" stroke="#2a0c14" stroke-width="2.500" stroke-linejoin="round"/></svg></i>`;
const digest = () => `<div class="hero"><img class="hv" src="img/v/hero.webp" alt="" fetchpriority="high"><div class="in"><h1>Открой кейс,<br>забери подарок</h1><p>${NEWS[0].p}</p>${NEWS[0].b()}</div></div>
  <div class="tiles"><button class="tile t3" data-game="upgrade"><b>Апгрейд</b><span>Поставьте подарок или звёзды и попробуйте забрать дороже</span>${upWheel()}</button><button class="tile t1" data-tab="friends"><b>Друзья</b><span>Кейс с подарком раз в два дня</span><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4.500a4 4 0 0 1 0 7M18.500 14.500c2.300.8 3.500 3 3.500 6.500"/></svg></button><button class="tile t2" data-odds><b>Инструкция</b><span>Как пополнить, играть и забрать подарок</span><svg viewBox="0 0 24 24"><path d="M12 6.500C10 5 7 4.500 3.500 4.700v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.800V4.700C17 4.500 14 5 12 6.500zM12 6.500V20"/></svg></button></div>`;
const slideTo = (i, smooth = true) => { const s = $('#slides'); if (s) s.scrollTo({ left: i * s.clientWidth, behavior: smooth && !calmed ? 'smooth' : 'instant' }); };
const paintDots = () => document.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === page));
let touched = 0;
document.addEventListener('scroll', e => { if (e.target.id !== 'slides') return; const p = Math.round(e.target.scrollLeft / e.target.clientWidth); if (p !== page) { page = p; paintDots(); } }, true);
document.addEventListener('pointerdown', e => { if (e.target.closest?.('.digest')) touched = Date.now(); });
setInterval(() => { if (!calmed && !document.hidden && tab === 'cases' && !topDialog() && scrollY < 300 && Date.now() - touched > 12000) slideTo((page + 1) % NEWS.length); }, 6000);

// Сколько людей играет. Числа считает сервер по настоящим игрокам, в демо их нет.
let online = null;
const people = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'играет' : 'играют'}`;
function paintOnline() {
  paintDots(); const on = live && online;
  document.querySelectorAll('[data-on]').forEach(e => { const n = online?.[e.dataset.on] || 0; e.hidden = !on; e.textContent = people(n); e.classList.toggle('zero', !n); });
  document.querySelectorAll('[data-all]').forEach(e => { e.textContent = on && online.all ? `${online.all} онлайн` : ''; });
}
setInterval(() => { if (live && !document.hidden && !busy && S.accepted && !topDialog() && (tab === 'cases' || tab === 'games')) call('online').catch(() => {}); }, 30000);
