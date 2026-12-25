// Onde cada história acontece. Só entra lugar que está escrito na carta, com fonte no fim dela: o teste confere.

// Do norte para o sul, com o nome de hoje. A lista embaixo do mapa segue esta ordem.
export const REGIOES = [
  ['Tōhoku', {
    mutsu: 'Aomori, Iwate, Miyagi e Fukushima',
    dewa: 'Akita e Yamagata',
  }],
  ['Kantō', {
    hitachi: 'Ibaraki',
    shimosa: 'o norte de Chiba',
    musashi: 'Tóquio, Saitama e um pedaço de Kanagawa',
    sagami: 'Kanagawa',
  }],
  ['Chūbu', {
    sado: 'uma ilha de Niigata',
    echigo: 'Niigata',
    noto: 'o norte de Ishikawa',
    etchu: 'Toyama',
    hida: 'o norte de Gifu',
    shinano: 'Nagano',
    kai: 'Yamanashi',
    izu: 'uma península de Shizuoka e as ilhas de Tóquio',
    suruga: 'o centro de Shizuoka',
    totomi: 'o oeste de Shizuoka',
    mikawa: 'o leste de Aichi',
    echizen: 'o norte de Fukui',
    wakasa: 'o sul de Fukui',
  }],
  ['Kansai', {
    omi: 'Shiga',
    yamashiro: 'a cidade de Kyoto e arredores',
    ise: 'Mie',
    yamato: 'Nara',
    settsu: 'Osaka e Kobe',
    izumi: 'o sul de Osaka',
    kii: 'Wakayama e o sul de Mie',
  }],
  ['Chūgoku', {
    izumo: 'o leste de Shimane',
    iwami: 'o oeste de Shimane',
    aki: 'o oeste de Hiroshima',
  }],
  ['Shikoku', {
    awa: 'Tokushima',
    iyo: 'Ehime',
    tosa: 'Kōchi',
  }],
  ['Kyushu', {
    buzen: 'o leste de Fukuoka e o norte de Ōita',
    hizen: 'Saga e Nagasaki',
    higo: 'Kumamoto',
    satsuma: 'o oeste de Kagoshima',
    osumi: 'o leste de Kagoshima',
  }],
  ['Okinawa', {
    ryukyu: 'Okinawa, na época um reino à parte',
  }],
];

