// Правила мини-игр. Файл одинаковый в приложении и на сервере (npm run sync). На сервере исход выбирается до того, как игрок его увидит.
// В каждой игре в среднем возвращается 80% ставок (RTP), в какой бы момент игрок ни остановился.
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
// Plinko: 10 рядов, у каждой лунки шанс C(10, k) / 1024
const PLINKO = [{ t: 'Спокойно', m: [5, 2.4, 1.3, .9, .7, .52, .7, .9, 1.3, 2.4, 5] }, { t: 'Рискованно', m: [40, 7, 2, .8, .4, .23, .4, .8, 2, 7, 40] }];
const STORM = [{ m: 100, p: .0005 }, { m: 20, p: .005 }, { m: 5, p: .03 }, { m: 2, p: .1 }, { m: 1, p: .2 }, { m: .5, p: .2 }, { m: 0, p: .4645 }];
// Рейс: пять событий меняют множитель, потом посадка или промах. Шанс посадки = 80% / средний множитель.
const SKY = [{ t: '+0.5', a: 1, b: .5, p: .3 }, { t: '+1', a: 1, b: 1, p: .1 }, { t: '×2', a: 2, b: 0, p: .12 }, { t: '÷2', a: .5, b: 0, p: .3 }, { t: '', a: 1, b: 0, p: .18 }], LEGS = 5;
const LAND = (() => { let e = 1; for (let i = 0; i < LEGS; i++) e = SKY.reduce((s, x) => s + x.p * (x.a * e + x.b), 0); return RTP / e; })();
// Блэкджек: колода бесконечная, дилер берёт до 17. При лучшей игре возвращается 80%.
const BJ = 1.64;
const cardN = c => Math.min(c % 13 + 1, 10); // 0: туз, 10-12: картинки
function hand(cs) { let t = 0, soft = false; for (const c of cs) { t += cardN(c); if (cardN(c) === 1) soft = true; } return soft && t + 10 <= 21 ? t + 10 : t; }
const natural = cs => cs.length === 2 && hand(cs) === 21;
// Ракета: шанс долететь до множителя m равен 0.8 / m. Множитель растёт со временем.
const SPEED = .00012, rocketM = ms => cents(Math.exp(SPEED * Math.max(0, ms))), rocketT = m => Math.log(m) / SPEED;
const rocketCap = bet => Math.min(100, LIM.win / bet);

const GAMES = {
  rocket: { t: 'Ракета' }, flight: { t: 'Рейс', top: 32 }, mines: { t: 'Мины', opts: MINES.map(n => ({ t: `${n} мин` + (n === 3 ? 'ы' : '') })) }, plinko: { t: 'Plinko', opts: PLINKO, top: 40 },
  storm: { t: 'Шторм', top: 100 }, road: { t: 'Дорога', opts: ROAD }, house: { t: 'Особняк', opts: HOUSE }, blackjack: { t: 'Блэкджек' },
};
const maxBet = k => Math.min(LIM.max, Math.floor(LIM.win / (GAMES[k].top || 1)));
class Rule extends Error {}
const no = t => { throw new Rule(t); };

const end = (st, m) => { st.done = true; st.m = m; st.win = winOf(st.bet, m); return st; };
const LADDER = {
  mines: st => ({ k: st.open.length, max: CELLS - MINES[st.opt], m: k => minesM(MINES[st.opt], k) }),
  road: st => ({ k: st.at, max: LANES, m: k => roadM(st.opt, k) }),
  house: st => ({ k: st.picks.length, max: FLOORS, m: k => houseM(st.opt, k) }),
};
function begin(k, bet, opt, R, now) {
  const g = Object.hasOwn(GAMES, k) ? GAMES[k] : no('Такой игры нет');
  if (!Number.isInteger(bet) || bet < LIM.min || bet > maxBet(k)) no(`Ставка от ${LIM.min} до ${maxBet(k)} звёзд`);
  if (g.opts ? !(Number.isInteger(opt) && g.opts[opt]) : k !== 'rocket' && opt != null) no('Выберите режим игры');
  const st = { k, bet, opt: opt ?? null, done: false, win: 0 };
  if (k === 'mines') { const a = [...Array(CELLS).keys()]; for (let i = CELLS - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } st.bombs = a.slice(0, MINES[opt]); st.open = []; }
  if (k === 'road') { st.at = 0; st.hit = 1; while (st.hit <= LANES && R() < ROAD[opt].p) st.hit++; }
  if (k === 'house') { st.traps = Array.from({ length: FLOORS }, () => Math.floor(R() * HOUSE[opt].d)); st.picks = []; }
  if (k === 'plinko') { st.path = Array.from({ length: 10 }, () => +(R() < .5)); end(st, PLINKO[opt].m[st.path.reduce((a, b) => a + b)]); }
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
  const L = LADDER[st.k](st);
  if (a.cash) return L.k ? end(st, L.m(L.k)) : no('Сначала сделайте ход');
  if (winOf(st.bet, L.m(L.k + 1)) > LIM.win) no('Это предел выигрыша, забирайте');
  if (st.k === 'mines') { if (!Number.isInteger(a.i) || a.i < 0 || a.i >= CELLS || st.open.includes(a.i)) no('Выберите закрытую ячейку'); if (st.bombs.includes(a.i)) { st.last = a.i; return end(st, 0); } st.open.push(a.i); }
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
const upChance = (v, to) => RTP * v / to, UP = { min: .01, max: .75 };
const mergeChance = (v, hi, lo) => (RTP * v - lo) / (hi - lo);
// Пара для слияния: большой подарок хотя бы на 15% дороже вложенного, малый дешевле 80%
function mergePair(v, list, val) {
  const s = [...list].sort((a, b) => val(a) - val(b)), hi = s.find(g => val(g) >= 1.6 * v) || s.findLast(g => val(g) >= 1.15 * v), lo = s.findLast(g => val(g) <= .6 * v) || s.find(g => val(g) < .78 * v);
  return hi && lo ? { hi, lo, p: mergeChance(v, val(hi), val(lo)) } : null;
}
