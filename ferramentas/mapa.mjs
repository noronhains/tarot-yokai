// Desenha o mapa dos yōkai: grava js/provincias.js, img/dragao.svg e img/mapa.svg.
// A página não precisa disto para funcionar; só rode (npm run mapa) se mudar o desenho ou uma província.
//
// O estilo é o dos mapas Gyōki: cada província é um saco de arroz encostado no outro, e a posição vale mais que a forma.
// Num deles, o de Kanazawa Bunko, um dragão dá a volta no Japão.
import { writeFileSync } from 'node:fs';
import { HOJE } from '../js/lugares.js';

// id, nome, kanji, latitude, longitude, tamanho. O número é só o suficiente para cada uma cair ao lado das vizinhas.
const PROVINCIAS = `
yamashiro Yamashiro 山城 34.95 135.78 1
yamato Yamato 大和 34.45 135.87 1
kawachi Kawachi 河内 34.58 135.62 .85
izumi Izumi 和泉 34.43 135.42 .85
settsu Settsu 摂津 34.83 135.35 .95
iga Iga 伊賀 34.75 136.13 .85
ise Ise 伊勢 34.65 136.5 1
shima Shima 志摩 34.33 136.82 .8
owari Owari 尾張 35.2 136.9 .9
mikawa Mikawa 三河 34.95 137.35 1
totomi Tōtōmi 遠江 34.85 137.85 1
suruga Suruga 駿河 35.05 138.4 1
izu Izu 伊豆 34.8 138.95 .95
kai Kai 甲斐 35.65 138.55 1
sagami Sagami 相模 35.4 139.25 1
musashi Musashi 武蔵 35.9 139.4 1.2
awa-de-chiba Awa 安房 35 139.9 .82
kazusa Kazusa 上総 35.35 140.2 .95
shimosa Shimōsa 下総 35.85 140.2 1
hitachi Hitachi 常陸 36.4 140.4 1.1
omi Ōmi 近江 35.2 136.1 1.1
mino Mino 美濃 35.6 136.9 1.1
hida Hida 飛騨 36.2 137.25 1
shinano Shinano 信濃 36.2 138 1.3
kozuke Kōzuke 上野 36.5 138.95 1
shimotsuke Shimotsuke 下野 36.7 139.8 1
mutsu Mutsu 陸奥 39 141.2 1.9
dewa Dewa 出羽 39.2 140.2 1.5
wakasa Wakasa 若狭 35.5 135.75 .9
echizen Echizen 越前 35.9 136.3 1
kaga Kaga 加賀 36.35 136.65 .95
noto Noto 能登 37.2 136.95 .95
etchu Etchū 越中 36.65 137.25 1
echigo Echigo 越後 37.4 138.8 1.3
sado Sado 佐渡 38.05 138.4 .95
tanba Tanba 丹波 35.25 135.35 1
tango Tango 丹後 35.65 135.1 .85
tajima Tajima 但馬 35.5 134.75 .95
inaba Inaba 因幡 35.4 134.25 .9
hoki Hōki 伯耆 35.4 133.7 .95
izumo Izumo 出雲 35.3 132.95 1
iwami Iwami 石見 34.85 132.2 1
oki Oki 隠岐 36.2 133.2 .8
harima Harima 播磨 34.95 134.75 1.05
mimasaka Mimasaka 美作 35.1 134 .95
bizen Bizen 備前 34.75 134.1 .9
bitchu Bitchū 備中 34.8 133.6 .9
bingo Bingo 備後 34.65 133.1 .95
aki Aki 安芸 34.5 132.6 1
suo Suō 周防 34.15 131.9 .95
nagato Nagato 長門 34.2 131.2 .95
kii Kii 紀伊 33.95 135.6 1.2
awaji Awaji 淡路 34.4 134.8 .8
awa Awa 阿波 33.95 134.4 1
sanuki Sanuki 讃岐 34.25 134 .95
iyo Iyo 伊予 33.7 132.8 1.1
tosa Tosa 土佐 33.45 133.4 1.1
chikuzen Chikuzen 筑前 33.6 130.6 .95
chikugo Chikugo 筑後 33.25 130.6 .85
buzen Buzen 豊前 33.65 131.1 .95
bungo Bungo 豊後 33.1 131.5 1
hizen Hizen 肥前 33.1 129.9 1.1
higo Higo 肥後 32.7 130.8 1.1
hyuga Hyūga 日向 32.2 131.3 1.1
osumi Ōsumi 大隅 31.4 130.95 1
satsuma Satsuma 薩摩 31.7 130.35 1
iki Iki 壱岐 33.8 129.7 .7
tsushima Tsushima 対馬 34.4 129.3 .8
ryukyu Ryūkyū 琉球 29.2 129.2 1
`.trim().split('\n').map((linha) => {
  const [id, nome, kanji, lat, lon, tamanho] = linha.split(' ');
  return { id, nome, kanji, lat: +lat, lon: +lon, r: tamanho * 40, ilha: 'honshu' };
});
const por = new Map(PROVINCIAS.map((p) => [p.id, p]));

