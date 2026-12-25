// Liga a página: lê as cartas do próprio HTML e mostra um pedaço por vez, pelo que vem depois do #.
import { cartaDoDia, leTiragem, procura } from './cartas.js';
import { iniciaLanternas } from './lanternas.js';
import { leMapa } from './lugares.js';
import { iniciaMapa, ondeFica } from './mapa.js';
import { $, el, folha, gravura, mandaLink, rotuloDoLink } from './pecas.js';
import { iniciaTiragem } from './tiragem.js';

const raiz = document.documentElement;
const corpo = document.body;
const tituloDoSite = document.title;
const volumes = [...document.querySelectorAll('.volume')];
const cartas = volumes.flatMap((v) => [...v.querySelectorAll('article')].map((no) => ({
  no,
  id: no.id,
  naipe: v.dataset.naipe,
  volume: $('h2', v).textContent,
  titulo: $('.posicao', no).textContent,
  yokai: $('.yokai', no).textContent,
  kanji: $('h3 [lang]', no).textContent,
  traducao: $('.traducao', no).textContent,
  nota: $('.no-tarot span', no).textContent,
  texto: `${$('.historia', no).textContent} ${$('.origem p', no).textContent}`,
})));
const porId = new Map(cartas.map((c) => [c.id, c]));
const naMesa = iniciaTiragem(cartas, porId);
const lanternas = iniciaLanternas(cartas);
const noMapa = iniciaMapa(cartas, porId);

// Sumários

const item = (c) => el('li', { 'data-naipe': c.naipe },
  el('a', { href: `#${c.id}` },
    el('span', { lang: 'ja', class: c.kanji.length > 5 ? 'longo' : null }, ...c.kanji.split('・').flatMap((k, i) => (i ? [el('br'), k] : [k]))),
    el('span', null, el('strong', null, c.yokai), ' ', el('small', null, c.titulo))));

for (const v of volumes) {
  $('.sobre', v).after(el('ol', { class: 'indice' }, ...cartas.filter((c) => c.no.parentNode === v).map(item)));
}

// Página da carta: o que só faz sentido com JavaScript entra na primeira vez que ela abre.

function prepara(c) {
  if (c.pronta) return;
  c.pronta = true;
  for (const h of c.no.querySelectorAll('h3')) h.tabIndex = -1;
  const img = $('.figura img', c.no);
  img?.addEventListener('error', () => $('.figura', c.no).replaceWith(folha(c)));
  const i = cartas.indexOf(c);
  const vizinha = (outra, rotulo, classe) => outra && el('a', { href: `#${outra.id}`, class: classe, rel: classe ? 'next' : 'prev' },
    el('small', null, rotulo), el('span', null, outra.yokai));
  $('.origem .fontes', c.no).before(ondeFica(c) || '');
  $('.corpo', c.no).append(el('div', { class: 'acoes' },
    el('button', { type: 'button', class: 'botao leve', onclick: () => mandaLink(`${c.yokai}, ${c.titulo}`, location.href) }, rotuloDoLink())),
  lanternas.naCarta(c));
  c.no.append(el('nav', { class: 'vizinhas', 'aria-label': 'Outras cartas' },
    vizinha(cartas[i - 1], 'Anterior'), vizinha(cartas[i + 1], 'Próxima', 'prox')));
}

// Carta do dia

let diaNaTela;
function cartaDeHoje() {
  const hoje = new Date();
  if (hoje.toDateString() === diaNaTela) return;
  diaNaTela = hoje.toDateString();
  const c = cartas[cartaDoDia(cartas.length, hoje)];
  const data = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(hoje);
  const dia = $('.dia');
  dia.replaceChildren($('h2', dia),
    el('p', { class: 'data' }, data[0].toUpperCase() + data.slice(1)),
    el('a', { class: 'pagina', href: `#${c.id}` },
      gravura(c),
      el('span', { class: 'nome' }, el('span', { class: 'posicao' }, c.titulo), ' ', c.yokai)),
    el('p', { class: 'nota' }, c.nota));
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) cartaDeHoje(); });

// Busca

const campo = $('#busca');
const achados = $('.achados');
function busca() {
  const q = campo.value.trim();
  const lista = procura(cartas, q);
  $('#inicio').classList.toggle('buscando', q !== '');
  achados.hidden = q === '';
  $('.indice', achados).replaceChildren(...lista.map(item));
  $('.conta', achados).textContent = q === '' ? ''
    : lista.length ? `${lista.length} ${lista.length === 1 ? 'carta' : 'cartas'}`
      : `Nada com “${q}”. Tente o nome do yōkai, o número da carta ou uma palavra da história, como “chuva”.`;
}
campo.addEventListener('input', busca);
campo.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('.indice a', achados)?.click();
  if (e.key === 'Escape') { campo.value = ''; busca(); }
});

