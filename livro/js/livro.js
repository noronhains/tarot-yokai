// O livro: uma criatura por vez, com a fita de marcar página, a busca e os índices.
import { $, avisa, el } from '../../js/pecas.js';
import { deveVirar, leMarca, procura, proximaMarca, vizinhos } from './regras.js';
import { levanta } from './virada.js';

const GUARDA = 'livro-fita';
const corpo = document.body;
const mesa = $('#mesa');
const capa = $('#capa');
const tituloDoSite = document.title;
const capitulos = [...document.querySelectorAll('.capitulo')];
const lista = capitulos.flatMap((cap) => [...cap.querySelectorAll('article')].map((no) => ({
  no,
  id: no.id,
  capitulo: cap.dataset.capitulo,
  nome: $('h3', no).textContent,
  kanji: $('.tira', no).textContent,
  traducao: $('.traducao', no).textContent,
  outros: no.dataset.outros,
  texto: `${$('.historia', no).textContent} ${$('.origem p', no).textContent}`,
})));
const ids = lista.map((y) => y.id);
const porId = new Map(lista.map((y) => [y.id, y]));

// A fita

let memoria = null; // navegador que não guarda: vale até fechar a página
function fita() {
  try { memoria = localStorage.getItem(GUARDA) ?? memoria; } catch { /* idem */ }
  return leMarca(memoria, (id) => porId.has(id));
}
function poeFita(id) {
  memoria = id;
  try { localStorage.setItem(GUARDA, id); } catch { /* idem */ }
}

const botaoFita = $('.barra .marca');
function pintaFita() {
  const onde = fita();
  const aqui = atual !== null && onde === atual;
  $('.fita', mesa).hidden = !aqui;
  botaoFita.textContent = aqui ? 'Marcada' : 'Marcar aqui';
  botaoFita.setAttribute('aria-disabled', aqui);
  const longe = $('.longe');
  longe.hidden = !onde || aqui || atual === null;
  if (!longe.hidden) longe.replaceChildren('Sua fita está em ', el('a', { href: `#${onde}` }, porId.get(onde).nome), '.');
}
botaoFita.addEventListener('click', () => {
  const antes = fita();
  if (antes === atual) return;
  poeFita(atual);
  pintaFita();
  avisa(`Fita em ${porId.get(atual).nome}. `);
  if (antes) {
    $('.aviso').append(el('button', { type: 'button', onclick: () => {
      poeFita(antes);
      pintaFita();
      avisa(`A fita voltou para ${porId.get(antes).nome}.`);
    } }, 'Desfazer'));
  }
});

// Mostrar uma página

let atual = null;
const topo = () => scrollTo({ top: 0, behavior: 'instant' });
const corDaBarra = $('meta[name="theme-color"]');

