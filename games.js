// Правила мини-игр. Файл одинаковый в приложении и на сервере (npm run sync). На сервере исход выбирается до того, как игрок его увидит.
// В каждой игре в среднем возвращается 80% ставок (RTP), в какой бы момент игрок ни остановился. Исключение: «Линии» и Plinko возвращают 97% (NEW_RTP).
const LIM = { min: 10, max: 1000, win: 20000 }; // ставка от и до, предел выигрыша за раунд, в звёздах
const cents = m => Math.floor(m * 100 + 1e-7) / 100;
const winOf = (bet, m) => Math.round(bet * m);
const comb = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
const draw1 = (R, table) => { let r = R(); for (const x of table) if ((r -= x.p) < 0) return x; return table.at(-1); };

const MINES = [3, 5, 8, 12], CELLS = 25;
const minesM = (bombs, k) => cents(RTP * comb(CELLS, k) / comb(CELLS - bombs, k));
const ROAD = [{ t: 'Тихая', p: .9 }, { t: 'Обычная', p: .8 }, { t: 'Опасная', p: .65 }], LANES = 12;
const roadM = (lvl, k) => cents(RTP / ROAD[lvl].p ** k);
const HOUSE = [{ t: '4 двери', d: 4 }, { t: '3 двери', d: 3 }, { t: '2 двери', d: 2 }], FLOORS = 8;
const houseM = (lvl, k) => cents(RTP * (HOUSE[lvl].d / (HOUSE[lvl].d - 1)) ** k);
const STORM = [{ m: 100, p: .0005 }, { m: 20, p: .005 }, { m: 5, p: .03 }, { m: 2, p: .1 }, { m: 1, p: .2 }, { m: .5, p: .2 }, { m: 0, p: .4645 }];
// Рейс: пять событий меняют множитель, потом посадка или промах. Шанс посадки = 80% / средний множитель.
const SKY = [{ t: '+0.5', a: 1, b: .5, p: .3 }, { t: '+1', a: 1, b: 1, p: .1 }, { t: '×2', a: 2, b: 0, p: .12 }, { t: '÷2', a: .5, b: 0, p: .3 }, { t: '', a: 1, b: 0, p: .18 }], LEGS = 5;
const LAND = (() => { let e = 1; for (let i = 0; i < LEGS; i++) e = SKY.reduce((s, x) => s + x.p * (x.a * e + x.b), 0); return RTP / e; })();
// Блэкджек: колода бесконечная, дилер берёт до 17. При лучшей игре возвращается 80%.
const BJ = 1.64;
const cardN = c => Math.min(c % 13 + 1, 10); // 0: туз, 10-12: картинки
function hand(cs) { let t = 0, soft = false; for (const c of cs) { t += cardN(c); if (cardN(c) === 1) soft = true; } return soft && t + 10 <= 21 ? t + 10 : t; }
const natural = cs => cs.length === 2 && hand(cs) === 21;
// Ракета: шанс долететь до множителя m равен 0.8 / m. На взлёте множитель растёт медленно, потом разгоняется. rocketT обратна rocketM.
const SPEED = .00014, EASE = 6000,
  rocketM = ms => { const t = Math.max(0, ms); return cents(Math.exp(SPEED * t * t / (t + EASE))); }, rocketT = m => { const y = Math.log(m); return (y + Math.sqrt(y * y + 4 * SPEED * y * EASE)) / (2 * SPEED); };
const rocketCap = bet => Math.min(100, LIM.win / bet);

