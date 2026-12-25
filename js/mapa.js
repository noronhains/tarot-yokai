// O mapa: as províncias, quem aparece em cada uma e a lista completa embaixo.
import { HOJE, LUGARES, MORADORES, REGIOES, enderecoNoMapa } from './lugares.js';
import { $, el, gravura } from './pecas.js';
import { PROVINCIAS, TAMANHO } from './provincias.js';

const provincias = new Map(PROVINCIAS.map((p) => [p.id, p]));
const historias = (n) => `${n} ${n === 1 ? 'história' : 'histórias'}`;

function desenho(tag, props, ...filhos) {
  const no = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [nome, valor] of Object.entries(props)) no.setAttribute(nome, valor);
  no.append(...filhos);
  return no;
}

// "No mapa: Ōmi e Yamashiro", para o fim da carta.
export function ondeFica(c) {
  const onde = Object.keys(LUGARES[c.id] ?? {});
  return onde.length > 0 && el('p', { class: 'onde' }, 'No mapa: ', ...onde.flatMap((p, i) => [
    i === 0 ? '' : i === onde.length - 1 ? ' e ' : ', ',
    el('a', { href: enderecoNoMapa(p) }, provincias.get(p).nome)]), '.');
}

export function iniciaMapa(cartas, porId) {
  const secao = $('#mapa');
  const terra = $('.terra', secao);
  const morada = $('.morada', secao);
  const computador = matchMedia('(min-width: 940px)');

  function monta() {
    const forma = (p) => [
      desenho('path', { d: p.forma, class: 'risco' }),
      desenho('path', { d: p.forma }),
      desenho('text', { x: p.x, y: p.y, lang: 'ja' }, ...[...p.kanji].map((k, i) => desenho('tspan', { x: p.x, dy: i ? 28 : 0 }, k))),
    ];
    // Do norte para o sul, para quem anda com o teclado; as sem história vão antes, por baixo.
    const vazias = PROVINCIAS.filter((p) => !HOJE[p.id]).map((p) => desenho('g', { 'aria-hidden': 'true' }, ...forma(p)));
    const cheias = Object.keys(HOJE).map((id) => {
      const p = provincias.get(id);
      return desenho('a', { href: enderecoNoMapa(id), 'data-provincia': id, 'aria-label': `${p.kanji} ${p.nome}, ${historias(MORADORES[id].length)}` }, ...forma(p));
    });
    terra.append(desenho('svg', { viewBox: `0 0 ${TAMANHO.join(' ')}`, role: 'group', 'aria-labelledby': 't-mapa' }, ...vazias, ...cheias));

    $('.lugares', secao).append(...REGIOES.map(([regiao, nela]) => el('section', null, el('h4', null, regiao),
      el('ul', null, ...Object.entries(nela).map(([id, hoje]) => el('li', null,
        el('strong', null, provincias.get(id).nome, ' ', el('span', { lang: 'ja' }, provincias.get(id).kanji)), el('small', null, hoje),
        el('ul', null, ...MORADORES[id].map(([carta, la]) => el('li', null, el('a', { href: `#${carta}` }, porId.get(carta).yokai), `: ${la}`)))))))));

    // Quem tem duas cartas e lugar em uma delas já está no mapa.
    const noMapa = new Set(cartas.filter((c) => LUGARES[c.id]).map((c) => c.yokai));
    const soltas = cartas.filter((c) => !noMapa.has(c.yokai));
    $('.sem-lugar', secao).append('Histórias contadas no Japão inteiro ou que não dizem onde acontecem: ',
      ...soltas.flatMap((c, i) => [i === 0 ? '' : i === soltas.length - 1 ? ' e ' : ', ', el('a', { href: `#${c.id}` }, c.yokai)]), '.');
  }

  function marca(id) {
    for (const a of terra.querySelectorAll('[aria-current]')) a.removeAttribute('aria-current');
    morada.hidden = !id;
    if (!id) return;
    const p = provincias.get(id);
    $(`[data-provincia='${id}']`, terra).setAttribute('aria-current', 'true');
    morada.replaceChildren(
      el('h3', { tabindex: '-1' }, p.nome, ' ', el('span', { lang: 'ja' }, p.kanji), ' ', el('small', null, `hoje ${HOJE[id]}`)),
      el('button', { type: 'button', class: 'fecha', 'aria-label': 'Fechar', onclick: () => escolhe(null) }, '×'),
      el('ul', null, ...MORADORES[id].map(([carta, la]) => el('li', null, el('a', { href: `#${carta}` },
        gravura(porId.get(carta), { classe: 'mini', tamanho: '90px' }),
        el('span', null, el('strong', null, porId.get(carta).yokai), ' ', el('small', null, la)))))));
  }

  // O endereço acompanha a escolha, sem empilhar no histórico: voltar de uma carta reabre a mesma província.
  function escolhe(id) {
    marca(id);
    history.replaceState(history.state, '', id ? enderecoNoMapa(id) : '#mapa');
  }

  terra.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    escolhe(a.dataset.provincia);
    // Pelo teclado, a pessoa segue direto para as histórias.
    if (e.detail === 0) $('h3', morada).focus({ preventScroll: true });
  });

  // Devolve até onde rolar para a província marcada ficar à vista.
  return function abre(id) {
    if (!terra.firstChild) monta();
    marca(id ?? (computador.matches ? 'yamashiro' : null));
    if (!id) return 0;
    const { top, height } = $(`[data-provincia='${id}']`, terra).getBoundingClientRect();
    return Math.max(0, Math.round(scrollY + top + height / 2 - innerHeight * 0.4));
  };
}
