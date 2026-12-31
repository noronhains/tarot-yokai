// Regras do livro, sem tocar na página: dá para testar no Node.

// "Noppera-bō", "noppera bo" e "nopperabou" viram a mesma coisa: sem acento, sem vogal dobrada, sem separador.
const letras = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
const junta = (t) => letras(t).replace(/[^\p{L}\p{N}]+/gu, '').replace(/ou/g, 'o').replace(/([aiueo])\1+/g, '$1');
const pedacos = (t) => letras(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(junta);

// 4 o nome inteiro, 3 o começo de uma palavra, 2 no meio, 1 só no texto, 0 nada.
function pontos(y, q, palavras) {
  const nomes = [y.nome, ...(y.outros ?? '').split(','), y.kanji, y.traducao].filter(Boolean);
  if (nomes.some((n) => junta(n) === q)) return 4;
  if (nomes.some((n) => junta(n).startsWith(q) || pedacos(n).some((p) => p.startsWith(q)))) return 3;
  const todas = junta(nomes.join(' '));
  if (q.length > 1 && (todas.includes(q) || palavras.every((p) => todas.includes(p)))) return 2;
  if (q.length < 3) return 0;
  const texto = pedacos(y.texto);
  return Number(palavras.every((p) => texto.some((t) => t.startsWith(p))));
}

// `lista`: [{ id, nome, kanji, traducao, outros?, texto }]
export function procura(lista, busca) {
  const q = junta(busca);
  if (!q) return [];
  const palavras = pedacos(busca);
  return lista.map((y) => ({ y, n: pontos(y, q, palavras) })).filter((x) => x.n).sort((a, b) => b.n - a.n).map((x) => x.y);
}

// A fita anda com quem folheia a partir dela. Quem chegou por busca, índice ou link folheia sem levar a fita.
export const proximaMarca = (marca, de, para) => (marca === null || marca === de ? para : marca);

export const leMarca = (guardado, existe) => (guardado && existe(guardado) ? guardado : null);

export function vizinhos(ids, id) {
  const i = ids.indexOf(id);
  return { antes: (i > 0 && ids[i - 1]) || null, depois: (i >= 0 && ids[i + 1]) || null };
}

// Ao soltar o dedo: vira se andou um terço da página, ou se foi um gesto rápido para o mesmo lado.
// `dx` em px, `velocidade` em px por milissegundo; os dois têm sinal.
export function deveVirar(dx, largura, velocidade) {
  if (Math.abs(dx) < 16) return false;
  if (Math.abs(velocidade) > 0.35) return Math.sign(velocidade) === Math.sign(dx);
  return Math.abs(dx) > largura / 3;
}