function abre(id) {
  const y = porId.get(id);
  for (const no of mesa.querySelectorAll('.aberto, .aberta')) no.classList.remove('aberto', 'aberta');
  atual = id;
  corpo.dataset.vista = y ? 'pagina' : 'capa';
  corpo.dataset.capitulo = y?.capitulo ?? '';
  if (y) {
    y.no.parentNode.classList.add('aberto');
    y.no.classList.add('aberta');
    // Com a capa escondida, o nome da criatura é o título da tela.
    $('h3', y.no).setAttribute('aria-level', 1);
    $('h4', y.no).setAttribute('aria-level', 2);
  }
  document.title = y ? `${y.nome} | ${tituloDoSite}` : tituloDoSite;
  corDaBarra.content = getComputedStyle(corpo).getPropertyValue('--sala').trim();
  if (y) {
    const { antes, depois } = vizinhos(ids, id);
    $('.barra .volta').setAttribute('aria-disabled', !antes);
    $('.barra .segue').setAttribute('aria-disabled', !depois);
    $('.barra .posicao').replaceChildren(`${ids.indexOf(id) + 1} de ${ids.length}`, el('span', { class: 'so-voz' }, ', abrir o índice'));
    for (const a of document.querySelectorAll('.abas a')) {
      if (a.dataset.capitulo === y.capitulo) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
    // As vizinhas já vêm baixadas: a folha não vira em branco.
    for (const v of [id, depois, antes]) { const img = v && $('img', porId.get(v).no); if (img) img.loading = 'eager'; }
  }
  pintaFita();
}

// Folhear

let folha = null; // a que está virando agora
function prepara(sentido) {
  folha?.larga();
  folha = null;
  const de = atual;
  const v = vizinhos(ids, de);
  const para = sentido > 0 ? v.depois : v.antes;
  if (!para) return null;
  const rolagem = scrollY;
  const longe = $('.longe').hidden;
  const f = levanta(mesa, porId.get(de).no, porId.get(para).no, sentido, () => { abre(para); $('.longe').hidden = longe; topo(); });
  return {
    anda: (p) => f?.anda(p),
    confirma() {
      const nova = proximaMarca(fita(), de, para);
      if (nova !== fita()) poeFita(nova);
      history.replaceState(null, '', `#${para}`);
      pintaFita();
      const y = porId.get(para);
      $('#fala').textContent = `${y.nome}, ${ids.indexOf(para) + 1} de ${ids.length}`;
      folha = f;
      f?.termina(true).then(() => { if (folha === f) folha = null; });
    },
    async desiste() {
      await f?.termina(false);
      if (atual !== para) return;
      abre(de);
      scrollTo({ top: rolagem, behavior: 'instant' });
    },
    larga() { f?.larga(); },
  };
}
const vira = (sentido) => prepara(sentido)?.confirma();

$('.barra .volta').addEventListener('click', () => vira(-1));
$('.barra .segue').addEventListener('click', () => vira(1));
addEventListener('keydown', (e) => {
  if (atual === null || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.target.closest?.('input')) return;
  if (e.key === 'ArrowRight') vira(1);
  else if (e.key === 'ArrowLeft') vira(-1);
});

// Com o dedo: a folha acompanha. Movimento mais vertical que horizontal é rolagem, e o livro não se mexe.
let gesto = null;
mesa.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') return;
  if (gesto || !e.isPrimary) { solta(null); return; }
  gesto = { id: e.pointerId, x: e.clientX, y: e.clientY, rastro: [[e.timeStamp, e.clientX]], folha: null };
});
mesa.addEventListener('pointermove', (e) => {
  if (gesto?.id !== e.pointerId) return;
  const dx = e.clientX - gesto.x;
  const dy = e.clientY - gesto.y;
  if (!gesto.folha) {
    if (Math.abs(dy) > 10 && Math.abs(dy) * 1.5 > Math.abs(dx)) { gesto = null; return; }
    if (Math.abs(dx) < 14) return;
    gesto.sentido = dx < 0 ? 1 : -1;
    gesto.folha = prepara(gesto.sentido);
    if (!gesto.folha) { gesto = null; return; }
    mesa.setPointerCapture(e.pointerId);
  }
  gesto.rastro = [...gesto.rastro.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientX]];
  gesto.folha.anda(-dx * gesto.sentido / mesa.clientWidth);
});
function solta(e) {
  const g = gesto;
  gesto = null;
  if (!g?.folha) return;
  const dx = e ? (e.clientX - g.x) * -g.sentido : 0;
  const [t0, x0] = g.rastro[0];
  const velocidade = e && e.timeStamp > t0 ? (e.clientX - x0) * -g.sentido / (e.timeStamp - t0) : 0;
  // O clique que vem depois de arrastar não é um toque num link.
  const engole = (c) => { c.preventDefault(); c.stopPropagation(); };
  mesa.addEventListener('click', engole, { capture: true, once: true });
  setTimeout(() => mesa.removeEventListener('click', engole, true), 50);
  if (dx > 0 && deveVirar(dx, mesa.clientWidth, velocidade)) g.folha.confirma();
  else g.folha.desiste();
}
mesa.addEventListener('pointerup', (e) => { if (gesto?.id === e.pointerId) solta(e); });
mesa.addEventListener('pointercancel', (e) => { if (gesto?.id === e.pointerId) solta(null); });

