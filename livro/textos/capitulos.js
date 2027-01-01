// Os capítulos, na ordem do livro. Cada um tem o seu arquivo de textos nesta pasta.
import agua from './agua.js';
import bicho from './bicho.js';
import casa from './casa.js';
import conto from './conto.js';
import deus from './deus.js';
import estrada from './estrada.js';
import fantasma from './fantasma.js';
import montanha from './montanha.js';
import objeto from './objeto.js';

export const CAPITULOS = [
  { id: 'montanha', nome: 'Montanhas e matas', kanji: '山', yokai: montanha },
  { id: 'agua', nome: 'Rios e mar', kanji: '水', yokai: agua },
  { id: 'casa', nome: 'Dentro de casa', kanji: '家', yokai: casa },
  { id: 'estrada', nome: 'Estradas e noite', kanji: '道', yokai: estrada },
  { id: 'objeto', nome: 'Coisas que ganharam vida', kanji: '器', yokai: objeto },
  { id: 'fantasma', nome: 'Fantasmas e fogos', kanji: '霊', yokai: fantasma },
  { id: 'bicho', nome: 'Bichos que enganam', kanji: '獣', yokai: bicho },
  { id: 'deus', nome: 'Deuses', kanji: '神', yokai: deus },
  { id: 'conto', nome: 'Gente de conto', kanji: '話', yokai: conto },
];
