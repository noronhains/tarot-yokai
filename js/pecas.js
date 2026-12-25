// Peças de tela usadas em mais de um lugar.
export const $ = (seletor, onde = document) => onde.querySelector(seletor);

// el('a', { href: '#x', onclick: f }, 'texto', outroNo)
export function el(tag, props, ...filhos) {
  const no = document.createElement(tag);
  for (const [nome, valor] of Object.entries(props ?? {})) {
    if (valor == null || valor === false) continue;
    if (nome.startsWith('on')) no.addEventListener(nome.slice(2), valor);
    else no.setAttribute(nome, valor === true ? '' : valor);
  }
  no.append(...filhos.filter((f) => f != null && f !== false));
  return no;
}

// O nome em japonês, na vertical: quanto mais comprido, menor a letra.
export const letra = (kanji) => (kanji.length <= 3 ? null : kanji.length <= 5 ? 'medio' : 'longo');
export const folha = (c, classe) => el('span', { class: classe ? `folha ${classe}` : 'folha', 'data-naipe': c.naipe },
  el('span', { lang: 'ja', class: letra(c.kanji) }, c.kanji));

// A gravura da carta em outro canto da página; se não houver ou não carregar, o nome em japonês.
export function gravura(c, { classe, tamanho } = {}) {
  const img = $('.figura img', c.no)?.cloneNode();
  if (!img) return folha(c, classe);
  img.alt = '';
  if (tamanho) img.sizes = tamanho;
  img.addEventListener('error', () => img.parentNode.replaceWith(folha(c, classe)));
  return el('span', { class: 'moldura' }, img);
}

let some;
export function avisa(texto) {
  const caixa = $('.aviso');
  caixa.textContent = texto;
  clearTimeout(some);
  some = setTimeout(() => { caixa.textContent = ''; }, 5000);
}

export const noCelular = () => matchMedia('(pointer: coarse)').matches;
export const rotuloDoLink = () => (noCelular() && navigator.share ? 'Compartilhar link' : 'Copiar link');

// No celular abre a lista de aplicativos; no computador copia o endereço.
export async function mandaLink(titulo, url) {
  if (noCelular() && navigator.share) {
    try {
      await navigator.share({ title: titulo, url });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    avisa('Link copiado.');
  } catch {
    avisa('O navegador não deixou copiar. Copie o endereço da barra.');
  }
}
