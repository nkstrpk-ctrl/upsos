// Перед публикацией: node version.mjs. Меняет ?v= у скриптов и стилей, чтобы телефон не смешал новую страницу со старыми файлами из кэша.
import { readFileSync as read, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const html = read('index.html', 'utf8');
writeFileSync('index.html', html.replace(/(src|href)="([\w-]+\.(?:js|css))(\?v=\w+)?"/g, (_, a, f) => `${a}="${f}?v=${createHash('sha256').update(read(f)).digest('hex').slice(0, 8)}"`));
