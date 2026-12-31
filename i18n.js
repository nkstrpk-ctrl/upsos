// Язык и валюта на экране. Ставки, платежи и расчёты всегда в звёздах, здесь меняется только вид.
// Английский: тексты в коде остаются русскими, а перед показом куски из словаря EN (en.js) заменяются переводом.
const RU = /[А-Яа-яЁё]/, ATTR = ['aria-label', 'placeholder'];
const enRe = new RegExp(Object.keys(EN).sort((a, b) => b.length - a.length).map(k => (RU.test(k[0]) ? '(?<![А-Яа-яЁё])' : '') + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (RU.test(k.at(-1)) ? '(?![А-Яа-яЁё])' : '')).join('|'), 'g'), enMemo = new Map();
function tr(t) {
  if (ui.lang !== 'en' || !t) return t;
  if (!RU.test(t)) return t.replace(/(\d),(\d{1,4})(?![\d,])/g, '$1.$2');
  let r = enMemo.get(t); if (r != null) return r;
  r = t.replace(/(\d+) ч (\d+) мин/g, '$1 h $2 min').replace(enRe, k => EN[k]).replace(/«/g, '“').replace(/»/g, '”').replace(/(\d),(\d{1,4})(?![\d,])/g, '$1.$2');
  if (enMemo.size > 3000) enMemo.clear(); enMemo.set(t, r); return r;
}
// Что было на русском до перевода: нужно, чтобы вернуть язык без перезагрузки
const wasText = new WeakMap(), wasAttr = new WeakMap();
function trText(n) { const t = n.data, r = tr(t); if (r !== t) { n.data = r; wasText.set(n, [r, t]); } }
function trAttr(e) { for (const a of ATTR) { const t = e.getAttribute(a); if (!t || !RU.test(t)) continue; const r = tr(t); if (r !== t) { e.setAttribute(a, r); wasAttr.set(e, { ...wasAttr.get(e), [a]: [r, t] }); } } }
const nodes = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), l = [root]; while (w.nextNode()) l.push(w.currentNode); return l; };
const trTree = root => nodes(root).forEach(n => { if (n.nodeType === 3) { if (!/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName)) trText(n); } else if (n.nodeType === 1) trAttr(n); });
function backTree() { nodes(document.body).forEach(n => { if (n.nodeType === 3) { const x = wasText.get(n); if (x && x[0] === n.data) n.data = x[1]; } else { const x = wasAttr.get(n); for (const a in x || {}) if (n.getAttribute(a) === x[a][0]) n.setAttribute(a, x[a][1]); } }); }
// Новые куски экрана переводятся до того, как браузер их нарисует, поэтому русский текст не мелькает
const eye = new MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(trTree); else if (m.type === 'attributes') trAttr(m.target); else trText(m.target); });
function setLang() {
  document.documentElement.lang = ui.lang === 'en' ? 'en' : 'ru'; eye.disconnect(); if (ui.lang !== 'en') return backTree();
  trTree(document.body); eye.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
}
// Окно настроек
const setRow = (k, now, l) => `<div class="usw" role="group" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([v, t]) => `<button data-set="${k}:${v}" aria-pressed="${now === v}">${t}</button>`).join('')}</div>`;
function openSet() {
  $('#res').innerHTML = `<div class="pad sets"><h2>Настройки</h2><h3>Показывать цены</h3>${setRow('cur', ui.cur || 'star', [['star', 'Звёзды'], ['gram', 'Граммы'], ['usd', 'Доллары']])}<p>Играете и платите вы всегда в звёздах. Цены в граммах и долларах примерные: ${`<span class="nb"><svg class="ic"><use href="#star"/></svg>100</span> ≈ $${(100 * rate).toFixed(2)} ≈ ${gramOf(100)} GRAM`}</p><h3>Язык</h3>${setRow('lang', ui.lang || 'ru', [['ru', 'Русский'], ['en', 'English']])}<div class="row"><button class="go" data-ok>Готово</button></div></div>`;
  if (!$('#res').open) $('#res').showModal(); tgBack();
}
document.addEventListener('click', e => {
  if (e.target.closest('#setb')) return openSet();
  const b = e.target.closest('[data-set]'); if (!b) return; const [k, v] = b.dataset.set.split(':'); if (ui[k] === v) return; ui[k] = v; saveUi();
  if (k === 'lang') setLang(); else { liveKey = drawn = null; draw(); bal(S.star); } openSet();
});
if (ui.lang === 'en') setLang();
