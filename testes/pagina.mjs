// Lê o index.html como texto, sem navegador. A página é gerada com um formato fixo, então dá para usar expressões simples.
import { readFileSync } from 'node:fs';

export const raiz = new URL('../', import.meta.url);
export const pagina = readFileSync(new URL('index.html', raiz), 'utf8');

const semTags = (h) => h.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim();
const pega = (h, re) => semTags(re.exec(h)?.[1] ?? '');

export const artigos = [...pagina.matchAll(/<article id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)].map(([, id, html]) => ({ id, html }));
export const cartas = artigos.map(({ id, html }) => ({
  id,
  titulo: pega(html, /<span class="posicao">((?:<span class="num">[^<]*<\/span>)?[^<]*)<\/span>/),
  yokai: pega(html, /<span class="yokai">([^<]*)<\/span>/),
  kanji: pega(html, /<span lang="ja">([^<]*)<\/span><\/h3>/),
  traducao: pega(html, /<p class="traducao">([\s\S]*?)<\/p>/),
  nota: pega(html, /<p class="no-tarot"><strong>No tarot<\/strong> <span>([\s\S]*?)<\/span><\/p>/),
  texto: pega(html, /<div class="historia">([\s\S]*?)<\/div>/) + ' ' + pega(html, /<h4>De onde vem<\/h4>\s*<p>([\s\S]*?)<\/p>/),
}));
