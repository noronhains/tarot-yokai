import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deveVirar, leMarca, procura, proximaMarca, vizinhos } from '../livro/js/regras.js';

const lista = [
  { id: 'kappa', nome: 'Kappa', kanji: '河童', traducao: 'filho do rio', outros: 'Kawatarō', texto: 'Gosta de pepino e de sumô.' },
  { id: 'noppera-bo', nome: 'Noppera-bō', kanji: 'のっぺらぼう', traducao: 'o sem rosto', texto: 'Aparece na estrada, à noite.' },
  { id: 'kasa-obake', nome: 'Kasa-obake', kanji: '傘お化け', traducao: 'guarda-chuva assombrado', texto: 'Pula numa perna só.' },
  { id: 'yurei', nome: 'Yūrei', kanji: '幽霊', traducao: 'fantasma', texto: 'O morto que ficou. Alguns viram noppera-bō nas histórias.' },
  { id: 'kitsune', nome: 'Kitsune', kanji: '狐', traducao: 'raposa', texto: 'Muda de forma.' },
  { id: 'onamazu', nome: 'Ōnamazu', kanji: '大鯰', traducao: 'bagre gigante', texto: 'Quando se mexe, a terra treme.' },
];
const acha = (q) => procura(lista, q).map((y) => y.id);

test('acha o nome com ou sem acento, junto, separado ou com a vogal dobrada', () => {
  for (const q of ['Noppera-bō', 'nopperabo', 'noppera bo', 'NOPPERABOU', 'noppera']) assert.equal(acha(q)[0], 'noppera-bo', q);
  for (const q of ['yurei', 'yuurei', 'Yūrei']) assert.equal(acha(q)[0], 'yurei', q);
  for (const q of ['onamazu', 'oonamazu']) assert.equal(acha(q)[0], 'onamazu', q);
});

test('acha em japonês, pelo significado e por outro nome', () => {
  assert.deepEqual(acha('河童'), ['kappa']);
  assert.equal(acha('guarda-chuva')[0], 'kasa-obake');
  assert.equal(acha('guarda chuva')[0], 'kasa-obake');
  assert.equal(acha('raposa')[0], 'kitsune');
  assert.equal(acha('kawataro')[0], 'kappa');
});

test('nome vem antes de texto; o que não existe não acha nada', () => {
  assert.deepEqual(acha('noppera'), ['noppera-bo', 'yurei']);
  assert.deepEqual(acha('pepino'), ['kappa']);
  for (const q of ['', '   ', '-', 'xyzxyz']) assert.deepEqual(acha(q), [], q);
});

test('a fita acompanha quem folheia a partir dela', () => {
  assert.equal(proximaMarca(null, 'kappa', 'yurei'), 'yurei');
  assert.equal(proximaMarca('kappa', 'kappa', 'yurei'), 'yurei');
});

test('a fita não sai do lugar quando a pessoa pulou para outra página e folheia de lá', () => {
  assert.equal(proximaMarca('kappa', 'kitsune', 'onamazu'), 'kappa');
});

test('fita estragada ou de quem saiu do livro é como não ter fita', () => {
  const existe = (id) => lista.some((y) => y.id === id);
  assert.equal(leMarca('kappa', existe), 'kappa');
  for (const g of [null, undefined, '', 'saiu-do-livro', '<img>', 'constructor']) assert.equal(leMarca(g, existe), null, String(g));
});

test('a primeira página não tem anterior e a última não tem próxima', () => {
  const ids = lista.map((y) => y.id);
  assert.deepEqual(vizinhos(ids, 'kappa'), { antes: null, depois: 'noppera-bo' });
  assert.deepEqual(vizinhos(ids, 'onamazu'), { antes: 'kitsune', depois: null });
  assert.deepEqual(vizinhos(ids, 'nada'), { antes: null, depois: null });
});

test('só vira se o dedo andou bastante ou foi rápido para o mesmo lado', () => {
  assert.equal(deveVirar(-150, 360, 0), true);
  assert.equal(deveVirar(-40, 360, -0.1), false);
  assert.equal(deveVirar(-40, 360, -0.8), true);
  // Puxou e voltou atrás: não vira.
  assert.equal(deveVirar(-150, 360, 0.8), false);
  assert.equal(deveVirar(-8, 360, -2), false);
});
