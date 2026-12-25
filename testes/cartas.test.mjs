import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIRAGENS, cartaDoDia, embaralha, enderecoDaTiragem, leLidas, leTiragem, procura, proximaAcesa, simples } from '../js/cartas.js';
import { cartas } from './pagina.mjs';

const existe = (id) => cartas.some((c) => c.id === id);
const ids = (q) => procura(cartas, q).map((c) => c.id);

test('a busca ignora acento, macron e maiúscula', () => {
  assert.equal(simples('Yūrei É'), 'yurei e');
  assert.deepEqual(ids('YUREI').slice(0, 2), ids('yūrei').slice(0, 2));
  assert.ok(ids('yurei').includes('6-de-espadas'));
});

test('a mesma carta aparece por número, por extenso e fora de ordem', () => {
  for (const q of ['7 de copas', 'sete copas', 'copas 7']) assert.equal(ids(q)[0], '7-de-copas', q);
  // Há um yōkai com "rei" no meio do nome: o Rei tem de vir antes dele.
  assert.equal(ids('rei de paus')[0], 'rei-de-paus');
});

test('"1 de copas" é o ás, e não o 10', () => {
  assert.equal(ids('1 de copas')[0], 'as-de-copas');
  assert.ok(!ids('1 de copas').slice(0, 1).includes('10-de-copas'));
});

test('nome vem antes de texto, e busca vazia não devolve nada', () => {
  assert.equal(ids('kappa')[0], 'o-louco');
  assert.deepEqual(ids('   '), []);
  assert.deepEqual(ids('xyzxyz'), []);
});

test('acha pelo ideograma', () => {
  assert.equal(ids('河童')[0], 'o-louco');
});

test('embaralhar não perde nem repete carta', () => {
  const v = embaralha(78, Math.random);
  assert.equal(new Set(v).size, 78);
  assert.deepEqual([...v].sort((a, b) => a - b), Array.from({ length: 78 }, (_, i) => i));
});

test('a carta do dia muda à meia-noite de quem olha e é a mesma o dia inteiro', () => {
  const cedo = cartaDoDia(78, new Date(2026, 11, 24, 0, 1));
  const tarde = cartaDoDia(78, new Date(2026, 11, 24, 23, 59));
  assert.equal(cedo, tarde);
  assert.notEqual(tarde, cartaDoDia(78, new Date(2026, 11, 25, 0, 1)));
});

test('a cada ciclo de 78 dias saem as 78 cartas, em outra ordem', () => {
  // O ciclo começa num dia múltiplo de 78 contado de 1/1/1970.
  const comeco = Math.ceil(Date.UTC(2026, 0, 1) / 86400000 / 78) * 78;
  const ciclo = (n) => Array.from({ length: 78 }, (_, i) => {
    const d = new Date((comeco + n * 78 + i) * 86400000);
    return cartaDoDia(78, new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
  });
  const [a, b] = [ciclo(0), ciclo(1)];
  assert.equal(new Set(a).size, 78);
  assert.equal(new Set(b).size, 78);
  assert.notDeepEqual(a, b);
});

test('o endereço da tiragem vai e volta', () => {
  const tres = ['o-louco', '4-de-copas', 'o-sol'];
  assert.deepEqual(leTiragem(enderecoDaTiragem(tres), existe), tres);
  assert.deepEqual(leTiragem('#tiragem/a-morte', existe), ['a-morte']);
});

test('endereço de tiragem estragado não abre nada', () => {
  for (const h of ['#tiragem', '#tiragem/', '#tiragem/na-mesa', '#tiragem/o-louco,o-sol', '#tiragem/o-louco,o-louco,o-sol',
    '#tiragem/o-louco,o-sol,nada', '#tiragem/<img>', '#tiragem/O-LOUCO']) assert.equal(leTiragem(h, existe), null, h);
  assert.deepEqual(Object.keys(TIRAGENS), ['1', '3']);
});

test('as lanternas apagadas voltam na ordem, sem repetida nem carta que não existe', () => {
  assert.deepEqual(leLidas('o-sol,o-louco,o-sol,nada', existe), ['o-sol', 'o-louco']);
  for (const vazio of [null, undefined, '', ',,', '<img>']) assert.deepEqual(leLidas(vazio, existe), [], String(vazio));
});

test('a próxima lanterna segue o baralho e deixa o aoandon para o fim', () => {
  const todas = cartas.map((c) => c.id);
  assert.equal(proximaAcesa(todas, []), 'o-louco');
  assert.equal(proximaAcesa(todas, ['o-louco', 'a-sacerdotisa']), 'o-mago');
  // Lendo sempre a próxima, as 78 saem uma vez cada, e a do aoandon é a última.
  const lidas = [];
  for (let id = proximaAcesa(todas, lidas); id; id = proximaAcesa(todas, lidas)) lidas.push(id);
  assert.equal(new Set(lidas).size, 78);
  assert.equal(lidas.at(-1), '7-de-paus');
});