// Кран: шесть призов, шанс поймать равен 0.8 / множитель
const CLAW = [{ t: 'Конфета', m: 1.5 }, { t: 'Макарон', m: 2 }, { t: 'Пончик', m: 3 }, { t: 'Звезда', m: 5 }, { t: 'Мишка', m: 10 }, { t: 'Корона', m: 25 }], clawP = i => RTP / CLAW[i].m;
// Пузырь: множитель после каждого вдоха. Шанс дойти до ступени k равен 0.8 / BUB[k]
const BUB = [1, 1.1, 1.25, 1.45, 1.7, 2, 2.4, 3, 3.8, 5, 7, 10, 15, 25, 50, 100], bubP = k => (k > 1 ? BUB[k - 1] : RTP) / BUB[k];
// Каскад: 8 одинаковых подарков в любых местах сгорают, сверху падают новые. Кристаллы с числом умножают выигрыш вращения.
// Обычное вращение возвращает 60%, бонус (8 бесплатных вращений, в среднем ×12) ещё 20%. С двойным шансом ставка ×1,25: (60 + 40) / 1,25 = 80%. Покупка бонуса стоит 15 ставок: 12 / 15 = 80%.
const CAS = { cols: 6, rows: 5, need: 8, top: 100, spins: 8, p: 1 / 60, ante: 1.25, buy: 15,
  sym: ['gingercookie', 'spyagaric', 'springbasket', 'bunnymuffin', 'witchhat-1', 'sakuraflower-1', 'heroichelmet', 'gemsignet'], w: [18, 17, 15, 14, 12, 10, 8, 6],
  pay: [[.15, .4, 1.5], [.2, .5, 2], [.25, .6, 2.5], [.3, .8, 3], [.4, 1, 4], [.6, 1.5, 8], [1, 3, 15], [2, 6, 40]], // за 8–9, 10–11, 12 и больше
  orb: .012, orbs: [{ m: 2, p: .5 }, { m: 3, p: .25 }, { m: 5, p: .15 }, { m: 10, p: .07 }, { m: 25, p: .03 }], free: .077 };
const casPay = (s, n) => n < CAS.need ? 0 : CAS.pay[s][n > 11 ? 2 : n > 9 ? 1 : 0];
function cascade(R, orb) {
  const { cols: C, rows: H, w: W } = CAS, sw = W.reduce((a, b) => a + b);
  // 0…7 подарок, отрицательное число: кристалл-множитель
  const one = () => { if (R() < orb) return -draw1(R, CAS.orbs).m; let r = R() * sw; for (let i = 0; i < W.length; i++) if ((r -= W[i]) < 0) return i; return W.length - 1; };
  let g = Array.from({ length: C * H }, one), base = 0; const grid = g, steps = [];
  for (;;) {
    const n = W.map((_, s) => g.filter(x => x === s).length), hit = n.map((k, s) => s).filter(s => n[s] >= CAS.need); if (!hit.length) break;
    const pay = hit.reduce((a, s) => a + casPay(s, n[s]), 0), next = []; base += pay;
    for (let x = 0; x < C; x++) { const col = []; for (let y = 0; y < H; y++) if (!hit.includes(g[y * C + x])) col.push(g[y * C + x]); while (col.length < H) col.unshift(one()); col.forEach((v, y) => { next[y * C + x] = v; }); }
    steps.push({ hit, pay: +pay.toFixed(2), grid: next }); g = next;
  }
  const mul = g.reduce((a, x) => x < 0 ? a - x : a, 0); base = +base.toFixed(2);
  return { grid, steps, base, mul, m: base ? +(base * (mul || 1)).toFixed(2) : 0 };
}
// Шоу: 20 секторов. Доля сектора, умноженная на среднюю выплату, равна 80% у каждого поля. Ставка делится между выбранными полями поровну
const SPOTS = [{ t: '×2', n: 8, m: 2 }, { t: '×4', n: 4, m: 4 }, { t: '×8', n: 2, m: 8 }, { t: 'Шкатулки', n: 4, box: [2, 3, 7] }, { t: 'Тарелки', n: 2, claps: 4 }];
const WHEEL = [0, 3, 0, 1, 4, 0, 1, 0, 3, 2, 0, 1, 0, 3, 0, 4, 1, 0, 3, 2], CLAP = Math.SQRT2 - 1; // с ×2 четыре удвоения по 41% дают в среднем ×8
// Автомат: 24 подарка, выпадает 6. Игрок загадывает от одного до пяти. pay[сколько загадал][сколько угадал]
const LOTO = { n: 24, d: 6, max: 5, pay: [, [0, 3.2], [0, 1, 7.5], [0, .5, 2, 30], [0, 0, 1.5, 10, 95], [0, 0, 1, 4, 32, 100]] };
const lotoP = (n, k) => comb(n, k) * comb(LOTO.n - n, LOTO.d - k) / comb(LOTO.n, LOTO.d);
const isSet = (a, n, max) => Array.isArray(a) && a.length > 0 && a.length <= max && new Set(a).size === a.length && a.every(i => Number.isInteger(i) && i >= 0 && i < n);
// Сколько списывается за раунд: режим 1 двойной шанс, режим 2 покупка бонуса
const costOf = (k, bet, opt) => k !== 'cascade' ? bet : opt === 1 ? Math.ceil(bet * CAS.ante) : opt === 2 ? bet * CAS.buy : bet;