// Capa: busca e índices

const campo = $('#busca');
const colacao = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const item = (y) => el('li', { 'data-capitulo': y.capitulo }, el('a', { href: `#${y.id}` },
  el('strong', null, y.nome), ' ', el('span', { lang: 'ja' }, y.kanji), ' ', el('small', null, y.traducao)));

function pintaLista() {
  const q = campo.value.trim();
  const achados = procura(lista, q);
  const az = $('.ordem input:checked').value === 'az';
  $('.ordem').hidden = q !== '';
  $('.conta', capa).textContent = q === '' ? ''
    : achados.length ? `${achados.length} ${achados.length === 1 ? 'criatura' : 'criaturas'}`
      : `Ninguém com “${q}”. Tente só o começo do nome, ou o que a criatura é.`;
  $('.lista', capa).replaceChildren(...(q ? [el('ol', null, ...achados.map(item))]
    : az ? [el('ol', null, ...[...lista].sort((a, b) => colacao.compare(a.nome, b.nome)).map(item))]
      : capitulos.map((cap) => el('section', { 'data-capitulo': cap.dataset.capitulo },
        $('h2', cap).cloneNode(true), el('ol', null, ...lista.filter((y) => y.no.parentNode === cap).map(item))))));
  for (const h of capa.querySelectorAll('.lista h2')) h.removeAttribute('id');
}
campo.addEventListener('input', pintaLista);
campo.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('.lista a', capa)?.click();
  if (e.key === 'Escape') { campo.value = ''; pintaLista(); }
});
$('.ordem').addEventListener('change', pintaLista);

function pintaAbrir() {
  const onde = fita();
  const y = onde && porId.get(onde);
  const abrir = $('#abrir');
  abrir.href = `#${y ? y.id : ids[0]}`;
  abrir.textContent = y ? `Continuar em ${y.nome}` : 'Começar a ler';
  $('.sobrecapa').href = abrir.href;
}

// Endereço

history.scrollRestoration = 'manual';
document.addEventListener('click', (e) => { if (e.target.closest('a')) history.replaceState({ y: scrollY }, ''); }, true);

function rota(primeira) {
  folha?.larga();
  folha = null;
  const pedido = location.hash.slice(1);
  const id = porId.has(pedido) ? pedido : null;
  const veioDe = atual;
  const voltouPara = history.state?.y;
  abre(id);
  if (!id) { pintaAbrir(); pintaLista(); }
  scrollTo({ top: voltouPara ?? 0, behavior: 'instant' });
  if (pedido === 'procurar') {
    history.replaceState(null, '', '#capa');
    campo.focus();
    campo.select();
  } else if (!primeira) {
    const titulo = id ? $('h3', porId.get(id).no) : voltouPara != null && $(`.lista a[href="#${veioDe}"]`, capa);
    (titulo || $('#conteudo')).focus({ preventScroll: true });
  }
}
addEventListener('hashchange', () => rota(false));
addEventListener('storage', (e) => { if (e.key === GUARDA) { pintaFita(); if (atual === null) pintaAbrir(); } });
$('.pular').addEventListener('click', (e) => { e.preventDefault(); $('#conteudo').focus(); });

for (const h of mesa.querySelectorAll('h3')) h.tabIndex = -1;
window.tarotNoAr = true;
document.documentElement.classList.add('js');
document.documentElement.classList.remove('abrindo');
rota(true);
// O navegador ainda rola até a âncora depois que a página carrega.
addEventListener('load', () => { if (atual !== null) topo(); }, { once: true });
