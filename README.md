# Yōkai Tarot

As 78 cartas do Yōkai Tarot (Lo Scarabeo, arte de Marga Biazzi, texto de Paolo Bertazzo) em português: quem é cada criatura do folclore japonês, de onde vem a história e o que a carta diz. Tem carta do dia, busca, tiragem, o jogo das cem histórias e um mapa de onde cada uma acontece.

No mesmo endereço mora o **Livro dos yōkai** (`/livro/`), uma enciclopédia para folhear com 138 criaturas, à parte do baralho.

No ar em https://noronhains.github.io/tarot-yokai/

## Rodar

Não tem instalação nem build. Os scripts são módulos, então a página precisa de um servidor (abrir o arquivo direto não funciona):

```
python -m http.server 8000
npm test
```

O teste usa só o Node 22 ou mais novo.

## Onde fica cada coisa

| Arquivo | O que faz |
| --- | --- |
| `index.html` | O texto inteiro. Cada carta é um `<article>`; sem JavaScript, a página toda se lê de cima a baixo |
| `css/estilo.css` | O visual. As cores e a trama de cada naipe estão no começo |
| `js/inicio.js` | Roda antes de a página aparecer e devolve a página inteira se o resto não carregar |
| `js/app.js` | Mostra um pedaço por vez pelo endereço (`#copas`, `#o-louco`, `#tiragem`), busca, carta do dia |
| `js/tiragem.js` | Tirar cartas |
| `js/lanternas.js` | As cem histórias: a lanterna no fim de cada carta e a sala com as 78. O que já foi lido fica só no aparelho |
| `js/mapa.js` | A tela do mapa e o “No mapa” no fim da carta |
| `js/lugares.js` | Em que província cada história acontece |
| `js/provincias.js`, `img/dragao.svg`, `img/mapa.svg` | O desenho do mapa. São gerados: mude `ferramentas/mapa.mjs` e rode `npm run mapa` |
| `js/imagem.js` | Desenha a imagem da tiragem |
| `js/cartas.js` | Embaralhar, carta do dia, busca, endereço da tiragem e próxima lanterna, sem tocar na página |
| `testes/` | Confere as regras acima e o HTML: 78 cartas, fontes, links, imagens, ideogramas, lugares |

## Mudar um texto

Edite o `<article>` da carta no `index.html`. Todo trecho em japonês vai dentro de `<span lang="ja">`. A página baixa só os ideogramas que usa: se entrar um novo, `npm test` diz qual falta acrescentar no `text=` da fonte Shippori Mincho.

Fato novo em “De onde vem” precisa de fonte no fim da carta.

## Pôr uma história no mapa

Uma linha em `LUGARES`, no `js/lugares.js`: a carta, a província e o que se conta lá. O lugar precisa estar escrito no texto da carta, com fonte; `npm test` acusa nome ou data que só apareça no mapa. História sem lugar certo fica na lista “Sem lugar no mapa”.

## O livro dos yōkai

Fica todo em `livro/` e não fala de tarot. O `livro/index.html` é gerado: não o edite.

| Arquivo | O que faz |
| --- | --- |
| `livro/textos/*.js` | Os textos, um arquivo por capítulo. A ordem do arquivo é a ordem das páginas |
| `livro/textos/imagens.js`, `livro/img/` | As imagens, guardadas aqui, com legenda, descrição e o nome do original no Commons. Sem `original`, é ilustração feita para o livro, e a legenda diz |
| `livro/textos/leituras.js` | Como se lê cada nome, em kana |
| `livro/modelo.html` | A capa, o índice e a barra |
| `ferramentas/livro.mjs` | Junta tudo no `livro/index.html` e no `livro/yokai.json`, o mesmo livro em dados, que o deshia lê (`npm run livro`) |
| `livro/js/livro.js` | Abre, folheia, procura e cuida da fita |
| `livro/js/virada.js` | O movimento da folha, com o dedo ou pelos botões |
| `livro/js/regras.js` | A busca e as regras da fita, sem tocar na página |

Para pôr uma criatura: escreva no arquivo do capítulo, com pelo menos uma fonte (`'ja:天狗'` é a página 天狗 da Wikipédia japonesa), ponha a leitura em `leituras.js` e a imagem em `imagens.js`, rode `npm run livro` e `npm test`. O teste cobra a imagem; sem ela, a página mostraria o nome em japonês no lugar.

A fita marca onde você parou e fica só no aparelho. Ela acompanha quem folheia a partir da página marcada; quem chega pela busca ou pelo índice não a tira do lugar.

## Imagens

As gravuras, pinturas e fotos são de domínio público e vêm direto do Wikimedia Commons; a legenda de cada uma leva ao original. Não são a arte do baralho, que tem direitos autorais. Se uma sair do ar, a carta mostra o nome em japonês no lugar.