const GAMES = {
  rocket: { t: 'Ракета' }, flight: { t: 'Рейс', top: 32 }, mines: { t: 'Мины', opts: MINES.map(n => ({ t: `${n} мин` + (n === 3 ? 'ы' : '') })) }, plinko: { t: 'Plinko' }, lines: { t: 'Линии', top: 100 },
  claw: { t: 'Кран', opts: CLAW, top: 25 }, bubble: { t: 'Пузырь' }, cascade: { t: 'Каскад', opts: [{ t: 'Обычный' }, { t: 'Двойной шанс' }, { t: 'Бонус' }], top: CAS.top },
  show: { t: 'Шоу', top: 32 }, loto: { t: 'Автомат', top: 100 },
  storm: { t: 'Шторм', top: 100 }, road: { t: 'Дорога', opts: ROAD }, house: { t: 'Особняк', opts: HOUSE }, blackjack: { t: 'Блэкджек' },
};
const maxBet = k => Math.min(LIM.max, Math.floor(LIM.win / (GAMES[k].top || 1)));
class Rule extends Error {}
const no = t => { throw new Rule(t); };

const end = (st, m) => { st.done = true; st.m = m; st.win = winOf(st.bet, m); return st; };
const LADDER = {
  mines: st => ({ k: st.open.length, max: CELLS - MINES[st.opt], m: k => minesM(MINES[st.opt], k) }),
  road: st => ({ k: st.at, max: LANES, m: k => roadM(st.opt, k) }),
  bubble: st => ({ k: st.at, max: BUB.length - 1, m: k => BUB[k] }),
  house: st => ({ k: st.picks.length, max: FLOORS, m: k => houseM(st.opt, k) }),
};
function begin(k, bet, opt, R, now) {
  const g = Object.hasOwn(GAMES, k) ? GAMES[k] : no('Такой игры нет');
  if (k === 'plinko') return pkStart(bet, opt, R);
  if (!Number.isInteger(bet) || bet < LIM.min || bet > maxBet(k)) no(`Ставка от ${LIM.min} до ${maxBet(k)} звёзд`);
  if (g.opts ? !(Number.isInteger(opt) && g.opts[opt]) : !['rocket', 'show', 'loto'].includes(k) && opt != null) no('Выберите режим игры');
  const st = { k, bet, cost: costOf(k, bet, opt), opt: opt ?? null, done: false, win: 0 };
  if (k === 'loto') {
    if (!isSet(opt, LOTO.n, LOTO.max)) no('Выберите от одного до пяти подарков'); const a = [...Array(LOTO.n).keys()];
    for (let i = 0; i < LOTO.d; i++) { const j = i + Math.floor(R() * (LOTO.n - i)); [a[i], a[j]] = [a[j], a[i]]; }
    st.opt = [...opt]; st.out = a.slice(0, LOTO.d); st.hits = st.out.filter(x => opt.includes(x)).length; return end(st, LOTO.pay[opt.length][st.hits]);
  }
  if (k === 'show') {
    if (!isSet(opt, SPOTS.length, SPOTS.length)) no('Выберите хотя бы одно поле'); st.opt = [...opt]; st.at = Math.floor(R() * WHEEL.length); const s = SPOTS[WHEEL[st.at]];
    if (!opt.includes(WHEEL[st.at])) return end(st, 0); if (s.m) return end(st, cents(s.m / opt.length));
    if (s.claps) { st.claps = Array.from({ length: s.claps }, () => R() < CLAP); return end(st, cents(st.claps.reduce((a, b) => b ? a * 2 : a, 2) / opt.length)); }
    st.traps = [...s.box]; for (let i = 2; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [st.traps[i], st.traps[j]] = [st.traps[j], st.traps[i]]; } return st; // view() прячет шкатулки до выбора
  }
  if (k === 'claw') { st.got = R() < clawP(opt); end(st, st.got ? CLAW[opt].m : 0); }
  if (k === 'bubble') { const u = R(); st.at = 0; st.hit = 1; while (st.hit < BUB.length && u < RTP / BUB[st.hit]) st.hit++; } // hit: вдох, на котором пузырь лопнет. view() прячет его до конца
  if (k === 'cascade') {
    const first = opt === 2 ? null : cascade(R, CAS.orb), lucky = opt === 2 || R() < CAS.p * (opt === 1 ? 2 : 1);
    if (first) st.first = first; if (lucky) st.free = Array.from({ length: CAS.spins }, () => cascade(R, CAS.free));
    end(st, cents(Math.min(CAS.top, (first?.m || 0) + (st.free || []).reduce((a, x) => a + x.m, 0))));
  }
  if (k === 'mines') { const a = [...Array(CELLS).keys()]; for (let i = CELLS - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } st.bombs = a.slice(0, MINES[opt]); st.open = []; }
  if (k === 'road') { st.at = 0; st.hit = 1; while (st.hit <= LANES && R() < ROAD[opt].p) st.hit++; }
  if (k === 'house') { st.traps = Array.from({ length: FLOORS }, () => Math.floor(R() * HOUSE[opt].d)); st.picks = []; }
  if (k === 'lines') { st.grid = Array.from({ length: LNS.n ** 2 }, () => lnOne(R)); const r = lnWins(st.grid); st.lines = r.lines; end(st, Math.min(LNS.top, r.sum)); }
  if (k === 'storm') end(st, draw1(R, STORM).m);
  if (k === 'flight') { let v = 1; st.legs = Array.from({ length: LEGS }, () => { const x = draw1(R, SKY); v = v * x.a + x.b; return { t: x.t, v: +v.toFixed(4) }; }); st.land = R() < LAND; end(st, st.land ? v : 0); }
  if (k === 'blackjack') { const c = () => Math.floor(R() * 52); st.me = [c(), c()]; st.him = [c(), c()]; if (natural(st.me)) end(st, natural(st.him) ? 1 : BJ); }
  if (k === 'rocket') {
    if (opt != null && !(typeof opt === 'number' && opt >= 1.01 && opt <= rocketCap(bet) && cents(opt) === opt)) no(`Автовывод от 1,01 до ${rocketCap(bet)}`);
    st.t0 = now; st.crash = cents(RTP / (1 - R())); // меньше 1: ракета взрывается на старте
  }
  return st;
}
// Ход игрока. a: { i } ячейка или дверь, { cash } забрать, { hit } / { stand } карты
function move(old, a, R, now) {
  const st = structuredClone(old); if (st.done) no('Раунд уже закончен');
  if (st.k === 'rocket') { const s = fly(st, now); if (s.done) return s; if (!a.cash) no('Ракета летит'); const m = rocketM(now - st.t0); return m <= st.crash ? end(st, m) : boom(st); }
  if (st.k === 'blackjack') {
    if (a.hit) { st.me.push(Math.floor(R() * 52)); const t = hand(st.me); if (t > 21) return end(st, 0); if (t < 21) return st; } else if (!a.stand) no('Возьмите карту или остановитесь');
    if (!natural(st.him)) while (hand(st.him) < 17) st.him.push(Math.floor(R() * 52));
    const me = hand(st.me), him = hand(st.him);
    return end(st, natural(st.him) ? 0 : him > 21 || me > him ? BJ : me === him ? 1 : 0);
  }
  if (st.k === 'show') { if (!Number.isInteger(a.i) || !(a.i in st.traps)) no('Выберите шкатулку'); st.box = a.i; return end(st, cents(st.traps[a.i] / st.opt.length)); }
  const L = LADDER[st.k](st);
  if (a.cash) return L.k ? end(st, L.m(L.k)) : no('Сначала сделайте ход');
  if (winOf(st.bet, L.m(L.k + 1)) > LIM.win) no('Это предел выигрыша, забирайте');
  if (st.k === 'mines') { if (!Number.isInteger(a.i) || a.i < 0 || a.i >= CELLS || st.open.includes(a.i)) no('Выберите закрытую ячейку'); if (st.bombs.includes(a.i)) { st.last = a.i; return end(st, 0); } st.open.push(a.i); }
  if (st.k === 'bubble') { if (!a.step) no('Надуйте или заберите'); if (st.at + 1 === st.hit) return end(st, 0); st.at++; }
  if (st.k === 'road') { if (st.at + 1 === st.hit) return end(st, 0); st.at++; }
  if (st.k === 'house') { if (!Number.isInteger(a.i) || a.i < 0 || a.i >= HOUSE[st.opt].d) no('Выберите дверь'); st.picks.push(a.i); if (st.traps[st.picks.length - 1] === a.i) return end(st, 0); }
  return L.k + 1 === L.max ? end(st, L.m(L.max)) : st;
}
const boom = st => { st.boom = true; return end(st, 0); };
// Что с ракетой сейчас: автовывод сработал, взорвалась или летит. Предел выигрыша работает как автовывод.
function fly(old, now) {
  if (old.k !== 'rocket' || old.done) return old;
  const st = structuredClone(old), auto = Math.min(st.opt ?? 100, rocketCap(st.bet)), ms = now - st.t0;
  if (auto <= st.crash) return ms >= rocketT(auto) ? end(st, cents(auto)) : st;
  return st.crash < 1 || ms > rocketT(st.crash) ? boom(st) : st;
}
const flyEnd = st => st.t0 + (st.crash < 1 ? 0 : rocketT(Math.min(st.opt ?? 100, rocketCap(st.bet), st.crash)));
// То, что можно показать игроку: до конца раунда без мин, ловушек, скрытой карты и точки взрыва
function view(st, now) {
  const { bombs, traps, hit, crash, t0, him, ...open } = st, v = { ...open };
  if (st.k === 'blackjack') v.him = st.done ? him : him.slice(0, 1);
  if (st.k === 'rocket') v.ms = now - t0;
  if (st.done) Object.assign(v, bombs && { bombs }, traps && { traps }, hit && { hit }, crash != null && { crash: Math.max(1, crash) });
  return v;
}

