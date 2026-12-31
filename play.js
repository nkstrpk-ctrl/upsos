// Экраны игр. На сервере исход уже решён, здесь он только показывается. Без сервера те же правила из games.js считаются на месте.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const x2 = m => '×' + String(m).replace('.', ','), swirl = '<path d="M14 14c0-2 3-2 3 .5s-3.500 4-6 2-2-7 2-8.500 9 1.500 9 6.500-4.500 8.500-9 8.500" fill="none" stroke-width="2.600" stroke-linecap="round"/>';
const pop = (x, y, r, a = '#ff4b33', b = '#fff0e9') => `<g transform="translate(${x - r} ${y - r}) scale(${r / 14})"><circle cx="14" cy="14" r="14" fill="${a}"/><g stroke="${b}">${swirl}</g></g>`;
const BOMB = '<svg viewBox="0 0 40 40"><circle cx="18" cy="24" r="12" fill="#ff4b33"/><path d="M26 15l4-5q3-3 5 1" fill="none" stroke="#fff0e9" stroke-width="3" stroke-linecap="round"/><path d="M12 21q2-5 6-5" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/></svg>';
const BOLT = '<path d="M34 0L8 44h20L16 84 58 32H36L48 0z" fill="#fff0e9"/>';
const ALLG = {
  upgrade: { t: 'Апгрейд', how: 'Поставьте свои подарки или звёзды и выберите приз дороже. Со звёздами шанс меньше. Чем дороже приз, тем меньше золотая зона. Стрелка остановилась в зоне: подарок ваш. Мимо: ставка сгорает.', c: 'red', art: () => scene('upgrade') + img('diamondring', 'g1') + '<svg class="up" viewBox="0 0 60 60"><path d="M8 34l22-20 22 20M8 54l22-20 22 20" fill="none" stroke="#ffd98a" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/></svg>' },
  battle: { t: 'Кейсы PvP', pvp: 1, how: 'Двое открывают один и тот же кейс. Кому выпало дороже, тот забирает оба выигрыша.', c: 'split', art: () => scene('battle') + img('lightsword', 'g2') + img('lootbag', 'g3') + `<svg class="bolt" viewBox="0 0 66 84">${BOLT.replace('#fff0e9', '#ffd98a')}</svg>` },
  rocket: { how: 'Множитель растёт, пока ракета летит. Заберите выигрыш, пока её не сбил метеорит.' },
  claw: { how: 'Выберите приз, и лапа поедет за ним. Чем больше множитель, тем реже лапа удерживает приз.' },
  bubble: { how: 'Каждый вдох увеличивает пузырь и выигрыш. Заберите, пока он не лопнул.' },
  show: { how: 'Выберите поля и крутите колесо. Ставка делится между ними поровну. На двух полях ждут бонусы: шкатулки и тарелки.' },
  loto: { how: 'Загадайте от одного до пяти подарков. Автомат выдаст шесть из двадцати четырёх. Чем больше совпало, тем больше выигрыш.' },
  cascade: { how: 'Соберите 8 одинаковых подарков в любых местах. Они сгорают, сверху падают новые, и всё считается заново.' },
  flight: { how: 'Птица собирает бонусы по дороге. Долетит до леденца: ставка умножается. Промахнётся: ставка сгорает.', c: 'cream', art: () => scene('flight') + img('rarebird', 'g1') },
  mines: { how: 'Открывайте ячейки. Каждая конфета увеличивает выигрыш, мина сжигает ставку. Забрать можно в любой момент.', c: 'red', art: () => scene('mines') + BOMB.replace('<svg', '<svg class="g7"') + img('lolpop', 'g8') },
  plinko: { how: 'Леденец падает по гвоздикам. Чем дальше от середины, тем больше множитель.', c: 'dark', art: () => scene('plinko') + `<svg class="full" viewBox="0 0 120 120">${[1, 2, 3, 4, 5, 6].flatMap(r => Array.from({ length: r + 1 }, (_, i) => `<circle cx="${60 + (i - r / 2) * 15}" cy="${12 + r * 14}" r="2.600" fill="#fff"/>`)).join('')}${pop(67, 47, 9)}</svg>` },
  storm: { how: 'Молния бьёт в одну из конфет. Какая конфета, такой и множитель.', c: 'dark', art: () => scene('storm') + img('crystalball', 'g5') },
  road: { how: 'Переводите мишку через дорогу. Каждая полоса увеличивает выигрыш, машина сжигает ставку.', c: 'cream', art: () => scene('road') + img('toybear', 'g1') },
  blackjack: { how: 'Наберите больше дилера, но не больше 21. Дилер останавливается на 17.', c: 'dark', art: () => scene('blackjack') + `<div class="fan">${cardUI(39)}${cardUI(12)}</div>` },
  merge: { t: 'Слияние', how: 'Соедините от двух до пяти подарков и получите один: большой или маленький. Без подарка не останетесь.', c: 'cream', art: () => scene('merge') + img('jollychimp', 'g2') + img('icecream', 'g3') + '<svg class="plus" viewBox="0 0 40 40"><path d="M20 6v28M6 20h28" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>' },
  arena: { t: 'Арена', pvp: 1, how: 'Все ставят в общий банк. Чем больше ставка, тем больше ваша зона. Мяч остановится в зоне победителя, он получает 80% банка.', c: 'split', art: () => scene('arena') + '<svg class="g9" viewBox="0 0 28 28"><circle cx="14" cy="14" r="12.500" fill="#fff" stroke="#000" stroke-width="1.500"/><path d="M8 9q3-4 8-3" fill="none" stroke="#c9c9d0" stroke-width="2" stroke-linecap="round"/></svg>' },
};
for (const k in ALLG) ALLG[k].t ||= GAMES[k].t;
// Какие игры сейчас в меню. Вернуть игру: дописать её имя сюда, остальное на месте
const ONGAMES = ['upgrade', 'rocket', 'claw', 'bubble', 'cascade', 'show', 'loto'];
// data-on заполняет paintOnline: сколько людей сейчас играет
const gameCard = k => { const g = ALLG[k]; return `<button class="gm" data-game="${k}" ><span class="lay flat" aria-hidden="true">${img(`cov/${k}-c`)}</span><span class="on" data-on="${k}" hidden></span>${g.pvp ? '<em>PvP</em>' : ''}<b>${g.t}</b></button>`; };
VIEWS.games = () => lazy(`<section><h2 style="font-size:26px;margin-top:20px">Игры<small data-all></small></h2><div class="games">${ONGAMES.map(gameCard).join('')}</div></section>${note()}`);
const prize = big => { prizeFx.on($('#res .big')); prizeFx.party(big); };