// carta: { província: o que se conta lá }
export const LUGARES = {
  'o-mago': { mutsu: 'virou gente e cantou, em 627', sado: 'Danzaburō, o tanuki da ilha', awa: 'Kinchō, em Tokushima' },
  'a-sacerdotisa': { echigo: 'a notícia mais antiga', musashi: 'Ōme, de onde veio a versão de Hearn' },
  'a-imperatriz': { suruga: 'Monte Fuji' },
  'o-hierofante': { hizen: 'a revolta de gato de Nabeshima', mikawa: 'a revolta de gato de Okazaki' },
  'o-carro': { omi: 'Kōka', yamashiro: 'Kyoto, na versão cruel' },
  'a-forca': { sagami: 'Monte Ashigara' },
  'o-eremita': { yamashiro: 'Monte Kurama' },
  'a-roda': { izu: 'Aogashima, nas ilhas Izu' },
  'a-justica': { yamashiro: 'santuário Fushimi Inari' },
  'o-enforcado': { izu: 'cachoeira Jōren', mutsu: 'Kashikobuchi, em Sendai' },
  'a-morte': { izumo: 'monte Hiba, onde foi enterrada' },
  'a-temperanca': { wakasa: 'Obama, templo Kūin-ji', omi: 'pescada num rio, em 619', settsu: 'pescada num canal, em 619' },
  'a-torre': { dewa: 'monte Chōkai' },
  'o-sol': { ise: 'santuário de Ise' },
  'o-julgamento': { kii: 'templo Dōjō-ji' },
  'o-mundo': { hitachi: 'santuário de Kashima', shimosa: 'santuário de Katori' },
  'as-de-copas': { higo: 'no mar, em 1846' },
  '3-de-copas': { etchu: 'baía de Toyama, em 1805' },
  '4-de-copas': { noto: 'de moça ou de criança, à noite', iyo: 'Uwajima, a última viva, em 1975' },
  '5-de-copas': { satsuma: 'Kagoshima e Satsumasendai', higo: 'ensinou a fazer unguento' },
  '7-de-copas': { ise: 'mar de Kuwana' },
  '9-de-copas': { dewa: 'rio Omono' },
  '10-de-copas': { aki: 'rio Enkō, em Hiroshima' },
  'valete-de-copas': { iwami: 'na costa' },
  'cavaleiro-de-copas': { sado: 'lago Kamo' },
  'rainha-de-copas': { buzen: 'rios de Fukuoka e Ōita', tosa: 'rios de Kōchi' },
  '2-de-ouros': { totomi: 'Akiha, em Hamamatsu' },
  '3-de-ouros': { kii: 'Kumano e monte Hatenashi' },
  '4-de-ouros': { shinano: 'templo Kōzen-ji' },
  '5-de-ouros': { musashi: 'santuário Ushi-Tenjin', settsu: 'Osaka' },
  '6-de-ouros': { izumi: 'templo Shōrin-ji, em Sakai', kai: 'na versão do livro de 1841' },
  '7-de-ouros': { noto: 'no ritual Aenokoto', satsuma: 'em estátua de pedra' },
  '8-de-ouros': { yamashiro: 'santuário Kitano' },
  '9-de-ouros': { shimosa: 'a madrasta do livro de 1841' },
  '10-de-ouros': { sagami: 'Kamakura, santuário Wakamiya Hachiman' },
  'valete-de-ouros': { echizen: 'num livro de 1677' },
  'cavaleiro-de-ouros': { yamato: 'Yoshino' },
  'rainha-de-ouros': { osumi: 'ilha de Yakushima' },
  'rei-de-ouros': { yamato: 'monte Obagamine' },
  'as-de-paus': { omi: 'Moriyama e monte Hiei' },
  '3-de-paus': { yamashiro: 'Toribeyama, em Kyoto' },
  '4-de-paus': { musashi: 'Ōji, na noite de Ano-Novo' },
  '5-de-paus': { ryukyu: 'nas árvores gajumaru' },
  '6-de-paus': { awa: 'em Tokushima, nas noites marcadas', musashi: 'Hachiōji, com uma princesa a cavalo' },
  '9-de-paus': { omi: 'Ōtsu' },
  '10-de-paus': { kai: 'Kamikuishiki' },
  'valete-de-paus': { iyo: 'nos bosques de bambu' },
  'rainha-de-paus': { yamato: 'Nara, em 1233', musashi: 'Asakusa, em 1769' },
  'rei-de-paus': { yamashiro: 'templo Mibu-dera' },
  'as-de-espadas': { hizen: 'ilhas Gotō' },
  '5-de-espadas': { kii: 'montanhas de Kumano' },
  '6-de-espadas': { musashi: 'templo Zenshō-an' },
  '7-de-espadas': { hida: 'o trio que corta e cura' },
  '9-de-espadas': { kii: 'serra entre Mie e Wakayama' },
  'cavaleiro-de-espadas': { mutsu: 'Tōno, em Iwate' },
  'rei-de-espadas': { yamashiro: 'templo Kennin-ji' },
};

export const HOJE = Object.assign({}, ...REGIOES.map(([, provincias]) => provincias));

// Quem mora em cada província, na ordem do baralho: { omi: [['o-carro', 'Kōka'], …] }
export const MORADORES = Object.fromEntries(Object.keys(HOJE).map((p) => [p,
  Object.entries(LUGARES).filter(([, onde]) => onde[p]).map(([id, onde]) => [id, onde[p]])]));

// #mapa/omi abre o mapa com a província já marcada.
export const enderecoNoMapa = (provincia) => `#mapa/${provincia}`;
export const leMapa = (hash) => {
  const provincia = /^#mapa\/([a-z]+)$/.exec(hash)?.[1];
  return provincia && Object.hasOwn(HOJE, provincia) ? provincia : null;
};