// Апгрейд: ставите подарки на сумму v, цель стоит to. Слияние: всегда получаете один из двух подарков, большой или малый.
// За звёзды шанс меньше: возвращается 70% вместо 80%.
const UP_STARS = .7, upChance = (v, to, stars) => (stars ? UP_STARS : RTP) * v / to, UP = { min: .01, max: .75 };
const mergeChance = (v, hi, lo) => (RTP * v - lo) / (hi - lo);
// Пара для слияния: большой подарок хотя бы на 15% дороже вложенного, малый дешевле 80%
function mergePair(v, list, val) {
  const s = [...list].sort((a, b) => val(a) - val(b)), hi = s.find(g => val(g) >= 1.6 * v) || s.findLast(g => val(g) >= 1.15 * v), lo = s.findLast(g => val(g) <= .6 * v) || s.find(g => val(g) < .78 * v);
  return hi && lo ? { hi, lo, p: mergeChance(v, val(hi), val(lo)) } : null;
}

// ---------- «Линии» и Plinko ----------
const NEW_RTP = .97; // сколько возвращают эти две игры. Число только для текста: сами шансы заданы таблицами ниже
// Слот 4×4, десять линий
const LNS = { n: 4, top: 100, wild: 7, // символ 7: леденец UPSOS, заменяет любой подарок и удваивает линию
  sym: ['candycane', 'santahat', 'gingercookie', 'lovecandle', 'snowglobe', 'toybear', 'diamondring'], w: [22, 19, 17, 14, 11, 8, 5, 4],
  pay: [[.4, 1.4], [.5, 1.8], [.7, 2.5], [1, 4], [1.6, 7], [2.8, 14], [7, 30]], // за 3 и за 4 подряд, в долях всей ставки
  line: ['0000', '1111', '2222', '3333', '0123', '3210', '0110', '3223', '1001', '2332'].map(s => [...s].map(Number)) }; // номер ряда в каждом столбце