// ---------- Общее ----------
let G = null, bet = 50, opts = { show: [0, 3, 4], loto: [], claw: 1, cascade: 0, mines: 0, plinko: 0, road: 1, house: 1 }, auto = '', round = null, gen = 0;
const stage = h => { $('#stage').innerHTML = h; }, showBal = bal;
const head = t => `${topBar()}<div class="dh"><button class="rb" data-close aria-label="Назад"><svg viewBox="0 0 20 20"><path d="M12.500 4L6.500 10l6 6"/></svg></button><h2>${t}</h2></div>`;
async function gStart(k, o) {
  if (live) return (await call('game_start', { k, bet, opt: o })).round;
  if (S.star < costOf(k, bet, o)) throw new Error('Не хватает звёзд');
  const st = begin(k, bet, o, rnd, Date.now()); S.star += st.win - st.cost; (S.demo ||= {})[k] = st; save(); return view(st, Date.now());
}
async function gMove(k, a) {
  if (live) return (await call('game_move', { k, a })).round;
  const st = move(S.demo[k], a, rnd, Date.now()); S.star += st.win; S.demo[k] = st; save(); return view(st, Date.now());
}
const openRound = k => live ? S.rounds?.find(r => r.k === k) || null : (() => { let st = S.demo?.[k]; if (!st || st.done) return null; if (k === 'rocket') { const s = fly(st, Date.now()); if (s.done) { S.star += s.win; S.demo[k] = s; save(); return null; } } return view(st, Date.now()); })();
function openGame(k) {
  if (live && !S.accepted) return openRules();
  G = k; cur = null; gen++; round = null; sel = []; goal = null;
  $('#dlg').innerHTML = `${head(ALLG[k].t)}<div class="scene s-${k}" id="scene">${scene(k)}<div class="stage ${k}" id="stage"></div></div><div class="pad" id="ctl"></div>`;
  if (!$('#dlg').open) $('#dlg').showModal(); tgBack(); $('#dlg').scrollTop = 0; fx.on($('#scene'), k); dealt = 0; settle('#dlg');
  if (SPECIAL[k]) return SPECIAL[k]();
  round = openRound(k); bet = Math.min(bet, maxBet(k)); STAGE[k](round); controls(); if (k === 'rocket' && round) launch();
}
const ladderNow = r => LADDER[r.k] && { n: { mines: r.open, house: r.picks }[r.k]?.length ?? r.at, m: i => LADDER[r.k]({ ...r, open: r.open || [], picks: r.picks || [] }).m(i) };
function betBox(max) { return `<div class="bet"><button data-bet="half" aria-label="Вдвое меньше">½</button><label><svg class="ic"><use href="#star"/></svg><input id="bet" inputmode="numeric" autocomplete="off" aria-label="Ставка" value="${bet}"></label><button data-bet="dbl" aria-label="Вдвое больше">×2</button><button data-bet="max" data-max="${max}">Макс</button></div>`; }
const betOk = max => Number.isInteger(bet) && bet >= LIM.min && bet <= max;
function goLabel() {
  if (G === 'cascade') return casSync(); const b = $('#gg'); if (!b) return; const max = G === 'arena' ? LIM.max : maxBet(G);
  const lack = G === 'loto' && !opts.loto.length ? 'Выберите подарки' : G === 'show' && !opts.show.length ? 'Выберите поле' : '';
  b.disabled = busy || !betOk(max) || !!lack; b.innerHTML = lack ? lack : !betOk(max) ? `Ставка от ${LIM.min} до ${max}` : `${G === 'arena' ? 'Поставить' : 'Играть за'} ${money(bet)}`;
}
function controls() {
  const k = G, r = round, how = `<p class="how">${ALLG[k].how}</p>`; if (!GAMES[k]) return; if (k === 'cascade') return casCtl();
  if (r && !r.done) {
    if (k === 'rocket') { $('#ctl').innerHTML = `<button class="go" data-mv="cash" id="take">Забрать</button>${how}`; return; }
    if (k === 'blackjack') { $('#ctl').innerHTML = `<div class="row two"><button class="go" data-mv="hit" ${busy ? 'disabled' : ''}>Ещё карту</button><button class="go white" data-mv="stand" ${busy ? 'disabled' : ''}>Хватит</button></div>${how}`; return; }
    if (k === 'show') { $('#ctl').innerHTML = `<button class="go" disabled>${busy ? 'Идёт раунд' : 'Выберите шкатулку'}</button>${how}`; return; }
    const L = ladderNow(r), cash = `<button class="go ${k === 'road' || k === 'bubble' ? 'white' : ''}" data-mv="cash" ${busy || !L.n ? 'disabled' : ''}>${L.n ? `Забрать ${money(winOf(r.bet, L.m(L.n)))}` : k === 'house' ? 'Выберите дверь' : k === 'mines' ? 'Откройте ячейку' : 'Забрать'}</button>`;
    const top = winOf(r.bet, L.m(L.n + 1)) > LIM.win; $('#ctl').innerHTML = (k === 'road' || k === 'bubble' ? `<div class="row two"><button class="go" data-mv="step" ${busy || top ? 'disabled' : ''}>${top ? 'Предел' : `${k === 'road' ? 'Шаг' : 'Надуть'} ${x2(L.m(L.n + 1))}`}</button>${cash}</div>` : cash) + how; return;
  }
  const g = GAMES[k];
  $('#ctl').innerHTML = `${k === 'claw' ? toyRow() : k === 'show' ? spotRow() : k === 'loto' ? luckRow() : g.opts ? `<div class="modes">${g.opts.map((o, i) => `<button data-opt="${i}" aria-pressed="${opts[k] === i}">${o.t}</button>`).join('')}</div>` : ''}${betBox(maxBet(k))}${k === 'rocket' ? `<label class="own">Забрать автоматически на<input id="auto" inputmode="decimal" autocomplete="off" placeholder="нет" value="${auto}"></label>` : ''}<button class="go" id="gg"></button>${how}`; goLabel();
}
async function startGame(mode) {
  const k = G; if (busy) return; if (live && !S.accepted) return openRules(); let o = mode ?? opts[k]; if (S.star < costOf(k, bet, o)) return openPay();
  if (k === 'rocket') { o = auto.trim() ? cents(Number(auto.replace(',', '.'))) : undefined; if (o !== undefined && !(o >= 1.01 && o <= rocketCap(bet))) return toast(`Автовывод от 1,01 до ${rocketCap(bet)}`); }
  busy = true; goLabel(); const my = gen; let r;
  try { r = await gStart(k, o); } catch (e) { busy = false; goLabel(); toast(e.message); return; }
  if (my !== gen) { busy = false; return; }
  round = r; showBal(S.star - r.win);
  if (k === 'rocket') { busy = false; STAGE.rocket(r); controls(); launch(); return; }
  await (SHOW[k] || STAGE[k])(r); busy = false; if (my === gen) { finish(r); if (k === 'cascade') casNext(r); } else draw();
}
async function moveGame(a) {
  if (busy || !round || round.done) return; const k = G, my = gen, prev = round; busy = true; if (k !== 'rocket') controls(); let r;
  try { r = await gMove(k, a); } catch (e) { busy = false; if (live) await call('state').catch(() => {}); if (my === gen) { round = openRound(k); STAGE[k](round); controls(); } toast(e.message); return; }
  if (my !== gen) { busy = false; return; }
  round = r; if (r.done) showBal(S.star - r.win); await (SHOW[k] || STAGE[k])(r, prev, a); busy = false; if (my === gen) finish(r);
}
// Итог раунда поверх сцены
function finish(r) {
  controls(); if (!r.done) return; showBal(S.star); chrome();
  const e = document.createElement('div'); e.className = 'fin ' + (r.win > r.cost ? 'win' : ''); e.innerHTML = r.win ? `<b>${money(r.win)}</b><span>${r.win === r.cost ? 'Ставка вернулась' : x2(r.m)}</span>` : '<b>Мимо</b><span>Ставка сгорела</span>'; $('#stage').append(e);
  if (ONGAMES.includes(r.k)) { if (r.win > r.cost) fx.party(r.win >= r.cost * 3); gameEnd(r); }
  else if (r.win > r.bet) { fx.party(r.win >= r.bet * 3); sound.land(); } else if (!r.win && r.k !== 'mines' && r.k !== 'road') { fx.shake(5); fx.smoke(fx.at($('#stage')), 8); }
  if (r.win > r.cost && tgHas('6.1')) TG.HapticFeedback?.notificationOccurred('success');
}

