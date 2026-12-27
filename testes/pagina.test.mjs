import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { artigos, cartas, pagina, raiz } from './pagina.mjs';

const ids = new Set([...pagina.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

test('o baralho tem 78 cartas: 22 arcanos e 14 de cada naipe', () => {
  assert.equal(cartas.length, 78);
  for (const naipe of ['copas', 'ouros', 'paus', 'espadas']) assert.equal(cartas.filter((c) => c.id.endsWith(`-de-${naipe}`)).length, 14, naipe);
});

test('nenhum id repetido', () => {
  const todos = [...pagina.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(todos.length, new Set(todos).size);
});

test('toda carta tem nome, japonês, tradução, história, leitura e fonte', () => {
  for (const c of cartas) for (const [campo, valor] of Object.entries(c)) assert.ok(valor, `${c.id}: ${campo} vazio`);
  for (const { id, html } of artigos) assert.match(html, /<p class="fontes">[\s\S]*?href="https:\/\/(ja|en|pt)\.wikipedia\.org\//, `${id} sem fonte`);
});

test('toda gravura tem descrição, tamanho e link para o original; desenho novo diz que é novo', () => {
  for (const { id, html } of artigos.filter((a) => a.html.includes('<img'))) {
    assert.match(html, /<img [^>]*width="\d+" height="\d+" alt="[^"]{15,}"/, `${id}: descrição ou tamanho`);
    if (html.includes('src="img/desenhos/')) assert.match(html, /<figcaption>Desenho novo, feito com inteligência artificial/, `${id}: desenho sem aviso`);
    else assert.match(html, /<figcaption>[\s\S]*href="https:\/\/commons\.wikimedia\.org\/wiki\/File:/, `${id}: original`);
  }
});

test('todo link interno leva a algum lugar', () => {
  for (const [, alvo] of pagina.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(alvo), `#${alvo}`);
});

test('todo arquivo citado existe', () => {
  const css = readFileSync(new URL('css/estilo.css', raiz), 'utf8');
  const manifesto = JSON.parse(readFileSync(new URL('manifest.webmanifest', raiz), 'utf8'));
  const citados = [
    ...[...pagina.matchAll(/(?:src|href)="((?:img|css|js)\/[^"]+|manifest\.webmanifest)"/g)].map((m) => m[1]),
    ...[...css.matchAll(/url\('\.\.\/([^']+)'\)/g)].map((m) => m[1]),
    ...manifesto.icons.map((i) => i.src),
    /og:image" content="https:\/\/noronhains\.github\.io\/tarot-yokai\/([^"]+)"/.exec(pagina)[1],
  ];
  for (const a of citados) assert.ok(existsSync(new URL(a, raiz)), a);
});

test('a fonte japonesa cobre todo ideograma da página e dos scripts', () => {
  const pedidos = new Set(decodeURIComponent(/Shippori\+Mincho[^"]*text=([^"&]+)/.exec(pagina)[1]));
  const scripts = readdirSync(new URL('js/', raiz)).map((f) => readFileSync(new URL(`js/${f}`, raiz), 'utf8').replace(/const MIUDAS.*/, '').replace(/^\s*\/\/.*/gm, '')).join('');
  const faltam = new Set((pagina + scripts).match(/[\u3005\u3040-\u30ff\u4e00-\u9fff\uf900-\ufaff]|[\ud840-\ud87f][\udc00-\udfff]/g).filter((l) => !pedidos.has(l)));
  assert.deepEqual([...faltam], []);
});

test('nada de estilo ou script dentro do HTML: a política de segurança bloquearia', () => {
  assert.doesNotMatch(pagina, /\sstyle="|\son[a-z]+="|<style|<script(?![^>]*\ssrc=)/);
});