// Одна линия, символы слева направо. Её задаёт первый подарок; четыре леденца считаются кольцом. Сколько бы ни было леденцов, только ×2
function lnPay(c) {
  const s = c.find(x => x !== LNS.wild) ?? LNS.sym.length - 1; let n = 0; while (n < LNS.n && (c[n] === s || c[n] === LNS.wild)) n++;
  if (n < 3) return null; const wild = c.slice(0, n).includes(LNS.wild); return { s, n, wild, pay: +(LNS.pay[s][n - 3] * (wild ? 2 : 1)).toFixed(2) };
}
// Всё поле: клетка (ряд y, столбец x) лежит в g[y * 4 + x]. Номер линии с единицы, как на экране
function lnWins(g) {
  const lines = LNS.line.flatMap((l, i) => { const p = lnPay(l.map((y, x) => g[y * LNS.n + x])); return p ? [{ line: i + 1, ...p }] : []; });
  return { lines, sum: +lines.reduce((a, x) => a + x.pay, 0).toFixed(2) };
}
// Один символ по весам. Этим же бросается лента прокрутки, поэтому рядом с итогом ничего не подставлено
const lnOne = R => { let r = R() * 100, i = 0; while (i < LNS.wild && (r -= LNS.w[i]) >= 0) i++; return i; };

