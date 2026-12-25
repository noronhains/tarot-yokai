import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { simples } from '../js/cartas.js';
import { HOJE, LUGARES, MORADORES, enderecoNoMapa, leMapa } from '../js/lugares.js';
import { PROVINCIAS, TAMANHO } from '../js/provincias.js';
import { cartas, raiz } from './pagina.mjs';

const provincias = new Map(PROVINCIAS.map((p) => [p.id, p]));

test('todo lugar é de uma carta que existe e de uma província que está no desenho', () => {
  for (const [id, onde] of Object.entries(LUGARES)) {
    assert.ok(cartas.some((c) => c.id === id), id);
    for (const p of Object.keys(onde)) assert.ok(provincias.has(p) && HOJE[p], `${id}: ${p}`);
  }
});

test('toda província dourada tem história', () => {
  for (const [p, moradores] of Object.entries(MORADORES)) assert.ok(moradores.length, p);
  assert.equal(Object.values(MORADORES).flat().length, Object.values(LUGARES).flatMap(Object.keys).length);
});

test('o mapa não diz nada que a carta não diga: nomes e datas estão no texto dela', () => {
  for (const [id, onde] of Object.entries(LUGARES)) {
    const texto = simples(cartas.find((c) => c.id === id).texto);
    for (const la of Object.values(onde)) {
      for (const [nome] of la.matchAll(/\p{Lu}[\p{L}-]+|\d+/gu)) assert.ok(texto.includes(simples(nome)), `${id}: “${nome}” não está na carta`);
    }
  }
});

test('o dragão e as províncias têm o mesmo quadro', () => {
  assert.match(readFileSync(new URL('img/dragao.svg', raiz), 'utf8'), new RegExp(`viewBox="0 0 ${TAMANHO.join(' ')}"`));
  assert.equal(provincias.size, PROVINCIAS.length);
  for (const p of PROVINCIAS) {
    assert.equal([...p.kanji].length, 2, p.id);
    assert.ok(p.x > 0 && p.x < TAMANHO[0] && p.y > 0 && p.y < TAMANHO[1], p.id);
    assert.match(p.forma, /^M\d+ \d+(L\d+ \d+){2,}Z$/, p.id);
  }
});

test('o endereço do mapa vai e volta, e endereço estragado abre o mapa sem escolha', () => {
  for (const p of Object.keys(HOJE)) assert.equal(leMapa(enderecoNoMapa(p)), p);
  for (const h of ['#mapa', '#mapa/', '#mapa/kaga', '#mapa/constructor', '#mapa/omi/', '#mapa/<b>', '']) assert.equal(leMapa(h), null, h);
});
