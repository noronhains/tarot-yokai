// Gera livro/index.html e livro/yokai.json a partir de livro/textos/. Rode com: npm run livro
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { CAPITULOS } from '../livro/textos/capitulos.js';
import { IMAGENS } from '../livro/textos/imagens.js';
import { LEITURAS } from '../livro/textos/leituras.js';

const raiz = new URL('../', import.meta.url);
export const TOTAL = CAPITULOS.reduce((n, c) => n + c.yokai.length, 0);

const seguro = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const JAPONES = /[\u3005-\u3007\u3040-\u30ff\u4e00-\u9fff\uf900-\ufaff]+/g;
const marcaJapones = (h) => h.replace(JAPONES, '<span lang="ja">$&</span>');
// No texto, *assim* vira itálico e 河童 ganha a marca de japonês sozinho.
const rico = (t) => marcaJapones(seguro(t)).replace(/\*([^*]+)\*/g, '<em>$1</em>');

const tamanho = (kanji) => ([...kanji].length <= 4 ? '' : [...kanji].length <= 7 ? ' class="medio"' : ' class="longo"');
const LINGUAS = { ja: 'japonês', en: 'inglês', pt: 'português' };
// Uma fonte é 'ja:天狗': a língua da Wikipédia e o título da página.
function fonte(f) {
  const [, lingua, titulo] = /^(ja|en|pt):(.+)$/.exec(f);
  const url = `https://${lingua}.wikipedia.org/wiki/${encodeURI(titulo.replaceAll(' ', '_'))}`;
  return `<a href="${seguro(url)}" hreflang="${lingua}">${marcaJapones(seguro(titulo))} (${LINGUAS[lingua]})</a>`;
}

const ficha = (y) => [['Onde vive', y.vive], ['Região', y.regiao], ['Aparece em', y.desde]].filter(([, v]) => v)
  .map(([k, v]) => `<div><dt>${k}</dt><dd>${rico(v)}</dd></div>`).join('');

const gravura = (y) => {
  const g = IMAGENS[y.id];
  return g ? `<figure>
        <img src="img/${y.id}.webp" width="${g.w}" height="${g.h}" alt="${seguro(g.alt)}" loading="lazy" decoding="async">
        <figcaption>${rico(g.legenda)}${g.original ? ` <a href="https://commons.wikimedia.org/wiki/File:${seguro(encodeURIComponent(g.original.replaceAll(' ', '_')))}">Ver o original</a>` : ''}</figcaption>
      </figure>`
    : `<div class="sem-gravura" aria-hidden="true"><span lang="ja"${tamanho(y.kanji)}>${y.kanji}</span></div>`;
};

const artigo = (y, n) => `  <article id="${y.id}" data-n="${n}"${y.outros ? ` data-outros="${seguro(y.outros)}"` : ''}>
    <div class="pagina esq">
      ${gravura(y)}
      <dl>${ficha(y)}</dl>
    </div>
    <div class="pagina dir">
      <div class="corrido">
        <header>
          <span class="tira" lang="ja"${tamanho(y.kanji).replace('class="', 'data-t="')}>${y.kanji}</span>
          <h3>${seguro(y.nome)}</h3>
          <p class="traducao">${rico(y.traducao)}</p>
        </header>
        <div class="historia">
          ${y.texto.map((p) => `<p>${rico(p)}</p>`).join('\n          ')}
        </div>
      </div>
      <div class="origem">
        <h4>De onde vem</h4>
        <p>${rico(y.origem)}</p>
        <p class="fontes">Para ler mais, na Wikipédia: ${y.fontes.map(fonte).join(', ')}.</p>
      </div>
      <p class="folio">${n}</p>
    </div>
  </article>`;

export function gera() {
  let n = 0;
  const secoes = CAPITULOS.map((c) => `<section class="capitulo" id="cap-${c.id}" data-capitulo="${c.id}" aria-labelledby="t-${c.id}">
  <h2 id="t-${c.id}"><span lang="ja" aria-hidden="true">${c.kanji}</span> ${c.nome}</h2>
${c.yokai.map((y) => artigo(y, ++n)).join('\n')}
</section>`).join('\n');
  const abas = CAPITULOS.map((c) => `<a href="#${c.yokai[0]?.id}" data-capitulo="${c.id}" title="${c.nome}"><span lang="ja" aria-hidden="true">${c.kanji}</span><span class="so-voz">${c.nome}</span></a>`).join('\n    ');
  const modelo = readFileSync(new URL('livro/modelo.html', raiz), 'utf8');
  const semFonte = modelo.replace('{{secoes}}', () => secoes).replace('{{abas}}', () => abas).replaceAll('{{total}}', TOTAL);
  const ideogramas = [...new Set(semFonte.match(/[\u3005-\u3007\u3040-\u30ff\u4e00-\u9fff\uf900-\ufaff]/g))].sort().join('');
  return semFonte.replace('{{ideogramas}}', encodeURIComponent(ideogramas)).replaceAll('\r\n', '\n');
}

// O mesmo livro em dados, para quem lê de fora do navegador (o deshia, no Raspberry). A ordem é a do livro.
const liso = (t) => t.replaceAll('*', '');
export function dados() {
  const yokai = CAPITULOS.flatMap((c) => c.yokai.map((y) => ({
    id: y.id, nome: y.nome, kanji: y.kanji, leitura: LEITURAS[y.id], traducao: liso(y.traducao), capitulo: c.nome,
    vive: liso(y.vive), regiao: liso(y.regiao ?? ''), texto: y.texto.map(liso), origem: liso(y.origem),
    img: IMAGENS[y.id] ? `img/${y.id}.webp` : '', legenda: liso(IMAGENS[y.id]?.legenda ?? ''),
  })));
  return `[\n${yokai.map((y) => JSON.stringify(y)).join(',\n')}\n]\n`;
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('ferramentas/livro.mjs')) {
  const faltam = CAPITULOS.flatMap((c) => c.yokai).filter((y) => IMAGENS[y.id] && !existsSync(new URL(`livro/img/${y.id}.webp`, raiz)));
  if (faltam.length) console.warn('Sem arquivo de imagem:', faltam.map((y) => y.id).join(', '));
  writeFileSync(new URL('livro/index.html', raiz), gera());
  writeFileSync(new URL('livro/yokai.json', raiz), dados());
  console.log(`livro/index.html: ${TOTAL} criaturas em ${CAPITULOS.length} capítulos`);
}
