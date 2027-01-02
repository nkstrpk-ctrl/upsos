// Главная страница «Витрина» и кейс «Фарм». Стили в home.css, картинки ящиков в img/kc.
const KC = {"Снежок":"ny1","Ёлка":"ny2","Глинтвейн":"ny3","Гирлянда":"ny4","Полночь":"ny5","Главный подарок":"ny6","Леденец":"sweet1","Пломбир":"sweet2","Торт":"sweet3","Кролик":"sweet4","Ягодный":"sweet5","Персик":"sweet6","Бассейн":"summer1","Детская":"summer2","Цирк":"summer3","Плюшевый":"summer4","Лягушка":"summer5","Райская птица":"summer6","Записка":"love1","Букет":"love2","Амур":"love3","Свидание":"love4","Признание":"love5","Кольцо":"love6","Взгляд":"magic1","Котёл":"magic2","Предсказание":"magic3","Паутина":"magic4","Джинн":"magic5","Вуду":"magic6","Лапша":"street1","Тетрадь":"street2","Клевер":"street3","Пластинка":"street4","Сигара":"street5","Лоурайдер":"street6","Печатка":"lux1","Аромат":"lux2","Премия":"lux3","Часы":"lux4","Сумка":"lux5","Чёрная карта":"lux6","Очки":"legend1","Шлем":"legend2","Кот":"legend3","Кепка":"legend4","Пёс":"legend5","Легенда":"legend6"};
const pctLow = p => p > 0 && p < .0005 ? `${(p * 100).toFixed(p < 5e-5 ? 5 : 3).replace('.', ',').replace(/0+$/, '')}%` : pct(p); // очень маленькие шансы показываем как есть, а не нулём
const boxImg = (k, cls = 'kc') => `<img class="${cls}" src="img/kc/${k}.webp" alt="" loading="lazy" decoding="async" width="640" height="560">`;
// Карточка кейса на полке
const boxCard = c => `<button class="it ${sold(c) ? 'sold' : ''}" data-case="${ALL.indexOf(c)}"><span class="obj"><span class="bx">${boxImg(KC[c.name])}</span></span><b>${c.name}</b><span class="num">${sold(c) ? 'Скоро будет' : money(c.price)}</span></button>`;
// Темы: у каждой свой цвет, свой край и свой предмет в заголовке
const CHAP = { 'Новый год': ['ny', 'winterwreath'], 'Сладкое': ['sweet', 'creamybowl'], 'Игрушки и лето': ['summer', 'toybear'], 'Любовь': ['love', 'eternalrose'], 'Магия': ['magic', 'hexpot'], 'Улица': ['street', 'lowrider'], 'Люкс': ['lux', 'nailbracelet'], 'Легенды': ['legend', 'durovscap'] };
const ncase = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'кейс' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'кейса' : 'кейсов'}`;
// Премиум: пять самых дорогих кейсов. При равной цене раньше тот, чей главный подарок ещё не встречался
const PREM = 99, prem = () => { const o = []; for (const c of CASES.filter(x => !sold(x)).sort((a, b) => b.price - a.price)) { if (o.length === 5) break; const t = CASES.filter(x => x.price === c.price && !sold(x) && !o.includes(x)); if (t.length) o.push(t.find(x => !o.some(y => y.main === x.main)) || t[0]); } return o; };
const premium = () => `<section class="shelf chap c-prem"><div class="chh"><div><h2>Премиум</h2><p>Пять самых дорогих кейсов</p></div><svg class="pcr" viewBox="0 0 64 44" aria-hidden="true"><path d="M6 36L2 10l16 11L32 3l14 18 16-11-4 26z"/><path d="M6 42h52"/></svg></div><div class="pgr">${prem().map(boxCard).join('')}</div></section>`;
const shelf = (t, cs, box = 'rail') => `<section class="shelf chap c-${CHAP[t]?.[0] || 'lux'}"><div class="chh"><div><h2>${t}</h2><p>${ncase(cs.length)}, от ${money(Math.min(...cs.map(c => c.price)))}</p></div>${CHAP[t] ? img(CHAP[t][1]) : ''}</div><div class="${box}">${cs.map(boxCard).join('')}</div></section>`;
// Без фильтра темы стоят полками. Первая полка уже сверху, под главным фото
function homeList(l) {
  const q = (flt.q || '').trim();
  if (flt.sec === null && !q) return premium() + SECTIONS.slice(1).map(([s]) => shelf(s, l.filter(c => c.sec === s))).join('');
  if (flt.sec === PREM && !q) return premium();
  return SECTIONS.map(([s]) => [s, l.filter(c => c.sec === s)]).filter(x => x[1].length).map(([s, cs]) => shelf(s, cs, 'grid')).join('');
}
// Под главным фото: «Фарм», первая полка, игры, друзья и инструкция
const HOMEG = ['upgrade', 'plinko', 'rocket', 'lines', 'claw', 'bubble', 'cascade', 'show', 'loto'];
const RIC = { friends: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4.500a4 4 0 0 1 0 7M18.500 14.500c2.300.8 3.500 3 3.500 6.500"/>', guide: '<path d="M12 6.500C10 5 7 4.500 3.500 4.700v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.800V4.700C17 4.500 14 5 12 6.500zM12 6.500V20"/>' };
const row1 = (at, ic, t) => `<button ${at}><svg class="ric" viewBox="0 0 24 24" aria-hidden="true">${RIC[ic]}</svg><b>${t}</b></button>`;
const farmCard = () => `<button class="farm" data-case="${ALL.length}"><span><b>Фарм</b><small>Все подарки в одном кейсе. Буст до x${FARM.at(-1).farm}</small><span class="num">${money(FARM[0].price)}</span></span>${boxImg('farm', '')}</button>`;
const homeTop = () => `${farmCard()}${shelf(SECTIONS[0][0], CASES.filter(c => c.sec === SECTIONS[0][0]))}
  <section class="gtiles"><div><h2>Игры</h2><button data-tab="games">Все игры<svg class="rgo" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="grow-g">${HOMEG.filter(k => ONGAMES.includes(k)).map(k => `<button class="gtile" data-game="${k}">${img(`cov/${k}-c`)}<b>${ALLG[k].t}</b></button>`).join('')}</div></section>
  <section class="rows help"><h2 class="sr">Помощь</h2>${row1('data-tab="friends"', 'friends', 'Друзья')}${row1('data-odds', 'guide', 'Инструкция')}</section>`;

// ---------- Фарм ----------
// Где на шкале стоит каждый буст, в процентах ширины
const BPOS = [4, 9, 14.5, 21, 30, 42, 62, 97];
const boostBar = () => { const k = FARM.indexOf(cur); return `<div class="bst"><h3>Буст</h3><div class="bsr"><button data-bstep="-1" aria-label="Меньше буст" ${k ? '' : 'disabled'}>−</button><div class="btr" role="slider" tabindex="0" aria-label="Буст" aria-valuemin="0" aria-valuemax="${FARM.length - 1}" aria-valuenow="${k}" aria-valuetext="x${cur.farm}"><u style="width:${BPOS[k]}%"></u>${FARM.map((c, i) => `<i class="${i === k ? 'on' : ''}" style="left:${BPOS[i]}%"></i>`).join('')}</div><button data-bstep="1" aria-label="Больше буст" ${k < FARM.length - 1 ? '' : 'disabled'}>+</button></div><div class="bls">${FARM.map((c, i) => [1, 3].includes(i) && i !== k ? '' : `<button data-boost="${i}" class="${i === k ? 'on' : ''} ${Math.abs(i - k) === 1 && i < 4 && k < 4 ? 'near' : ''}" style="left:${BPOS[i]}%">x${c.farm}</button>`).join('')}</div><p>Больше буст — лучше дроп</p></div>`; };
const farmOdds = c => `<p class="shown mid">Подарок: ${pctLow(c.win)}. Звёзды на баланс, ${money(back(c))}: ${pctLow(1 - c.win)}.</p>`;
const farmPrizes = c => `${farmOdds(c)}${prizes(c, c.gifts.map(x => x.g), pz('z0', 1 - c.win, `<svg class="ic"><use href="#star"/></svg><b>Звёзды</b><span>${money(back(c))} на баланс</span>`))}`;
function openFarm() {
  const c = cur;
  $('#dlg').innerHTML = `${topBar()}<div class="dh"><button class="rb" data-close aria-label="Назад"><svg viewBox="0 0 20 20"><path d="M12.500 4L6.500 10l6 6"/></svg></button>${boxImg('farm', 'thumb')}<h2>Фарм</h2><span class="price">${money(c.price)}</span></div>
   ${reels([strip(c)], reelStyle(c))}
   <div class="pad"><div id="bst">${boostBar()}</div><div class="cbar one"><button class="go" id="open"></button>${uiBar()}</div>
   ${ttl('Что может выпасть')}<p class="shown mid">Нажмите на подарок, чтобы увидеть шанс. Расцветка может отличаться.</p>
   <div id="fpz">${farmPrizes(c)}</div>${more(c)}</div>`;
  if (!$('#dlg').open) $('#dlg').showModal(); tgBack();
  $('#dlg').scrollTop = 0; idle(); label(); settle('#dlg');
}
function setBoost(k) {
  if (busy || !cur?.farm || !FARM[k] || FARM[k] === cur) return; const focus = document.activeElement?.className === 'btr'; cur = FARM[k]; const c = cur;
  $('#bst').innerHTML = boostBar(); if (focus) $('.btr').focus(); $('#fpz').innerHTML = farmPrizes(c); $('#dlg .dh .price').innerHTML = money(c.price);
  $('.reels').outerHTML = reels([strip(c)], reelStyle(c)); idle(); label();
}
// Шкалу можно тянуть пальцем
let pulling = false;
const pull = e => { const t = $('.btr'); if (!t) return; const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100; setBoost(BPOS.reduce((a, p, i) => Math.abs(p - x) < Math.abs(BPOS[a] - x) ? i : a, 0)); };
document.addEventListener('pointerdown', e => { if (e.target.closest?.('.btr')) { pulling = true; pull(e); } });
document.addEventListener('pointermove', e => { if (pulling) pull(e); });
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, () => { pulling = false; });
document.addEventListener('keydown', e => { if (!e.target.closest?.('.btr')) return; const s = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (s) { e.preventDefault(); setBoost(FARM.indexOf(cur) + s); } });