// Endereço e rolagem

history.scrollRestoration = 'manual';
let guarda;
let alvo = 0;
let mexeu = true;
const guardaRolagem = () => {
  clearTimeout(guarda);
  history.replaceState({ ...history.state, y: Math.round(scrollY) }, '');
};
const coloca = (y) => {
  alvo = y;
  mexeu = false;
  scrollTo({ top: y, behavior: 'instant' });
};
addEventListener('scroll', () => { clearTimeout(guarda); guarda = setTimeout(guardaRolagem, 150); }, { passive: true });
addEventListener('pagehide', guardaRolagem);
document.addEventListener('click', (e) => { if (e.target.closest('a')) guardaRolagem(); }, true);
for (const gesto of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(gesto, () => { mexeu = true; }, { passive: true });
// A fonte chega depois e muda a altura do texto: recoloca, se a pessoa ainda não mexeu na página.
document.fonts?.addEventListener('loadingdone', () => { if (!mexeu) coloca(alvo); });

function rota() {
  const h = location.hash;
  if (h === '#tiragem' || h.startsWith('#tiragem/')) return { vista: 'tiragem', ids: leTiragem(h, (id) => porId.has(id)) };
  if (h === '#mapa' || h.startsWith('#mapa/')) return { vista: 'mapa', provincia: leMapa(h) };
  if (h === '#cem-historias') return { vista: 'cem-historias' };
  const carta = porId.get(h.slice(1));
  if (carta) return { vista: 'carta', carta, volume: carta.no.parentNode };
  const volume = volumes.find((v) => `#${v.id}` === h);
  return volume ? { vista: 'volume', volume } : { vista: 'inicio' };
}

const TITULOS = { tiragem: 'Tirar cartas', mapa: 'Mapa dos yōkai', 'cem-historias': 'Cem histórias' };
const corDaBarra = $('meta[name="theme-color"]');
const papel = corDaBarra.content;

function mostra(vindoDe) {
  const r = rota();
  const jaVisto = history.state?.y;
  for (const no of document.querySelectorAll('.aberto, .aberta')) no.classList.remove('aberto', 'aberta');
  r.volume?.classList.add('aberto');
  if (r.carta) {
    prepara(r.carta);
    r.carta.no.classList.add('aberta');
  }
  if (r.vista === 'tiragem') naMesa(r.ids);
  if (r.vista === 'cem-historias') lanternas.abreSala();
  if (r.vista === 'inicio') {
    cartaDeHoje();
    lanternas.naEntrada();
    if (vindoDe != null && jaVisto == null) campo.value = '';
    busca();
  }
  corpo.dataset.vista = r.vista;
  corDaBarra.content = r.vista === 'cem-historias' ? '#0c1f2e' : papel;
  const nome = r.carta ? `${r.carta.yokai}, ${r.carta.titulo}` : r.volume ? $('h2', r.volume).textContent : TITULOS[r.vista];
  document.title = nome ? `${nome} | Yōkai Tarot` : tituloDoSite;
  raiz.classList.remove('abrindo');

  const ate = r.vista === 'mapa' ? noMapa(r.provincia) : 0;
  coloca(jaVisto ?? ate);
  if (r.carta) lanternas.abreCarta(r.carta);
  else lanternas.fechaCarta();
  if (vindoDe != null) {
    const dentro = r.carta?.no ?? r.volume ?? $(`#${r.vista}`);
    // Voltando, o foco fica no link por onde a pessoa saiu; entrando, no título.
    const deOnde = jaVisto != null && [...dentro.querySelectorAll('a')].find((a) => a.hash === vindoDe && a.offsetParent);
    const titulo = r.carta ? $('h3', r.carta.no) : [...dentro.querySelectorAll('h2')].find((h) => h.tabIndex === -1 && h.offsetParent);
    (deOnde || titulo || $('#conteudo')).focus({ preventScroll: true });
  }
  guardaRolagem();
}

addEventListener('popstate', () => clearTimeout(guarda));
addEventListener('hashchange', (e) => mostra(new URL(e.oldURL).hash));
$('.pular').addEventListener('click', (e) => {
  e.preventDefault();
  $('#conteudo').focus();
});

window.tarotNoAr = true;
raiz.classList.add('js');
mostra();
