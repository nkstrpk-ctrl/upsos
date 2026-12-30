// Правила игры и цены. Этот файл одинаковый в приложении и на сервере: сервер берёт его копию (npm run sync).
// Всё считается в звёздах. Курс (сколько долларов стоит звезда) ставит владелец командой /rate в боте, START_RATE действует до этого.
// Кейсы: в среднем возвращается 70%, у кейсов из CASE_OWN своё число. Игры и апгрейд: 80%. Цены кейсов в звёздах лежат в data.js.
// Шанс на подарок считается из цены и возврата: дороже кейс при том же возврате, значит чаще подарок.
const CASE_RTP = 0.7, CASE_OWN = { 'Бассейн': 0.5 }, rtpOf = c => CASE_OWN[c.name] ?? CASE_RTP;
const RTP = 0.8, BACK = 0.01, START_RATE = 0.015, GRAM_USD = 0.708;
const nm = g => GIFTS[g][0];
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const pick = a => a[Math.floor(rnd() * a.length)];
// Если подарок не выпал: в кейсах дороже 75 звёзд выпадает мишка. Его можно только продать за 20, поэтому звёзды сразу идут на баланс.
// В дешёвых кейсах возвращается 1% цены. Шансы на подарки учитывают это.
const BEAR = 20, BEAR_FROM = 75, bear = c => c.price > BEAR_FROM;
const back = c => bear(c) ? BEAR : Math.max(1, Math.round(c.price * BACK));

const HALF_COLORS = ['#e2761b', '#c9303e', '#2f6fd6', '#1a9a8c', '#6a4bd0', '#c79a12', '#e0528c'];
// Цена округляется: до 5 звёзд у дешёвых, до 10 и 50 у дорогих
const nice = p => { const s = p < 1000 ? 5 : p < 2000 ? 10 : 50; return Math.max(s, Math.round(p / s) * s); };
// Все цены и шансы при данном курсе. Возврат игрокам одинаковый при любом курсе.
function game(rate) {
  const stars = gram => Math.round(gram * GRAM_USD / rate), val = g => stars(GIFTS[g][1]), low = g => stars(GIFTS[g][2]); // val: средняя цена, low: минимальная на рынке
  // Шансы: редкость падает с ценой подарка, а сумма подобрана так, что в среднем возвращается ровно CASE_RTP от ставки.
  const build = (name, cost, gifts, color) => {
    const price = nice(cost * START_RATE / rate), b = back({ price });
    const w = gifts.map(g => val(g) ** -1.3), sw = w.reduce((a, b) => a + b);
    const mean = gifts.reduce((a, g, i) => a + w[i] / sw * val(g), 0);
    const win = (rtpOf({ name }) * price - b) / (mean - b);
    if (!(win > 0 && win < 1)) throw new Error(`Кейс «${name}»: при такой цене возврат ${rtpOf({ name }) * 100}% невозможен`);
    return { name, price, color, win, gifts: gifts.map((g, i) => ({ g, p: win * w[i] / sw })).sort((a, b) => val(b.g) - val(a.g)), main: gifts[0], side: gifts.slice(1, 5) };
  };
  const CASES = SECTIONS.flatMap(([sec, colors, list]) => list.map(([n, p, g, show, face], i) => ({ ...build(n, p, g.split(' '), colors[i]), sec, show: show.split(' '), face })));
  // 50/50: подарок выпадает всегда, главный или второй с равным шансом. Цена не выше 95% главного подарка, иначе в кейсе не было бы смысла: у таких пар возврат чуть больше CASE_RTP.
  const FIFTY = PAIRS.map(([g, small], i) => {
    const price = Math.min(Math.ceil((val(g) + val(small)) / 2 / CASE_RTP), Math.floor(val(g) * .95));
    if (!(val(small) < price && price < val(g))) throw new Error(`50 на 50 «${nm(g)}»: цена кейса должна быть между ценами подарков`);
    return { name: nm(g), price, color: HALF_COLORS[i % 7], win: 1, gifts: [{ g, p: .5 }, { g: small, p: .5 }], main: g, side: [small], half: true };
  });
  const ALL = [...CASES, ...FIFTY];
  return { rate, val, low, CASES, FIFTY, ALL, CHEAPEST: Math.min(...ALL.map(c => c.price)) };
}

// Один розыгрыш: null означает «без подарка»
function roll(c) { let r = rnd(); for (const x of c.gifts) if ((r -= x.p) < 0) return x.g; return c.half ? c.gifts[1].g : null; }
const anyBd = () => pick([...BACKDROPS.keys()]); // любой фон, шансы равные

// Ежедневный бесплатный кейс: выпадает один из этих подарков, каждый дороже $6.
const FREE = ['swagbag', 'springbasket', 'winterwreath', 'snoopdogg', 'gingercookie', 'inputkey'];
const DAY = 864e5, NEED = 2; // сколько друзей нужно на один подарок
if (FREE.some(g => GIFTS[g][1] * GRAM_USD < 6)) throw new Error('В бесплатном кейсе есть подарок дешевле $6');
