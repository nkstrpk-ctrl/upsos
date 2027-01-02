// Правила игры и цены. Этот файл одинаковый в приложении и на сервере: сервер берёт его копию (npm run sync).
// Всё считается в звёздах. Курс (сколько долларов стоит звезда) ставит владелец командой /rate в боте, START_RATE действует до этого.
// Кейсы: в среднем возвращается 70%, у кейсов из CASE_OWN своё число. Игры и апгрейд: 80%. Цены кейсов в звёздах лежат в data.js.
// Шанс на подарок считается из цены и возврата: дороже кейс при том же возврате, значит чаще подарок.
const CASE_RTP = 0.7, CASE_OWN = { 'Бассейн': 0.5 }, rtpOf = c => CASE_OWN[c.name] ?? CASE_RTP;
const RTP = 0.8, BACK = 0.01, START_RATE = 0.015, GRAM_USD = 0.708;
const nm = g => g === TGB ? 'Мишка' : GIFTS[g][0];
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const pick = a => a[Math.floor(rnd() * a.length)];
// Мишка: обычный подарок Telegram за 50 звёзд. Он выпадает, когда не выпал подарок кейса. В «Это или это» его нет.
// Игрок забирает его подарком, продаёт за 50 звёзд или ставит в апгрейд. id нужен, чтобы взять у Telegram официальную картинку.
const TGB = 'tgbear', BEAR = { id: '5884084605446784134', worth: 50, sell: 50 }, LOSS = 20; // LOSS: сколько звёзд приходит вместо мишки там, где его нет
const known = g => g === TGB || Object.hasOwn(GIFTS, g);
// В кейсе, где весь возврат меньше цены мишки, его дать нельзя: там на баланс приходит 20 звёзд, а в самых дешёвых 1% цены.
const BEAR_FROM = 75, bear = c => !c.half && !c.farm && rtpOf(c) * c.price > BEAR.worth * 1.2;
const back = c => c.farm ? FARM_BACK * c.farm : bear(c) ? BEAR.worth : c.price > BEAR_FROM ? LOSS : Math.max(1, Math.round(c.price * BACK));

