# Yōkai Tarot

As 78 cartas do Yōkai Tarot (Lo Scarabeo, arte de Marga Biazzi, texto de Paolo Bertazzo) em português: quem é cada criatura do folclore japonês, de onde vem a história e o que a carta diz. Tem carta do dia, busca, tiragem, o jogo das cem histórias e um mapa de onde cada uma acontece.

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

## Imagens

As gravuras, pinturas e fotos são de domínio público e vêm direto do Wikimedia Commons; a legenda de cada uma leva ao original. As de `img/desenhos/` são a exceção: não achamos gravura antiga aberta desses yōkai, então são desenhos novos, feitos com inteligência artificial a partir do que a carta conta, e a legenda diz isso. Se aparecer uma antiga, ela toma o lugar. Não são a arte do baralho, que tem direitos autorais. Se uma sair do ar, a carta mostra o nome em japonês no lugar.
