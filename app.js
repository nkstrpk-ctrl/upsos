const RTP = 0.8, BACK = 0.01, STARS_PER_TON = 0.708 / 0.015; // курс и цена звезды с листа «Баланс»
const $ = s => document.querySelector(s);
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const val = g => GIFTS[g][1], nm = g => GIFTS[g][0];

// Шансы: редкость падает с ценой подарка, а сумма подобрана так, что в среднем возвращается ровно 80% ставки.
// Обычный кейс: Σ(шанс·цена подарка) + шанс проигрыша·1% ставки = 80% ставки.
function build(name, price, gifts, color) {
  const w = gifts.map(g => val(g) ** -1.3), sw = w.reduce((a, b) => a + b);
  const mean = gifts.reduce((a, g, i) => a + w[i] / sw * val(g), 0);
  const win = (RTP - BACK) * price / (mean - BACK * price);
  if (win <= 0 || win >= 1) throw new Error(`Кейс «${name}»: при такой цене возврат 80% невозможен`);
  return { name, price, color, win, gifts: gifts.map((g, i) => ({ g, p: win * w[i] / sw })).sort((a, b) => val(b.g) - val(a.g)), main: gifts[0], side: gifts.slice(1, 5) };
}
const CASES = SECTIONS.flatMap(([sec, color, list]) => list.map(([n, p, g]) => ({ ...build(n, p, g.split(' '), color), sec })));
// 50/50: подарок выпадает всегда, главный или второй с равным шансом. Цена = средняя цена двух подарков / 0,8, поэтому возврат тоже 80%.
const HALF_COLORS = ['#e2761b', '#c9303e', '#2f6fd6', '#1a9a8c', '#6a4bd0', '#c79a12', '#e0528c'];
const FIFTY = PAIRS.map(([g, small], i) => {
  const price = (val(g) + val(small)) / 2 / RTP;
  if (!(val(small) < price && price < val(g))) throw new Error(`50 на 50 «${nm(g)}»: цена кейса должна быть между ценами подарков`);
  return { name: nm(g), price, color: HALF_COLORS[i % 7], win: 1, gifts: [{ g, p: .5 }, { g: small, p: .5 }], main: g, side: [small], half: true };
});
const ALL = [...CASES, ...FIFTY];

// Ежедневный бесплатный кейс: выпадает один из этих подарков, каждый дороже $6 по курсу листа «Баланс».
const FREE = ['swagbag', 'springbasket', 'winterwreath', 'snoopdogg', 'gingercookie', 'inputkey'];
const USD = 0.708, DAY = 864e5, NEED = 2, MIN_STARS = 50; // два друга, каждый от 50 звёзд
if (FREE.some(g => GIFTS[g][1] * USD < 6)) throw new Error('В бесплатном кейсе есть подарок дешевле $6');
// bonus: ставка подарком в GRAM; friends: друзья, выполнившие условие и ещё не зачтённые; last: время бесплатной прокрутки
const START = { ton: 100, star: 10000, cur: 'ton', inv: [], fast: false, bonus: 0, friends: 0, last: 0, ops: [] };
let S = { ...START };
try { S = { ...S, ...JSON.parse(localStorage.getItem('upsos') || '{}') }; } catch {}
const save = () => { try { localStorage.setItem('upsos', JSON.stringify(S)); } catch {} };

const conv = t => S.cur === 'ton' ? Math.round(t * 100) / 100 : Math.round(t * STARS_PER_TON);
const back = c => S.cur === 'ton' ? conv(c.price) * BACK : Math.max(1, Math.round(conv(c.price) * BACK));
const money = n => `<svg class="ic"><use href="#${S.cur}"/></svg>${n.toLocaleString('ru-RU', { maximumFractionDigits: n < 1 ? 3 : 2 })}`;
const img = (g, cls = '') => `<img src="img/${g}.webp" alt="" class="${cls}">`;
const bd = i => `--a:${BACKDROPS[i][1]};--b:${BACKDROPS[i][2]}`;
const anyBd = () => Math.floor(rnd() * BACKDROPS.length);

