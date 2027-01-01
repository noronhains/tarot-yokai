# Livro dos yōkai: plano

> Execução na própria sessão (superpowers:executing-plans), tarefa por tarefa.

**Goal:** um livro de 138 criaturas para folhear em `/livro/`, com marca-página e busca.

**Architecture:** os textos ficam em módulos por capítulo; `ferramentas/livro.mjs` gera `livro/index.html` com tudo escrito. O script da página mostra um `<article>` por vez, vira a página e guarda a fita.

**Tech Stack:** HTML, CSS e módulos JS sem dependência; testes com `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-31-livro-dos-yokai-design.md`

## Global Constraints

- 138 criaturas, 9 capítulos, `id` em minúsculas sem acento; nenhuma menção a carta, naipe ou tarot no texto do livro (só o link de volta ao site).
- Imagens em `livro/img/<id>.webp`, no máximo 1100 px no lado maior; só domínio público ou licença livre.
- Política de segurança da página: sem script nem estilo dentro do HTML, imagens só do próprio site.
- pt-BR; trecho em japonês em `<span lang="ja">`.
- Node 22 ou mais novo.

## Review Focus

1. Rolar o texto na vertical com o dedo um pouco torto não pode virar a página.
2. Virar rápido, várias vezes seguidas, tem de terminar na página certa.
3. Fita guardada de um yōkai que saiu do livro, ou navegador que não guarda nada: o livro abre do mesmo jeito.
4. Busca por "nopperabo", "noppera bo", "nopperabou", 河童 e "guarda-chuva" acha.
5. Texto comprido não pode ser cortado nem ficar atrás da barra do celular.

### Task 1: Regras do livro
**Files:** `livro/js/regras.js`, `testes/livro-regras.test.mjs`
**Produces:** `procura(lista, q)` → itens em ordem (`{id, nome, kanji, traducao, outros, texto}`); `proximaMarca(marca, de, para)` → id; `leMarca(guardado, existe)` → id ou null; `vizinhos(ids, id)` → `{antes, depois}`; `deveVirar(dx, largura, velocidade)` → boolean
- [ ] Testes: linha 3 e 4 do Review Focus; a fita segue só se estava na página de saída ou se não havia fita
- [ ] Falham, implementa, passam, commit

### Task 2: Textos, imagens e gerador
**Files:** `livro/textos/*.js`, `livro/img/*.webp`, `ferramentas/livro.mjs`, `livro/index.html` (gerado), `testes/livro.test.mjs`
**Produces:** cada yōkai `{id, nome, kanji, traducao, outros?, vive, regiao?, desde?, texto: [p...], origem, fontes: [[rotulo, url]...], img?: {arquivo, legenda, alt, url, w, h}}`; `npm run livro`
- [ ] Testes: 138, ids únicos, campos cheios, fonte em todos, imagem existe e tem alt e crédito, sem palavra de tarot, fonte japonesa cobre os ideogramas, o HTML gerado está em dia com os textos
- [ ] Falham, escreve um capítulo por vez, gera, passam, commit

### Task 3: O livro na tela
**Files:** `livro/livro.css`, `livro/js/livro.js`, `livro/js/virada.js`
**Consumes:** Task 1 e o HTML da Task 2
**Produces:** capa com "Continuar", busca, índices; página com virada, barra, fita
- [ ] Roteiro no navegador (computador, celular e movimento reduzido) cobrindo as linhas 1, 2, 3 e 5 do Review Focus
- [ ] Commit

### Task 4: Porta de entrada
**Files:** `index.html`, `img/livro.svg`, `README.md`
- [ ] Uma entrada na página inicial, README, `npm test` inteiro, axe sem erro, PR