// Plinko: режимы, таблицы выплат, исход броска. Множители хранятся в десятых долях, чтобы не копить ошибку округления.
// Исход шара целиком задан строкой ходов: 0 влево, 1 вправо. По ней pkPlay всегда даёт тот же путь и ту же выплату.
const PK = {
  rows: [8, 10, 12], risks: ['Низкий', 'Средний', 'Высокий'], balls: [1, 10, 30, 50], air: 150, // air: сколько шаров бывает в полёте сразу
  modes: [{ t: 'Классика' }, { t: 'Деление', split: 1 }, { t: 'Подъём', lift: 1 }, { t: 'Микс', split: 1, lift: 1 }],
  up: 2, lifts: 3, step: 10, // step: шаг ставки; подъём умножает на 2, не больше трёх раз. Потом лунка с подъёмом платит как обычная, ×1
  // делители: [ряд, место в ряду]. В «Миксе» один, и поднятый шар уже не делится
  split: { 1: { 8: [[2, 1], [5, 1], [5, 4]], 10: [[4, 2], [7, 2], [7, 5]], 12: [[4, 2], [8, 2], [8, 6]] }, 3: { 8: [[2, 1]], 10: [[4, 2]], 12: [[4, 2]] } },
  lift: { 8: [2, 6], 10: [3, 7], 12: [4, 8] }, // лунки с подъёмом
  // [режим][риск][ряды]: выплаты в десятых долях от края до середины, вторая половина такая же
  pay: [
    [[[47, 19, 11, 10, 5], [77, 30, 12, 11, 10, 5], [100, 38, 15, 12, 11, 10, 5]], [[130, 27, 13, 7, 4], [200, 55, 20, 14, 6, 3], [330, 100, 39, 19, 11, 6, 3]], [[300, 39, 14, 3, 2], [700, 100, 29, 9, 3, 2], [980, 240, 82, 21, 7, 2, 2]]],
    [[[61, 19, 4, 4, 3], [100, 28, 11, 5, 5, 3], [120, 40, 15, 10, 6, 5, 3]], [[84, 24, 5, 3, 2], [260, 55, 18, 5, 3, 2], [400, 89, 34, 13, 5, 3, 2]], [[200, 37, 4, 1, 1], [680, 87, 21, 5, 1, 1], [910, 200, 75, 10, 3, 1, 1]]],
    [[[30, 16, 10, 8, 3], [40, 23, 13, 10, 7, 3], [49, 32, 15, 10, 10, 7, 3]], [[81, 21, 10, 7, 2], [100, 41, 17, 10, 5, 3], [120, 57, 25, 11, 10, 6, 2]], [[180, 27, 10, 5, 1], [240, 60, 19, 10, 3, 3], [250, 160, 46, 15, 10, 2, 1]]],
    [[[29, 9, 10, 5, 3], [40, 17, 12, 10, 5, 2], [50, 21, 10, 9, 10, 5, 2]], [[56, 16, 10, 5, 1], [81, 38, 10, 10, 5, 1], [100, 38, 18, 8, 10, 5, 1]], [[98, 27, 10, 3, 1], [120, 50, 12, 10, 4, 1], [120, 88, 36, 16, 10, 1, 1]]],
  ],
};
// Поле для выбранных настроек. Считается один раз на сочетание
const pkCfgs = {};
function pkCfg(mode, risk, rows) {
  const id = `${mode}-${risk}-${rows}`; if (Object.hasOwn(pkCfgs, id)) return pkCfgs[id];
  if (![0, 1, 2, 3].includes(mode) || ![0, 1, 2].includes(risk) || !PK.rows.includes(rows)) no('Выберите режим, риск и ряды');
  const h = PK.pay[mode][risk][PK.rows.indexOf(rows)], c = { mode, risk, n: rows, pay: [...h, ...h.slice(0, -1).reverse()], split: PK.split[mode]?.[rows] || [], lift: PK.modes[mode].lift ? PK.lift[rows] : [] };
  c.splits = (i, k, lvl) => (!lvl || !c.lift.length) && c.split.some(s => s[0] === i && s[1] === k); return pkCfgs[id] = c;
}
// Путь шара по ходам next(). Отрезок (leg): от старта, делителя или подъёма до следующего делителя, подъёма или выплаты
function pkPlay(c, next) {
  const legs = []; let sum = 0;
  (function run(from, kind, i, k, lvl, first) {
    const id = legs.length, leg = { from, kind, i, k, lvl, dirs: [], end: '', at: 0, pay: 0 }; legs.push(leg);
    while (i < c.n) {
      if (first == null && c.splits(i, k, lvl)) { leg.end = 'split'; leg.at = k; run(id, 'split', i, k, lvl, 0); run(id, 'split', i, k, lvl, 1); return; }
      const d = first ?? next(); first = null; leg.dirs.push(d); k += d; i++;
    }
    leg.at = k;
    if (c.lift.includes(k) && lvl < PK.lifts) { leg.end = 'lift'; run(id, 'lift', 0, 0, lvl + 1); return; }
    leg.end = 'pay'; leg.pay = c.pay[k] * PK.up ** lvl; sum += leg.pay;
  })(-1, 'top', 0, 0, 0);
  return { legs, sum };
}
// Случайный шар и повтор по записанным ходам
const pkRoll = (c, R) => { let bits = ''; const r = pkPlay(c, () => { const d = +(R() < .5); bits += d; return d; }); return { bits, ...r }; };
const pkReplay = (c, bits) => { let i = 0; const r = pkPlay(c, () => i < bits.length ? +bits[i++] : no('Запись хода короче пути')); return i === bits.length ? r : no('Запись хода длиннее пути'); };
// Ставка кратна 10, поэтому любая выплата целая. С округлением возврат зависел бы от ставки: при 15 он выходил 103%
const pkPay = (bet, pay) => bet / PK.step * pay;

