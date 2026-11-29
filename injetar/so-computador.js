// Bloqueio para celular/tablet, injetado pelo workflow no index.html de jogos que
// precisam de teclado (hoje: 5 Dias para Sair). Não fica no repositório do jogo.
//
// Roda como script clássico no <head>, antes do módulo do jogo. Em aparelho de toque
// esconde o canvas e cobre a tela com o aviso; o botão "continuar" libera na sessão
// (para tablet com teclado conectado).
(function () {
  var CHAVE = 'playlab:so-computador:liberado';

  var toque = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (!toque) return;
  try { if (sessionStorage.getItem(CHAVE) === '1') return; } catch (e) { /* sem storage: segue bloqueando */ }

  var raiz = document.documentElement;
  raiz.classList.add('so-pc');

  var css = document.createElement('style');
  css.textContent =
    'html.so-pc canvas{visibility:hidden}' +
    '#so-pc{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;' +
    'padding:24px 16px;background:#141312;color:#f2eee9;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
    'text-align:center;overflow:auto}' +
    '#so-pc .caixa{max-width:420px}' +
    '#so-pc .icone{font-size:56px;line-height:1;margin-bottom:12px}' +
    '#so-pc h1{margin:0 0 8px;font-size:24px}' +
    '#so-pc p{margin:0 0 20px;color:#a39b92}' +
    '#so-pc .acoes{display:flex;flex-direction:column;gap:10px}' +
    '#so-pc a,#so-pc button{font:inherit;font-weight:600;padding:12px 16px;border-radius:10px;cursor:pointer;text-decoration:none}' +
    '#so-pc .principal{background:#ff7a5c;color:#141312;border:0}' +
    '#so-pc .secundario{background:transparent;color:#f2eee9;border:1px solid #34302c}' +
    '#so-pc .discreto{background:none;border:0;color:#a39b92;font-weight:400;text-decoration:underline;padding:8px}';
  document.head.appendChild(css);

  function montar() {
    var tela = document.createElement('div');
    tela.id = 'so-pc';
    tela.setAttribute('role', 'alertdialog');
    tela.setAttribute('aria-labelledby', 'so-pc-titulo');
    tela.innerHTML =
      '<div class="caixa">' +
        '<div class="icone" aria-hidden="true">💻</div>' +
        '<h1 id="so-pc-titulo">Este jogo é para computador</h1>' +
        '<p>' + document.title + ' usa teclado e mouse (barra de espaço, Esc, arrastar cartas) ' +
        'e não funciona no celular. Abra este endereço no computador para jogar.</p>' +
        '<div class="acoes">' +
          '<button type="button" class="principal" data-acao="link">' +
            (navigator.share ? 'Enviar o link para o computador' : 'Copiar link') + '</button>' +
          '<a class="secundario" href="../">Ver outros jogos</a>' +
          '<button type="button" class="discreto" data-acao="continuar">Tenho teclado conectado, continuar mesmo assim</button>' +
        '</div>' +
      '</div>';

    // Bloqueia toques e teclas antes de chegarem no canvas do jogo.
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
      tela.addEventListener(ev, function (e) { e.stopPropagation(); });
    });

    tela.addEventListener('click', function (e) {
      var alvo = e.target.closest && e.target.closest('[data-acao]');
      if (!alvo) return;
      var acao = alvo.getAttribute('data-acao');

      if (acao === 'continuar') {
        try { sessionStorage.setItem(CHAVE, '1'); } catch (err) { /* ignora */ }
        raiz.classList.remove('so-pc');
        tela.remove();
        var canvas = document.querySelector('canvas');
        if (canvas) canvas.focus();
      }

      if (acao === 'link') {
        var url = location.href.split('#')[0];
        var ok = function () { alvo.textContent = 'Link copiado!'; };
        if (navigator.share) {
          navigator.share({ title: document.title, url: url }).catch(function () {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(url).then(ok, function () { prompt('Copie o link:', url); });
        } else {
          prompt('Copie o link:', url);
        }
      }
    });

    document.body.appendChild(tela);
  }

  if (document.body) montar();
  else document.addEventListener('DOMContentLoaded', montar);
})();
