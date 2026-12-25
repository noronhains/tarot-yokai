// Desenha a tiragem numa imagem para guardar ou mandar: 1080 de largura, entre o quadrado e o 4:5.
const L = 1080;
const MENOR = 1080;
const MAIOR = 1350;
const TINTA = '#2c1810';
const TINTA2 = '#5a4030';
const FOLHA = '#fbf8f1';
const TEXTO = '"EB Garamond", Garamond, Georgia, serif';
const MINCHO = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif';

// Quebra o texto em linhas que cabem na largura.
function linhas(c, texto, largura) {
  const saida = [];
  let linha = '';
  for (const palavra of texto.split(/\s+/)) {
    const tenta = linha ? `${linha} ${palavra}` : palavra;
    if (linha && c.measureText(tenta).width > largura) {
      saida.push(linha);
      linha = palavra;
    } else linha = tenta;
  }
  return linha ? [...saida, linha] : saida;
}

// Escreve centralizado e devolve a altura em que a próxima linha começa.
function escreve(c, texto, { x, y, largura, fonte, cor, passo }) {
  c.font = fonte;
  c.fillStyle = cor;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  for (const l of linhas(c, texto, largura)) {
    c.fillText(l, x, y);
    y += passo;
  }
  return y;
}

const MIUDAS = 'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ';

function vertical(c, texto, x, y, corpo, passo) {
  c.font = `700 ${corpo}px ${MINCHO}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const letras = [...texto];
  letras.forEach((l, i) => {
    const cy = y + (i - (letras.length - 1) / 2) * passo;
    // O traço longo do katakana e o ponto médio mudam de lado quando se escreve de cima para baixo.
    if (l === 'ー') {
      c.save();
      c.translate(x, cy);
      c.rotate(Math.PI / 2);
      c.scale(1, -1);
      c.fillText(l, 0, 0);
      c.restore();
    } else if (MIUDAS.includes(l)) c.fillText(l, x + corpo * 0.1, cy - corpo * 0.12); // kana miúdo encosta em cima, à direita
    else c.fillText(l, x, cy);
  });
}

function carta(c, { kanji, cor }, x, y, l, a) {
  c.fillStyle = FOLHA;
  c.fillRect(x, y, l, a);
  c.strokeStyle = cor;
  c.lineWidth = 5;
  c.strokeRect(x + 2.5, y + 2.5, l - 5, a - 5);
  c.lineWidth = 1.5;
  c.strokeRect(x + 14, y + 14, l - 28, a - 28);
  c.fillStyle = cor;
  const n = [...kanji].length;
  const corpo = Math.min(l * 0.42, (a - 80) / (n * 1.08));
  vertical(c, kanji, x + l / 2, y + a / 2, corpo, corpo * 1.08);
}

export async function desenhaTiragem({ pergunta, casas }) {
  await Promise.all([
    document.fonts.load(`600 40px ${TEXTO}`, 'Yūrei'),
    document.fonts.load(`italic 400 40px ${TEXTO}`, 'Yūrei'),
    document.fonts.load(`400 40px ${TEXTO}`, 'Yūrei'),
    document.fonts.load(`700 40px ${MINCHO}`, `妖怪タロット${casas.map((x) => x.kanji).join('')}`),
  ]);
  const tela = document.createElement('canvas');
  tela.width = L;
  tela.height = MAIOR;
  const c = tela.getContext('2d');
  c.fillStyle = '#f5f0e8';
  c.fillRect(0, 0, L, MAIOR);

  const uma = casas.length === 1;
  let y = 120;
  if (pergunta) {
    y = escreve(c, pergunta, { x: L / 2, y, largura: 880, fonte: `italic 400 52px ${TEXTO}`, cor: TINTA, passo: 60 });
  }
  y = pergunta ? y - 6 : 90;

  const l = uma ? 340 : 268;
  const a = Math.round((l * 12) / 7);
  const vao = 46;
  const x0 = (L - (casas.length * l + (casas.length - 1) * vao)) / 2;
  const fim = Math.max(...casas.map((casa, i) => {
    const x = x0 + i * (l + vao);
    const meio = x + l / 2;
    const larguraDoTexto = uma ? 760 : l + 26;
    let ty = y;
    if (!uma) {
      escreve(c, casa.casa, { x: meio, y: ty + 34, largura: l, fonte: `400 38px ${TEXTO}`, cor: TINTA2, passo: 44 });
      ty += 62;
    }
    carta(c, casa, x, ty, l, a);
    ty += a + (uma ? 74 : 58);
    ty = escreve(c, casa.yokai, { x: meio, y: ty, largura: larguraDoTexto, fonte: `600 ${uma ? 66 : 42}px ${TEXTO}`, cor: TINTA, passo: uma ? 64 : 44 });
    ty = escreve(c, casa.titulo, { x: meio, y: ty - (uma ? 12 : 4), largura: larguraDoTexto, fonte: `400 ${uma ? 40 : 32}px ${TEXTO}`, cor: casa.cor, passo: uma ? 46 : 36 });
    return escreve(c, casa.nota, { x: meio, y: ty + (uma ? 26 : 16), largura: larguraDoTexto, fonte: `400 ${uma ? 42 : 31}px ${TEXTO}`, cor: TINTA, passo: uma ? 52 : 37 });
  }));

  // Corta a sobra de baixo. Mudar a altura limpa a tela, por isso o desenho sai e volta.
  const altura = Math.min(MAIOR, Math.max(MENOR, Math.round(fim) + 130));
  const desenho = c.getImageData(0, 0, L, altura);
  tela.height = altura;
  c.putImageData(desenho, 0, 0);

  c.fillStyle = TINTA2;
  c.fillRect(90, altura - 92, L - 180, 1.5);
  c.textBaseline = 'alphabetic';
  c.font = `700 30px ${MINCHO}`;
  c.textAlign = 'left';
  c.fillText('妖怪タロット', 90, altura - 42);
  c.font = `400 30px ${TEXTO}`;
  c.textAlign = 'right';
  c.fillText('noronhains.github.io/tarot-yokai', L - 90, altura - 42);

  return new Promise((ok, falha) => { tela.toBlob((b) => (b ? ok(b) : falha(new Error('sem imagem'))), 'image/png'); });
}
