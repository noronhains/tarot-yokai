// A folha que vira. Desenha por cima do livro uma cópia das páginas velhas e gira; a página nova já está embaixo, no lugar certo.
import { el } from '../../js/pecas.js';

const DURACAO = 620;
const duasPaginas = matchMedia('(min-width: 940px)');
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');

function copia(no, sobe) {
  const c = no.cloneNode(true);
  for (const x of [c, ...c.querySelectorAll('[id]')]) x.removeAttribute('id');
  c.classList.add('copia');
  if (sobe) c.style.marginTop = `${sobe}px`;
  return c;
}

// `velho` e `novo` são <article>. `mostra()` troca um pelo outro e leva a tela para o topo.
// Devolve { anda(0 a 1), termina(virou) }, ou null se a pessoa prefere sem movimento.
export function levanta(mesa, velho, novo, sentido, mostra) {
  if (semMovimento.matches) { mostra(); return null; }
  const duas = duasPaginas.matches;
  const antes = velho.getBoundingClientRect();
  const lado = (a, qual) => a.querySelector(`.pagina.${qual}`);
  const indo = sentido > 0;
  // Quem rolou a página até o fim vê a folha virar do ponto em que estava.
  const cenas = (sobe, doNovo) => (duas
    ? { parada: copia(lado(velho, indo ? 'esq' : 'dir'), sobe), frente: copia(lado(velho, indo ? 'dir' : 'esq'), sobe), verso: copia(lado(doNovo, indo ? 'esq' : 'dir')) }
    : indo ? { frente: copia(velho, sobe) } : { parada: copia(velho, sobe), frente: copia(doNovo) });
  const capitulos = [velho, novo].map((a) => a.parentNode.dataset.capitulo);
  mostra();
  const agora = novo.getBoundingClientRect();
  const { parada, frente, verso } = cenas(Math.min(0, antes.top - agora.top), novo);
  const face = (no, classe, capitulo) => el('div', { class: `face ${classe}`, 'data-capitulo': capitulo }, no);

  const folha = el('div', { class: 'folha' },
    face(frente, 'frente', capitulos[!duas && !indo ? 1 : 0]), face(verso ?? '', 'verso', capitulos[1]));
  const cena = el('div', { class: `virada ${duas ? 'duas' : 'uma'} ${indo ? 'indo' : 'voltando'}`, 'aria-hidden': 'true', inert: true },
    parada && face(parada, 'parada', capitulos[0]), folha);
  const altura = Math.max(agora.height, Math.min(antes.bottom - agora.top, antes.height));
  cena.style.height = `${altura}px`;
  // Aberto, o livro tem os dois lados do mesmo tamanho: a página nova, se for mais curta, só encolhe depois da virada.
  const encolhe = duas && altura > agora.height + 1;
  if (encolhe) novo.style.minHeight = cena.style.height;
  mesa.append(cena);
  const tira = () => { cena.remove(); novo.style.minHeight = ''; };

  // Em duas páginas a folha cruza o livro; em uma, sai pela esquerda (ou volta de lá).
  const giro = (p) => (duas ? (indo ? -180 : 180) * p : indo ? -115 * p : -115 * (1 - p));
  const pinta = (p) => `rotateY(${giro(p).toFixed(2)}deg)`;
  let onde = 0;
  const anda = (p) => { onde = Math.min(1, Math.max(0, p)); folha.style.transform = pinta(onde); };
  anda(0);

  let anima;
  return {
    anda,
    // Leva a folha até o fim (ou de volta) e tira a cópia da tela.
    async termina(virou = true) {
      const ate = virou ? 1 : 0;
      anima = folha.animate([{ transform: pinta(onde) }, { transform: pinta(ate) }],
        { duration: Math.max(160, DURACAO * Math.abs(ate - onde)), easing: onde ? 'ease-out' : 'cubic-bezier(0.45, 0.05, 0.35, 1)', fill: 'forwards' });
      await anima.finished.catch(() => {});
      if (!cena.isConnected) return; // largada no meio: já saiu
      tira();
      if (encolhe && virou) novo.animate({ minHeight: [`${altura}px`, `${agora.height}px`] }, { duration: 180, easing: 'ease-out' });
    },
    larga() { anima?.cancel(); tira(); },
  };
}