const ILHAS = {
  shikoku: 'sanuki awa iyo tosa',
  kyushu: 'chikuzen chikugo buzen bungo hizen higo hyuga osumi satsuma',
  awaji: 'awaji', sado: 'sado', oki: 'oki', iki: 'iki', tsushima: 'tsushima', ryukyu: 'ryukyu',
};
for (const [ilha, ids] of Object.entries(ILHAS)) for (const id of ids.split(' ')) por.get(id).ilha = ilha;

// A primeira de cada linha faz divisa com as outras.
const DIVISAS = `
mutsu dewa shimotsuke hitachi echigo
dewa echigo
echigo kozuke shinano etchu
hitachi shimotsuke shimosa
shimotsuke kozuke shimosa musashi
kozuke shinano musashi
shimosa kazusa musashi
kazusa awa-de-chiba
musashi sagami kai shinano
sagami kai suruga izu
izu suruga
kai suruga shinano
suruga totomi shinano
totomi mikawa shinano
mikawa owari shinano mino
owari mino ise
mino hida shinano omi echizen
hida shinano etchu kaga echizen
shinano etchu
etchu kaga noto
noto kaga
kaga echizen
echizen omi wakasa
wakasa omi tanba tango
omi ise iga yamashiro
ise iga yamato shima kii
iga yamashiro yamato
yamashiro yamato kawachi settsu tanba
yamato kii kawachi
kawachi settsu izumi
izumi kii settsu
settsu tanba harima
tanba tango tajima harima
tango tajima
tajima harima inaba
harima inaba mimasaka bizen
inaba mimasaka hoki
mimasaka hoki bitchu bizen
bizen bitchu
bitchu hoki bingo
hoki bingo izumo
bingo izumo aki iwami
izumo iwami
iwami aki nagato suo
aki suo
suo nagato
sanuki awa iyo
awa tosa iyo
iyo tosa
chikuzen chikugo buzen hizen bungo
buzen bungo
chikugo hizen higo bungo
bungo higo hyuga
higo hyuga satsuma osumi
hyuga osumi
osumi satsuma`;
// Por mar: ficam perto, mas com água no meio.
const TRAVESSIAS = `
awaji harima awa settsu
sado echigo noto
oki izumo hoki
iki hizen chikuzen
tsushima iki nagato
nagato buzen chikuzen
sanuki bizen bitchu
iyo aki suo bungo
awa kii
ryukyu satsuma osumi`;
const pares = [[DIVISAS, 0.98], [TRAVESSIAS, 1.05]].flatMap(([texto, folga]) => texto.trim().split('\n').flatMap((linha) => {
  const [a, ...outras] = linha.split(' ');
  return outras.map((b) => [por.get(a), por.get(b), folga]);
}));

// 1. Acomoda os sacos: vira o arquipélago para ficar em pé, puxa as vizinhas e afasta quem se sobrepõe.

