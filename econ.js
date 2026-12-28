// Правила игры и цены. Этот файл одинаковый в приложении и на сервере: сервер берёт его копию (npm run sync).
// Всё считается в звёздах. STAR_USD: сколько получает владелец бота за звезду при выводе, а не сколько платит игрок.
const RTP = 0.8, BACK = 0.01, STAR_USD = 0.013, GRAM_USD = 0.708;
const val = g => Math.round(GIFTS[g][1] * GRAM_USD / STAR_USD), nm = g => GIFTS[g][0];
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const pick = a => a[Math.floor(rnd() * a.length)];
const back = c => Math.max(1, Math.round(c.price * BACK));

// Шансы: редкость падает с ценой подарка, а сумма подобрана так, что в среднем возвращается ровно 80% ставки.
function build(name, gram, gifts, color) {
  const price = Math.max(25, Math.round(gram * GRAM_USD / STAR_USD / 5) * 5), b = back({ price });
  const w = gifts.map(g => val(g) ** -1.3), sw = w.reduce((a, b) => a + b);
  const mean = gifts.reduce((a, g, i) => a + w[i] / sw * val(g), 0);
  const win = (RTP * price - b) / (mean - b);
  if (!(win > 0 && win < 1)) throw new Error(`Кейс «${name}»: при такой цене возврат 80% невозможен`);
  return { name, price, color, win, gifts: gifts.map((g, i) => ({ g, p: win * w[i] / sw })).sort((a, b) => val(b.g) - val(a.g)), main: gifts[0], side: gifts.slice(1, 5) };
}
const CASES = SECTIONS.flatMap(([sec, color, list]) => list.map(([n, p, g]) => ({ ...build(n, p, g.split(' '), color), sec })));
// 50/50: подарок выпадает всегда, главный или второй с равным шансом. Цена округляется вверх, поэтому возврат не выше 80%.
const HALF_COLORS = ['#e2761b', '#c9303e', '#2f6fd6', '#1a9a8c', '#6a4bd0', '#c79a12', '#e0528c'];
const FIFTY = PAIRS.map(([g, small], i) => {
  const price = Math.ceil((val(g) + val(small)) / 2 / RTP);
  if (!(val(small) < price && price < val(g))) throw new Error(`50 на 50 «${nm(g)}»: цена кейса должна быть между ценами подарков`);
  return { name: nm(g), price, color: HALF_COLORS[i % 7], win: 1, gifts: [{ g, p: .5 }, { g: small, p: .5 }], main: g, side: [small], half: true };
});
const ALL = [...CASES, ...FIFTY], CHEAPEST = Math.min(...ALL.map(c => c.price));

// Один розыгрыш: null означает «без подарка»
function roll(c) { let r = rnd(); for (const x of c.gifts) if ((r -= x.p) < 0) return x.g; return c.half ? c.gifts[1].g : null; }
// Чёрные фоны стоят намного дороже обычных, а в цену кейсов это не заложено, поэтому сами по себе они не выпадают.
const DARK = ['Black', 'Onyx Black'];
const LIGHT = BACKDROPS.flatMap((b, i) => DARK.includes(b[0]) ? [] : [i]);
const anyBd = () => pick(LIGHT);

// Ежедневный бесплатный кейс: выпадает один из этих подарков, каждый дороже $6.
const FREE = ['swagbag', 'springbasket', 'winterwreath', 'snoopdogg', 'gingercookie', 'inputkey'];
const DAY = 864e5, NEED = 2; // сколько друзей нужно на один подарок
if (FREE.some(g => GIFTS[g][1] * GRAM_USD < 6)) throw new Error('В бесплатном кейсе есть подарок дешевле $6');
