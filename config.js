// Адрес сервера UPSOS на Cloudflare. Пустая строка: приложение работает как демо.
const API = 'https://upsos-server.ritm-oura-bot.workers.dev';
const BOT = 'upsos_bot';
// Ссылка с ?demo открывает демо для друзей: баланс игровой, сервер не используется
const DEMO = new URLSearchParams(location.search).has('demo');
const CHANNEL = 'upsos_news', SUPPORT = 'upsos_support_bot';
