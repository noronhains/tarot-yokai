// Roda antes de a página aparecer. Com JavaScript, mostra um pedaço por vez;
// se o app não subir, volta a página inteira, que se lê sem ele.
(function () {
  var raiz = document.documentElement;
  if (!('noModule' in document.createElement('script'))) return;
  raiz.className = location.hash.length > 1 ? 'js abrindo' : 'js';
  function desiste() { if (!window.tarotNoAr) raiz.className = ''; }
  addEventListener('load', desiste);
  setTimeout(function () { raiz.classList.remove('abrindo'); }, 3000);
})();
