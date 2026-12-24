// A tiragem: o site embaralha e a pessoa vira as cartas, ou ela diz o que saiu no próprio baralho.
import { TIRAGENS, acaso, embaralha, enderecoDaTiragem } from './cartas.js';
import { $, avisa, el, folha, mandaLink, noCelular, rotuloDoLink } from './pecas.js';

export function iniciaTiragem(cartas, porId) {
  const secao = $('#tiragem');
  const form = $('form', secao);
  const escolhas = $('.escolhas', secao);
  const erro = $('.erro', secao);
  const resultado = $('.resultado', secao);
  const { quantas, como, pergunta } = form.elements;
  const titulo = $('h2', secao);
  const sobre = $('.sobre', secao);
  const casas = () => TIRAGENS[quantas.value].casas;
  const meuBaralho = () => como.value === 'meu';
  let atual = null; // { ids, viradas, pergunta }
  let naTela = null;

  const opcoes = () => {
    const grupos = new Map();
    for (const c of cartas) {
      if (!grupos.has(c.volume)) grupos.set(c.volume, el('optgroup', { label: c.volume }));
      grupos.get(c.volume).append(el('option', { value: c.id }, `${c.titulo}: ${c.yokai}`));
    }
    return [el('option', { value: '' }, 'Escolha a carta'), ...grupos.values()];
  };

  function monta() {
    escolhas.hidden = !meuBaralho();
    if (meuBaralho()) {
      const antes = [...escolhas.querySelectorAll('select')].map((s) => s.value);
      escolhas.replaceChildren(...casas().map((casa, i) => {
        const select = el('select', { id: `casa-${i}` }, ...opcoes());
        select.value = antes[i] ?? '';
        return el('div', { class: 'campo' }, el('label', { for: `casa-${i}` }, casa), select);
      }));
    }
    $('button', form).textContent = meuBaralho() ? 'Ver a leitura' : quantas.value === '1' ? 'Tirar uma carta' : 'Tirar três cartas';
  }
  form.addEventListener('change', (e) => {
    if (e.target.type === 'radio') monta();
    erro.textContent = '';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = casas().length;
    let ids;
    if (meuBaralho()) {
      const selects = [...escolhas.querySelectorAll('select')];
      ids = selects.map((s) => s.value);
      const falta = selects.findIndex((s) => !s.value);
      const repetida = selects.findIndex((s, i) => ids.indexOf(s.value) !== i);
      if (falta >= 0 || repetida >= 0) {
        erro.textContent = falta >= 0 ? `Falta escolher a carta${n > 1 ? `: ${casas()[falta].toLowerCase()}` : ''}.`
          : 'A mesma carta não sai duas vezes. Troque uma delas.';
        selects[falta >= 0 ? falta : repetida].focus();
        return;
      }
    } else {
      ids = embaralha(cartas.length, acaso).slice(0, n).map((i) => cartas[i].id);
    }
    erro.textContent = '';
    atual = { ids, viradas: new Set(meuBaralho() ? ids : []), pergunta: pergunta.value.trim() };
    location.hash = meuBaralho() ? enderecoDaTiragem(ids) : '#tiragem/na-mesa';
  });

  const leitura = (c) => [
    el('strong', null, c.yokai),
    el('p', { class: 'posicao' }, c.titulo),
    el('p', null, c.nota),
    el('p', null, el('a', { href: `#${c.id}` }, 'Ler a história')),
  ];

  function casa(nome, c, t, aoVirar) {
    const virada = t.viradas.has(c.id);
    const texto = el('div', { class: 'leitura', 'aria-live': 'polite' }, ...(virada ? leitura(c) : []));
    const frente = el('span', { class: 'frente' });
    const fala = el('span', { class: 'so-voz' }, `Virar a carta: ${nome.toLowerCase()}`);
    const botao = el('button', {
      type: 'button',
      class: 'virar',
      onclick: () => {
        if (t.viradas.has(c.id)) { location.hash = c.id; return; }
        t.viradas.add(c.id);
        abre();
        texto.replaceChildren(...leitura(c));
        aoVirar();
      },
    }, el('span', null, el('span', { class: 'verso' }, el('img', { src: 'img/verso.svg', alt: '', width: 140, height: 240 })), frente), fala);
    // A face só entra na página quando a carta vira: antes disso, nem a busca do navegador acha.
    const abre = () => {
      frente.replaceChildren(folha(c, 'carta'));
      fala.textContent = `${c.yokai}, ${c.titulo}: ler a história`;
      botao.classList.add('virada');
    };
    if (virada) abre();
    return el('li', { 'data-naipe': c.naipe }, el('h3', null, nome), botao, texto);
  }

  function desenha(t) {
    const nomes = TIRAGENS[t.ids.length].casas;
    const escolhidas = t.ids.map((id) => porId.get(id));
    const guia = el('p', { class: 'guia' });
    const salvar = el('button', { type: 'button', class: 'botao', onclick: () => imagem(t, nomes, escolhidas, salvar) },
      noCelular() ? 'Compartilhar imagem' : 'Salvar imagem');
    const acoes = el('div', { class: 'acoes' }, salvar,
      el('button', { type: 'button', class: 'botao leve', onclick: () => mandaLink('Minha tiragem no Yōkai Tarot', location.href) }, rotuloDoLink()));
    const confere = () => {
      const todas = t.viradas.size === t.ids.length;
      acoes.hidden = !todas;
      guia.hidden = todas;
      // O endereço só ganha o nome das cartas depois de todas viradas, para não estragar a surpresa.
      if (todas && location.hash === '#tiragem/na-mesa') history.replaceState(history.state, '', enderecoDaTiragem(t.ids));
    };
    guia.textContent = t.ids.length === 1 ? 'Toque na carta para virar.' : 'Toque em cada carta para virar.';
    resultado.replaceChildren(guia,
      el('ol', { class: `mesa ${t.ids.length === 1 ? 'uma' : 'tres'}` }, ...escolhidas.map((c, i) => casa(nomes[i], c, t, confere))),
      acoes,
      el('p', { class: 'de-novo' }, el('a', { href: '#tiragem' }, 'Tirar de novo')));
    confere();
  }

  async function imagem(t, nomes, escolhidas, botao) {
    botao.disabled = true;
    try {
      const { desenhaTiragem } = await import('./imagem.js');
      const cor = (c) => getComputedStyle($(`.mesa [data-naipe="${c.naipe}"]`, resultado)).getPropertyValue('--naipe').trim();
      const blob = await desenhaTiragem({ pergunta: t.pergunta, casas: escolhidas.map((c, i) => ({ ...c, casa: nomes[i], cor: cor(c) })) });
      const arquivo = new File([blob], 'tiragem-yokai-tarot.png', { type: 'image/png' });
      if (noCelular() && navigator.canShare?.({ files: [arquivo] })) {
        try {
          await navigator.share({ files: [arquivo] });
          return;
        } catch (e) {
          if (e.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(blob);
      el('a', { href: url, download: arquivo.name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      avisa('Imagem salva nos downloads.');
    } catch {
      avisa('Não deu para montar a imagem agora. Tente de novo.');
    } finally {
      botao.disabled = false;
    }
  }

  monta();

  // Chamada a cada troca de endereço. `ids` vem do link; sem ele, vale o que está na mesa.
  function mostra(ids) {
    const naMesa = location.hash === '#tiragem/na-mesa';
    if (ids && atual?.ids.join() !== ids.join()) atual = { ids, viradas: new Set(ids), pergunta: '' };
    const t = ids || naMesa ? atual : null;
    if (naMesa && !t) history.replaceState(history.state, '', '#tiragem');
    form.hidden = sobre.hidden = Boolean(t);
    resultado.hidden = !t;
    titulo.textContent = t ? t.pergunta || TIRAGENS[t.ids.length].nome : 'Tirar cartas';
    if (t && t !== naTela) desenha(t);
    naTela = t ?? naTela;
    if (!t) erro.textContent = location.hash.length > '#tiragem/'.length ? 'Este link de tiragem está incompleto. Dá para tirar de novo aqui.' : '';
  }
  return mostra;
}
