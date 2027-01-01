const $ = s => document.querySelector(s);
// Адрес сервера берётся из config.js. Без сервера или вне Telegram приложение работает как демо: баланс игровой и хранится в браузере.
const TG = window.Telegram?.WebApp?.initData ? window.Telegram.WebApp : null;
let rate, val, cost, low, CASES, FIFTY, FARM, ALL, CHEAPEST;
const setRate = r => ({ rate, val, cost, low, CASES, FIFTY, FARM, ALL, CHEAPEST } = game(r));
const pool = () => [...ALL, ...FARM]; // порядок такой же, как на сервере в playOne
setRate(START_RATE);
let live = false, friendStars = 250, minTopup = 50, rules = '', me = 0, owner = '', buyPct = 80;
// bonus: ставка подарком в звёздах; friends: друзья, выполнившие условие и ещё не зачтённые; last: время бесплатной прокрутки
const START = { star: 10000, inv: [], bonus: 0, friends: 0, last: 0, daily: 0, ops: [], debt: 0, accepted: true };
let S = { ...START };
try { S = { ...S, ...JSON.parse(localStorage.getItem('upsos-stars') || '{}') }; } catch {}
// Быстрый режим и звук: помнит телефон
let ui = { fast: false, sound: false };
try { ui = { ...ui, ...JSON.parse(localStorage.getItem('upsos-ui') || '{}') }; } catch {}
const saveUi = () => { try { localStorage.setItem('upsos-ui', JSON.stringify(ui)); } catch {} };
const save = () => { if (!live) try { localStorage.setItem('upsos-stars', JSON.stringify(S)); } catch {} };