// ---------- Сцены ----------
const cardUI = c => { const n = c % 13, s = Math.floor(c / 13), red = s % 2; return `<span class="card ${red ? 'r' : ''}"><b>${['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'][n]}</b><i>${'♠♥♣♦'[s]}</i></span>`; };
const RING = [0, 5, 2, 4, 6, 3, 1]; // порядок конфет по кругу
const plX = (row, i) => 160 + (i - row / 2) * 27, plY = row => 34 + row * 23;
const STAGE = {
  mines(r) { const o = r?.open || [], b = r?.bombs; stage(`<div class="cells">${Array.from({ length: CELLS }, (_, i) => { const on = o.includes(i), bomb = b?.includes(i); return `<button data-cell="${i}" class="${on ? 'on' : bomb ? 'bomb' : b ? 'off' : ''} ${r?.last === i ? 'hit' : ''}" ${on || !r || r.done ? 'disabled' : ''} aria-label="Ячейка ${i + 1}">${on ? img('lolpop') : bomb ? BOMB : ''}</button>`; }).join('')}</div>`); },
  road(r) { const o = r ? r.opt : opts.road, at = r?.at || 0; stage(`<div class="lanes"><div class="lane start">${at ? '' : img('toybear', 'bear')}</div>${Array.from({ length: LANES }, (_, i) => `<div class="lane ${i < at ? 'past' : ''}">${r?.done && r.hit === i + 1 && !r.win ? '<div class="car"></div>' : ''}${i + 1 === at ? img('toybear', 'bear') : ''}<span>${x2(roadM(o, i + 1))}</span></div>`).join('')}</div>`); const l = $('.lanes'); l.scrollLeft = Math.max(0, (at - 1) * 84); },
  house(r) {
    const o = r ? r.opt : opts.house, p = r?.picks || [], d = HOUSE[o].d, lost = r?.done && !r.win, n = r?.done ? p.length - 1 : p.length;
    stage(`<div class="floors">${Array.from({ length: FLOORS }, (_, i) => `<span class="${i < p.length && !(lost && i === p.length - 1) ? 'on' : ''} ${i === n ? 'now' : ''}">${x2(houseM(o, i + 1))}</span>`).join('')}</div><div class="doors">${Array.from({ length: d }, (_, i) => { const open = r?.done && r.traps, trap = open && r.traps[Math.max(0, n)] === i; return `<button data-door="${i}" class="${open ? 'open' : ''}" ${!r || r.done ? 'disabled' : ''} aria-label="Дверь ${i + 1}">${open ? trap ? img('mythmask') : p[n] === i ? img('lolpop') : '' : '<i></i>'}</button>`; }).join('')}</div>`);  const f = $('.floors'), c = $('.floors .now'); if (c) f.scrollLeft = c.offsetLeft - f.clientWidth / 2 + 30; },
  blackjack(r) { if (!r) return stage(`<div class="table"><div class="cards">${cardUI(12)}<span class="card back2"></span></div><div class="cards">${cardUI(39)}${cardUI(24)}</div></div>`); stage(`<div class="table"><small>Дилер ${r.done ? hand(r.him) : ''}</small><div class="cards">${r.him.map(cardUI).join('')}${r.done ? '' : '<span class="card back2"></span>'}</div><small>Вы ${hand(r.me)}</small><div class="cards">${r.me.map(cardUI).join('')}</div></div>`); const c = [...document.querySelectorAll('.table .card')], n = c.length; if (!calm && n !== dealt) { const [h, m] = document.querySelectorAll('.table .cards'); const fresh = !dealt || n < dealt ? c : [h.lastElementChild, m.lastElementChild].slice(r.done ? 0 : 1, r.done ? 1 : 2); fresh.forEach((e, i) => e?.animate([{ transform: 'translate(150px,-170px) rotate(40deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: i * 110, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' })); } dealt = n; },
  plinko() { const m = PLINKO[opts.plinko].m; stage(`<svg viewBox="0 0 320 306">${Array.from({ length: 10 }, (_, r) => Array.from({ length: r + 1 }, (_, i) => `<circle cx="${plX(r, i)}" cy="${plY(r)}" r="3.500" fill="#fff0e9"/>`).join('')).join('')}${m.map((x, i) => `<g data-slot="${i}"><rect x="${plX(10, i) - 12.500}" y="270" width="25" height="28" rx="7" fill="${x >= 5 ? '#ff4b33' : x >= 2 ? '#ffb21c' : x >= 1 ? '#fff0e9' : '#4d3a78'}"/><text x="${plX(10, i)}" y="288" text-anchor="middle" font-size="10" font-weight="700" fill="${x >= 1 && x < 5 ? '#000' : '#fff'}">${String(x).replace('.', ',')}</text></g>`).join('')}<g id="ball">${pop(0, 0, 9)}</g></svg>`); $('#ball').style.transform = 'translate(160px,14px)'; },
  storm() { stage(`<div class="ring">${RING.map((j, i) => { const a = i / 7 * 2 * Math.PI - Math.PI / 2; return `<span data-p="${j}" style="left:${50 + 37 * Math.cos(a)}%;top:${50 + 37 * Math.sin(a)}%" class="${STORM[j].m >= 5 ? 'big' : STORM[j].m ? '' : 'zero'}">${x2(STORM[j].m)}</span>`; }).join('')}<svg viewBox="0 0 66 84">${BOLT}</svg></div>`); },
  flight() { stage(`<strong class="mult">×1</strong><div class="isle"></div>${img('rarebird', 'bird')}<div class="wave"></div>`); },
};
// Это заполняет sweet.js: сцены Ракеты, Крана, Пузыря и Каскада
let place = () => {}, casCtl, casSync, casNext, toyRow, spotRow, luckRow, gameEnd = () => {};
let dealt = 0; // сколько карт уже на столе: анимируются только новые
const SHOW = {
  async mines(r, prev, a) {
    STAGE.mines(r); if (!a || a.i == null) return;
    const c = document.querySelector(`[data-cell="${a.i}"]`), p = fx.at(c);
    if (r.done && !r.win) { fx.flash('#ff4b33'); fx.boom(p); return wait(650); }
    fx.sparks(p, 20); fx.ring(p, 46); if (!calm) c?.animate([{ transform: 'rotateY(90deg) scale(.8)' }, { transform: 'rotateY(0) scale(1.12)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); await wait(180);
  },
  async plinko(r) {
    STAGE.plinko(); const b = $('#ball'); let k = 0; const at = (x, y) => ({ transform: `translate(${x}px,${y}px)` }), f = [at(160, 14)]; r.path.forEach((d, i) => { f.push(at(plX(i, k), plY(i) - 12)); k += d; }); f.push(at(plX(10, k), 284));
    if (!calm) { const a = b.animate(f, { duration: 2300, easing: 'linear' }); let fly = true; const tail = () => { if (!fly || !b.isConnected) return; fx.trail(fx.at(b), ['#ff4b33', '#ff9d8c']); requestAnimationFrame(tail); }; tail(); await a.finished.catch(() => {}); fly = false; } b.style.transform = f.at(-1).transform; const slot = document.querySelector(`[data-slot="${k}"]`); slot?.classList.add('hit'); fx.sparks(fx.at(slot), 26); fx.ring(fx.at(slot), 60); await wait(250);
  },
  async storm(r) { STAGE.storm(); const el = [...document.querySelectorAll('.ring span')], goal = el.find(e => STORM[e.dataset.p].m === r.m), n = 14 + el.indexOf(goal); for (let i = calm ? n : 0; i <= n; i++) { el.forEach((e, j) => e.classList.toggle('lit', j === i % 7)); await wait(60 + i * i * .55); } fx.bolt(fx.at($('.ring svg')), fx.at(goal)); fx.sparks(fx.at(goal), 30, ['#cfe0ff', '#ffb21c']); fx.ring(fx.at(goal), 90, '#cfe0ff'); goal.classList.add('hit'); await wait(450); },
  async flight(r) {
    STAGE.flight(); const b = $('.bird'), m = $('.mult');
    for (const [i, l] of r.legs.entries()) { b.style.left = 6 + i * 13 + '%'; b.style.bottom = 40 + (l.t[0] === '÷' ? -8 : l.t ? 12 : 3) + i * 2 + '%'; await wait(560); if (l.t) { const e = document.createElement('span'); e.className = 'bon ' + (l.t[0] === '÷' ? 'bad' : ''); e.textContent = l.t.replace('.', ','); e.style.left = b.style.left; $('#stage').append(e); fx.sparks(fx.at(b), 14, l.t[0] === '÷' ? ['#ff4b33'] : ['#ffd98a', '#fff']); } m.textContent = x2(cents(l.v)); await wait(140); }
    b.style.left = '72%'; b.style.bottom = r.land ? '27%' : '2%'; if (!r.land) b.classList.add('sink'); await wait(700); r.land ? fx.ring(fx.at(b), 90) : fx.sparks(fx.at(b, .5, .8), 40, ['#8fd0ff', '#ffffff'], 260); await wait(150);
  },
  async road(r) { if (!r.done || r.win) { STAGE.road(r); const b = $('.bear'); if (b && !calm) b.animate([{ transform: 'translate(-84px,0)' }, { transform: 'translate(-42px,-38px) scale(1.08)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }).finished.then(() => fx.smoke(fx.at(b, .5, .9), 4)).catch(() => {}); return wait(280); } STAGE.road({ ...r, at: r.hit }); $('.lane:nth-child(' + (r.hit + 1) + ')').insertAdjacentHTML('beforeend', '<div class="car"></div>'); await wait(300); fx.flash('#ff4b33'); fx.sparks(fx.at($('.bear')), 40, HOT, 300); fx.shake(); await wait(450); },
  async house(r, prev, a) { const d = document.querySelector(`[data-door="${a?.i}"]`); if (d) { d.classList.add('open'); d.innerHTML = r.done && !r.win ? img('mythmask') : img('lolpop'); if (r.done && !r.win) { fx.flash('#7a4fd0'); fx.smoke(fx.at(d), 16); fx.shake(); } else { fx.sparks(fx.at(d), 24); fx.ring(fx.at(d), 80); } await wait(r.done ? 750 : 420); } STAGE.house(r); },
  async blackjack(r, prev) { if (!r.done || !prev) { STAGE.blackjack(r); return wait(r.done ? 700 : 200); } for (let i = Math.min(2, r.him.length); i <= r.him.length; i++) { STAGE.blackjack({ ...r, him: r.him.slice(0, i) }); await wait(520); } },
};
async function launch() {
  const my = gen, id = round, t0 = performance.now() - round.ms, mult = () => rocketM(performance.now() - t0); let over = false;
  const tick = () => { if (over || my !== gen || round !== id) return; const m = mult(), e = $('.mult'); if (!e) return; e.textContent = x2(m.toFixed(2)); place(m); const b = $('#take'); if (b && !busy) b.innerHTML = `Забрать ${money(winOf(id.bet, m))}`; requestAnimationFrame(tick); };
  tick();
  let r = null;
  if (live) while (my === gen && round === id && !r) { try { const j = await call('game_watch'); if (!j.round || j.round.done) r = j.round || { ...id, done: true, win: 0 }; } catch { await new Promise(s => setTimeout(s, 1500)); } }
  else while (my === gen && round === id && !r) { const s = fly(S.demo.rocket, Date.now()); if (s.done) { if (!S.demo.rocket.done) { S.star += s.win; S.demo.rocket = s; save(); } r = view(s, Date.now()); } else await new Promise(q => setTimeout(q, 40)); }
  over = true; if (my !== gen || round !== id || !r) return;
  round = r; busy = true; controls(); await SHOW.rocket(r); busy = false; if (my === gen && round === r) finish(r);
}

// ---------- Апгрейд и слияние ----------
let sel = [], goal = null, spinTo = 0;
const mineG = () => S.inv.filter(x => !x.free && x.g !== TGB && x.status !== 'out'), worth = x => x.v ?? val(x.g), idOf = x => x.id ?? (x.id = -Math.floor(rnd() * 1e9)), sumSel = () => mineG().filter(x => sel.includes(idOf(x))).reduce((a, x) => a + worth(x), 0);
const inStock = () => Object.keys(GIFTS).filter(g => !reserve?.out.includes(g)).sort((a, b) => val(a) - val(b));
const picker = () => `<h3>Ваши подарки</h3><div class="pickg">${mineG().map(x => `<button data-pick="${idOf(x)}" aria-pressed="${sel.includes(idOf(x))}" style="${bd(x.b)}">${img(x.g)}<span>${money(worth(x))}</span></button>`).join('')}</div>`;
const nothing = t => `<div class="empty" style="padding:28px 0"><h2>${t}</h2><p>Выиграйте подарок в кейсах или пришлите свой.</p><button class="go" data-goto="cases">К кейсам</button><div class="row"><button class="go alt" data-goto="gifts">Прислать подарок</button></div></div>`;
function useLocal(g, b) { S.inv = S.inv.filter(x => !sel.includes(x.id)); if (g) S.inv.unshift({ g, b, id: -Date.now() }); save(); }
const won1 = (g, b, title, text) => { $('#res').innerHTML = `<div class="big" style="${bd(b)}">${img(g)}</div><div class="pad"><h2>${title}</h2><p>${text}</p><button class="go" data-ok>Забрать</button></div>`; $('#res').showModal(); tgBack(); prize(); };
// ---------- Апгрейд ----------
const UPX = [2, 4, 8], pct = p => (p * 100).toFixed(1).replace('.', ',').replace(',0', '') + '%';
let upMode = 'gift', upBet = 100; // чем играем: подарками или звёздами с баланса
const upV = () => upMode === 'star' ? upBet : sumSel(), upP = (v, g) => upChance(v, val(g), upMode === 'star');
const upCan = v => inStock().filter(g => { const p = upP(v, g); return p <= UP.max && p >= UP.min; });
// Цель, ближайшая к нужному множителю. Если рядом ничего нет (дальше четверти), кнопка закрыта
const upNear = (v, can, k) => { const g = [...can].sort((a, b) => Math.abs(val(a) - v * k) - Math.abs(val(b) - v * k))[0]; return g && Math.abs(val(g) / v / k - 1) <= .25 ? g : null; };
// Зона шанса стоит внизу круга, посередине. Её доля круга ровно равна шансу, at от 0 до p попадает в неё
const upAng = (p, at) => 180 - 180 * p + 360 * at, times = (v, g) => '×' + (val(g) / v).toFixed(1).replace('.0', '').replace('.', ',');
let upFull = false; // показаны все призы списком
const upStage = (v, p) => { const L = 2 * Math.PI * 100; return `${uiBar()}<div class="uwheel ${goal ? 'set' : ''}"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="118" class="uo"/>${Array.from({ length: 72 }, (_, i) => `<path d="M120 3v${i % 6 ? 3 : 6}" transform="rotate(${i * 5} 120 120)"/>`).join('')}<circle cx="120" cy="120" r="100" class="ub"/><circle cx="120" cy="120" r="100" class="uz" stroke-dasharray="${p * L} ${L}" transform="rotate(${upAng(p, 0) - 90} 120 120)"/></svg><div class="ucore">${goal ? img(goal) : '<svg viewBox="0 0 60 60"><path d="M8 34l22-20 22 20M8 54l22-20 22 20"/></svg>'}</div><div class="arm"><svg viewBox="0 0 28 40" aria-hidden="true"><path d="M14 2l12 34-12-7-12 7z"/></svg></div></div><p class="uch"><span>Шанс улучшения</span><b>${goal ? pct(p) : '0%'}</b></p>`; };
const upCards = v => { const st = upMode === 'star', m = st ? [] : mineG().filter(x => sel.includes(idOf(x))); return `<div class="ucards"><div class="ucard mine"><small>${st ? 'Ваша ставка' : m.length > 1 ? `Ваши подарки: ${m.length}` : 'Ваш подарок'}</small>${st ? `<svg class="ic ustar"><use href="#star"/></svg><div><span>Звёзды</span><b>${money(v)}</b></div>` : m.length ? `<div class="ustack n${Math.min(3, m.length)}">${m.slice(0, 3).map(x => img(x.g)).join('')}</div><div><span>${m.length > 1 ? 'Вместе' : nm(m[0].g)}</span><b>${money(v)}</b></div>` : '<i class="uq">?</i><div><span>Подарок</span></div>'}</div><i class="uar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i><div class="ucard want"><small>Хочу получить</small>${goal ? `${img(goal)}<div><span>${nm(goal)}</span><b>${money(val(goal))}</b></div>` : '<i class="uq">?</i><div><span>Приз</span></div>'}</div></div>`; };
const upVal = v => goal ? ui.upStar ? money(val(goal)) : times(v, goal) : '—';
const upGo = v => `<button class="go" data-up ${goal && !busy ? '' : 'disabled'}>${goal ? `Улучшить за ${money(v)}` : v ? 'Выберите приз' : 'Выберите подарок'}</button>`;
// Меняется только приз: обновляем части экрана, а ползунок под пальцем не трогаем
function upSync(slide) {
  const v = upV(), can = upCan(v); stage(upStage(v, goal ? upP(v, goal) : 0)); $('.ucards').outerHTML = upCards(v); $('.ugo').innerHTML = upGo(v); $('.uval b').innerHTML = upVal(v);
  document.querySelectorAll('[data-upx]').forEach(e => e.setAttribute('aria-pressed', upNear(v, can, +e.dataset.upx) === goal)); document.querySelectorAll('[data-goal]').forEach(e => e.setAttribute('aria-pressed', e.dataset.goal === goal));
  const s = $('#uslide'); if (s) { if (!slide) s.value = can.indexOf(goal); s.style.setProperty('--f', (can.length > 1 ? can.indexOf(goal) / (can.length - 1) * 100 : 0) + '%'); s.setAttribute('aria-valuetext', `${nm(goal)}, ${times(v, goal)}`); } upShow(slide);
}
const upShow = quick => { const b = $('.ustrip:not(.full)'), e = b?.querySelector('[aria-pressed=true]'); if (e) b.scrollTo({ left: e.offsetLeft - (b.clientWidth - e.offsetWidth) / 2, behavior: quick || calm ? 'auto' : 'smooth' }); };
document.addEventListener('input', e => { if (e.target.id === 'uslide' && !busy) { goal = upCan(upV())[+e.target.value] || goal; upSync(true); } });
const setUpBet = n => { upBet = Math.max(LIM.min, Math.min(LIM.max, Math.floor(n) || LIM.min)); keepScroll(SPECIAL.upgrade); };
document.addEventListener('change', e => { if (e.target.id === 'upbet' && !busy) setUpBet(+e.target.value); });
// Из выигрыша в кейсе: открыть апгрейд, где эти подарки уже поставлены
function toUpgrade(names) {
  if (busy) return; $('#res').close(); openGame('upgrade'); if (G !== 'upgrade') return;
  upMode = 'gift'; const free = mineG(); sel = names.map(n => { const i = free.findIndex(x => x.g === n); return i < 0 ? null : idOf(free.splice(i, 1)[0]); }).filter(x => x != null); SPECIAL.upgrade();
}
const SPECIAL = {
  upgrade() {
    const mine = mineG(), star = upMode === 'star', sw = `<div class="usw" role="group" aria-label="Что ставить">${[['gift', 'Подарки'], ['star', 'Звёзды']].map(([k, t]) => `<button data-upmode="${k}" aria-pressed="${upMode === k}">${t}</button>`).join('')}</div>`;
    if (!mine.length && !star) { sel = []; goal = null; stage(upStage(0, 0)); $('#ctl').innerHTML = upCards(0) + sw + nothing('Пока нечего ставить') + `<p class="how">${ALLG.upgrade.how}</p>`; return; }
    sel = sel.filter(id => mine.some(x => idOf(x) === id));
    const v = upV(), can = v ? upCan(v) : []; if (!can.includes(goal)) goal = v ? upNear(v, can, 2) || can[Math.floor(can.length / 2)] || null : null; const p = goal ? upP(v, goal) : 0;
    stage(upStage(v, p));
    const near = UPX.map(k => upNear(v, can, k)), at = can.indexOf(goal), old = $('.uown')?.scrollLeft || 0;
    const own = star ? `<div class="ubet"><button data-upbet="${upBet - 50}" aria-label="Меньше">−</button><label><svg class="ic"><use href="#star"/></svg><input id="upbet" inputmode="numeric" autocomplete="off" aria-label="Ставка" value="${upBet}"></label><button data-upbet="${upBet + 50}" aria-label="Больше">+</button></div><div class="uquick">${[50, 100, 250, 500, 1000].map(n => `<button data-upbet="${n}" aria-pressed="${n === upBet}">${n}</button>`).join('')}</div>` : `<div class="uhead"><h3>Ваши подарки</h3><button data-upall>${sel.length ? 'Сбросить' : 'Выбрать все'}</button></div><div class="uown">${mine.map(x => `<button data-pick="${idOf(x)}" aria-pressed="${sel.includes(idOf(x))}">${img(x.g)}<span>${money(worth(x))}</span></button>`).join('')}</div>`;
    const tools = can.length ? `<div class="utools"><button data-uprand aria-label="Случайный приз"><svg viewBox="0 0 24 24"><path d="M10 4l1.800 5.200L17 11l-5.200 1.800L10 18l-1.800-5.200L3 11l5.200-1.800zM18.500 3l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/></svg></button>${UPX.map((k, i) => `<button data-upx="${k}" ${near[i] ? '' : 'disabled'} aria-pressed="${!!goal && near[i] === goal}">×${k}</button>`).join('')}<button class="uall" data-upfull aria-expanded="${upFull}">${upFull ? 'Свернуть' : 'Все'}<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
      <div class="uline"><button class="uval" data-upstar aria-label="Показать ${ui.upStar ? 'множитель' : 'цену'}"><b>${upVal(v)}</b><i>${ui.upStar ? '×' : '<svg class="ic"><use href="#star"/></svg>'}</i></button><input type="range" id="uslide" min="0" max="${can.length - 1}" value="${at}" aria-label="Приз" style="--f:${can.length > 1 ? at / (can.length - 1) * 100 : 0}%"></div>
      <div class="ustrip ${upFull ? 'full' : ''}">${can.map(g => `<button data-goal="${g}" aria-pressed="${g === goal}" aria-label="${nm(g)}" class="${val(g) / v >= 4 ? 'ut' : val(g) / v >= 2 ? 'um' : ''}">${img(g)}<b>${ui.upStar ? money(val(g)) : times(v, g)}</b></button>`).join('')}</div>` : v ? '<p class="how">Для этой ставки сейчас нет подходящих призов. Измените набор подарков.</p>' : '';
    $('#ctl').innerHTML = `${upCards(v)}${sw}${star ? own + tools : tools + own}<div class="ugo">${upGo(v)}</div><p class="uinfo">Если мимо, ${star ? 'поставленные звёзды сгорят' : sel.length > 1 ? 'поставленные подарки пропадут' : 'поставленный подарок пропадёт'}. ${ALLG.upgrade.how}</p>`;
    if ($('.uown')) $('.uown').scrollLeft = old; upShow(true);
  },
  merge() {
    if (mineG().length < 2) { stage(`<div class="pair">${img('jollychimp')}<b>+</b>${img('icecream')}</div>`); $('#ctl').innerHTML = nothing('Нужно хотя бы два подарка') + `<p class="how">${ALLG.merge.how}</p>`; return; }
    const v = sumSel(), pr = sel.length > 1 ? mergePair(v, inStock(), val) : null;
    stage(pr ? `<div class="pair"><div>${img(pr.hi)}<small>${money(val(pr.hi))}</small></div><b>или</b><div class="lo">${img(pr.lo)}<small>${money(val(pr.lo))}</small></div></div><p class="odds">Шанс на большой ${(pr.p * 100).toFixed(1).replace('.', ',')}%</p>` : `<div class="pair">${img('jollychimp')}<b>+</b>${img('icecream')}</div><p class="odds">${sel.length > 1 ? 'Для этих подарков сейчас нет пары' : 'Выберите от двух до пяти подарков'}</p>`);
    $('#ctl').innerHTML = `<button class="go" data-merge ${pr && !busy ? '' : 'disabled'}>${pr ? `Соединить ${sel.length} на ${money(v)}` : 'Соединить'}</button>${picker()}<p class="how">${ALLG.merge.how}</p>`;
  },
  battle() { if (!live) return offline('battle'); stage('<p class="odds">Загружаем комнаты</p>'); room = null; pollBattle(gen); },
  arena() { if (!live) return offline('arena'); seenArena = undefined; stage('<p class="odds">Загружаем арену</p>'); $('#ctl').innerHTML = `${betBox(LIM.max)}<button class="go" id="gg"></button><div id="abets"></div><p class="how">${ALLG.arena.how}</p>`; goLabel(); pollArena(gen); },
};
function offline(k) { stage(`<div class="artbig gm s-${k}"><span class="art">${ALLG[k].art()}</span></div>`); $('#ctl').innerHTML = `<p class="how">${ALLG[k].how}</p><p class="how">Здесь играют с живыми соперниками, поэтому в демо-версии эта игра закрыта.</p>`; }
async function doUpgrade() {
  if (busy || !goal) return; const v = upV(), st = upMode === 'star', g = goal, my = gen, keep = sel.slice(); if (st && S.star < v) return openPay(); sound.wake(); busy = true; $('#dlg').scrollTop = 0; $('[data-up]').disabled = true; $('[data-up]').textContent = 'Стрелка крутится'; document.querySelectorAll('.utools button,#uslide,.uval,.usw button,.ubet *,.uquick button').forEach(e => { e.disabled = true; }); let r;
  try { if (live) r = await call('upgrade', st ? { stars: v, g } : { ids: sel, g }); else { const p = upP(v, g), at = rnd(); r = { won: at < p, at, p, g, b: anyBd() }; if (st) S.star -= v; useLocal(r.won ? g : null, r.b); } bal(S.star); } catch (e) { busy = false; sel = keep; toast(e.message); SPECIAL.upgrade(); return; }
  if (my === gen) {
    // Исход уже известен: стрелка просто доезжает до выпавшего места
    const w = $('.uwheel'), a = $('.uwheel .arm'), from = 180, end = 360 * (ui.fast ? 2 : 6) + upAng(r.p, r.at), long = ui.fast ? 1100 : 5200;
    if (!calm) await new Promise(ok => {
      w.classList.add('run'); const t0 = performance.now(); let tick = -1;
      const step = () => {
        if (!a.isConnected) return ok(); const t = Math.min(1, (performance.now() - t0) / long), k = 1 - (1 - t) ** 4, deg = from + (end - from) * k, rad = deg * Math.PI / 180, [x, y] = fx.at(w), R = w.offsetWidth * .43;
        a.style.rotate = deg + 'deg'; if (t < .97) fx.trail([x + Math.sin(rad) * R, y - Math.cos(rad) * R], ['#ffffff', '#f5cf5f', '#ffd98a']);
        const n = Math.floor(deg / 12); if (n !== tick) { tick = n; sound.tick(.3 + .5 * k); } t < 1 ? requestAnimationFrame(step) : ok();
      }; step();
    });
    a.style.rotate = end + 'deg'; w.classList.remove('run'); w.classList.add(r.won ? 'yes' : 'no');
    if (r.won) { fx.ring(fx.at(w), 190, '#f5cf5f'); fx.party(true); sound.land(); } else { fx.shake(5); fx.smoke(fx.at(w), 14); $('.ucard.mine')?.classList.add('gone'); } await wait(r.won ? 900 : 500);
  }
  busy = false; sel = []; goal = null; draw(); if (my !== gen) return;
  if (r.won) { won1(g, r.b, nm(g), `Апгрейд удался: из ${money(v)} в ${money(val(g))}`); SPECIAL.upgrade(); }
  else { $('#stage').insertAdjacentHTML('beforeend', `<div class="fin"><b>Мимо</b><span>Стрелка на ${pct(r.at)}, зона до ${pct(r.p)}</span></div>`); $('[data-up]').textContent = st ? 'Звёзды сгорели' : 'Подарки сгорели'; setTimeout(() => my === gen && !busy && !sel.length && SPECIAL.upgrade(), 2600); }
}
async function doMerge() {
  if (busy) return; const pr = mergePair(sumSel(), inStock(), val), my = gen; if (!pr) return; busy = true; $('#dlg').scrollTop = 0; $('[data-merge]').disabled = true; let r;
  try { if (live) r = await call('merge', { ids: sel, hi: pr.hi, lo: pr.lo }); else { const big = rnd() < pr.p; r = { big, g: big ? pr.hi : pr.lo, b: anyBd() }; useLocal(r.g, r.b); } } catch (e) { busy = false; toast(e.message); SPECIAL.merge(); return; }
  $('.pair')?.classList.add('mix'); for (let i = 0; i < 7; i++) { if (my === gen) fx.sparks(fx.at($('.pair')), 10, ['#ffb3d1', '#ffd98a', '#ffffff'], 120 + i * 30); await wait(200); } if (my === gen) { fx.flash('#fff'); fx.ring(fx.at($('#stage')), 200, '#ffd98a'); } await wait(120); busy = false; sel = []; draw(); if (my !== gen) return;
  won1(r.g, r.b, nm(r.g), `${r.big ? 'Большой подарок' : 'Маленький подарок'}, цена ${money(val(r.g))}`); SPECIAL.merge();
}

// ---------- Кейсы PvP ----------
let room = null, seenArena;
const fought = b => { fx.flash('#ffd98a'); fx.sparks(fx.at($('.duel i')), 40, ['#ff7a66', '#7db4ff', '#ffffff'], 300); if (b.w !== 'tie' && (b.w === 'a') === b.mine) fx.party(true); };
const who = n => esc(n || 'Игрок');
const side = (o, name, w, price) => `<div class="${w ? 'w' : ''}"><small>${name}</small>${o.g ? `<span class="pic" style="${bd(o.b)}">${img(o.g)}</span><b>${nm(o.g)}</b><span>${money(val(o.g))}</span>` : `<span class="pic" style="--a:#3a3132;--b:#1c1718">${bear({ price }) ? BEARIMG : '<svg class="ic" style="width:40px;height:40px"><use href="#star"/></svg>'}</span><b>${bear({ price }) ? 'Мишка' : 'Без подарка'}</b><span>${money(o.ret)}</span>`}</div>`;
const duel = b => `<div class="duel">${side(b.x, who(b.a), b.w === 'a', b.price)}<i>против</i>${side(b.y, who(b.b), b.w === 'b', b.price)}</div><p class="odds">${b.w === 'tie' ? 'Ничья, каждый остаётся при своём' : (b.w === 'a') === b.mine ? 'Вы забираете всё' : 'Победил соперник'}</p>`;
function drawBattles(list, fresh) {
  const mineOpen = list.find(b => b.status === 'open' && b.mine), rooms = list.filter(b => b.status === 'open' && !b.mine), past = list.filter(b => b.status === 'done');
  if (fresh) { stage(duel(fresh)); fought(fresh); } else if (!$('.duel')) stage(mineOpen ? `<div class="waitr"><i class="lolly"></i><p class="odds">Ждём соперника: ${mineOpen.name}</p></div>` : `<div class="artbig gm s-battle"><span class="art">${ALLG.battle.art()}</span></div>`);
  $('#ctl').innerHTML = `${mineOpen ? `<button class="go alt" data-bcancel="${mineOpen.id}">Закрыть комнату и вернуть ${money(mineOpen.price)}</button>` : '<button class="go" data-bnew>Создать комнату</button>'}
    <h3>Открытые комнаты</h3>${rooms.length ? rooms.map(b => `<div class="pr"><div>${b.name}<small>${who(b.a)}</small></div><button class="price" data-bjoin="${b.id}" data-price="${b.price}">Войти ${money(b.price)}</button></div>`).join('') : '<p class="how" style="text-align:left">Пока никто не ждёт соперника. Создайте свою.</p>'}
    ${past.length ? `<h3>Ваши последние бои</h3>${past.slice(0, 5).map(b => `<div class="pr"><div>${b.name}<small>${who(b.mine ? b.b : b.a)}</small></div><b>${b.w === 'tie' ? 'Ничья' : (b.w === 'a') === b.mine ? 'Победа' : 'Поражение'}</b></div>`).join('')}` : ''}<p class="how">${ALLG.battle.how}</p>`;
}
async function pollBattle(my) {
  while (my === gen && G === 'battle' && $('#dlg').open) {
    if (!busy && !choosing) try { const { battles: l } = await call('battles'); if (my !== gen || busy || choosing) continue; const done = room && l.find(b => b.id === room && b.status === 'done'); room = l.find(b => b.status === 'open' && b.mine)?.id || null; if (done) { await call('state').catch(() => {}); showBal(S.star); draw(); } drawBattles(l, done); } catch {}
    await new Promise(r => setTimeout(r, 2500));
  }
}
let choosing = false;
function chooseCase() { choosing = true; const l = ALL.filter(c => !sold(c)).sort((a, b) => a.price - b.price); $('#ctl').innerHTML = `<button class="go alt" data-bback>Назад к комнатам</button><h3>Какой кейс открываем</h3><div class="grid">${l.map(c => card(c).replace('data-case=', 'data-bcase=')).join('')}</div>`; }
// Кнопка «В батл» в кейсе: комната с этим кейсом. Звёзды спишутся только после нажатия на кейс
function toBattle() {
  if (busy || !cur) return; const c = cur; openGame('battle'); if (G !== 'battle' || !live) return;
  choosing = true; stage(`<div class="artbig gm s-battle"><span class="art">${ALLG.battle.art()}</span></div>`);
  $('#ctl').innerHTML = `<h3 style="margin-top:0">Создать комнату с кейсом «${c.name}»?</h3><p class="how" style="text-align:left;margin:0 0 12px">Спишется ${money(c.price)}. Пока соперник не вошёл, комнату можно закрыть и вернуть звёзды.</p><button class="go" data-bcase="${ALL.indexOf(c)}" ${sold(c) ? 'disabled' : ''}>Создать за ${money(c.price)}</button><div class="row"><button class="go alt" data-bback>Все комнаты</button></div>`;
}
async function battleDo(act, body, price) {
  if (busy) return; if (price && S.star < price) return openPay(); busy = true; let j;
  try { j = await call(act, body); } catch (e) { oops(e); } finally { busy = false; choosing = false; }
  if (!j || G !== 'battle') return; showBal(S.star); chrome();
  if (j.battle) { stage(duel(j.battle)); fought(j.battle); draw(); } if (j.battles) { room = j.battles.find(b => b.status === 'open' && b.mine)?.id || null; stage(''); drawBattles(j.battles); }
}

// ---------- Арена ----------
const ZONE = ['#ff4b33', '#fff0e9', '#7d2418', '#c9a99b', '#3a3132', '#ff9d8c'];
function zones(l) { const pot = l.reduce((a, x) => a + x.n, 0); return `<div class="field">${l.map((x, i) => `<span style="flex:${x.n};background:${ZONE[i % 6]};color:${i % 6 === 1 || i % 6 === 3 || i % 6 === 5 ? '#000' : '#fff'}"><b>${Math.round(x.n / pot * 100)}%</b></span>`).join('')}<em class="ball"></em></div>`; }
function drawArena(a) {
  const l = a?.bets || [], pot = l.reduce((s, x) => s + x.n, 0), me1 = l.find(x => x.me);
  stage(`${l.length ? zones(l) : '<div class="field none"><p>Банк пуст. Сделайте первую ставку.</p></div>'}<p class="odds">Банк ${money(pot)} · ${!l.length ? 'ждём игроков' : a.left == null ? 'ждём второго игрока' : a.left > 0 ? `осталось ${Math.ceil(a.left / 1000)} с` : 'мяч в игре'}</p>`);
  $('#abets').innerHTML = `${me1 && l.length === 1 ? '<button class="go alt" data-aleave style="margin-top:10px">Забрать ставку</button>' : ''}${l.length ? `<h3>Ставки</h3>${l.map((x, i) => `<div class="pr"><i class="dot" style="background:${ZONE[i % 6]}"></i><div>${x.me ? 'Вы' : who(x.name)}</div><b>${money(x.n)}</b></div>`).join('')}` : ''}`;
}
async function pollArena(my) {
  while (my === gen && G === 'arena' && $('#dlg').open) {
    if (!busy) try { const j = await call('arena'); if (my !== gen) return; await gotArena(j); } catch {}
    await new Promise(r => setTimeout(r, 1500));
  }
}
async function gotArena({ arena: a, last }) {
  if (seenArena !== undefined && last && last.id !== seenArena && G === 'arena') {
    seenArena = last.id; const w = last.bets.find(x => x.won); stage(zones(last.bets) + '<p class="odds">Мяч в игре</p>'); const b = $('.ball'), end = last.at * 100 + '%';
    if (!calm) await b.animate([{ left: '50%', top: '10%' }, { left: '4%', top: '45%' }, { left: '96%', top: '80%' }, { left: '12%', top: '30%' }, { left: '80%', top: '65%' }, { left: end, top: '50%' }], { duration: 3600, easing: 'cubic-bezier(.2,.6,.2,1)' }).finished.catch(() => {});
    b.style.left = end; b.style.top = '50%'; fx.ring(fx.at(b), 110, '#fff'); fx.sparks(fx.at(b), 30); if (w.me) fx.party(true); $('.odds').innerHTML = `${w.me ? 'Вы забираете' : `${who(w.name)} забирает`} ${money(last.win)}`; await call('state').catch(() => {}); showBal(S.star); chrome(); goLabel(); await new Promise(r => setTimeout(r, 2500)); return;
  }
  seenArena = last?.id ?? null; drawArena(a);
}
async function arenaDo(act, body) { if (busy) return; busy = true; goLabel(); try { const j = await call(act, body); busy = false; showBal(S.star); chrome(); await gotArena(j); } catch (e) { toast(e.message); } finally { busy = false; goLabel(); } }

// ---------- Подарки: прислать, продать, вывести ----------
function openGifts(mode) {
  G = null; gen++; cur = null; const list = S.inv.map((x, i) => [x, i]).filter(([x]) => !x.free && x.status !== 'out'), sell = mode === 'sell';
  const send = live ? `<ol><li>Напишите аккаунту @${GIFTER}: в сообщении уже будет ваш номер.</li><li>В своём профиле выберите подарок, нажмите «Передать» и укажите @${GIFTER}. За передачу Telegram берёт около 25 звёзд.</li><li>Звёзды зачисляет человек, поэтому они приходят не сразу. Бот пришлёт сообщение.</li></ol><button class="go" data-owner="">Написать @${GIFTER}</button>` : `<p class="how">В демо-версии подарки не принимаются. Когда игра на звёзды откроется, подарок можно будет прислать аккаунту @${GIFTER}, и он зачислит звёзды.</p>`;
  $('#dlg').innerHTML = `${head({ send: 'Прислать подарок', sell: 'Продать подарок', out: 'Вывести подарок' }[mode])}<div class="pad">${mode === 'send' ? `${send}<h3>За сколько купим</h3>${Object.keys(GIFTS).sort((a, b) => low(b) - low(a)).map(g => `<div class="pr"><div class="cell">${img(g)}</div><div>${nm(g)}</div><b>${money(Math.max(1, Math.floor(low(g) * buyPct / 100)))}</b></div>`).join('')}`
    : list.length ? list.map(([x, i]) => `<div class="pr"><div class="cell">${img(x.g)}</div><div>${nm(x.g)}<small>${sell ? x.dep ? 'Ваш подарок' : 'Выигрыш' : x.fee ? `Комиссия Telegram ${money(x.fee)}` : 'Без комиссии'}</small></div><button class="price" ${sell ? `data-sell="${i}"` : `data-out="${i}"`}>${sell ? money(worth(x)) : x.dep ? 'Забрать' : 'Вывести'}</button></div>`).join('') : nothing(sell ? 'Продавать пока нечего' : 'Выводить пока нечего')}</div>`;
  $('#dlg').dataset.gifts = mode; if (!$('#dlg').open) $('#dlg').showModal(); tgBack(); $('#dlg').scrollTop = 0;
}
const refreshGifts = () => { const m = $('#dlg').dataset.gifts; if ($('#dlg').open && m && !G) openGifts(m); };
$('#dlg').addEventListener('close', () => { gen++; G = null; round = null; choosing = false; delete $('#dlg').dataset.gifts; draw(); });

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled) return; const d = t.dataset;
  if (d.game) openGame(d.game);
  else if (d.opt) { opts[G] = +d.opt; round = null; STAGE[G](null); controls(); }
  else if (d.bet) { const max = G === 'arena' ? LIM.max : maxBet(G); bet = d.bet === 'max' ? Math.max(LIM.min, Math.min(max, S.star)) : Math.min(max, Math.max(LIM.min, Math.floor(d.bet === 'half' ? bet / 2 : bet * 2))); $('#bet').value = bet; goLabel(); }
  else if (t.id === 'gg') G === 'arena' ? S.star < bet ? openPay() : arenaDo('arena_bet', { n: bet }) : startGame();
  else if (d.cell) moveGame({ i: +d.cell });
  else if (d.door) moveGame({ i: +d.door });
  else if (d.mv) moveGame({ [d.mv]: true });
  else if (d.pick) { const id = +d.pick, max = G === 'merge' ? 5 : 10; if (busy) return; sel.includes(id) ? sel = sel.filter(x => x !== id) : sel.length < max ? sel.push(id) : toast(`Можно выбрать до ${max} подарков`); keepScroll(SPECIAL[G]); }
  else if (d.upx) { if (busy) return; const v = upV(), g = upNear(v, upCan(v), +d.upx); if (g) { goal = g; upSync(); } }
  else if ('uprand' in d) { if (busy) return; const c = upCan(upV()).filter(g => g !== goal); if (c.length) { goal = c[Math.floor(rnd() * c.length)]; upSync(); } }
  else if (d.upmode) { if (busy) return; upMode = d.upmode; goal = null; keepScroll(SPECIAL.upgrade); }
  else if (d.upbet) { if (!busy) setUpBet(+d.upbet); }
  else if ('upfull' in d) { upFull = !upFull; keepScroll(SPECIAL.upgrade); }
  else if ('upstar' in d) { if (busy) return; ui.upStar = !ui.upStar; saveUi(); keepScroll(SPECIAL.upgrade); }
  else if ('upall' in d) { if (busy) return; sel = sel.length ? [] : mineG().slice(0, 10).map(idOf); goal = null; keepScroll(SPECIAL.upgrade); }
  else if (d.goal) { if (busy) return; goal = d.goal; upSync(); }
  else if ('up' in d) doUpgrade(); else if ('merge' in d) doMerge();
  else if ('bnew' in d) chooseCase(); else if ('bback' in d) { choosing = false; $('#ctl').innerHTML = ''; }
  else if (d.bcase) { const c = ALL[+d.bcase]; battleDo('battle_new', { name: c.name, price: c.price }, c.price); }
  else if (d.bjoin) battleDo('battle_join', { id: +d.bjoin }, +d.price); else if (d.bcancel) battleDo('battle_cancel', { id: +d.bcancel });
  else if ('aleave' in d) arenaDo('arena_leave');
  else if (d.gifts) openGifts(d.gifts);
  else if ('check' in d) { const n = S.inv.length; act(() => call('deposits')).then(ok => { if (!ok) return; draw(); if (S.inv.length > n) { $('#dlg').close(); go('gifts'); toast('Подарок получен'); } else toast('Пока не видим. Проверьте ещё раз через минуту'); }); }
});
const keepScroll = f => { const y = $('#dlg').scrollTop, l = [...document.querySelectorAll('.pickg')].map(e => e.scrollLeft); f(); $('#dlg').scrollTop = y; document.querySelectorAll('.pickg').forEach((e, i) => { e.scrollLeft = l[i] || 0; }); };
document.addEventListener('input', e => {
  if (e.target.id === 'bet') { bet = Number(e.target.value.replace(/\s/g, '')) || 0; goLabel(); }
  if (e.target.id === 'auto') auto = e.target.value;
});
go(location.hash.slice(1) || 'cases');
// Сервер решает, кому открыта игра на звёзды. Остальные видят демо.
if (API && TG && !DEMO) {
  const demo = S; S = { ...START, star: 0, accepted: false };
  boot(call('state').then(j => { live = j.live; if (!live) S = demo; draw(); if ($('#open')) label(); if (live && !S.accepted) openRules(); })
    .catch(e => { S = demo; draw(); toast(e.message); }));
} else boot();
