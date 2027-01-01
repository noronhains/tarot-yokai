import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { CAPITULOS } from '../livro/textos/capitulos.js';
import { IMAGENS } from '../livro/textos/imagens.js';
import { LEITURAS } from '../livro/textos/leituras.js';
import { TOTAL, dados, gera } from '../ferramentas/livro.mjs';
import { procura } from '../livro/js/regras.js';

const raiz = new URL('../', import.meta.url);
const le = (a) => readFileSync(new URL(a, raiz), 'utf8').replaceAll('\r\n', '\n');
const todos = CAPITULOS.flatMap((c) => c.yokai);
const ids = new Set(todos.map((y) => y.id));
const pagina = le('livro/index.html');

test('o livro tem 138 criaturas em nove capítulos, sem repetir', () => {
  assert.equal(TOTAL, 138);
  assert.equal(CAPITULOS.length, 9);
  assert.equal(ids.size, 138);
  for (const id of ids) assert.match(id, /^[a-z]+(-[a-z]+)*$/);
});

test('toda criatura tem nome, japonês, tradução, lugar, história, origem e fonte', () => {
  for (const y of todos) {
    for (const campo of ['nome', 'kanji', 'traducao', 'vive', 'origem']) assert.ok(y[campo]?.trim(), `${y.id}: ${campo} vazio`);
    assert.ok(y.texto.length >= 2 && y.texto.every((p) => p.trim()), `${y.id}: história`);
    assert.ok(y.fontes.length, `${y.id}: sem fonte`);
    for (const f of y.fontes) assert.match(f, /^(ja|en|pt):\S/, `${y.id}: ${f}`);
  }
});

test('cada texto cabe na página: nem uma linha só, nem uma parede', () => {
  for (const y of todos) {
    const palavras = y.texto.join(' ').split(/\s+/).length + y.origem.split(/\s+/).length;
    assert.ok(palavras >= 50 && palavras <= 185, `${y.id}: ${palavras} palavras`);
  }
});

test('itálicos e aspas estão fechados', () => {
  for (const y of todos) for (const t of [...y.texto, y.origem, y.traducao, y.vive, y.regiao ?? '', y.desde ?? '', IMAGENS[y.id]?.legenda ?? '']) {
    assert.equal(t.split('*').length % 2, 1, `${y.id}: ${t}`);
    assert.equal(t.split('“').length, t.split('”').length, `${y.id}: ${t}`);
    assert.doesNotMatch(t, /"| {2}|\s[.,;:!?]/, `${y.id}: ${t}`);
  }
});

test('toda criatura tem imagem; a gravura aponta para o original, e a feita para o livro diz que é', () => {
  assert.deepEqual([...ids].filter((id) => !IMAGENS[id]), []);
  for (const [id, g] of Object.entries(IMAGENS)) {
    assert.ok(ids.has(id), `${id} não está no livro`);
    const arquivo = new URL(`livro/img/${id}.webp`, raiz);
    assert.ok(existsSync(arquivo), `${id}: falta o arquivo`);
    assert.ok(statSync(arquivo).size < 420_000, `${id}: ${statSync(arquivo).size} bytes`);
    assert.ok(g.alt.length >= 30, `${id}: descrição`);
    assert.ok(g.legenda.length >= 15 && g.legenda.endsWith('.'), `${id}: legenda`);
    if (g.original) assert.match(g.original, /\.(jpe?g|png)$/i, `${id}: original`);
    else assert.match(g.legenda, /inteligência artificial para este livro/, `${id}: sem original, a legenda diz de onde veio`);
    assert.ok(g.w > 200 && g.h > 200 && Math.max(g.w, g.h) <= 1100, `${id}: tamanho`);
  }
  for (const f of readdirSync(new URL('livro/img/', raiz))) assert.ok(f === 'capa.webp' || IMAGENS[f.replace('.webp', '')], `${f} sobrando`);
});

test('o livro em dados está em dia e diz como se lê cada nome', () => {
  assert.equal(le('livro/yokai.json'), dados(), 'rode npm run livro');
  const lista = JSON.parse(dados());
  assert.deepEqual(lista.map((y) => y.id), todos.map((y) => y.id));
  assert.deepEqual(Object.keys(LEITURAS).sort(), [...ids].sort());
  for (const y of lista) {
    assert.match(y.leitura, /^[ぁ-ゖァ-ヺー・]+$/, `${y.id}: ${y.leitura}`);
    assert.doesNotMatch(JSON.stringify(y), /\*|<[a-z]/i, y.id);
    if (y.img) assert.ok(existsSync(new URL(`livro/${y.img}`, raiz)), y.id);
  }
});

test('o livro não se mistura com o baralho', () => {
  for (const y of todos) assert.doesNotMatch(JSON.stringify([y, IMAGENS[y.id]]), /\b(tarots?|tarô|arcanos?|naipes?|cartas?)\b/i, y.id);
});

test('a página gerada está em dia com os textos', () => {
  assert.ok(pagina === gera(), 'rode npm run livro');
});

test('nenhum id repetido na página, e todo link interno leva a algum lugar', () => {
  const naPagina = [...pagina.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(naPagina.length, new Set(naPagina).size);
  for (const [, alvo] of pagina.matchAll(/href="#([^"]+)"/g)) assert.ok(alvo === 'procurar' || naPagina.includes(alvo), `#${alvo}`);
});

test('todo arquivo citado existe', () => {
  const css = le('livro/livro.css');
  const citados = [
    ...[...pagina.matchAll(/(?:src|href)="((?!https?:|#)[^"]+\.[a-z0-9]+)"/g)].map((m) => m[1]),
    ...[...css.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]),
  ];
  assert.ok(citados.length > 100);
  for (const [, a] of pagina.matchAll(/og:image" content="https:\/\/noronhains\.github\.io\/tarot-yokai\/([^"]+)"/g)) assert.ok(existsSync(new URL(a, raiz)), a);
  for (const a of citados) assert.ok(existsSync(new URL(a, new URL('livro/', raiz))), a);
});

test('a fonte japonesa cobre todo ideograma da página', () => {
  const pedidos = new Set(decodeURIComponent(/Shippori\+Mincho[^"]*text=([^"&]+)/.exec(pagina)[1]));
  const faltam = new Set(pagina.match(/[\u3005-\u3007\u3040-\u30ff\u4e00-\u9fff\uf900-\ufaff]/g).filter((l) => !pedidos.has(l)));
  assert.deepEqual([...faltam], []);
});

test('nada de estilo ou script dentro do HTML: a política de segurança bloquearia', () => {
  assert.doesNotMatch(pagina, /\sstyle="|\son[a-z]+="|<style|<script(?![^>]*\ssrc=)/);
});

test('a busca acha do jeito que as pessoas escrevem', () => {
  const lista = todos.map((y) => ({ ...y, texto: y.texto.join(' ') }));
  const primeiro = (q) => procura(lista, q)[0]?.id;
  for (const q of ['nopperabo', 'noppera bo', 'nopperabou', 'Noppera-Bō']) assert.equal(primeiro(q), 'noppera-bo', q);
  assert.equal(primeiro('河童'), 'kappa');
  assert.equal(primeiro('guarda-chuva'), 'kasa-obake');
  assert.equal(primeiro('raposa'), 'kitsune');
  assert.equal(primeiro('shuten douji'), 'shuten-doji');
  assert.equal(primeiro('yuki onna'), 'yuki-onna');
  assert.equal(primeiro('mulher da neve'), 'yuki-onna');
  assert.deepEqual(procura(lista, 'xyzw'), []);
});
