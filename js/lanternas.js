// Cem histórias: cada carta lida até o fim apaga uma lanterna.
import { leLidas, proximaAcesa } from './cartas.js';
import { $, el, gravura, letra } from './pecas.js';

const GUARDA = 'tarot-lidas';

export function iniciaLanternas(cartas) {
  const secao = $('#cem-historias');
  const ids = cartas.map((c) => c.id);
  const porId = new Map(cartas.map((c) => [c.id, c]));

  let memoria = '';
  function lidas() {
    try { memoria = localStorage.getItem(GUARDA) ?? ''; } catch { /* navegador que não guarda: vale até fechar a página */ }
    return leLidas(memoria, (id) => porId.has(id));
  }
  function grava(lista) {
    memoria = lista.join(',');
    try { localStorage.setItem(GUARDA, memoria); } catch { /* idem */ }
  }

  // No fim da carta

  const salaLink = (texto) => el('a', { href: '#cem-historias' }, texto);
  function pinta(c) {
    const lista = lidas();
    const lida = lista.includes(c.id);
    const faltam = ids.length - lista.length;
    c.lanterna.classList.toggle('apagada', lida);
    $('p', c.lanterna).replaceChildren(...(lida
      ? ['Lanterna apagada. ', salaLink(faltam ? `${faltam === 1 ? 'Falta 1' : `Faltam ${faltam}`} de ${ids.length}` : 'Era a última'), '.']
      : ['Esta história tem uma ', salaLink('lanterna acesa'), '. Ela se apaga quando você chega ao fim.']));
    $('button', c.lanterna).hidden = !lida;
  }

  let olho;
  let relogio;
  function deixaDeOlhar() {
    olho?.disconnect();
    clearTimeout(relogio);
  }

  // Só conta como lida se a pessoa chegou ao fim e ficou o bastante para ler: um segundo a cada dez palavras.
  function vigia(c) {
    deixaDeOlhar();
    if (!c || lidas().includes(c.id)) return;
    const pronta = Date.now() + c.texto.split(/\s+/).length * 100;
    olho = new IntersectionObserver(([no]) => {
      clearTimeout(relogio);
      if (!no.isIntersecting) return;
      relogio = setTimeout(() => {
        deixaDeOlhar();
        grava([...lidas(), c.id]);
        pinta(c);
      }, Math.max(1200, pronta - Date.now()));
    }, { threshold: 0.9 });
    olho.observe(c.lanterna);
  }

  function naCarta(c) {
    c.lanterna = el('div', { class: 'lanterna' },
      el('span', { class: 'andon', 'aria-hidden': 'true' }),
      el('p', { role: 'status' }),
      el('button', { type: 'button', class: 'simples', onclick: () => {
        deixaDeOlhar();
        grava(lidas().filter((id) => id !== c.id));
        pinta(c);
      } }, 'Acender de novo'));
    return c.lanterna;
  }

  // A sala

  let vistas; // quantas já estavam apagadas na última vez que a sala abriu
  let antes; // para desfazer o "acender todas"

  function sala() {
    const lista = lidas();
    const faltam = ids.length - lista.length;
    const novas = lista.slice(vistas ?? lista.length);
    vistas = lista.length;
    document.body.style.setProperty('--noite', `${Math.round(lista.length / ids.length * 100)}%`);

    $('.conta', secao).textContent = faltam === 0 ? 'As 78 se apagaram, e o aoandon apareceu.'
      : faltam === 1 ? 'Falta uma. Muita gente parava aqui, por via das dúvidas.'
        : lista.length === 0 ? 'As 78 lanternas estão acesas.'
          : `Você apagou ${lista.length}. Faltam ${faltam}.`;

    const proxima = porId.get(proximaAcesa(ids, lista));
    $('.acoes', secao).replaceChildren(...[
      proxima && el('a', { class: 'botao', href: `#${proxima.id}` }, `${lista.length ? 'Ler a próxima' : 'Começar'}: ${proxima.yokai}`),
      lista.length > 0 && el('button', { type: 'button', class: proxima ? 'botao leve' : 'botao', onclick: () => troca([], lista) }, 'Acender todas'),
      antes && el('button', { type: 'button', class: 'botao leve', onclick: () => troca(antes, null) }, 'Desfazer'),
    ].filter(Boolean));

    $('.sala', secao).replaceChildren(...cartas.map((c) => el('li', null,
      el('a', { href: `#${c.id}`, class: ['andon', lista.includes(c.id) && 'apagada', novas.includes(c.id) && 'agora'].filter(Boolean).join(' ') },
        el('span', { lang: 'ja', class: letra(c.kanji.split('・')[0]) }, ...c.kanji.split('・').flatMap((k, i) => (i ? [el('br'), k] : [k]))),
        el('span', { class: 'so-voz' }, ` ${c.yokai}, ${c.titulo}: ${lista.includes(c.id) ? 'apagada' : 'acesa'}`)))));

    const fim = $('.fim', secao);
    fim.hidden = faltam > 0;
    fim.replaceChildren(...(faltam > 0 ? [] : [gravura(porId.get('7-de-paus'))]));
  }

  function troca(lista, volta) {
    grava(lista);
    antes = volta;
    sala();
    $('.acoes :is(a, button)', secao).focus();
  }

  // Na página inicial
  function naEntrada() {
    const n = lidas().length;
    if (n) $('#inicio .faltam').textContent = n === ids.length ? 'As 78 lanternas se apagaram. Veja quem apareceu.' : `Você já apagou ${n} das 78 lanternas.`;
  }

  return {
    naCarta,
    abreCarta(c) { pinta(c); vigia(c); },
    fechaCarta: deixaDeOlhar,
    abreSala() { antes = null; sala(); },
    naEntrada,
  };
}