const GIRO = 58 * Math.PI / 180;
const MAR = 26;
for (const p of PROVINCIAS) {
  const [x, y] = [(p.lon - 136) * 0.814, p.lat - 35.5];
  p.mapa = [x * Math.cos(GIRO) - y * Math.sin(GIRO), -(x * Math.sin(GIRO) + y * Math.cos(GIRO))];
  [p.x, p.y] = p.mapa.map((v) => v * 110);
}
const distancia = (a, b) => a.r + b.r + (a.ilha === b.ilha ? 0 : MAR);
for (let volta = 0; volta < 6000; volta++) {
  const forca = volta < 5000 ? 0.06 : 0.02;
  for (const [a, b, folga] of pares) {
    const [vx, vy] = [b.mapa[0] - a.mapa[0], b.mapa[1] - a.mapa[1]];
    const quer = distancia(a, b) * folga / Math.hypot(vx, vy);
    const [fx, fy] = [(vx * quer - (b.x - a.x)) * forca / 2, (vy * quer - (b.y - a.y)) * forca / 2];
    a.x -= fx; a.y -= fy; b.x += fx; b.y += fy;
  }
  for (let m = 0; m < PROVINCIAS.length; m++) {
    for (let n = m + 1; n < PROVINCIAS.length; n++) {
      const [a, b] = [PROVINCIAS[m], PROVINCIAS[n]];
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const d = Math.hypot(dx, dy) || 1;
      const falta = (distancia(a, b) * 0.97 - d) / d * 0.2;
      if (falta > 0) { a.x -= dx * falta; a.y -= dy * falta; b.x += dx * falta; b.y += dy * falta; }
    }
  }
}

// 2. Cada saco é um disco cortado pelas divisas. A forma sai menor que o disco: o traço grosso e redondo completa e arredonda os cantos.

const CANTO = 13;
const corta = (forma, nx, ny, limite) => forma.flatMap((a, i) => {
  const b = forma[(i + 1) % forma.length];
  const [da, db] = [a[0] * nx + a[1] * ny - limite, b[0] * nx + b[1] * ny - limite];
  const cruza = da * db < 0 ? [[a[0] + (b[0] - a[0]) * da / (da - db), a[1] + (b[1] - a[1]) * da / (da - db)]] : [];
  return da <= 0 ? [a, ...cruza] : cruza;
});
for (const p of PROVINCIAS) {
  const raio = p.r * 1.16 - CANTO;
  p.forma = Array.from({ length: 26 }, (_, i) => [p.x + raio * Math.cos(i * Math.PI / 13), p.y + raio * Math.sin(i * Math.PI / 13)]);
  for (const q of PROVINCIAS) {
    const [dx, dy] = [q.x - p.x, q.y - p.y];
    const d = Math.hypot(dx, dy);
    if (q === p || d > 260) continue;
    const ate = (d * d + p.r ** 2 - q.r ** 2) / (2 * d) - CANTO - (p.ilha === q.ilha ? 1.5 : MAR / 2);
    p.forma = corta(p.forma, dx / d, dy / d, (p.x * dx + p.y * dy) / d + ate);
  }
  p.meio = [0, 1].map((k) => p.forma.reduce((soma, v) => soma + v[k], 0) / p.forma.length);
}

// 3. O caminho do dragão: a linha que fica sempre à mesma distância da terra, sem entrar nas baías.

const MEIO_CORPO = 21;
const LONGE = 36 + MEIO_CORPO;
const BAIA = 120;
const PASSO = 6;
const [gx, gy] = [0, 1].map((k) => { const v = PROVINCIAS.map((p) => (k ? p.y : p.x)); return [Math.min(...v) - 220, Math.ceil((Math.max(...v) - Math.min(...v) + 440) / PASSO)]; });
const ponto = (i, j) => [gx[0] + i * PASSO, gy[0] + j * PASSO];
const terra = (x, y) => Math.min(...PROVINCIAS.map((p) => Math.hypot(x - p.x, y - p.y) - p.r * 1.02));
const grade = Array.from({ length: gy[1] }, (_, j) => Array.from({ length: gx[1] }, (_, i) => terra(...ponto(i, j))));
const praia = grade.flatMap((linha, j) => linha.flatMap((v, i) => (v > BAIA && v < BAIA + PASSO * 1.5 ? [ponto(i, j)] : [])));
const largo = grade.map((linha, j) => linha.map((v, i) => {
  if (v > BAIA) return v;
  const [x, y] = ponto(i, j);
  return BAIA - Math.min(...praia.map(([a, b]) => Math.hypot(a - x, b - y)));
}));
const trechos = [];
for (let j = 0; j < gy[1] - 1; j++) {
  for (let i = 0; i < gx[1] - 1; i++) {
    const cantos = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    const cruza = cantos.flatMap(([a, b], k) => {
      const [c, d] = cantos[(k + 1) % 4];
      const [va, vb] = [largo[b][a], largo[d][c]];
      if ((va < LONGE) === (vb < LONGE)) return [];
      const t = (LONGE - va) / (vb - va);
      const [p, q] = [ponto(a, b), ponto(c, d)];
      return [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]];
    });
    if (cruza.length === 2) trechos.push(cruza);
  }
}
const perto = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;
let volta = [...trechos.pop()];
for (;;) {
  const i = trechos.findIndex((t) => perto(t[0], volta.at(-1)) || perto(t[1], volta.at(-1)));
  if (i < 0) break;
  const [t] = trechos.splice(i, 1);
  volta.push(perto(t[0], volta.at(-1)) ? t[1] : t[0]);
}

