// Regras do baralho, sem tocar na página: dá para testar no Node.

// Tira acento, macron e maiúscula: "Yūrei" e "yurei" são a mesma busca.
export const simples = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const NUMEROS = { dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, um: 'as', '1': 'as' };

// "sete copas", "7 de copas" e "copas 7" acham a mesma carta.
const palavras = (q) => simples(q).split(/[^\p{L}\p{N}]+/u).filter((p) => p && p !== 'de' && p !== 'e' && p !== 'o' && p !== 'a')
  .map((p) => String(NUMEROS[p] ?? p));

// Quanto a palavra procurada bate com o nome: 4 inteira, 3 começo, 2 meio, 0 nada. Número só vale inteiro.
const bate = (p, chave) => Math.max(0, ...chave.map((k) => (k === p ? 4 : /^\d+$/.test(p) ? 0 : k.startsWith(p) ? 3 : p.length > 1 && k.includes(p) ? 2 : 0)));

// Procura no nome da carta e do yōkai primeiro; só depois no texto da história.
// `cartas`: [{ id, titulo, yokai, kanji, traducao, texto }]
export function procura(cartas, q) {
  const ps = palavras(q);
  if (!ps.length) return [];
  const pontos = (c) => {
    const chave = palavras(`${c.titulo} ${c.yokai} ${c.kanji} ${c.traducao}`);
    // Vale a palavra que pior bateu: em "rei de paus", um nome com "rei" no meio perde para o Rei.
    return Math.min(...ps.map((p) => bate(p, chave))) || Number(ps.every((p) => p.length > 2 && simples(c.texto).includes(p)));
  };
  return cartas.map((c) => ({ c, n: pontos(c) })).filter((x) => x.n).sort((a, b) => b.n - a.n).map((x) => x.c);
}

// Gerador com semente (mulberry32): a mesma semente dá sempre a mesma ordem.
function gerador(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates. `sorteia()` devolve um número em [0, 1).
export function embaralha(n, sorteia) {
  const v = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(sorteia() * (i + 1));
    [v[i], v[j]] = [v[j], v[i]];
  }
  return v;
}

// Sorteio de verdade, para a tiragem.
export const acaso = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;

// Dia do calendário de quem está olhando, contado desde 1/1/1970.
const dia = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

// A carta do dia é a mesma para todo mundo e só se repete depois que as 78 saírem.
export function cartaDoDia(n, data = new Date()) {
  const d = dia(data);
  return embaralha(n, gerador(Math.floor(d / n) * 2654435761))[((d % n) + n) % n];
}

// Cem histórias: as já lidas, na ordem em que as lanternas se apagaram.
export const leLidas = (guardado, existe) => [...new Set(String(guardado ?? '').split(','))].filter(existe);

// A próxima lanterna acesa, na ordem do baralho. O aoandon só aparece quando todas se apagam, então a história dele fica por último.
const ULTIMA = '7-de-paus';
export function proximaAcesa(ids, lidas) {
  const acesas = ids.filter((id) => !lidas.includes(id));
  return acesas.find((id) => id !== ULTIMA) ?? acesas[0] ?? null;
}

export const TIRAGENS = {
  1: { nome: 'Uma carta', casas: ['Sua carta'] },
  3: { nome: 'Três cartas', casas: ['Passado', 'Presente', 'Futuro'] },
};

// O endereço guarda a tiragem inteira: #tiragem/o-louco,4-de-copas,o-sol
export const enderecoDaTiragem = (ids) => `#tiragem/${ids.join(',')}`;

export function leTiragem(hash, existe) {
  const m = /^#tiragem\/([a-z0-9,-]+)$/.exec(hash);
  if (!m) return null;
  const ids = m[1].split(',');
  return TIRAGENS[ids.length] && ids.every(existe) && new Set(ids).size === ids.length ? ids : null;
}