let tab = 'cases', toastT;
const TABS = [['cases', 'Кейсы', '<path d="M4 9h16v11H4zM4 9l2-5h12l2 5M10 12h4"/>'], ['fifty', '50 на 50', '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h6M12 13h7"/>'], ['gifts', 'Мои подарки', '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-6 0-5-5-2-4 1.500.5 2 4 2 4s.5-3.500 2-4c3-1 4 4-2 4"/>'], ['friends', 'Друзья', '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4.500a4 4 0 0 1 0 7M18.500 14.500c2.300.8 3.500 3 3.500 6.500"/>']];

function toast(t) { const e = $('#toast'); e.textContent = t; e.hidePopover?.(); e.showPopover?.(); e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2400); }
function chrome() {
  $('#cur').innerHTML = money(Math.floor(S[S.cur] * 100) / 100);
  $('#nav').innerHTML = TABS.map(([k, t, p]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24">${p}</svg>${t}${k === 'gifts' ? `<em>${S.inv.length || ''}</em>` : ''}</button>`).join('');
}
const card = c => `<button class="case" data-case="${ALL.indexOf(c)}" style="--c:${c.color}"><span class="cover ${c.half ? 'half' : ''}">${img(c.main, 'm')}${c.half ? img(c.side[0], 'n') : c.side.map((g, i) => img(g, 's s' + (i + 1))).join('')}</span><span class="foot"><b>${c.name}</b><span class="price">${money(conv(c.price))}</span></span></button>`;

const VIEWS = {
  cases: () => `<div class="top"><h1>Бесплатный кейс каждый день</h1><p>Подарок дороже $6 за двух друзей</p><button class="go white" data-free>${freeLeft() ? `Через <span data-left>${clock()}</span>` : 'Крутить'}</button>${img('inputkey').replace('<img', '<img style="width:33%;max-width:170px;right:6%;top:8%;rotate:8deg"')}${img('snoopdogg').replace('<img', '<img style="width:21%;max-width:115px;right:27%;bottom:5%;rotate:-8deg"')}${img('springbasket').replace('<img', '<img style="width:21%;max-width:115px;right:3%;bottom:5%"')}</div>
    ${S.bonus ? `<p class="bonus">Ставка подарком: <b>${money(conv(S.bonus))}.</b> Выберите любой кейс не дороже этой суммы.</p>` : ''}
    <div class="chips">${SECTIONS.map(([s], i) => `<button data-sec="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div>
    ${SECTIONS.map(([s], i) => `<section><h2 id="sec${i}">${s}</h2><div class="grid">${CASES.filter(c => c.sec === s).map(card).join('')}</div></section>`).join('')}${NOTE}`,
  fifty: () => `<section><h2 style="font-size:26px;margin-top:20px">50 на 50</h2><p style="margin:0 0 16px;color:var(--dim)">Подарок выпадает всегда: либо главный, либо второй, который дешевле кейса.</p><div class="grid">${FIFTY.map(card).join('')}</div></section>${NOTE}`,
  gifts: () => S.inv.length ? `<section><h2 style="font-size:26px;margin-top:20px">Мои подарки</h2><p style="margin:0 0 16px;color:var(--dim)">${S.inv.length} шт. на ${money(conv(S.inv.reduce((a, x) => a + val(x.g), 0)))}</p><div class="grid">${S.inv.map((x, i) => `<div class="inv"><div class="pic" style="${bd(x.b)}">${img(x.g)}</div><div class="t">${nm(x.g)}<small>${x.free ? 'Бесплатный кейс' : `Фон ${BACKDROPS[x.b][0]}`}</small>${x.free ? x.ready ? `<button data-stake="${i}" class="hot">Сыграть на него</button><small class="why">Вывести можно подарок, который на него выиграете</small>` : `<button data-tab="friends">Друзья: ${Math.min(S.friends, NEED)} из ${NEED}</button><small class="why">Откроется, когда ${NEED} друга пополнят баланс от ${MIN_STARS} звёзд</small>` : `<button data-sell="${i}">Продать за ${money(conv(val(x.g)))}</button><button data-out>Вывести</button>`}</div></div>`).join('')}</div></section>${NOTE}`
    : `<div class="empty">${img('snakebox')}<h2>Подарков пока нет</h2><p>Выигранные подарки появятся здесь.</p><button class="go" data-tab="cases" style="max-width:280px;margin:16px auto;color:#fff">К кейсам</button></div>`,
  friends: () => { const wait = S.inv.filter(x => x.free && !x.ready).length; return `<section class="rules"><h2 style="font-size:26px;margin:20px 0 6px">Друзья</h2><p>Пригласите двух друзей, и подарок из бесплатного кейса станет доступен.</p>
    <div class="slots">${[0, 1].map(i => `<div class="${S.friends > i ? 'on' : ''}"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.500"/><path d="M3.500 21c0-5 3.500-7.500 8.500-7.500s8.500 2.500 8.500 7.500"/></svg><b>${S.friends > i ? 'Пополнил' : 'Ждём друга'}</b><span>от ${MIN_STARS} звёзд</span></div>`).join('')}</div>
    <button class="go" data-invite>Пригласить друга</button>
    <h2>Как это работает</h2><ol><li>Раз в день крутите бесплатный кейс и получаете подарок.</li><li>Два новых друга заходят по вашей ссылке, каждый пополняет баланс минимум на ${MIN_STARS} звёзд.</li><li>На подарок можно сыграть в кейсах. Сразу вывести или продать его нельзя.</li><li>Всё, что вы на него выиграете, можно вывести.</li></ol><p>Ждут друзей: ${wait}. На каждый бесплатный подарок нужны два новых друга.</p>
    <div class="demo"><b>Кнопки для проверки</b><p>В настоящем приложении их не будет.</p><button class="go alt" data-demof>Друг пополнил на ${MIN_STARS} звёзд</button><button class="go alt" data-demot>Сбросить таймер кейса</button></div></section>${NOTE}`; }
};
const NOTE = '<p class="note">18+. Демо-версия: баланс игровой, платежей и вывода нет. Цены подарков на 28.12.2026.</p>';
function draw(top) { $('#main').innerHTML = VIEWS[tab](); chrome(); if (top) scrollTo(0, 0); }
function go(t) { tab = VIEWS[t] ? t : 'cases'; if (location.hash.slice(1) !== tab) history.replaceState(null, '', '#' + tab); draw(true); }

// Один розыгрыш: null означает проигрыш
function roll(c) { let r = rnd(); for (const x of c.gifts) if ((r -= x.p) < 0) return x.g; return null; }

// При проигрыше в ленте видна сумма, которая вернётся на баланс
const lossCell = c => `<div class="cell back"><span><strong>${money(back(c))}</strong>на баланс</span></div>`;
const cell = (c, g, b = anyBd()) => g ? `<div class="cell" style="${bd(b)}">${img(g)}</div>` : lossCell(c);
let cur, busy = false;
const STEP = 142, WIN = 34;
// Лента крутит честные случайные исходы: редкие подарки мелькают ровно так часто, как выпадают.
function strip(c, g, b) { return Array.from({ length: WIN + 6 }, (_, i) => i === WIN && b !== undefined ? cell(c, g, b) : cell(c, roll(c))).join(''); }
function center(i) { return $('.reel').clientWidth / 2 - (i * STEP + 66); }

function openCase(i) {
  cur = ALL[i]; const c = cur, p = conv(c.price);
  $('#dlg').innerHTML = `<div class="dh"><button class="rb" data-close aria-label="Назад"><svg viewBox="0 0 20 20"><path d="M12.500 4L6.500 10l6 6"/></svg></button><h2>${c.name}</h2><span class="price">${money(p)}</span></div>
   <div class="reel" style="--c:${c.color}"><div class="strip">${strip(c)}</div></div>
   <div class="pad"><button class="go" id="open"></button>
   <label class="chk"><input type="checkbox" id="fast" ${S.fast ? 'checked' : ''}>Открывать без прокрутки</label>
   <h3>Что внутри</h3>${c.gifts.map((x, k) => `<div class="pr"><div class="cell" style="${bd((k * 5 + i) % BACKDROPS.length)}">${img(x.g)}</div><div>${nm(x.g)}<small>${money(conv(val(x.g)))}, любой фон</small></div></div>`).join('')}
   ${c.half ? '' : `<div class="pr"><div class="cell back"><svg class="ic" style="width:28px;height:28px"><use href="#${S.cur}"/></svg></div><div>Без подарка<small>${money(back(c))} вернётся на баланс</small></div></div>`}</div>`;
  if (!$('#dlg').open) $('#dlg').showModal(); tgBack();
  $('#dlg').scrollTop = 0; $('.strip').style.transform = `translateX(${center(2)}px)`; label();
}
const byGift = c => S.bonus + 1e-9 >= c.price; // хватает ли ставки подарком
function label() {
  const b = $('#open'); if (!b) return;
  if (!cur) { b.disabled = busy || !!freeLeft(); b.innerHTML = busy ? 'Открываем' : freeLeft() ? `Следующий через <span data-left>${clock()}</span>` : 'Крутить бесплатно'; return; }
  const p = conv(cur.price), ok = S[S.cur] + 1e-9 >= p;
  b.disabled = busy; b.innerHTML = busy ? 'Открываем' : byGift(cur) ? `Открыть за ставку подарком ${money(p)}` : ok ? `Открыть за ${money(p)}` : 'Пополнить баланс';
}
async function play() {
  if (busy) return; if (!cur) return playFree();
  const c = cur, p = conv(c.price), gift = byGift(c);
  if (!gift && S[S.cur] + 1e-9 < p) { way = S.cur; openPay(); return; }
  busy = true; const g = roll(c), b = anyBd(), ret = back(c);
  // Исход записывается сразу, до анимации
  if (gift) S.bonus = Math.max(0, S.bonus - c.price); else S[S.cur] -= p;
  if (S.bonus < 0.5) S.bonus = 0; // меньше самого дешёвого кейса
  if (g) S.inv.unshift({ g, b }); else S[S.cur] += ret; save();
  const shown = S[S.cur] - (g ? 0 : ret); $('#cur').innerHTML = money(Math.floor(shown * 100) / 100); label();
  await spin(strip(c, g, b));
  busy = false; draw(); label(); result(c, g, b, ret, p);
}
async function spin(html) {
  const st = $('.strip'); st.innerHTML = html; $('#dlg').scrollTo({ top: 0 });
  const end = center(WIN) + (rnd() - .5) * 90; st.style.transform = `translateX(${end}px)`;
  if (S.fast || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const a = st.animate([{ transform: `translateX(${center(2)}px)` }, { transform: `translateX(${end}px)` }], { duration: 4600, easing: 'cubic-bezier(.12,.7,.12,1)' });
  await a.finished.catch(() => {}); await new Promise(r => setTimeout(r, 350));
}

// Бесплатный кейс
const freeLeft = () => Math.max(0, S.last + DAY - Date.now());
const clock = () => { const m = Math.ceil(freeLeft() / 6e4); return `${Math.floor(m / 60)} ч ${m % 60} мин`; };
const pick = a => a[Math.floor(rnd() * a.length)];
// В ленте крутятся все подарки, выпадает один из FREE; что именно выпадает, написано под кнопкой
const freeStrip = (g, b) => Array.from({ length: WIN + 6 }, (_, i) => i === WIN && g ? cell(null, g, b) : cell(null, pick(Object.keys(GIFTS)))).join('');
function openFree() {
  cur = null;
  $('#dlg').innerHTML = `<div class="dh"><button class="rb" data-close aria-label="Назад"><svg viewBox="0 0 20 20"><path d="M12.500 4L6.500 10l6 6"/></svg></button><h2>Бесплатный кейс</h2></div>
   <div class="reel" style="--c:#ff4b33"><div class="strip">${freeStrip()}</div></div>
   <div class="pad"><button class="go" id="open"></button>
   <h3>Как забрать подарок</h3><ol><li>Пригласите двух друзей.</li><li>Каждый пополняет баланс минимум на ${MIN_STARS} звёзд.</li><li>Сыграйте на подарок в кейсах. Выигрыш можно вывести, сам бесплатный подарок нельзя.</li></ol>
   <h3>Выпадает один из этих</h3>${FREE.map((g, k) => `<div class="pr"><div class="cell" style="${bd(k * 4 + 1)}">${img(g)}</div><div>${nm(g)}<small>${money(conv(val(g)))}</small></div></div>`).join('')}</div>`;
  if (!$('#dlg').open) $('#dlg').showModal(); tgBack();
  $('#dlg').scrollTop = 0; $('.strip').style.transform = `translateX(${center(2)}px)`; label();
}
async function playFree() {
  if (freeLeft()) return;
  busy = true; const g = pick(FREE), b = anyBd(), x = { g, b, free: true };
  S.last = Date.now(); S.inv.unshift(x); unlock(); save(); label();
  await spin(freeStrip(g, b));
  busy = false; draw(); label();
  $('#res').innerHTML = `<div class="big" style="${bd(b)}">${img(g)}</div><div class="pad"><h2>${nm(g)}</h2><p>${x.ready ? 'Друзья уже есть, на подарок можно играть' : `Пригласите ${NEED} друзей с пополнением от ${MIN_STARS} звёзд, чтобы сыграть на подарок`}</p><button class="go" data-goto="${x.ready ? 'gifts' : 'friends'}">${x.ready ? 'К моим подаркам' : 'Пригласить друзей'}</button><div class="row"><button class="go alt" data-ok>Позже</button></div></div>`;
  $('#res').showModal(); tgBack();
}
// Каждые два друга открывают один подарок, начиная с самого старого
function unlock() { for (let i = S.inv.length - 1; i >= 0 && S.friends >= NEED; i--) { const x = S.inv[i]; if (x.free && !x.ready) { x.ready = true; S.friends -= NEED; } } }
function stake(i) { const [x] = S.inv.splice(i, 1); S.bonus += val(x.g); save(); go('cases'); toast(`${nm(x.g)} поставлен. Выберите кейс`); }
setInterval(() => { document.querySelectorAll('[data-left]').forEach(e => { if (freeLeft()) e.textContent = clock(); else { draw(); label(); } }); }, 20000);

function result(c, g, b, ret, p) {
  $('#res').innerHTML = g ? `<div class="big" style="${bd(b)}">${img(g)}</div><div class="pad"><h2>${nm(g)}</h2><p>Фон ${BACKDROPS[b][0]}, цена ${money(conv(val(g)))}</p><button class="go" data-ok>Забрать</button><div class="row"><button class="go alt" data-sellnow>Продать</button><button class="go alt" data-again>Ещё раз</button></div></div>`
    : `<div class="big" style="--a:#3a3a41;--b:#1c1c20"><span class="disp">${money(ret)}</span></div><div class="pad"><h2>Без подарка</h2><p>Эта сумма вернулась на баланс</p><button class="go" data-ok>Понятно</button><div class="row"><button class="go alt" data-again>Ещё раз за ${money(p)}</button></div></div>`;
  $('#res').showModal(); tgBack();
}
function sell(i) { const [x] = S.inv.splice(i, 1); S[S.cur] += conv(val(x.g)); save(); draw(); if ($('#open')) label(); toast(`${nm(x.g)} продан`); }
// ---------- Пополнение ----------
// Визуал: деньги не списываются, зачисление сразу. В настоящей версии зачисляет сервер после подтверждённой оплаты.
const PAY = {
  ton: { name: 'GRAM', unit: 'GRAM', sums: [5, 10, 25, 50, 100, 250], min: 1, start: 10, how: 'Откроется ваш кошелёк, в нём вы подтвердите перевод.' },
  star: { name: 'Звёзды', unit: 'звёзд', sums: [50, 250, 500, 1000, 2500, 5000], min: 50, start: 500, how: 'Откроется окно оплаты Telegram.' },
  gift: { name: 'Подарок' }
};
let way = 'star', sum = { ton: PAY.ton.start, star: PAY.star.start }, give = null;
const nf = n => n.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
const cin = (k, n) => `<svg class="ic"><use href="#${k}"/></svg>${nf(n)}`;
function openPay() {
  const ways = Object.entries(PAY).map(([k, p]) => `<button data-way="${k}" aria-pressed="${k === way}">${k === 'gift' ? img('toybear') : `<svg><use href="#${k}"/></svg>`}<b>${p.name}</b></button>`).join('');
  $('#pay').innerHTML = `<div class="dh"><button class="rb" data-payx aria-label="Назад"><svg viewBox="0 0 20 20"><path d="M12.500 4L6.500 10l6 6"/></svg></button><h2>Пополнить баланс</h2></div>
    <div class="pad"><div class="have"><span>Сейчас на балансе</span><b>${cin('ton', S.ton)}</b><b>${cin('star', Math.floor(S.star))}</b></div>
    <div class="ways">${ways}</div>${way === 'gift' ? payGift() : payMoney()}
    ${S.ops.length ? `<h3>Последние пополнения</h3>${S.ops.map(o => `<div class="pr op"><div>${o.g && GIFTS[o.g] ? nm(o.g) : PAY[o.k].name}<small>${new Date(o.t).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</small></div><b>+${cin(o.k, o.n)}</b></div>`).join('')}` : ''}
    <p class="note">Это визуал: деньги и подарки не списываются, баланс игровой.</p></div>`;
  if (!$('#pay').open) $('#pay').showModal();
  tgBack();
}
function payMoney() {
  const p = PAY[way], n = sum[way];
  return `<div class="sums">${p.sums.map(x => `<button data-sum="${x}" aria-pressed="${x === n}">${cin(way, x)}</button>`).join('')}</div>
    <label class="own" for="own">Своя сумма<input id="own" inputmode="decimal" autocomplete="off" value="${n}"></label>
    <button class="go" id="paygo">${payLabel()}</button><p class="how">${p.how}</p>`;
}
const payOk = () => sum[way] >= PAY[way].min && sum[way] <= 1e6 && (way === 'ton' || Number.isInteger(sum[way]));
const payLabel = () => payOk() ? `Пополнить на ${cin(way, sum[way])}` : way === 'star' ? 'От 50 звёзд, целым числом' : 'От 1 GRAM';
function payGift() {
  const g = give;
  return `<ol class="steps"><li>Выберите, какой подарок передаёте.</li><li>Отправьте его аккаунту UPSOS в Telegram.</li><li>Сумма появится на балансе в GRAM.</li></ol>
    <div class="give">${Object.keys(GIFTS).map((x, i) => `<button data-give="${x}" aria-pressed="${x === g}" style="${bd(i % BACKDROPS.length)}">${img(x)}<span>${nm(x)}</span><b>${cin('ton', val(x))}</b></button>`).join('')}</div>
    <button class="go" id="paygo" ${g ? '' : 'disabled'}>${g ? `Передать за ${cin('ton', val(g))}` : 'Выберите подарок'}</button>`;
}
function pay() {
  const k = way === 'gift' ? 'ton' : way, n = way === 'gift' ? val(give) : sum[way];
  if (way !== 'gift' && !payOk()) return;
  S[k] = Math.round((S[k] + n) * 100) / 100; S.cur = k;
  S.ops = [{ k, n, t: Date.now(), g: way === 'gift' ? give : undefined }, ...S.ops].slice(0, 8);
  give = null; save(); draw(); label(); openPay(); $('#pay').scrollTop = 0; toast(`Зачислено ${nf(n)} ${PAY[k].unit}`);
}

// ---------- Telegram ----------
// Работает только внутри Telegram, в обычном браузере ничего не делает.
const TG = window.Telegram?.WebApp?.initData ? window.Telegram.WebApp : null;
const tgHas = v => TG && TG.isVersionAtLeast(v);
const topDialog = () => ['#res', '#pay', '#dlg'].map(s => $(s)).find(d => d.open);
function tgBack() { if (tgHas('6.1')) topDialog() ? TG.BackButton.show() : TG.BackButton.hide(); }
if (TG) {
  TG.ready(); TG.expand();
  if (tgHas('6.1')) { TG.setHeaderColor('#000000'); TG.setBackgroundColor('#000000'); TG.BackButton.onClick(() => { if (!busy) topDialog()?.close(); }); }
  if (tgHas('7.7')) TG.disableVerticalSwipes(); // чтобы прокрутка вниз не закрывала приложение
}
document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', tgBack));
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.tab) go(d.tab);
  else if (d.case) openCase(+d.case);
  else if (d.sec) { document.querySelectorAll('.chips button').forEach(x => x.setAttribute('aria-pressed', x === t)); $('#sec' + d.sec).scrollIntoView({ behavior: 'smooth' }); }
  else if (d.sell) sell(+d.sell);
  else if ('out' in d) toast('Вывод подключим вместе с сервером');
  else if ('close' in d) { if (!busy) $('#dlg').close(); }
  else if ('ok' in d) $('#res').close();
  else if ('sellnow' in d) { $('#res').close(); sell(0); }
  else if ('again' in d) { $('#res').close(); play(); }
  else if (t.id === 'open') play();
  else if (t.id === 'add') { way = S.cur; openPay(); }
  else if ('payx' in d) $('#pay').close();
  else if (d.way) { way = d.way; openPay(); }
  else if (d.sum) { sum[way] = +d.sum; openPay(); }
  else if (d.give) { const x = $('.give').scrollLeft; give = d.give; openPay(); $('.give').scrollLeft = x; }
  else if (t.id === 'paygo') pay();
  else if (t.id === 'cur' && !busy) { S.cur = S.cur === 'ton' ? 'star' : 'ton'; save(); draw(); }
  else if ('free' in d) openFree();
  else if (d.goto) { $('#res').close(); $('#dlg').close(); go(d.goto); }
  else if (d.stake) stake(+d.stake);
  else if ('invite' in d) toast('Ссылка появится, когда подключим бота');
  else if ('demof' in d) { S.friends++; const was = S.inv.filter(x => x.ready).length; unlock(); save(); draw(); toast(S.inv.filter(x => x.ready).length > was ? 'Подарок открыт, он в «Моих подарках»' : 'Друг засчитан'); }
  else if ('demot' in d) { S.last = 0; save(); draw(); toast('Бесплатный кейс снова доступен'); }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'own') return;
  sum[way] = Number(e.target.value.replace(',', '.').replace(/\s/g, '')) || 0;
  $('#paygo').innerHTML = payLabel(); $('#paygo').disabled = !payOk();
  document.querySelectorAll('[data-sum]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.sum === sum[way]));
});
document.addEventListener('change', e => { if (e.target.id === 'fast') { S.fast = e.target.checked; save(); } });
$('#dlg').addEventListener('cancel', e => { if (busy) e.preventDefault(); });
addEventListener('hashchange', () => go(location.hash.slice(1)));
go(location.hash.slice(1) || 'cases');