const passos = (linha) => linha.slice(1).map((p, i) => Math.hypot(p[0] - linha[i][0], p[1] - linha[i][1]));
const reparte = (linha, n) => {
  const ds = passos(linha);
  const total = ds.reduce((a, b) => a + b, 0);
  let [i, andado] = [0, 0];
  return Array.from({ length: n }, (_, k) => {
    const alvo = total * k / (n - 1);
    while (i < ds.length - 1 && andado + ds[i] < alvo) andado += ds[i++];
    const t = Math.min(1, (alvo - andado) / (ds[i] || 1));
    return [linha[i][0] + (linha[i + 1][0] - linha[i][0]) * t, linha[i][1] + (linha[i + 1][1] - linha[i][1]) * t];
  });
};
volta = reparte([...volta, volta[0]], 701).slice(0, -1);
for (let v = 0; v < 260; v++) {
  volta = volta.map((p, i) => {
    const [a, b] = [volta.at(i - 1), volta[(i + 1) % volta.length]];
    return [(p[0] + (a[0] + b[0]) / 2) / 2, (p[1] + (a[1] + b[1]) / 2) / 2];
  });
}
// Sai da cabeça, em Hitachi, sobe por Mutsu, desce pelo mar do Japão e volta pelo Pacífico até o rabo, em Shimōsa.
const area = volta.reduce((s, p, i) => { const q = volta[(i + 1) % volta.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
if (area > 0) volta.reverse();
const { x: hx, y: hy } = por.get('hitachi');
const maisPerto = volta.reduce((m, p, i) => (Math.hypot(p[0] - hx, p[1] - hy) < Math.hypot(volta[m][0] - hx, volta[m][1] - hy) ? i : m), 0);
const VAO = 38; // de 700 pontos: o espaço entre o pescoço e a ponta do rabo
const corpo = reparte([...volta.slice(maisPerto), ...volta.slice(0, maisPerto)].slice(0, -VAO), 1200);

// 4. O dragão

const comprimento = passos(corpo).reduce((a, b) => a + b, 0);
const rumo = (i) => {
  const [a, b] = [corpo[Math.max(0, i - 3)], corpo[Math.min(corpo.length - 1, i + 3)]];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
// Quanto do corpo inteiro sobra ali: o rabo afina no último quinto.
const grossura = (s) => (s < comprimento * 0.8 ? 1 : Math.max(0.12, Math.max(0, Math.cos((s / comprimento - 0.8) * 2.5 * Math.PI)) ** 0.9));
// Ponto do corpo: s = distância desde a cabeça; v = de -1 (barriga, para a terra) a 1 (costas, para o mar).
const noCorpo = (s, v, mais = 0) => {
  const i = Math.max(0, Math.min(corpo.length - 1, s / comprimento * (corpo.length - 1)));
  const k = Math.min(corpo.length - 2, Math.floor(i));
  const [dx, dy] = rumo(Math.round(i));
  const w = v * MEIO_CORPO * grossura(s) + mais;
  return [corpo[k][0] + (corpo[k + 1][0] - corpo[k][0]) * (i - k) - dy * w, corpo[k][1] + (corpo[k + 1][1] - corpo[k][1]) * (i - k) + dx * w];
};

const n1 = (v) => {
  // Um NaN no meio do caminho não dá erro: o navegador para de desenhar ali e pinta o que já tinha.
  if (!Number.isFinite(v)) throw new Error('coordenada inválida no desenho');
  return String(Math.round(v * 10) / 10);
};
let origem = [0, 0];
const xy = ([x, y]) => `${n1(x - origem[0])} ${n1(y - origem[1])}`;
const LARGURA = Array.from({ length: 191 }, (_, i) => comprimento * i / 190);
const faixa = (de, ate) => `M${[...LARGURA.map((s) => noCorpo(s, de)), ...LARGURA.toReversed().map((s) => noCorpo(s, ate))].map(xy).join('L')}Z`;
const BARRIGA = -0.42;

const gomos = () => {
  let d = '';
  for (let s = 16; s < comprimento * 0.95; s += 15) d += `M${xy(noCorpo(s, BARRIGA))}Q${xy(noCorpo(s + 6, -0.7))} ${xy(noCorpo(s, -1))}`;
  return d;
};
const escamas = () => {
  let d = '';
  for (let s = 12, par = false; s < comprimento * 0.985; s += 11, par = !par) {
    // Onde o corpo afina, cabem menos fileiras.
    const [fileiras, meia] = grossura(s) > 0.6 ? [par ? [-0.19, 0.28, 0.75] : [0.045, 0.515], 0.235] : [par ? [-0.07, 0.65] : [0.29], 0.35];
    for (const v of fileiras) d += `M${xy(noCorpo(s, v - meia))}Q${xy(noCorpo(s + 19, v))} ${xy(noCorpo(s, v + meia))}`;
  }
  return d;
};
const crista = () => {
  let d = '';
  for (let s = 26; s < comprimento * 0.97; s += 40) {
    const alto = 6 + 10 * grossura(s);
    d += `M${xy(noCorpo(s, 1))}Q${xy(noCorpo(s + 16, 1, alto * 0.5))} ${xy(noCorpo(s + 33, 1, alto))}Q${xy(noCorpo(s + 30, 1, alto * 0.3))} ${xy(noCorpo(s + 40, 1))}`;
  }
  return d;
};
// Põe um desenho na ponta do corpo: x positivo segue em frente, y negativo é o lado das costas.
const naPonta = (i, frente) => {
  const [dx, dy] = rumo(i).map((v) => v * frente);
  return `matrix(${[dx, dy, -dy * frente * -1, dx * frente * -1, corpo.at(i)[0] - origem[0], corpo.at(i)[1] - origem[1]].map((v) => Math.round(v * 1000) / 1000).join(' ')})`;
};

const CABECA = `
<path class="crista" d="M-4 12C-24 6-40 18-70 10C-52 30-26 32-2 24ZM-6-2C-30-10-48 0-78-12C-60 8-32 14-4 10ZM0-14C-22-26-44-20-70-36C-56-12-28-4 0-4Z"/>
<path d="M6-26C-2-46-26-56-60-52C-66-50-66-46-60-46C-36-46-20-38-10-22ZM24-30C22-54 2-74-30-80C-36-81-37-77-31-75C-10-66 6-50 9-27Z"/>
<path d="M-10-21C4-32 18-38 32-32C40-28 46-22 56-23C62-31 74-34 84-30C96-25 98-12 92-4C88 1 80 1 74-2C62-6 50-5 42 0C36 4 32 9 24 10C34 17 48 19 60 15C70 12 82 16 80 25C76 37 54 38 36 33C20 29 6 26-10 21Z"/>
<path class="crista" d="M50 35C52 48 42 58 26 64C34 52 34 43 32 32ZM30 31C28 42 20 48 8 52C15 43 16 36 14 27Z"/>
<path class="lingua" d="M30 11C46 13 54 4 68 7C80 10 84 0 100 6"/>
<path class="dente" d="M84 0L80 13L72-3ZM64-6L60 4L54-6ZM70 14L66 3L59 16Z"/>
<path class="traco" d="M90-14C112-34 122-4 150-22M88-2C108 12 112 34 142 26M76-20C80-27 90-24 86-16M8-12C16-2 16 12 8 24M44-16C48-13 54-12 58-14"/>
<path class="olho" d="M20-14C26-24 38-23 44-14C36-8 27-8 20-14Z"/><circle class="tinta" cx="34" cy="-15.500" r="4"/>
<path class="sobrancelha" d="M12-20C20-31 36-32 48-21"/>`;

const RABO = '<path class="crista" d="M-6-3C6-16 22-22 44-20C34-14 30-10 28-6C40-8 52-4 62 6C46 4 36 6 28 8C32 14 32 20 28 30C20 18 8 10-6 3Z"/>';

const cruas = [...PROVINCIAS.flatMap((p) => p.forma), ...corpo];
const [x0, x1] = [Math.min(...cruas.map((v) => v[0])) - 46, Math.max(...cruas.map((v) => v[0])) + 52];
const [y0, y1] = [Math.min(...cruas.map((v) => v[1])) - 46, Math.max(...cruas.map((v) => v[1])) + 46];
origem = [x0, y0];
const TAMANHO = [Math.round(x1 - x0), Math.round(y1 - y0)];

const ESTILO = 'path,circle{fill:#cfd8d6;stroke:#1f4260;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.crista{fill:#8fa5ad}.barriga{fill:#f1e9d8;stroke-width:1.4}.miudo{fill:none;stroke-width:1.3}.traco{fill:none;stroke-width:2.2}.lingua{fill:none;stroke:#b5301b;stroke-width:4.5}.dente,.olho{fill:#fbf8f1;stroke-width:1.6}.tinta{fill:#1f4260;stroke:none}.sobrancelha{fill:none;stroke-width:4.5}';
const dragao = (miudos) => `<path class="crista" d="${crista()}"/>
<g transform="${naPonta(-1, 1)}">${RABO}</g>
<path d="${faixa(1, -1)}"/>
<path class="barriga" d="${faixa(BARRIGA, -1)}"/>
${miudos ? `<path class="miudo" d="${gomos()}${escamas()}"/>\n` : ''}<g transform="${naPonta(0, -1)}">${CABECA}</g>`;
const svg = (quadro, estilo, dentro) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${quadro}">\n<style>${estilo}</style>\n${dentro}\n</svg>\n`;

const arquivo = (nome) => new URL(`../${nome}`, import.meta.url);
const forma = (p) => `M${p.forma.map(([x, y]) => `${Math.round(x - x0)} ${Math.round(y - y0)}`).join('L')}Z`;
writeFileSync(arquivo('img/dragao.svg'), svg(`0 0 ${TAMANHO.join(' ')}`, ESTILO, dragao(true)));
// A miniatura da página inicial: a cabeça do dragão e o norte do mapa, sem os detalhes que não apareceriam.
writeFileSync(arquivo('img/mapa.svg'), svg(`${TAMANHO[0] - 500} 0 500 367`, `${ESTILO}.saco{fill:#fbf8f1;stroke:#2c1810;stroke-width:32}.saco+.saco{stroke:#fbf8f1;stroke-width:21}.saco.cheio{fill:#e3c176;stroke:#e3c176}`,
  `${PROVINCIAS.filter((p) => p.meio[1] - y0 < 420).map((p) => `<path class="saco" d="${forma(p)}"/><path class="saco${HOJE[p.id] ? ' cheio' : ''}" d="${forma(p)}"/>`).join('\n')}
${dragao(false)}`));
writeFileSync(arquivo('js/provincias.js'), `// Gerado por ferramentas/mapa.mjs: mude lá e rode npm run mapa.
export const TAMANHO = [${TAMANHO.join(', ')}];
export const PROVINCIAS = [
${PROVINCIAS.map((p) => `  { id: '${p.id}', nome: '${p.nome}', kanji: '${p.kanji}', x: ${Math.round(p.meio[0] - x0)}, y: ${Math.round(p.meio[1] - y0)}, forma: '${forma(p)}' },`).join('\n')}
];
`);
console.log(`mapa ${TAMANHO.join(' × ')}, dragão de ${Math.round(comprimento)}, ${PROVINCIAS.length} províncias`);