// Кейс «Фарм»: 20 звёзд, в нём все подарки из всех кейсов. Чаще всего выпадают звёзды, по 5 за каждые 20 поставленных.
// Буст умножает и цену, и звёзды. Второе число: насколько редкие дорогие подарки, с бустом они выпадают чаще. Возврат у всех бустов 70%, как в кейсах.
const FARM_PRICE = 20, FARM_BACK = 5, BOOSTS = [[1, -1.45], [2, -1.4], [3, -1.35], [5, -1.25], [10, -1], [20, -.65], [50, -.15], [100, .25]];
const HALF_P = .3; // шанс на дорогой подарок в «Это или это»
const HALF_COLORS = ['#e2761b', '#c9303e', '#2f6fd6', '#1a9a8c', '#6a4bd0', '#c79a12', '#e0528c'];
// Цена округляется: до 5 звёзд у дешёвых, до 10 и 50 у дорогих
const nice = p => { const s = p < 1000 ? 5 : p < 2000 ? 10 : 50; return Math.max(s, Math.round(p / s) * s); };
// Все цены и шансы при данном курсе. Возврат игрокам одинаковый при любом курсе.
function game(rate) {
  const stars = gram => Math.round(gram * GRAM_USD / rate), val = g => g === TGB ? BEAR.sell : stars(GIFTS[g][1]), cost = g => g === TGB ? BEAR.worth : val(g), low = g => stars(GIFTS[g][2]); // val: за сколько подарок продаётся в приложении, cost: сколько он стоит на самом деле, low: минимальная на рынке
  // Шансы: редкость падает с ценой подарка, а сумма подобрана так, что в среднем возвращается ровно CASE_RTP от ставки.
  const build = (name, at, gifts, color) => {
    const price = nice(at * START_RATE / rate), b = back({ name, price });
    const w = gifts.map(g => val(g) ** -1.3), sw = w.reduce((a, b) => a + b);
    const mean = gifts.reduce((a, g, i) => a + w[i] / sw * val(g), 0);
    const win = (rtpOf({ name }) * price - b) / (mean - b);
    if (!(win > 0 && win < 1)) throw new Error(`Кейс «${name}»: при такой цене возврат ${rtpOf({ name }) * 100}% невозможен`);
    return { name, price, color, win, gifts: gifts.map((g, i) => ({ g, p: win * w[i] / sw })).sort((a, b) => val(b.g) - val(a.g)), main: gifts[0], side: gifts.slice(1, 5) };
  };
  const CASES = SECTIONS.flatMap(([sec, colors, list]) => list.map(([n, p, g, show = '', face], i) => ({ ...build(n, p, g.split(' '), colors[i]), sec, show: show ? show.split(' ') : [], face })));
  // Это или это: с шансом 30% главный подарок, с шансом 70% второй, намного дешевле. Цена такая, чтобы возвращалось столько же, сколько в остальных кейсах.
  const FIFTY = PAIRS.map(([g, small], i) => {
    const price = Math.round((HALF_P * val(g) + (1 - HALF_P) * val(small)) / CASE_RTP);
    if (!(val(small) < price && price < val(g))) throw new Error(`Это или это «${nm(g)}»: цена кейса должна быть между ценами подарков`);
    return { name: nm(g), price, color: HALF_COLORS[i % 7], win: 1, gifts: [{ g, p: HALF_P }, { g: small, p: 1 - HALF_P }], main: g, side: [small], half: true };
  });
  const ALL = [...CASES, ...FIFTY], every = [...new Set(CASES.flatMap(c => c.gifts.map(x => x.g)))];
  const FARM = BOOSTS.map(([x, e0]) => {
    const name = x === 1 ? 'Фарм' : `Фарм x${x}`, price = FARM_PRICE * x, b = FARM_BACK * x; let w, sw, win;
    // При другом курсе подарки стоят другое число звёзд. Если подарок выпадал бы чаще чем в 45%, дорогих становится больше, а возврат остаётся тем же
    for (let e = e0; e < 9; e += .1) { w = every.map(g => (val(g) / 1000) ** e); sw = w.reduce((a, b) => a + b); const mean = every.reduce((a, g, i) => a + w[i] / sw * val(g), 0); win = (CASE_RTP * price - b) / (mean - b); if (win > 0 && win < .45) break; }
    if (!(win > 0 && win < 1)) throw new Error(`Кейс «${name}»: шанс на подарок не сходится`);
    return { name, price, farm: x, color: '#3fae6a', win, gifts: every.map((g, i) => ({ g, p: win * w[i] / sw })).sort((a, b) => val(b.g) - val(a.g)), main: 'blingbinky', side: [] };
  });
  return { rate, val, cost, low, CASES, FIFTY, FARM, ALL, CHEAPEST: Math.min(...ALL.map(c => c.price)) };
}

// Один розыгрыш: null означает «без подарка», вместо проигрыша в большинстве кейсов мишка
function roll(c) { let r = rnd(); for (const x of c.gifts) if ((r -= x.p) < 0) return x.g; return c.half ? c.gifts[1].g : bear(c) ? TGB : null; }
const anyBd = () => pick([...BACKDROPS.keys()]); // любой фон, шансы равные

// Кейс для друзей: выпадает один из этих подарков, каждый дороже $6. Крутить можно раз в два дня.
const FREE = ['swagbag', 'springbasket', 'winterwreath', 'snoopdogg', 'gingercookie', 'inputkey'];
const DAY = 864e5, FREE_WAIT = 2 * DAY, NEED = 2; // сколько друзей нужно на один подарок
// Ежедневный кейс для всех, без проигрыша: самый дешёвый подарок, мишка или звёзды. Внутри каждой строки все числа равновероятны.
const DAILY_GIFT = Object.keys(GIFTS).sort((a, b) => GIFTS[a][1] - GIFTS[b][1])[0];
const DAILY = [{ g: DAILY_GIFT, p: .05 }, { g: TGB, p: .25 }, { from: 26, to: 50, p: .07 }, { from: 11, to: 25, p: .18 }, { from: 1, to: 10, p: .45 }];
if (Math.abs(DAILY.reduce((a, x) => a + x.p, 0) - 1) > 1e-9) throw new Error('Шансы ежедневного кейса не складываются в 100%');
function rollDaily() { let r = rnd(); const x = DAILY.find(x => (r -= x.p) < 0) || DAILY.at(-1); return x.g ? { g: x.g } : { n: x.from + Math.floor(rnd() * (x.to - x.from + 1)) }; }
if (FREE.some(g => GIFTS[g][1] * GRAM_USD < 6)) throw new Error('В бесплатном кейсе есть подарок дешевле $6');