// Точный счёт: доля попаданий в каждую лунку, возврат и наибольшая выплата шара
const pkOddsMemo = new Map();
function pkOdds(c) {
  if (pkOddsMemo.has(c)) return pkOddsMemo.get(c);
  const lifts = c.lift.length ? PK.lifts : 0, arrive = lvl => { let w = [1]; for (let i = 0; i < c.n; i++) { const v = Array(i + 2).fill(0); w.forEach((p, k) => { const q = c.splits(i, k, lvl) ? p : p / 2; v[k] += q; v[k + 1] += q; }); w = v; } return w; };
  let rtp = 0, top = 0;
  for (let lvl = lifts; lvl >= 0; lvl--) {
    const up = j => lvl < lifts && c.lift.includes(j), w = arrive(lvl); let best = c.pay.map((p, j) => up(j) ? PK.up * top : p); rtp = w.reduce((a, p, j) => a + p * (up(j) ? PK.up * rtp : c.pay[j]), 0);
    for (let i = c.n - 1; i >= 0; i--) best = Array.from({ length: i + 1 }, (_, k) => c.splits(i, k, lvl) ? best[k] + best[k + 1] : Math.max(best[k], best[k + 1])); top = best[0];
  }
  const w = arrive(0), all = w.reduce((a, b) => a + b), r = { rtp: rtp / 10, top: top / 10, hits: all, share: w.map(p => p / all) }; pkOddsMemo.set(c, r); return r;
}
const pkMax = c => Math.min(LIM.max, Math.floor(LIM.win / pkOdds(c).top / PK.step + 1e-9) * PK.step);

// Бросок n шаров по одной ставке. Здесь решено всё: пути, выплаты и сумма
function pkBegin(c, bet, n, R) {
  if (!Number.isInteger(bet) || bet % PK.step || bet < LIM.min || bet > pkMax(c)) no(`Ставка от ${LIM.min} до ${pkMax(c)}, кратно ${PK.step}`); if (!PK.balls.includes(n)) no('Выберите число шаров');
  const balls = Array.from({ length: n }, () => { const r = pkRoll(c, R); return { bits: r.bits, sum: r.sum, win: pkPay(bet, r.sum) }; });
  return { mode: c.mode, risk: c.risk, rows: c.n, bet, cost: bet * n, win: balls.reduce((a, b) => a + b.win, 0), balls };
}
// Раунд Plinko: opt = { mode, risk, rows, n }. Все шары брошены сразу, экран потом только показывает их
function pkStart(bet, opt, R) {
  if (!opt || typeof opt !== 'object') no('Выберите режим, риск и ряды');
  const r = pkBegin(pkCfg(opt.mode, opt.risk, opt.rows), bet, opt.n, R); return { k: 'plinko', opt: null, done: true, m: +(r.win / r.cost).toFixed(2), ...r };
}