// ---------- Экран загрузки ----------
const calmed = matchMedia('(prefers-reduced-motion:reduce)').matches;
let loads = 0, loadT, booted = false;
const loadOff = () => { const e = $('#load'); e.classList.add('off'); clearTimeout(loadT); loadT = setTimeout(() => { if (!loads && e.popover) e.hidePopover(); }, 400); };
// Показывается, только если сервер отвечает дольше 0,3 секунды, чтобы не мигать на быстрых ответах
function loader() {
  let done = false; loads++;
  const t = setTimeout(() => { if (!booted) return; const e = $('#load'); clearTimeout(loadT); if (!e.showPopover) return; if (!e.popover) e.popover = 'manual'; e.classList.add('busy'); if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); requestAnimationFrame(() => { if (loads) e.classList.remove('off'); }); }, 300);
  return () => { if (done) return; done = true; clearTimeout(t); if (!--loads && booted) loadOff(); };
}
// Запуск: ждём ответ сервера, шрифты и первые картинки, но не дольше 6 секунд
async function boot(ready) {
  const nap = ms => new Promise(r => setTimeout(r, ms));
  await Promise.race([Promise.all([ready, nap(500)]), nap(6000)]);
  const first = [...document.querySelectorAll('#main img')].filter(i => i.getBoundingClientRect().top < innerHeight);
  await Promise.race([Promise.all([document.fonts?.ready, ...first.map(i => i.decode().catch(() => {}))]), nap(2500)]);
  booted = true; loadOff(); setTimeout(putFilm, 600);
}
// Открыли экран, а картинки ещё едут: показываем загрузку, пока видимые не готовы, но не дольше 2,5 секунды
function settle(box) {
  setTimeout(async () => {
    const im = [...$(box).querySelectorAll('img')].filter(i => { const r = i.getBoundingClientRect(); return !(i.complete && i.naturalWidth) && r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
    if (!im.length || !booted) return; const off = loader();
    await Promise.race([Promise.all(im.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 2500))]); off();
  }, 0);
}
// Действия игрока, во время которых показывается загрузка. Фоновые запросы (state, arena, battles, game_watch) идут незаметно.
const SHOWN = new Set(['play', 'free', 'daily', 'sell', 'stake', 'withdraw', 'deposits', 'accept', 'sub', 'invoice', 'game_start', 'upgrade', 'merge', 'battle_new', 'battle_join', 'battle_cancel', 'arena_bet', 'arena_leave']);

// ---------- Сервер ----------
async function call(act, body = {}) { const off = SHOWN.has(act) ? loader() : () => {}; try { return await ask(act, body); } finally { off(); } }
async function ask(act, body) {
  let r, j;
  try { r = await fetch(`${API}/api/${act}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-init-data': TG.initData }, body: JSON.stringify(body) }); j = await r.json(); }
  catch { throw new Error('Нет связи с сервером, попробуйте ещё раз'); }
  if (!r.ok) throw Object.assign(new Error(j.error || 'Сервер не ответил, попробуйте ещё раз'), { sub: j.sub });
  if (j.online) { online = j.online; if (!j.live) paintOnline(); }
  if (j.live) { if (j.rate !== rate) { const i = cur ? pool().indexOf(cur) : -1; setRate(j.rate); if (i >= 0) cur = pool()[i]; } S = { ...S, ...j.state }; ({ friendStars, minTopup, rules, me, reserve, owner, wins = [], buy: buyPct = 80 } = j); }
  return j;
}
const oops = e => e.sub ? openSub() : toast(e.message); // без подписки на канал вместо ошибки открывается приглашение
// Одно действие за раз; ошибка сервера показывается игроку
async function act(f) { if (busy) return; busy = true; try { return await f() ?? true; } catch (e) { oops(e); } finally { busy = false; if ($('#open')) label(); } }


const starSum = n => `<svg class="ic"><use href="#star"/></svg>${n.toLocaleString('ru-RU')}`;
// Сумма в том виде, который выбран в настройках. Курс звезды тот же, по которому считаются цены подарков
const gramOf = n => { const x = n * rate / GRAM_USD; return x.toLocaleString('ru-RU', { maximumFractionDigits: x < 10 ? 2 : x < 1000 ? 1 : 0 }); };
const usdOf = n => { const x = n * rate, d = x < .1 && x > 0 ? 3 : 2; return '$' + x.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: d }).replace(',', '.'); };
const money = n => ui.cur === 'gram' ? `<svg class="ic"><use href="#gram"/></svg>${gramOf(n)}` : ui.cur === 'usd' ? usdOf(n) : starSum(n);
const img = (g, cls = '') => `<img src="${g === TGB ? bearPic : `img/${g}.webp`}" alt="" decoding="async" class="${g === TGB ? 'tgb ' : ''}${cls}">`;
// Картинку мишки отдаёт сам Telegram через наш сервер (src/pic.js). Маленькая приходит сразу, чёткая один раз собирается из анимации и запоминается.
let bearPic = `${API}/pic/${BEAR.id}`;
try { bearPic = localStorage.getItem('bear' + BEAR.id) || bearPic; } catch {}
const setBear = u => { bearPic = u; document.querySelectorAll('img.tgb').forEach(e => { e.src = u; }); };
document.addEventListener('error', e => { if (e.target.classList?.contains('tgb') && !e.target.src.endsWith('img/bear.webp')) setBear('img/bear.webp'); }, true); // нет связи: наш рисунок
async function sharpBear() {
  if (bearPic.startsWith('data:')) return;
  const r = await fetch(`${API}/pic/${BEAR.id}/full`); if (!r.ok) return;
  const data = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lottie.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-999px;top:0;width:360px;height:360px'; document.body.append(box);
  try {
    const a = lottie.loadAnimation({ container: box, renderer: 'canvas', autoplay: false, loop: false, animationData: data, rendererSettings: { dpr: 1 } });
    a.goToAndStop(0, true); const c = box.querySelector('canvas'), u = c.toDataURL('image/webp', .9);
    if (!c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(x => x)) return; // пустой кадр не нужен
    a.destroy(); setBear(u); try { localStorage.setItem('bear' + BEAR.id, u); } catch {}
  } finally { box.remove(); }
}
addEventListener('load', () => setTimeout(() => sharpBear().catch(() => {}), 2500));
const lazy = h => h.replaceAll('<img', '<img loading="lazy"'); // картинки ниже экрана грузятся, когда до них долистали
// Фон: номер из списка или сам фон настоящего подарка [название, центр, край]
const bdOf = b => Array.isArray(b) ? b : BACKDROPS[b];
const bd = b => { const [, x, y] = bdOf(b); return `--a:${x};--b:${y}`; };
// Резерв приходит с сервера: чего сейчас нет
let reserve = null;
// Кейсы не закрываются: подарки отдаёт вручную аккаунт GIFTER, приложение его запас не видит
const sold = () => false;

let tab = 'cases', toastT;
const TABS = [['gifts', 'Подарки', '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-6 0-5-5-2-4 1.500.5 2 4 2 4s.5-3.500 2-4c3-1 4 4-2 4"/>'], ['friends', 'Друзья', '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4.500a4 4 0 0 1 0 7M18.500 14.500c2.300.8 3.500 3 3.500 6.500"/>'], ['cases', 'Главная', '<path d="M3.500 11.500L12 4l8.500 7.500V19a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM9.500 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6"/>'], ['fifty', 'Это или это', '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h6M12 13h7"/>'], ['games', 'Игры', '<rect x="2.500" y="7" width="19" height="12" rx="6"/><path d="M8 10.500v5M5.500 13h5M15.500 12h.01M18 14.500h.01"/>']];

function toast(t) { const e = $('#toast'); e.textContent = t; e.hidePopover?.(); e.showPopover?.(); e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2400); }
// Баланс виден в двух местах: в шапке страницы и в шапке открытого кейса или игры
const bal = n => document.querySelectorAll('.cur').forEach(e => { e.innerHTML = money(n); });
function chrome() {
  bal(S.star);
  $('#nav').innerHTML = TABS.map(([k, t, p]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24">${p}</svg>${t}<em>${k === 'gifts' ? S.inv.length || '' : k === 'cases' && !freeLeft('daily') || k === 'friends' && !freeLeft('friends') ? 1 : ''}</em></button>`).join('');
}
const memo = f => { const m = {}; return k => m[k] ||= f(k); };
const LOLLY = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200"><defs><radialGradient id="s" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="C3" stop-opacity=".55"/></radialGradient></defs><circle r="98" fill="C1"/><path d="M0 0Q35.3 -49.4 98.0 0.0A98 98 0 0 1 92.1 33.5Q50.1 -34.4 0 0ZM0 0Q58.8 -15.1 75.1 63.0A98 98 0 0 1 49.0 84.9Q60.5 5.9 0 0ZM0 0Q54.8 26.2 17.0 96.5A98 98 0 0 1 -17.0 96.5Q42.5 43.4 0 0ZM0 0Q25.1 55.3 -49.0 84.9A98 98 0 0 1 -75.1 63.0Q4.7 60.6 0 0ZM0 0Q-16.3 58.5 -92.1 33.5A98 98 0 0 1 -98.0 0.0Q-35.3 49.4 0 0ZM0 0Q-50.1 34.4 -92.1 -33.5A98 98 0 0 1 -75.1 -63.0Q-58.8 15.1 0 0ZM0 0Q-60.5 -5.9 -49.0 -84.9A98 98 0 0 1 -17.0 -96.5Q-54.8 -26.2 0 0ZM0 0Q-42.5 -43.4 17.0 -96.5A98 98 0 0 1 49.0 -84.9Q-25.1 -55.3 0 0ZM0 0Q-4.7 -60.6 75.1 -63.0A98 98 0 0 1 92.1 -33.5Q16.3 -58.5 0 0Z" fill="C2"/><circle r="98" fill="url(#s)"/><path d="M-74-30A80 80 0 0 1-26-75" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/></svg>';
// Леденец под подарком в цвете кейса
const lolly = memo(h => { const mix = (x, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k + x * (1 - k)).toString(16).padStart(2, '0')).join(''); return `url("data:image/svg+xml,${encodeURIComponent(LOLLY.replaceAll('C1', h).replaceAll('C2', mix(0, .84)).replaceAll('C3', mix(0, .3)))}")`; });
// Класс кейса зависит только от цены: рамка, корона, ценник, металл в ленте. На шансы не влияет
const KLASS = ['', 'Карамель', 'Серебро', 'Золото', 'Аметист', 'Бриллиант'], ACCENT = ['', '#ff8a6e', '#cdd7ea', '#f3cd78', '#cba0ff', '#bfeaff'];
const kOf = c => !c || c.price < 100 ? 1 : c.price < 300 ? 2 : c.price < 700 ? 3 : c.price < 1500 ? 4 : 5;
const mixTo = (h, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k + to * (1 - k)).toString(16).padStart(2, '0')).join('');
// Обложка: подарки, которые выпадают в этом кейсе, без главной картинки в центре
const pile = c => { const o = c.gifts.map(x => x.g).filter(g => g !== c.main).sort((a, b) => val(b) - val(a)).slice(0, 5); return `<span class="lay pile">${(o.length ? o : [c.main]).map((g, i) => img(g, 'g' + (i + 1))).join('')}</span>`; };
const pileBg = c => `radial-gradient(circle at 50% 44%,${mixTo(c.color, 255, .62)},${c.color} 46%,${mixTo(c.color, 0, .5)} 100%)`;
// Карточка кейса: тёмная плитка, один мягкий свет, подарки, название и цена. Все подарки на ней действительно выпадают
const card = c => lazy(`<button class="gm cz ${c.half ? 'dv' : ''} ${sold(c) ? 'sold' : ''}" data-case="${ALL.indexOf(c)}" style="--c:${c.color}"><span class="cb">${c.half ? `${img(c.main, 'm1')}${img(c.side[0], 'm2')}` : `${img(c.main, 'm0')}${c.side.map((g, i) => img('t/' + g, 'q' + (i + 1))).join('')}`}</span><b>${c.name}</b><span class="price">${sold(c) ? 'Скоро будет' : money(c.price)}</span></button>`);

const giftBar = () => `<div class="bar3 wd"><button data-gifts="out" class="wdb"><svg viewBox="0 0 24 24"><path d="M12 17V4M6 10l6-6 6 6M4 21h16"/></svg>Вывод</button><button data-gifts="send"><svg viewBox="0 0 24 24"><path d="M12 4v12M6 11l6 6 6-6M4 21h16"/></svg>Прислать</button><button data-gifts="sell"><svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8zM8 9h.01"/></svg>Продать</button></div>`;
// Фильтр кейсов по цене и тематике
// Фильтр кейсов: поиск, тематика, сортировка по цене
const flt = { sec: null, q: null, sort: 0 }, SORTS = ['По темам', 'Сначала дешёвые', 'Сначала дорогие'];
const low1 = t => t.toLowerCase().replaceAll('ё', 'е');
const found = c => { const q = low1((flt.q || '').trim()); return !q || low1(c.name).includes(q) || low1(c.sec).includes(q) || low1(tr(c.name)).includes(q) || low1(tr(c.sec)).includes(q) || c.gifts.some(x => low1(nm(x.g)).includes(q)); };
const caseList = () => {
  const l = CASES.filter(c => (flt.sec === null || (flt.sec === PREM ? prem().includes(c) : c.sec === SECTIONS[flt.sec][0])) && found(c)); if (!l.length) return '<div class="empty" style="padding:36px 0"><p>Таких кейсов нет.</p><button class="go alt" data-freset>Показать все</button></div>';
  if (flt.sort) return `<section><h2>${SORTS[flt.sort]}</h2><div class="grid">${l.sort((a, b) => (a.price - b.price) * (flt.sort === 1 ? 1 : -1)).map(boxCard).join('')}</div></section>`;
  return homeList(l);
};
const filterBar = () => `<div class="flt">${flt.q === null ? `<button class="fi" data-fq aria-label="Поиск"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/></svg></button><div class="fchips" role="group" aria-label="Тематика"><button data-fs="" aria-pressed="${flt.sec === null}">Все</button><button class="pch" data-fs="${PREM}" aria-pressed="${flt.sec === PREM}">Премиум</button>${SECTIONS.map(([s], i) => `<button data-fs="${i}" aria-pressed="${flt.sec === i}">${s}</button>`).join('')}</div>`
  : `<label class="fq"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/></svg><input id="fq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Кейс или подарок" aria-label="Поиск кейса" value="${esc(flt.q)}"></label><button class="fi" data-fx aria-label="Закрыть поиск"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`}<button class="fi ${flt.sort ? 'on' : ''}" data-fsort aria-label="${SORTS[flt.sort]}. Сменить порядок"><svg viewBox="0 0 24 24"><path d="M7 5v14M3.500 15.500L7 19l3.500-3.500M17 19V5M13.500 8.500L17 5l3.500 3.500"/></svg></button></div>`;
const VIEWS = {
  cases: () => `${digest()}
    ${S.bonus ? `<p class="bonus">Ставка подарком: <b>${money(S.bonus)}.</b> Выберите любой кейс не дороже этой суммы.</p>` : ''}
    ${homeTop()}
    ${filterBar()}
    <div id="caselist">${caseList()}</div>${note()}`,
  fifty: () => `<section><h2 style="font-size:26px;margin-top:20px">Это или это</h2><p style="margin:0 0 16px;color:var(--dim)">В каждом кейсе два подарка, и один из них выпадает всегда.</p><div class="grid">${FIFTY.map(card).join('')}</div></section>${note()}`,
  gifts: () => S.inv.length ? `<section><h2 style="font-size:26px;margin-top:20px">Мои подарки</h2><p style="margin:0 0 16px;color:var(--dim)">${S.inv.length} шт. на ${money(S.inv.reduce((a, x) => a + (x.v ?? val(x.g)), 0))}</p>${giftBar()}<div class="grid">${S.inv.map((x, i) => `<div class="inv"><div class="pic" style="${bd(x.b)}">${img(x.g)}</div><div class="t">${nm(x.g)}<small>${x.free ? 'Бесплатный кейс' : x.dep ? 'Ваш подарок' : x.g === TGB ? `Подарок Telegram за ${BEAR.worth} звёзд` : `Фон ${bdOf(x.b)[0]}`}</small>${x.free ? x.ready ? `<button data-out="${i}" class="hot">Вывести</button><button data-stake="${i}">Сыграть на него</button><small class="why">Друзья пополнили баланс, подарок ваш</small>` : `<button data-tab="friends">Друзья: ${Math.min(S.friends, NEED)} из ${NEED}</button><small class="why">Откроется, когда ${NEED} друга пополнят баланс от ${friendStars} звёзд</small>` : x.held ? `<small class="why">Заявка на проверке. Подарок придёт, как только мы её подтвердим</small>` : x.status === 'out' ? `<small class="why">Ждёт передачи</small><button data-owner="${x.id}">Написать @${GIFTER}</button><small class="why">Заявка №${x.id}. Напишите, и подарок передадут</small>` : `<button data-sell="${i}">Продать за ${money(x.v ?? val(x.g))}</button><button data-out="${i}">${x.dep ? 'Забрать обратно' : 'Вывести'}</button>${x.fee ? `<small class="why">Комиссия Telegram ${money(x.fee)}</small>` : ''}`}</div></div>`).join('')}</div></section>${note()}`
    : `${giftBar()}<div class="empty"><i class="lolly"></i><h2>Подарков пока нет</h2><p>Здесь появятся выигранные и присланные подарки.</p><button class="go" data-tab="cases" style="max-width:280px;margin:16px auto;color:#fff">К кейсам</button></div>`,
  friends: () => { const wait = S.inv.filter(x => x.free && !x.ready).length; return `<section class="rules"><h2 style="font-size:26px;margin:20px 0 6px">Друзья</h2><p>Крутите кейс для друзей раз в два дня. В нём всегда подарок дороже $6. Чтобы открыть его, нужны два новых друга.</p>
    <button class="go ${freeLeft('friends') ? 'alt' : ''}" data-free="friends">${freeLeft('friends') ? `Кейс для друзей через <span data-left="friends">${clock('friends')}</span>` : 'Крутить кейс для друзей'}</button>
    <div class="slots">${[0, 1].map(i => `<div class="${S.friends > i ? 'on' : ''}"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.500"/><path d="M3.500 21c0-5 3.500-7.500 8.500-7.500s8.500 2.500 8.500 7.500"/></svg><b>${S.friends > i ? 'Пополнил' : 'Ждём друга'}</b><span>от ${friendStars} звёзд</span></div>`).join('')}</div>
    <div class="letter"><small>Это сообщение получит друг</small><p>${esc(inviteText())}</p></div>
    <button class="go" data-invite>Отправить друзьям</button>
    <h2>Как это работает</h2><ol><li>Раз в два дня крутите кейс для друзей и получаете подарок.</li><li>Два новых друга заходят по вашей ссылке, каждый пополняет баланс минимум на ${friendStars} звёзд.</li><li>Подарок ваш: выведите его или сыграйте на него в кейсах. Продать его за звёзды нельзя.</li></ol><p>Ждут друзей: ${wait}. На каждый бесплатный подарок нужны два новых друга. Один друг засчитывается один раз.</p>
    ${live ? '' : `<div class="demo"><b>Кнопки для проверки</b><p>В настоящем приложении их не будет.</p><button class="go alt" data-demof>Друг пополнил на ${friendStars} звёзд</button><button class="go alt" data-demot>Сбросить таймеры кейсов</button></div>`}</section>${note()}`; }
};
const links = () => `<p class="links"><a href="https://t.me/${CHANNEL}" target="_blank" rel="noopener">Новости</a><a href="https://t.me/${SUPPORT}" target="_blank" rel="noopener">Поддержка</a></p>`;
// Возврат написан внизу каждого раздела: в «Инструкции» его больше нет, а знать его игрок должен до ставки
const odds = () => `Азартная игра: из 100 звёзд в среднем возвращается ${Math.round(CASE_RTP * 100)} в кейсах${Object.entries(CASE_OWN).map(([n, r]) => ` (в кейсе «${n}» ${Math.round(r * 100)})`).join('')} и ${Math.round(RTP * 100)} в играх (в Апгрейде за звёзды ${Math.round(UP_STARS * 100)}). Мишка считается за ${BEAR.worth}. Шансы всех кейсов есть в <button class="lnk" data-odds>«Инструкции»</button>.`;
const note = () => links() + `<p class="note">18+. ${odds()} ${live ? 'Средние цены подарков на 28.12.2026. <button class="lnk" data-rules>Правила</button>' : 'Демо-версия: баланс игровой, платежей и вывода нет. Средние цены подарков на 28.12.2026.'}</p>`;
// Строка сверху: настоящие выигрыши игроков, их присылает сервер. Пока их мало, крутятся подарки из кейсов с подписью «Можно выиграть».
let wins = [], liveKey, liveRow = '', liveT = 60;
const mask = n => { const x = n.replace(/^@/, ''); return [...x].slice(0, 2).join('') + '***'; };
const esc = t => t.replace(/[&<>"']/g, x => `&#${x.charCodeAt(0)};`);
function drawLive() {
  const real = wins.filter(w => GIFTS[w.g]), won = real.length >= 6;
  const list = won ? real : Object.keys(GIFTS).filter(g => !reserve?.out.includes(g)).sort((a, b) => GIFTS[b][1] - GIFTS[a][1]).slice(0, 24);
  const key = JSON.stringify([won, list, rate]); if (key === liveKey) return; liveKey = key;
  const row = list.map(x => won ? `<span>${img('t/' + x.g)}${esc(mask(x.n))} <b>${nm(x.g)}</b></span>` : `<span>${img('t/' + x)}<b>${nm(x)}</b>${money(val(x))}</span>`).join('');
  liveT = list.length * 3; liveRow = `<span class="tag">${won ? 'Выигрыши' : 'Можно выиграть'}</span><div><div style="--t:${liveT}s">${row}${row.replaceAll('<span', '<span aria-hidden="true"')}</div></div>`;
  document.querySelectorAll('.live').forEach(e => { e.innerHTML = liveRow; });
}
// Та же шапка внутри кейса и игры: логотип, баланс, строка. Строка продолжает ехать с того места, где была бы, а не сначала.
const topBar = () => `<div class="tb">${$('header .logo').outerHTML}<div class="bal"><button class="cur" data-topup aria-label="Пополнить баланс">${money(S.star)}</button><button data-topup aria-label="Пополнить баланс"><i>+</i></button></div></div><div class="live" style="--d:-${(Date.now() / 1000 % liveT).toFixed(1)}s">${liveRow}</div>`;
// Экран перерисовывается, только если в нём что-то изменилось: иначе картинки мигают и телефон работает впустую
let drawn;
function draw(top) { drawLive(); const h = VIEWS[tab](); if (h !== drawn) { $('#main').innerHTML = drawn = h; if (page) slideTo(page, false); } chrome(); paintOnline(); putFilm(); if (top) scrollTo(0, 0); }
function go(t) { const was = tab; tab = VIEWS[t] ? t : 'cases'; if (location.hash.slice(1) !== tab) history.replaceState(null, '', '#' + tab); draw(true); if (tab !== was) settle('#main'); if (tab !== was && !calmed) $('#main').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' }); }

// Если мишки в кейсе нет, при проигрыше в ленте видна сумма, которая вернётся на баланс
const lossCell = c => `<div class="cell back"><span><strong>${money(back(c))}</strong>на баланс</span></div>`;
// Цвет карточки по цене подарка.
const tier = (c, g) => { const k = g.replace(/-\d+$/, ''); if (!(c ? c.gifts.some(x => x.g === k) : FREE.includes(k))) return 't0'; const v = val(k); return v >= 3000 ? 't4' : v >= 1200 ? 't3' : v >= 600 ? 't2' : 't1'; };
const cell = (c, g) => g === TGB ? `<div class="cell mishka">${img(g)}</div>` : g ? `<div class="cell ${tier(c, g)}">${img(g)}</div>` : lossCell(c);
// Под лентой: что выпадает, от дорогого к дешёвому, цвет карточки по цене подарка. Ниже другие кейсы
const ttl = t => `<h3 class="ttl"><i></i>${t}<i></i></h3>`;
// Карточка приза. Шанс появляется на ней по нажатию
const pz = (cls, p, html) => `<button class="pz ${cls}" data-ch aria-pressed="false">${html}<em class="chp"><small>Шанс</small>${pctLow(p)}</em></button>`;
const bearCard = p => pz('z5', p, `${img(TGB)}<b>Мишка</b><span>${money(BEAR.worth)}</span>`);
const pzCard = (c, g) => { const out = false, p = c ? c.gifts.find(x => x.g === g).p : 1 / FREE.length; return pz(`${tier(c, g).replace('t', 'z')} ${out ? 'gone' : ''}`, p, `${img(g)}<b>${nm(g)}</b><span>${out ? 'Закончился' : money(val(g))}</span>`); };
const prizes = (c, list, extra = '') => `<div class="pzs ${c?.name === 'Чёрная карта' ? 'noir' : ''}">${[...list].sort((a, b) => val(b) - val(a)).map(g => pzCard(c, g)).join('')}${extra}</div>`;
// Шесть кейсов: сначала та же тематика, потом ближайшие по цене
const others = c => { const p = c?.price ?? 0, far = x => Math.abs(x.price - p) + (c && x.sec !== c.sec ? 1e6 : 0); return (c?.half ? FIFTY : CASES).filter(x => x !== c && !sold(x)).sort((a, b) => far(a) - far(b)).slice(0, 6); };
const more = c => { const l = others(c); return l.length ? `${ttl('Ещё кейсы')}<div class="grid mr">${l.map(x => card(x)).join('')}</div>` : ''; };
let cur, busy = false;
// На широком экране лента длиннее: с какой ячейки старт, где выигрыш и сколько ячеек после него
// Окно может стать широким уже после запуска: Telegram на компьютере раскрывает его на весь экран
const wideMq = matchMedia('(min-width:1000px)'), SIZE = [0, 132, 108, 92, 80, 72], GAP = 12;
let FROM, WIN, TAIL; const measure = () => { const w = wideMq.matches; FROM = w ? 8 : 2; WIN = FROM + 32; TAIL = w ? 10 : 6; }; measure();
function rewide() {
  if (busy) return void setTimeout(rewide, 400);
  measure(); const r = $('#dlg > .reels'); if (r) { r.outerHTML = cur ? reels(Array.from({ length: multi }, () => strip(cur)), reelStyle(cur)) : reels([freeStrip()]); idle(); }
}
wideMq.addEventListener('change', rewide);
addEventListener('resize', () => { if (!busy && $('#dlg > .reels') && !$('.reel.done')) idle(); });
let multi = 1; // сколько кейсов открываем за раз
// Когда лента крутится, она целиком идёт по настоящим шансам кейса, меняются только расцветки. Шансы собраны в «Инструкции»: chances() в safety.js.
const look = g => { const n = Math.floor(rnd() * ((LOOKS[g] || 0) + 1)); return n ? `${g}-${n}` : g; };
// До открытия лента стоит и просто показывает, что есть в кейсе, по кругу
function strip(c, g, done) { if (!done) { const l = c.farm ? c.gifts.flatMap(x => [null, null, x.g, null, null]) : [...c.gifts.map(x => x.g), ...(c.half ? [] : [bear(c) ? TGB : null])], k = Math.floor(rnd() * l.length); return Array.from({ length: WIN + TAIL }, (_, i) => { const x = l[(i + k) % l.length]; return cell(c, x && look(x)); }).join(''); } return Array.from({ length: WIN + TAIL }, (_, i) => { if (i === WIN && done) return cell(c, g); const x = roll(c); return cell(c, x && look(x)); }).join(''); }
// Подарок с обложки, которого в кейсе нет: об этом говорим сразу
const honest = c => c?.face ? `<p class="shown">${EXTRA[c.face]} в этом кейсе нет.</p>` : '';
// Ленты: одна на каждое открытие. Ячейка у стрелок крупнее, к краям они уменьшаются и тускнеют
const reels = (rows, style = '') => `<div class="reels" style="--s:${SIZE[rows.length]}px;${style}"><i class="ptr"></i>${rows.map(h => `<div class="reel"><div class="strip">${h}</div></div>`).join('')}<i class="ptr low"></i></div>`;
const reelStyle = c => `--ac:${ACCENT[kOf(c)]}`;
const pitch = () => SIZE[document.querySelectorAll('.strip').length] + GAP;
const center = i => $('.reel').clientWidth / 2 - (i * pitch() + (pitch() - GAP) / 2);
function put(st, x, w, step) {
  st.style.transform = `translateX(${x}px)`; const mid = (w / 2 - x - (step - GAP) / 2) / step, n = Math.ceil(w / step / 2) + 1;
  for (let i = Math.max(0, Math.floor(mid) - n - 2), to = Math.min(st.children.length - 1, Math.ceil(mid) + n + 2); i <= to; i++) { const d = Math.abs(i - mid), e = st.children[i], k = .82 + .3 * Math.max(0, 1 - d); if (e.k !== k) e.style.transform = `scale(${e.k = k})`; }
  return mid;
}
const idle = () => document.querySelectorAll('.strip').forEach(st => put(st, center(FROM), $('.reel').clientWidth, pitch()));
const ICON = { fast: '<path d="M13 2L5 13.500h6L10 22l9-12h-6.500z"/>', odds: '<path d="M9 9.200a3 3 0 1 1 4.400 2.600c-1 .6-1.400 1.200-1.400 2.200M12 17.500v.1"/><circle cx="12" cy="12" r="9.500"/>', on: '<path d="M4 9.500v5h4l5 4v-13l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', off: '<path d="M4 9.500v5h4l5 4v-13l-5 4zM17 9.500l5 5M22 9.500l-5 5"/>' };
const svg24 = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
const bar = many => `<div class="rbar">${many ? [1, 2, 3, 4, 5].map(n => `<button data-multi="${n}" aria-pressed="${n === multi}" aria-label="Открыть кейсов: ${n}"><small>x</small>${n}</button>`).join('') : ''}<button data-ui="fast" aria-pressed="${ui.fast}" aria-label="Без прокрутки">${svg24(ICON.fast)}</button><button data-odds aria-label="Инструкция">${svg24(ICON.odds)}</button><button data-ui="sound" aria-pressed="${ui.sound}" aria-label="Звук">${svg24(ui.sound ? ICON.on : ICON.off)}</button></div>`;
// Панель кейса: сколько открыть, открыть, в батл, настройки. На компьютере в одну строку
const mulBar = () => `<div class="mul" role="group" aria-label="Сколько открыть">${[1, 2, 3, 4, 5].map(n => `<button data-multi="${n}" aria-pressed="${n === multi}" aria-label="Открыть кейсов: ${n}"><small>x</small>${n}</button>`).join('')}</div>`;
const uiBar = () => `<div class="uis"><button data-ui="fast" aria-pressed="${ui.fast}" aria-label="Без прокрутки">${svg24(ICON.fast)}</button><button data-odds aria-label="Инструкция">${svg24(ICON.odds)}</button><button data-ui="sound" aria-pressed="${ui.sound}" aria-label="Звук">${svg24(ui.sound ? ICON.on : ICON.off)}</button></div>`;
const rebar = () => { const set = (s, h) => { const b = $(s); if (b) b.outerHTML = h; }; set('.rbar', bar(false)); set('.mul', mulBar()); set('.uis', uiBar()); };

// Игрок вернулся в приложение: подарок мог уже прийти
document.addEventListener('visibilitychange', () => { if (live && !document.hidden && !busy && tab === 'gifts') call('state').then(() => draw()).catch(() => {}); });
function openCase(i) {
  cur = pool()[i]; multi = 1; const c = cur, p = c.price; if (c.farm) return openFarm();
  $('#dlg').innerHTML = `${topBar()}<div class="dh"><button class="rb" data-close aria-label="Назад"><svg viewBox="0 0 20 20"><path d="M12.500 4L6.500 10l6 6"/></svg></button>${img(c.face || c.main, 'thumb')}<h2>${c.name}</h2><span class="price">${money(p)}</span></div>
   ${reels([strip(c)], reelStyle(c))}
   <div class="pad"><div class="cbar">${mulBar()}<button class="go" id="open"></button><button class="go duelgo" data-tobattle><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l10 10M20 4L10 14M6 12l6 6M18 12l-6 6M7 17l-3 3M17 17l3 3"/></svg>В батл</button>${uiBar()}</div>${honest(c)}
   ${ttl('Что может выпасть')}<p class="shown mid">Нажмите на подарок, чтобы увидеть шанс. Расцветка может отличаться.</p>
   ${prizes(c, c.gifts.map(x => x.g), c.half ? '' : bear(c) ? bearCard(1 - c.win) : pz('z0', 1 - c.win, `<svg class="ic"><use href="#star"/></svg><b>Без подарка</b><span>${money(back(c))} на баланс</span>`))}
   ${more(c)}</div>`;
  if (!$('#dlg').open) $('#dlg').showModal(); tgBack();
  $('#dlg').scrollTop = 0; idle(); label(); settle('#dlg');
}
const byGift = c => S.bonus >= c.price; // хватает ли ставки подарком
const starsFor = c => (multi - Math.min(multi, Math.floor(S.bonus / c.price))) * c.price; // сколько звёзд нужно на всю серию
function setMulti(n) { if (busy || !cur) return; multi = n; const c = cur; $('.reels').outerHTML = reels(Array.from({ length: n }, () => strip(c)), reelStyle(c)); idle(); rebar(); label(); }
function label() {
  const b = $('#open'); if (!b) return;
  if (!cur) { b.disabled = busy || !!freeLeft(); b.innerHTML = busy ? 'Открываем' : freeLeft() ? `Через <span data-left="${freeKind}">${clock()}</span>` : 'Крутить бесплатно'; return; }
  const p = starsFor(cur); // не хватает звёзд: кнопка та же, по нажатию откроется пополнение
  b.disabled = busy || sold(cur); b.innerHTML = busy ? 'Открываем' : sold(cur) ? 'Подарки закончились' : !p ? `Открыть за ставку подарком` : `Открыть за ${money(p)}`;
}
async function play() {
  if (busy) return; if (!cur) return playFree();
  const c = cur, p = c.price;
  if (S.star < starsFor(c)) { openPay(); return; }
  if (live && !S.accepted) { openRules(); return; }
  sound.wake(); busy = true; label(); let list, stopped;
  if (live) {
    // Исходы выбирает и записывает сервер, приложение только показывает их
    try { const j = await call('play', { i: pool().indexOf(c), name: c.name, price: p, n: multi }); list = j.list || [j]; stopped = j.stopped; } catch (e) { busy = false; label(); oops(e); return; }
  } else {
    list = Array.from({ length: multi }, () => {
      const g = roll(c), b = anyBd(), ret = g ? 0 : back(c);
      if (byGift(c)) S.bonus -= p; else S.star -= p;
      if (S.bonus < CHEAPEST) S.bonus = 0; // меньше самого дешёвого кейса
      if (g) S.inv.unshift({ g, b }); else S.star += ret;
      return { g, b, ret };
    }); save();
  }
  bal(Math.max(0, S.star - list.reduce((a, x) => a + x.ret, 0)));
  await spin(list.map(x => strip(c, x.g, true)), reelStyle(c), list.map(x => !!x.g && x.g !== TGB));
  busy = false; draw(); label();
  if (list.length > 1 || stopped) results(c, list, stopped); else result(c, list[0].g, list[0].b, list[0].ret, p);
}
// Прокрутка. Лента тормозит внутри выигранной ячейки, а потом плавно доезжает точно до её середины.
async function spin(rows, style = '', won = rows.map(() => true)) {
  $('.reels').outerHTML = reels(rows, style); $('#dlg').scrollTo({ top: 0 }); fx.on($('.reels'));
  const sts = [...document.querySelectorAll('.strip')], w = $('.reel').clientWidth, step = pitch(), from = center(FROM), end = center(WIN);
  const land = i => { const e = sts[i].children[WIN]; put(sts[i], end, w, step); sts[i].parentNode.classList.add('done'); e.classList.add('won'); if (won[i]) { fx.sparks(fx.at(e), 26); fx.ring(fx.at(e), step * .9); sound.land(); } else sound.tick(.6); };
  if (ui.fast || calmed) { sts.forEach((_, i) => land(i)); return new Promise(r => setTimeout(r, calmed ? 0 : 450)); }
  sts.forEach(st => put(st, from, w, step));
  // Ленты стартуют, когда картинки загружены, но ждут не дольше секунды
  await Promise.race([Promise.all(sts.flatMap(st => [...st.querySelectorAll('img')]).map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 1000))]);
  const t0 = performance.now(), SETTLE = 420, runs = sts.map((st, i) => ({ st, long: 4000 + i * 420, miss: end + (rnd() - .5) * step * .56, at: FROM, over: false }));
  await new Promise(ok => {
    const frame = () => {
      if (!sts[0].isConnected) return ok(); const t = performance.now() - t0; let left = 0, click = 0;
      runs.forEach((q, i) => {
        if (q.over) return; left++;
        if (t < q.long) { const k = 1 - (1 - t / q.long) ** 4, mid = Math.round(put(q.st, from + (q.miss - from) * k, w, step)); if (mid !== q.at) { q.at = mid; click = Math.max(click, .25 + .5 * k); } }
        else if (t < q.long + SETTLE) { const k = (t - q.long) / SETTLE; put(q.st, q.miss + (end - q.miss) * (.5 - Math.cos(k * Math.PI) / 2), w, step); }
        else { q.over = true; land(i); }
      });
      if (click) sound.tick(click); left ? requestAnimationFrame(frame) : ok();
    }; frame();
  });
  await new Promise(r => setTimeout(r, 650));
}
// Итог серии: всё, что выпало, и честный счёт
function results(c, list, stopped) {
  const got = list.filter(x => x.g && x.g !== TGB), bears = list.filter(x => x.g === TGB).length, worthAll = got.reduce((a, x) => a + val(x.g), 0), ret = list.reduce((a, x) => a + x.ret, 0);
  $('#res').innerHTML = `<div class="pad loots"><h2>${got.length ? `Подарков: ${got.length} из ${list.length}` : bears ? 'Только мишки' : 'Без подарков'}</h2><div class="loot">${list.map(x => x.g ? `<div style="${bd(x.b)}">${img(x.g)}<b>${nm(x.g)}</b><span>${money(cost(x.g))}</span></div>` : `<div class="no"><b>Без подарка</b><span>${money(x.ret)}</span></div>`).join('')}</div>
    <p>Потрачено ${money(c.price * list.length)}<br>Подарки на ${money(worthAll)}${bears ? `<br>Мишек: ${bears}. Каждого можно забрать или продать за ${money(BEAR.sell)}` : ''}${ret ? `<br>На баланс ${money(ret)}` : ''}</p>${stopped ? `<p>Открыли ${list.length} из ${multi}. ${esc(stopped)}. За остальные звёзды не списаны.</p>` : ''}<button class="go" data-ok>Понятно</button>${toUp(list.filter(x => x.g).map(x => x.g))}<div class="row"><button class="go alt" data-again>Ещё раз</button></div></div>`;
  $('#res').showModal(); tgBack(); if (got.length) { prizeFx.on($('.loots')); if (worthAll + bears * BEAR.sell + ret > c.price * list.length) prizeFx.party(); }
}

// Бесплатные кейсы: daily для всех раз в день, friends раз в два дня, его подарок открывают двое друзей
let freeKind = 'daily';
const freeLeft = (k = freeKind) => Math.max(0, (k === 'daily' ? (S.daily || 0) + DAY : S.last + FREE_WAIT) - Date.now());
const clock = (k = freeKind) => { const m = Math.ceil(freeLeft(k) / 6e4); return `${Math.floor(m / 60)} ч ${m % 60} мин`; };
const DAILYC = { gifts: [{ g: DAILY_GIFT }] }, dailyCell = x => x.n ? `<div class="cell back"><span><strong>${money(x.n)}</strong>на баланс</span></div>` : cell(DAILYC, look(x.g));
// В ежедневном кейсе вся лента по настоящим шансам. В кейсе для друзей выпадает один из FREE с равным шансом
const freeStrip = won => Array.from({ length: WIN + TAIL }, (_, i) => freeKind === 'daily' ? dailyCell(i === WIN && won ? won : rollDaily()) : cell(null, i === WIN && won ? won.g : look(pick(FREE)))).join('');
const dailyPrizes = () => `<div class="pzs">${DAILY.map(x => pz(x.g === TGB ? 'z5' : x.g ? 'z2' : 'z0', x.p, `${x.g ? img(x.g) : '<svg class="ic"><use href="#star"/></svg>'}<b>${x.g ? nm(x.g) : `${x.from}–${x.to} звёзд`}</b><span>${x.g ? money(cost(x.g)) : 'на баланс'}</span>`)).join('')}</div>`;
function openFree(k = 'daily') {
  cur = null; freeKind = k; const day = k === 'daily';
  $('#dlg').innerHTML = `${topBar()}<div class="dh"><button class="rb" data-close aria-label="Назад"><svg viewBox="0 0 20 20"><path d="M12.500 4L6.500 10l6 6"/></svg></button><h2>${day ? 'Ежедневный кейс' : 'Кейс для друзей'}</h2></div>
   ${reels([freeStrip()])}
   <div class="pad"><div class="cbar one"><button class="go" id="open"></button>${uiBar()}</div>${day ? `<p class="shown">Бесплатно раз в день и без проигрыша.</p>${ttl('Что может выпасть')}<p class="shown mid">Нажмите на приз, чтобы увидеть шанс.</p>${dailyPrizes()}`
    : `${honest()}<h3>Как забрать подарок</h3><ol><li>Пригласите двух друзей.</li><li>Каждый пополняет баланс минимум на ${friendStars} звёзд.</li><li>Выведите подарок или сыграйте на него в кейсах.</li></ol>${ttl('Выпадает один из этих')}<p class="shown mid">Нажмите на подарок, чтобы увидеть шанс.</p>${prizes(null, FREE)}`}${more(null)}</div>`;
  if (!$('#dlg').open) $('#dlg').showModal(); tgBack();
  $('#dlg').scrollTop = 0; idle(); label(); settle('#dlg');
}
async function playDaily() {
  busy = true; label(); let x;
  if (live) { try { const { g, b, n } = await call('daily'); x = { g, b, n }; } catch (e) { busy = false; label(); oops(e); return; } }
  else { x = rollDaily(); S.daily = Date.now(); if (x.g) { x.b = anyBd(); S.inv.unshift({ g: x.g, b: x.b }); } else S.star += x.n; save(); label(); }
  await spin([freeStrip(x)]);
  busy = false; draw(); label(); const bear = x.g === TGB, sum = bear ? BEAR.sell : x.g && val(x.g);
  $('#res').innerHTML = x.g ? `<div class="big" style="${bear ? '--a:#5b4a45;--b:#2a2024' : bd(x.b)}">${img(x.g)}</div><div class="pad"><h2>${nm(x.g)}</h2><p>${bear ? `Подарок Telegram за ${money(BEAR.worth)}` : `Цена ${money(sum)}`}. Он уже в «Подарках»: можно забрать себе или продать.</p><button class="go" data-ok>Забрать</button><div class="row"><button class="go alt" data-sellnow>Продать ${money(sum)}</button></div></div>`
    : `<div class="big" style="--a:#5a4420;--b:#1c1718"><span class="disp">+${money(x.n)}</span></div><div class="pad"><h2>Звёзды на балансе</h2><p>Следующий бесплатный кейс через день</p><button class="go" data-ok>Забрать</button></div>`;
  $('#res').showModal(); tgBack(); prize(x.g === DAILY_GIFT);
}
async function playFree() {
  if (freeLeft()) return; sound.wake();
  if (live && !S.accepted) { openRules(); return; }
  if (freeKind === 'daily') return playDaily();
  busy = true; label(); let g, b, x;
  if (live) {
    try { ({ g, b } = await call('free')); } catch (e) { busy = false; label(); oops(e); return; }
    x = S.inv[0];
  } else {
    g = pick(FREE); b = anyBd(); x = { g, b, free: true };
    S.last = Date.now(); S.inv.unshift(x); unlock(); save(); label();
  }
  await spin([freeStrip({ g })]);
  busy = false; draw(); label();
  $('#res').innerHTML = `<div class="big" style="${bd(b)}">${img(g)}</div><div class="pad"><h2>${nm(g)}</h2><p>${x.ready ? 'Друзья уже есть, подарок можно вывести' : `Пригласите ${NEED} друзей с пополнением от ${friendStars} звёзд, чтобы забрать подарок`}</p><button class="go" data-goto="${x.ready ? 'gifts' : 'friends'}">${x.ready ? 'К моим подаркам' : 'Пригласить друзей'}</button><div class="row"><button class="go alt" data-ok>Позже</button></div></div>`;
  $('#res').showModal(); tgBack(); prize();
}
// Каждые два друга открывают один подарок, начиная с самого старого
function unlock() { for (let i = S.inv.length - 1; i >= 0 && S.friends >= NEED; i--) { const x = S.inv[i]; if (x.free && !x.ready) { x.ready = true; S.friends -= NEED; } } }
async function stake(i) {
  const x = S.inv[i];
  if (live) { if (!await act(() => call('stake', { id: x.id }))) return; } else { S.inv.splice(i, 1); S.bonus += val(x.g); save(); }
  go('cases'); toast(`${nm(x.g)} поставлен. Выберите кейс`); }
setInterval(() => { document.querySelectorAll('[data-left]').forEach(e => { const k = e.dataset.left; if (freeLeft(k)) e.textContent = clock(k); else { draw(); label(); } }); }, 20000);

// Предложение после выигрыша: сразу с условием, чем человек рискует
const toUp = g => g.length && ONGAMES.includes('upgrade') ? `<div class="toup"><button class="go upgo" data-toup="${g.join(' ')}"><svg viewBox="0 0 24 24"><path d="M5 13l7-7 7 7M5 20l7-7 7 7"/></svg>В апгрейд</button><p>Можно поставить ${g.length > 1 ? 'эти подарки' : 'его'} на подарок дороже. Если мимо, ${g.length > 1 ? 'они пропадут' : 'он пропадёт'}.</p></div>` : '';
function result(c, g, b, ret, p) {
  $('#res').innerHTML = g === TGB ? `<div class="big" style="--a:#5b4a45;--b:#2a2024">${img(g)}</div><div class="pad"><h2>Мишка</h2><p>Подарок Telegram за ${money(BEAR.worth)}. Он уже в «Подарках»: можно забрать себе или продать.</p><button class="go" data-ok>Забрать</button>${toUp([TGB])}<div class="row"><button class="go alt" data-sellnow>Продать ${money(BEAR.sell)}</button><button class="go alt" data-again>Ещё раз</button></div></div>`
    : g ? `<div class="big" style="${bd(b)}">${img(g)}</div><div class="pad"><h2>${nm(g)}</h2><p>Фон ${bdOf(b)[0]}, цена ${money(val(g))}</p><button class="go" data-ok>Забрать</button>${toUp([g])}<div class="row"><button class="go alt" data-sellnow>Продать</button><button class="go alt" data-again>Ещё раз</button></div></div>`
    : `<div class="big" style="--a:#3a3132;--b:#1c1718"><span class="disp">${money(ret)}</span></div><div class="pad"><h2>Без подарка</h2><p>Эта сумма вернулась на баланс</p><button class="go" data-ok>Понятно</button><div class="row"><button class="go alt" data-again>Ещё раз за ${money(p)}</button></div></div>`;
  $('#res').showModal(); tgBack(); if (g && g !== TGB) prize(val(g) >= p * 3);
}
async function sell(i) {
  const x = S.inv[i];
  if (live) { if (!await act(() => call('sell', { id: x.id, v: x.v }))) return; } else { S.inv.splice(i, 1); S.star += val(x.g); save(); }
  draw(); refreshGifts(); if ($('#open')) label(); toast(`${nm(x.g)} продан`); }
async function withdraw(i) {
  const x = S.inv[i];
  if (!live) return toast('В демо-версии вывода нет');
  const j = await act(() => call('withdraw', { id: x.id })); if (!j) return;
  draw(); refreshGifts();
  $('#res').innerHTML = `<div class="big" style="${bd(x.b)}">${img(x.g)}</div><div class="pad"><h2>Заявка №${x.id}</h2><p>Напишите аккаунту @${GIFTER}, и он передаст вам ${nm(x.g)}. Подарки отдаёт человек, поэтому это не мгновенно.</p><button class="go" data-owner="${x.id}">Написать @${GIFTER}</button><div class="row"><button class="go alt" data-ok>Позже</button></div></div>`;
  if (!$('#res').open) $('#res').showModal(); tgBack();
  if (TG) writeGifter(String(x.id)); // чат открывается сразу, окно с заявкой остаётся на случай, если его закрыли
}
// Чат с аккаунтом выдачи: сообщение уже набрано, в нём номер заявки и номер игрока
const nick = () => { const n = TG?.initDataUnsafe?.user?.username; return n ? `\nМой ник: @${n}` : ''; };
function writeGifter(id) {
  const x = S.inv.find(v => String(v.id) === id), t = x ? `Привет! Забираю подарок из UPSOS.\nЗаявка №${x.id}: ${nm(x.g)}${nick()}\nМой номер: ${me}` : `Привет! Хочу прислать подарок в UPSOS и добавить его на баланс.\nМой номер: ${me}`, url = `https://t.me/${GIFTER}?text=${encodeURIComponent(t)}`;
  TG ? TG.openTelegramLink(url) : window.open(url, '_blank', 'noopener');
}
// Приглашение. Условия написаны целиком: друг тратит настоящие звёзды и должен знать об этом до перехода
const inviteText = () => { const x = S.inv.find(v => v.free && !v.ready); return `🎁 ПОМОГИ МНЕ ЗАБРАТЬ ПОДАРОК!

${x ? `Мне выпал ${nm(x.g)} в UPSOS` : 'Хочу забрать подарок Telegram в UPSOS'}, но он откроется, только если придут ${NEED} новых друга. Очень нужен ты 🙏

Что сделать:
1️⃣ Открой бота по моей ссылке
2️⃣ Пополни баланс от ${friendStars} звёзд. Они останутся у тебя, на них можно открывать кейсы. Вывести их обратно звёздами нельзя
3️⃣ Крути и сам: каждый день один бесплатный кейс

🔞 Только 18+. Это азартная игра, звёзды можно проиграть.`; };
function invite() {
  if (!live) return toast('Сейчас демо: звёзды ненастоящие, звать друзей пока некуда');
  TG.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${BOT}?startapp=ref_${me}`)}&text=${encodeURIComponent(tr(inviteText()))}`);
}

// ---------- Пополнение ----------
const SUMS = [50, 250, 500, 1000, 2500, 5000], MAX = 10000;
let sum = 500, waiting = false;
const cin = n => starSum(n); // пополнение: только звёзды, ровно столько спишет Telegram
let payStep = 0; // 0: выбор способа, 1: сумма в звёздах
const CHEV = '<i class="chev"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></i>';
function openPay(step) {
  if (step !== undefined) payStep = step; else if (!$('#pay').open) payStep = 0; if (waiting) payStep = 1;
  const x = '<button class="px" data-payx aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  const top = payStep ? `<div class="ph"><button class="px" data-pstep="0" aria-label="Назад"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div><h2>Telegram Stars</h2><p>Выберите сумму</p></div>${x}</div>` : `<div class="ph"><div><h2>Пополнение баланса</h2><p>Выберите способ пополнения</p></div>${x}</div>`;
  const debt = S.debt ? `<p class="note">Долг по возвращённому платежу: ${cin(S.debt)}. Он спишется из следующего пополнения.</p>` : '';
  $('#pay').innerHTML = `<i class="grab" aria-hidden="true"></i>${top}<div class="pad"><div class="pbal"><svg class="ic"><use href="#star"/></svg><span>На балансе<b>${S.star.toLocaleString('ru-RU')}</b></span></div>${debt}
    ${payStep ? `<div class="sums">${SUMS.map(v => `<button data-sum="${v}" aria-pressed="${v === sum}">${cin(v)}</button>`).join('')}</div>
    <label class="own" for="own">Своя сумма<input id="own" inputmode="numeric" autocomplete="off" value="${sum}"></label>
    <button class="go" id="paygo" ${payOk() && !waiting ? '' : 'disabled'}>${payLabel()}</button><p class="how">${live ? 'Откроется окно оплаты Telegram. Звёзды на балансе нельзя вывести, вывести можно выигранные подарки.' : 'Это демо: звёзды не списываются, баланс игровой.'}</p>`
    : `<button class="pway" data-pstep="1"><svg class="ic"><use href="#star"/></svg><span><b>Telegram Stars</b><small>Оплата прямо в Telegram</small></span>${CHEV}</button>
    <button class="pway" data-pgift><em><svg viewBox="0 0 24 24"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C8 7 6.500 5.500 7.500 4S11 4 12 7c1-3 3.500-4.500 4.500-3S16 7 12 7z"/></svg></em><span><b>Подарки Telegram</b><small>Пришлите свой подарок, добавим его вам</small></span>${CHEV}</button>
    ${S.ops.length ? `<h3>Последние пополнения</h3>${S.ops.map(o => `<div class="pr op"><div>${o.refunded ? 'Возвращено' : 'Звёзды'}<small>${new Date(o.t).toLocaleString(ui.lang === 'en' ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</small></div><b>${o.refunded ? '' : '+'}${cin(o.n)}</b></div>`).join('')}` : ''}`}</div>`;
  if (!$('#pay').open) $('#pay').showModal();
  tgBack();
}
const payOk = () => Number.isInteger(sum) && sum >= (live ? minTopup : 50) && sum <= MAX;
const payLabel = () => waiting ? 'Ждём оплату' : payOk() ? `Пополнить на ${cin(sum)}` : `От ${live ? minTopup : 50} до 10 000 звёзд`;
async function pay() {
  if (!payOk() || waiting) return;
  const n = sum;
  if (!live) { S.star += n; S.ops = [{ n, t: Date.now() }, ...S.ops].slice(0, 8); save(); return paidDone(n); }
  if (!S.accepted) { openRules(); return; }
  if (!tgHas('6.1')) return toast('Обновите Telegram, чтобы платить звёздами');
  waiting = true; openPay();
  try {
    const { link } = await call('invoice', { n }), before = S.ops[0]?.t || 0;
    const status = await new Promise(ok => TG.openInvoice(link, ok));
    if (status === 'paid' || status === 'pending') {
      // Баланс пополняет сервер, когда Telegram подтвердит платёж. Обычно это секунда-две.
      for (let i = 0; i < 12 && (S.ops[0]?.t || 0) <= before; i++) { await new Promise(r => setTimeout(r, 1000)); await call('state').catch(() => {}); }
      waiting = false;
      if ((S.ops[0]?.t || 0) > before) paidDone(n); else { openPay(); toast('Платёж ещё обрабатывается. Баланс обновится сам'); }
    } else { waiting = false; openPay(); if (status === 'failed') toast('Оплата не прошла, звёзды не списаны'); }
  } catch (e) { waiting = false; openPay(); toast(e.message); }
}
function paidDone(n) { draw(); label(); openPay(); $('#pay').scrollTop = 0; toast(`Зачислено звёзд: ${n.toLocaleString('ru-RU')}`); }

// ---------- Правила и возраст ----------
function openRules() {
  $('#res').innerHTML = `<div class="pad rl"><h2>Правила UPSOS</h2><p class="rules-text"></p>${S.accepted ? '<button class="go" data-ok>Понятно</button>' : '<button class="go" data-accept>Мне есть 18, принимаю</button><div class="row"><button class="go alt" data-ok>Отмена</button></div>'}</div>`;
  $('.rules-text').textContent = rules;
  $('#res').showModal(); tgBack();
}

// ---------- Подписка на канал ----------
function openSub() {
  $('#res').innerHTML = `<div class="pad"><h2>Подпишитесь на канал</h2><p>Кейсы открываются подписчикам @${CHANNEL}. Там новости и новые подарки.</p><button class="go" data-chan>Открыть канал</button><div class="row"><button class="go alt" data-subbed>Я подписался</button></div></div>`;
  if (!$('#res').open) $('#res').showModal(); tgBack();
}

// ---------- Telegram ----------
const tgHas = v => TG && TG.isVersionAtLeast(v);
const topDialog = () => ['#res', '#pay', '#dlg'].map(s => $(s)).find(d => d.open);
function tgBack() { if (tgHas('6.1')) topDialog() ? TG.BackButton.show() : TG.BackButton.hide(); }
if (TG) {
  TG.ready(); TG.expand();
  // На компьютере просим полный экран, чтобы открылась широкая версия. Если Telegram отказал, пробуем ещё раз по первому нажатию. Выйти можно клавишей Esc.
  if (tgHas('8.0') && ['tdesktop', 'macos', 'unigram', 'web', 'weba', 'webk'].includes(TG.platform) && screen.width >= 1000) {
    const full = () => { if (!TG.isFullscreen && innerWidth < 1000) try { TG.requestFullscreen(); } catch {} };
    full(); TG.onEvent('fullscreenFailed', () => document.addEventListener('click', full, { once: true }));
  }
  if (tgHas('6.1')) { TG.setHeaderColor('#000000'); TG.setBackgroundColor('#000000'); TG.BackButton.onClick(() => { if (!busy) topDialog()?.close(); }); }
  if (tgHas('7.7')) TG.disableVerticalSwipes(); // чтобы прокрутка вниз не закрывала приложение
}
// Окно открывается без рамки на первой кнопке: фокус получает само окно
document.querySelectorAll('dialog').forEach(d => { d.addEventListener('close', tgBack); const show = d.showModal.bind(d); d.showModal = () => { show(); d.focus({ preventScroll: true }); }; });
function refilter(focus) { const x = $('.fchips')?.scrollLeft || 0, y = scrollY; draw(); scrollTo(0, y); const c = $('.fchips'); if (c) { c.scrollLeft = x; c.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } if (focus) $('#fq')?.focus(); }
document.addEventListener('input', e => { if (e.target.id !== 'fq') return; flt.q = e.target.value; $('#caselist').innerHTML = caseList(); drawn = null; });
document.addEventListener('click', e => {
  const l = e.target.closest('.links a'); if (l && TG) { e.preventDefault(); TG.openTelegramLink(l.href); return; }
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.tab) go(d.tab);
  else if (d.case) { if (!busy) openCase(+d.case); }
  else if ('fs' in d) { flt.sec = d.fs === '' ? null : +d.fs; refilter(); }
  else if ('fq' in d) { flt.q = ''; refilter(true); }
  else if ('fx' in d) { flt.q = null; refilter(); }
  else if ('fsort' in d) { flt.sort = (flt.sort + 1) % 3; refilter(); toast(SORTS[flt.sort]); }
  else if ('freset' in d) { flt.sec = flt.q = null; refilter(); }
  else if (d.pstep) openPay(+d.pstep);
  else if ('pgift' in d) { $('#pay').close(); if (!busy) openGifts('send'); }
  else if (d.sell) sell(+d.sell);
  else if (d.out) withdraw(+d.out);
  else if ('owner' in d) writeGifter(d.owner);
  else if ('chan' in d) TG ? TG.openTelegramLink(`https://t.me/${CHANNEL}`) : open(`https://t.me/${CHANNEL}`);
  else if ('subbed' in d) act(async () => { try { await call('sub'); } catch (e) { throw new Error(e.sub ? 'Пока не видим подписку. Подпишитесь и нажмите ещё раз' : e.message); } $('#res').close(); toast('Спасибо! Кейсы открыты'); });
  else if ('rules' in d) openRules();
  else if ('ch' in d) { const on = t.getAttribute('aria-pressed') === 'true'; document.querySelectorAll('.pz[aria-pressed=true]').forEach(e => e.setAttribute('aria-pressed', false)); t.setAttribute('aria-pressed', !on); }
  else if ('odds' in d) { if (!busy) openGuide(); }
  else if (d.multi) setMulti(+d.multi);
  else if (d.boost) setBoost(+d.boost);
  else if (d.bstep) setBoost(FARM.indexOf(cur) + +d.bstep);
  else if (d.ui) { ui[d.ui] = !ui[d.ui]; saveUi(); rebar(); if (d.ui === 'sound' && ui.sound) { sound.wake(); sound.land(); } }
  else if ('tobattle' in d) toBattle();
  else if ('accept' in d) act(() => call('accept')).then(ok => { if (ok) { $('#res').close(); toast('Готово, можно играть'); } });
  else if ('close' in d) { if (!busy) $('#dlg').close(); }
  else if ('ok' in d) $('#res').close();
  else if ('toup' in d) toUpgrade(d.toup.split(' '));
  else if ('sellnow' in d) { $('#res').close(); sell(0); }
  else if ('again' in d) { $('#res').close(); play(); }
  else if (t.id === 'open') play();
  else if (t.id === 'add') openPay();
  else if ('topup' in d) { if (!busy) openPay(); }
  else if ('payx' in d) $('#pay').close();
  else if (d.sum) { sum = +d.sum; openPay(); }
  else if (t.id === 'paygo') pay();
  else if (t.id === 'cur') openPay();
  else if ('free' in d) { if (!busy) openFree(d.free || 'daily'); }
  else if (d.goto) { $('#res').close(); $('#dlg').close(); go(d.goto); }
  else if (d.stake) stake(+d.stake);
  else if ('invite' in d) invite();
  else if ('demof' in d) { S.friends++; const was = S.inv.filter(x => x.ready).length; unlock(); save(); draw(); toast(S.inv.filter(x => x.ready).length > was ? 'Подарок открыт, он в «Моих подарках»' : 'Друг засчитан'); }
  else if ('demot' in d) { S.last = S.daily = 0; save(); draw(); toast('Бесплатные кейсы снова доступны'); }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'own') return;
  sum = Number(e.target.value.replace(/\s/g, '')) || 0;
  $('#paygo').innerHTML = payLabel(); $('#paygo').disabled = !payOk();
  document.querySelectorAll('[data-sum]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.sum === sum));
});
$('#dlg').addEventListener('cancel', e => { if (busy) e.preventDefault(); });
addEventListener('hashchange', () => go(location.hash.slice(1)));
