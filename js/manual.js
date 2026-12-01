/* BLUXXY — Manual interativo: pontos nas telas, tour guiado, busca, sumário, simulador de alcance. */
(function () {
  'use strict';
  var D = document, W = window;
  var reduz = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // posição de cada botão nas capturas: [esquerda, topo, largura, altura] em % da tela (medidas no próprio app)
  var P = {"cel-inicio":{"regiao":[75.1,1.1,10.3,4.5],"notif":[87.4,1,10.3,4.7],"abas":[0,6.8,100,5.3],"radar":[6.4,15.6,44.2,5.2],"mapa":[3.6,14.3,92.8,50.2],"barco":[3.6,66.1,34.1,4],"ancorar":[39.3,65.5,21.9,5.2],"lista":[3.8,72.3,92.3,5.5],"dock":[0,88.2,100,11.8]},"cel-radar-lista":{"lista":[3.6,72.2,92.8,27.8]},"cel-explorar":{},"cel-fantasma":{"botao":[23.8,47.4,52.3,5.2]},"cel-cartao":{"fotos":[0,0,100,46.2],"verif":[51.8,48.5,5.1,2.4],"online":[82.1,48.7,13.3,2.1],"respostas":[4.6,62,90.8,38],"mare":[4.6,62,62.2,4.6]},"cel-cartao-2":{"onda":[4.6,75.7,77.4,5.2],"chat":[4.6,81.9,90.8,5.2],"salvar":[84.1,75.7,11.3,5.2],"mar":[4.6,88.3,29.2,4.3],"bloq":[35.4,88.3,29.2,4.3],"denun":[66.2,88.3,29.2,4.3],"puxar":[7.9,31,36.2,4]},"cel-atividades":{"abas":[3.6,6.8,30.9,5.2]},"cel-ondas":{"abas":[3.6,46.4,25.7,4.5],"enviadas":[30.8,46.4,23.5,4.5]},"cel-perfil":{"foto":[7.9,11.2,29.7,13.7],"nivel":[41.8,14.9,50.3,7.2],"vercomo":[7.9,27.8,84.1,5.2],"usuario":[7.9,61.5,89.5,11.5]},"cel-alcance":{"cabeca":[3.8,7.4,92.3,8.1],"nivel":[7.9,31.9,84.1,15.2],"barco":[7.9,52,84.1,15.2]},"cel-perguntas":{"cabeca":[3.8,7.4,92.3,10.2],"lista":[7.9,19.7,84.1,44.1],"salvar":[7.9,73.2,48.9,5.2]},"cel-selos":{"cabeca":[3.8,7.5,92.3,10.2],"lista":[7.9,26.1,84.1,23.5]},"cel-privacidade":{"cabeca":[3.8,7.5,92.3,8.1],"privado":[7.9,17.6,84.1,11.4],"radar":[7.9,29,84.1,9.2],"distancia":[7.9,38.2,84.1,7.1],"online":[7.9,54.6,84.1,7.1],"visitas":[7.9,68.8,84.1,9.2]},"cel-verificacao":{"cabeca":[3.8,7.5,92.3,10.2],"botao":[7.9,30.6,53.8,5.2]},"cel-praia":{"mares":[3.6,13.4,92.8,11.1],"abas":[0,6.8,100,5.3],"fab":[81,82,14.4,6.6],"feed":[3.6,26.6,92.8,48.9]},"cel-mare-dia":{"barras":[0,0,100,1.5],"autor":[0,1.5,100,7.2],"fechar":[88.2,2.7,8.7,4.8]},"cel-ilhas":{"codigo":[3.6,48.1,48.3,5.2],"itens":[3.6,20.3,92.8,26.4]},"cel-ilha-chat":{"cab":[0,0,100,7.7],"gestao":[87.2,1.7,9.2,4.3],"msgs":[0,7.7,100,73.7]},"cel-ilha-gestao":{"membros":[4.1,14.5,29.9,4.7],"pedidos":[35,14.5,29.9,4.7],"ajustes":[66,14.5,29.9,4.7],"eventos":[4.1,43.4,91.8,1.5],"destruir":[4.1,48.1,33.2,5.2]},"cel-ilha-ajustes":{"convite":[4.1,24.8,91.8,22.6],"modelos":[4.1,50.7,91.8,19.5],"farol":[83.6,74.6,12.3,3.3]},"cel-conversas":{"convites":[3.6,17.2,92.8,33.5],"abas":[3.6,11,45.6,4.7],"ilhas":[50.8,11,45.6,4.7],"cota":[4.6,51.9,90.8,2.1],"itens":[3.6,55.5,92.8,26.4]},"cel-conversa":{"cab":[0,0,100,7.7],"opcoes":[87.2,1.7,9.2,4.3],"msgs":[0,7.7,100,73.7],"anexo":[2.6,82.5,10.3,4.7],"mic":[75.9,82.5,10.3,4.7],"caixa":[13.8,82.5,61,4.7],"enviar":[87.2,82.5,10.3,4.7]},"cel-entrar":{"email":[9,24.8,82.1,5],"entrar":[9,40.5,82.1,5.7]},"cel-idade":{"play":[9,39.8,82.1,5.7]},"cel-permissoes":{"local":[9,28.1,82.1,22.1],"notif":[9,51.6,82.1,15.9],"camera":[9,68.9,82.1,15.9],"mic":[9,86.3,82.1,13.7]},"cel-praia-menu":{"fab":[81,82,14.4,6.6],"buscar":[10.6,82.7,11.3,5.2],"publicar":[22.9,82.7,29.2,5.2],"mare":[53,82.7,23.6,5.2]},"cel-praia-busca":{"janela":[0,69.2,100,30.8],"abas":[0.3,75.9,99.5,6],"campo":[15.9,84.8,75.9,3.1],"fechar":[87.4,70.3,9.7,4.5]},"cel-praia-publicar":{"janela":[0,62.1,100,37.9],"texto":[18.7,70.5,76.9,14.2],"vis":[45.4,86.5,38.4,5.2],"publicar":[4.4,92.7,31.9,5.2],"fechar":[87.4,63.2,9.7,4.5]},"cel-perfil-ajuda":{"cabeca":[3.8,54.1,92.3,12.4],"corpo":[3.6,54,92.8,21.7]},"cel-loja":{"resumo":[3.6,7.7,92.8,38.3],"numeros":[7.9,28.8,84.1,15.2],"abas":[3.1,47.6,93.8,5.5],"assinatura":[3.6,72,92.8,28]},"cel-loja-vitrine":{"filtros":[3.6,12.9,92.8,4],"card":[3.6,26.1,92.8,49.9],"detalhes":[7.4,69.2,41.5,5]},"cel-loja-detalhe":{"beneficios":[4.4,30.9,91.3,21.4],"compra":[0.3,91.6,99.5,8.4],"preco":[4.4,13.3,91.3,10.9]},"cel-loja-assinaturas":{"renovacao":[78.2,21.8,14.4,6.6],"gerenciar":[51,54.4,41.5,5]},"cel-loja-historico":{"resumo":[3.6,12.9,92.8,10.3],"filtros":[3.6,24.6,92.8,4],"pedido":[17.2,43.2,79,28.4]},"cel-loja-nivel":{"atual":[3.6,12.9,92.8,21.5],"degraus":[3.6,40.9,92.8,59.1]},"cel-perfil-capsulas":{"numeros":[0,56.3,100,10],"chips":[4.1,48.7,91.8,7.6],"cidade":[4.1,48.7,28.9,7.6],"nivel":[35.6,48.7,28.9,7.6],"barco":[67,48.7,28.9,7.6]},"cel-perfil-nivel":{"direitos":[4.9,39.3,90.3,37.8],"niveis":[4.9,82.7,90.3,8.7]},"cel-perfil-barco":{"barco":[9.2,19.2,33.8,9.6],"tamanhos":[4.9,83.1,90.3,16.9],"cor":[4.9,44,90.3,5.5]},"cel-perfil-cor":{"cores":[8.7,58.8,82.6,5.6],"fabrica":[8.7,52.1,82.6,5.2],"barco":[9.2,19.2,33.8,9.6]}};
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function caixa(tela, r) { var c = el('div', 'caixa-ponto'); c.style.left = r[0] + '%'; c.style.top = r[1] + '%'; c.style.width = r[2] + '%'; c.style.height = r[3] + '%'; tela.appendChild(c); return c; }

  /* ---------- pontos numerados nas telas ---------- */
  $$('figure.cel[data-tela]').forEach(function (fig) {
    var nome = fig.getAttribute('data-tela'), mapa = P[nome] || {}, tela = $('.cel-tela', fig);
    var lista = $('ol.pontos[data-para="' + nome + '"]'); if (!lista || !tela) return;
    $$('li', lista).forEach(function (li, i) {
      var r = mapa[li.getAttribute('data-k')];
      if (!r) { li.classList.add('sem-pino'); return; }
      var grande = r[2] * r[3] > 700, larga = r[2] > 60, mini = r[2] < 12 && r[3] < 6, cx, cy;
      if (mini) { cx = r[0] + r[2] / 2; cy = r[1] + r[3] / 2; } else if (grande) { cx = r[0] + 4; cy = r[1] + 3; } else if (larga) { cx = r[0] + 5; cy = r[1] + r[3] / 2; } else { cx = r[0] + r[2]; cy = r[1]; }
      cx = Math.min(94, Math.max(6, cx)); cy = Math.min(96, Math.max(4, cy));
      var b = el('button', 'pino', String(i + 1)); b.type = 'button'; b.style.left = cx + '%'; b.style.top = cy + '%';
      b.setAttribute('aria-label', (i + 1) + ': ' + (li.querySelector('b') ? li.querySelector('b').textContent : 'detalhe'));
      var cx2 = caixa(tela, r);
      function liga(on) { b.classList.toggle('on', on); li.classList.toggle('on', on); cx2.classList.toggle('on', on); }
      b.addEventListener('mouseenter', function () { liga(true); }); b.addEventListener('mouseleave', function () { liga(false); });
      b.addEventListener('focus', function () { liga(true); }); b.addEventListener('blur', function () { liga(false); });
      b.addEventListener('click', function (e) { e.stopPropagation(); $$('.pino.on, ol.pontos li.on, .caixa-ponto.on').forEach(function (x) { x.classList.remove('on'); }); liga(true);
        var r2 = li.getBoundingClientRect(); if (r2.top < 70 || r2.bottom > innerHeight) li.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'center' }); });
      li.addEventListener('mouseenter', function () { liga(true); }); li.addEventListener('mouseleave', function () { liga(false); });
      tela.appendChild(b);
    });
  });

  /* ---------- ampliar ---------- */
  var zoom = $('#m-zoom'), zImg = $('#m-zoom-img');
  function ampliar(src, alt) { zImg.src = src; zImg.alt = alt || ''; zoom.hidden = false; $('.m-zoom-x', zoom).focus(); }
  function fecharZoom() { zoom.hidden = true; zImg.removeAttribute('src'); }
  $$('figure.cel .cel-tela img, .pc-moldura img').forEach(function (img) { img.addEventListener('click', function () { ampliar(img.currentSrc || img.src, img.alt); }); });
  zoom.addEventListener('click', fecharZoom);
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !zoom.hidden) fecharZoom(); });

  /* ---------- sumário: seção atual, menu no celular ---------- */
  var sum = $('#m-sumario'), sumBtn = $('#m-sumario-btn'), atual = $('#m-sumario-atual');
  var links = $$('#m-sumario-nav a');
  sumBtn.addEventListener('click', function () { var ab = sum.classList.toggle('aberto'); sumBtn.setAttribute('aria-expanded', String(ab)); });
  links.forEach(function (a) { a.addEventListener('click', function () { sum.classList.remove('aberto'); sumBtn.setAttribute('aria-expanded', 'false'); }); });
  var secs = $$('.m-sec');
  if (W.IntersectionObserver) {
    var vistas = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vistas[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0; });
      var melhor = null, mv = 0; secs.forEach(function (s) { if ((vistas[s.id] || 0) > mv) { mv = vistas[s.id]; melhor = s.id; } });
      if (melhor) links.forEach(function (a) { var on = a.getAttribute('href') === '#' + melhor; a.classList.toggle('on', on); if (on) atual.textContent = '· ' + a.textContent.replace(/^[\d.▶ ]+/, ''); });
    }, { rootMargin: '-80px 0px -45% 0px', threshold: [0, .1, .3, .6] });
    secs.forEach(function (s) { io.observe(s); });
    var rv = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); rv.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    if (!reduz) $$('.m-card, figure.cel, .pc, .m-nivel, .m-plano, .m-glossario > div, .m-fluxo > div').forEach(function (x) { x.classList.add('revela'); rv.observe(x); });
  }

  /* ---------- leitura e voltar ao topo ---------- */
  var barra = $('#leitura'), topo = $('#m-topo');
  function rolar() { var h = D.documentElement, max = h.scrollHeight - h.clientHeight; barra.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%'; topo.hidden = h.scrollTop < 900; }
  W.addEventListener('scroll', rolar, { passive: true }); rolar();
  topo.addEventListener('click', function () { W.scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' }); });

  /* ---------- telas girando no topo ---------- */
  var slides = $$('#hero-slides img'), si = 0;
  if (slides.length > 1 && !reduz) setInterval(function () { slides[si].classList.remove('on'); si = (si + 1) % slides.length; slides[si].classList.add('on'); }, 3200);

  /* ---------- busca ---------- */
  var busca = $('#m-busca'), res = $('#m-busca-res');
  var tira = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var indice = secs.filter(function (s) { return s.id !== 'tour'; }).map(function (s) {
    var h = $('h2', s); return { id: s.id, titulo: (($('.m-num', s) || {}).textContent || '') + '. ' + (h ? h.textContent : ''), extra: tira(s.getAttribute('data-busca')), texto: tira(s.textContent), bruto: s.textContent.replace(/\s+/g, ' ') };
  });
  function trecho(t, q) { var i = tira(t).indexOf(q); if (i < 0) return ''; var a = Math.max(0, i - 40); return (a ? '…' : '') + t.slice(a, i + q.length + 70).trim() + '…'; }
  function buscar() {
    var q = tira(busca.value).trim(); while (res.firstChild) res.removeChild(res.firstChild);
    if (q.length < 2) { res.hidden = true; return; }
    var termos = q.split(/\s+/);
    var achados = indice.map(function (x) { var pts = 0; termos.forEach(function (t) { if (x.extra.indexOf(t) >= 0) pts += 3; if (tira(x.titulo).indexOf(t) >= 0) pts += 4; if (x.texto.indexOf(t) >= 0) pts += 1; }); return { x: x, pts: pts }; })
      .filter(function (r) { return r.pts > 0; }).sort(function (a, b) { return b.pts - a.pts; }).slice(0, 6);
    if (!achados.length) { res.appendChild(el('li', 'vazio', 'Nada encontrado. Tente outra palavra (ex.: onda, ilha, áudio).')); res.hidden = false; return; }
    achados.forEach(function (r) {
      var li = el('li'), a = el('a'); a.href = '#' + r.x.id; a.appendChild(el('b', null, r.x.titulo));
      var t = trecho(r.x.bruto, termos[0]); if (t) a.appendChild(el('small', null, t));
      a.addEventListener('click', function () { res.hidden = true; }); li.appendChild(a); res.appendChild(li);
    });
    res.hidden = false;
  }
  busca.addEventListener('input', buscar);
  busca.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = $('a', res); if (a) { e.preventDefault(); a.click(); location.hash = a.getAttribute('href'); } } if (e.key === 'Escape') { busca.value = ''; buscar(); } });
  D.addEventListener('keydown', function (e) { if (e.key === '/' && D.activeElement !== busca && !/input|textarea|select/i.test(D.activeElement.tagName)) { e.preventDefault(); busca.focus(); busca.scrollIntoView({ block: 'center' }); } });

  /* ---------- simulador de alcance ---------- */
  var cb = $('#calc-barco'), cm = $('#calc-mar'), cc = $('#calc-mare');
  function calc() { var mn = +cb.value + 5 + (cm.checked ? 25 : 0) + (cc.checked ? 20 : 0); $('#calc-mn').textContent = mn; $('#calc-km').textContent = (mn * 1.852).toLocaleString('pt-BR', { maximumFractionDigits: 1 }); $('#calc-barra').style.width = Math.min(100, mn / 100 * 100) + '%'; }
  [cb, cm, cc].forEach(function (x) { x.addEventListener('change', calc); }); calc();

  /* ---------- tour guiado ---------- */
  var PASSOS = [
    ['Começo', 'cel-entrar', 'email', 'Entrar no BLUXXY', 'Crie a conta com e-mail e senha (ou Google no Android). Um código de 6 números chega no seu e-mail para confirmar.'],
    ['Começo', 'cel-permissoes', 'local', 'Permissões', 'Só a localização aproximada é obrigatória: o aparelho calcula uma área de ~550 m e a posição exata nunca sai do celular.'],
    ['Começo', 'cel-idade', 'play', 'Confirmar 18+', 'O BLUXXY é só para maiores de 18. A Google Play informa a faixa de idade da sua conta — nunca a data de nascimento.'],
    ['Mar', 'cel-inicio', 'mapa', 'O mar', 'Barcos são pessoas, ilhas são grupos. Arraste para navegar e toque em qualquer um para abrir.'],
    ['Mar', 'cel-inicio', 'radar', 'Ligar o radar', 'Com o radar ligado, aparece todo mundo que está no alcance da sua embarcação. Dá para abrir o mapa em tela cheia, com bússola e modo dia/noite.'],
    ['Mar', 'cel-inicio', 'barco', 'Sua embarcação', 'Jet ski, lancha, catamarã ou iate: cada uma alcança uma distância (em milhas náuticas). O nível libera as maiores.'],
    ['Mar', 'cel-radar-lista', 'lista', 'No seu radar', 'A lista de quem está perto, com distância aproximada. Mande uma onda direto daqui.'],
    ['Pessoas', 'cel-cartao', 'respostas', 'Cartão do tripulante', 'Fotos ou avatar, selo azul de verificado e perguntas para puxar assunto.'],
    ['Pessoas', 'cel-cartao-2', 'onda', 'Mandar uma onda', 'É o "oi, curti você". Se a pessoa devolver, vira conexão e a conversa abre sozinha.'],
    ['Pessoas', 'cel-cartao-2', 'bloq', 'Bloquear e denunciar', 'Um toque e vocês somem um para o outro. Denúncias graves têm prioridade máxima.'],
    ['Pessoas', 'cel-ondas', 'abas', 'Suas ondas', 'Recebidas, enviadas e conexões. Devolva uma onda para conectar.'],
    ['Praia', 'cel-praia', 'mares', 'Maré do dia', 'Fotos e textos que somem em 24 horas, para suas conexões e seguidores. O anel colorido indica maré nova.'],
    ['Praia', 'cel-praia', 'feed', 'O feed', 'Curta com a onda 🌊, comente, reposte e compartilhe. Puxe para baixo para atualizar; publicações novas chegam numa cápsula no topo, sem o feed pular sozinho.'],
    ['Praia', 'cel-praia-menu', 'fab', 'O botão +', 'Um toque abre as ações da Praia, e outro recolhe. Fica sempre no canto, no celular e no computador.'],
    ['Praia', 'cel-praia-menu', 'buscar', 'Buscar', 'A lupa abre uma janela de busca com abas para Pessoas, Cidades e Hashtags.'],
    ['Praia', 'cel-praia-busca', 'campo', 'Achar pessoas', 'Digite um nome ou um @usuario. O filtro escolhido vira uma etiqueta no topo do feed.'],
    ['Praia', 'cel-praia-publicar', 'texto', 'Publicar na Praia', 'Escreva, anexe foto ou vídeo, edite a imagem (cortar, texto, figurinhas, desfoque), ponha emoji ou figurinha e escolha quem pode ver. Ao publicar, a janela fecha e sua publicação aparece no topo.'],
    ['Praia', 'cel-praia-menu', 'mare', 'Postar na Maré', 'O botão Maré do menu + cria um item que some em 24 horas.'],
    ['Conversas', 'cel-conversas', 'convites', 'Convites para conversar', 'Aceite ou recuse. Quem puxou assunto já chega com a mensagem.'],
    ['Conversas', 'cel-conversa', 'msgs', 'A conversa', 'Toque duas vezes numa mensagem para reagir. ✓✓ indica que foi lida.'],
    ['Conversas', 'cel-conversa', 'mic', 'Mensagem de áudio', 'Toque no microfone para gravar (até 2 minutos) e toque de novo para enviar.'],
    ['Conversas', 'cel-conversa', 'opcoes', 'Me Encontre', 'Em Opções, compartilhe a localização ao vivo com uma conexão: só com aceite dos dois, por pouco tempo, e dá para encerrar quando quiser.'],
    ['Ilhas', 'cel-ilhas', 'itens', 'Suas ilhas', 'Todas as suas ilhas ficam aqui. A da sua cidade é uma praça pública, sem dono: quem está na cidade entra com um toque e as mensagens somem em 7 dias.'],
    ['Ilhas', 'cel-ilha-gestao', 'eventos', 'Encontros', 'Marque data, hora e local. A ilha é avisada e cada um responde Vou ou Talvez.'],
    ['Ilhas', 'cel-ilha-ajustes', 'convite', 'Convite da sua ilha', 'Gere um código para chamar gente de qualquer lugar. Troque ou desligue quando quiser.'],
    ['Perfil', 'cel-perfil', 'foto', 'Seu perfil', 'Complete fotos, perguntas e verificação: perfis completos recebem muito mais ondas.'],
    ['Perfil', 'cel-perfil-capsulas', 'numeros', 'Seus números', 'Publicações, seguidores e seguindo, em três cápsulas do mesmo tamanho, alinhadas logo abaixo do seu @usuario.'],
    ['Perfil', 'cel-perfil-capsulas', 'chips', 'Cidade, nível e embarcação', 'Cada cápsula tem um ícone colorido e abre uma janela: o mapa da sua cidade (com botão para o Google Maps), as regras do seu nível e o seu barco.'],
    ['Perfil', 'cel-perfil-nivel', 'direitos', 'Seu nível', 'Veja o que o nível libera: embarcações, modelos de ilha, pessoas por ilha, fotos e vídeos por dia e álbuns compartilhados.'],
    ['Perfil', 'cel-perfil-barco', 'tamanhos', 'Sua embarcação', 'O seu barco, o alcance do radar e o tamanho real de cada embarcação, lado a lado.'],
    ['Perfil', 'cel-perfil-cor', 'cores', 'Cor da embarcação', 'Em Editar cor da embarcação, escolha uma cor da bandeira LGBTQIA+ ou volte ao padrão de fábrica. Ela aparece no seu barco no mar.'],
    ['Loja', 'cel-loja', 'resumo', 'Loja: a sua conta', 'No menu, toque em Loja. No alto: o nível da conta, a embarcação, o alcance e os seus selos, com os números das assinaturas, itens, bônus e pedidos.'],
    ['Loja', 'cel-loja-vitrine', 'card', 'A vitrine', 'Assinaturas, itens avulsos e apoio, com o preço da Google Play e os benefícios de cada um. Os planos longos mostram a economia.'],
    ['Loja', 'cel-loja-detalhe', 'beneficios', 'Detalhes de cada item', 'Toque em Detalhes: o que você recebe, o seu alcance antes e depois, como funciona, ficha técnica, cancelamento e perguntas frequentes.'],
    ['Loja', 'cel-loja-assinaturas', 'renovacao', 'Suas assinaturas', 'Quantos dias faltam para renovar, quando começou e o botão Gerenciar na Play para cancelar ou trocar de plano.'],
    ['Loja', 'cel-loja-historico', 'pedido', 'Histórico de compras', 'Todos os pedidos, por mês. Toque num para ver as datas e copiar o número do pedido.'],
    ['Loja', 'cel-loja-nivel', 'degraus', 'Níveis da conta', 'Os 4 níveis e de onde vem o seu alcance: embarcação, bônus grátis e o que você comprou.'],
    ['Ajuda', 'cel-perfil-ajuda', 'corpo', 'Pronto para zarpar!', 'O tour do app e este manual ficam sempre em Ajustes de Perfil › Ajuda. Boa navegação! 🌊']
  ];
  var tImg = $('#tour-img'), tLuz = $('#tour-luz'), tT = $('#tour-titulo'), tX = $('#tour-texto'), tC = $('#tour-cont'), tB = $('#tour-barra'), tCaps = $('#tour-capitulos');
  var ti = 0, auto = null;
  var caps = []; PASSOS.forEach(function (p, i) { if (!caps.some(function (c) { return c[0] === p[0]; })) caps.push([p[0], i]); });
  caps.forEach(function (c) { var li = el('li'), b = el('button', null, c[0]); b.type = 'button'; b.addEventListener('click', function () { parar(); ir(c[1]); }); li.appendChild(b); tCaps.appendChild(li); });
  PASSOS.forEach(function (p) { var im = new Image(); im.src = 'assets/manual/' + p[1] + '.webp'; });
  function ir(i) {
    ti = (i + PASSOS.length) % PASSOS.length; var p = PASSOS[ti], src = 'assets/manual/' + p[1] + '.webp', r = (P[p[1]] || {})[p[2]];
    var mostra = function () {
      tImg.classList.remove('troca');
      if (r) { tLuz.hidden = false; var m = 1.2; tLuz.style.left = (r[0] - m) + '%'; tLuz.style.top = (r[1] - m * .5) + '%'; tLuz.style.width = (r[2] + m * 2) + '%'; tLuz.style.height = (r[3] + m) + '%'; } else tLuz.hidden = true;
    };
    if (tImg.getAttribute('src') !== src) { tImg.classList.add('troca'); setTimeout(function () { tImg.src = src; if (tImg.complete) mostra(); else tImg.onload = mostra; }, 180); } else mostra();
    tT.textContent = p[3]; tX.textContent = p[4]; tC.textContent = 'Passo ' + (ti + 1) + ' de ' + PASSOS.length + ' · ' + p[0];
    tB.style.width = ((ti + 1) / PASSOS.length * 100) + '%';
    $$('button', tCaps).forEach(function (b) { b.classList.toggle('on', b.textContent === p[0]); });
  }
  function parar() { if (auto) { clearInterval(auto); auto = null; } var b = $('#tour-play'); b.setAttribute('aria-pressed', 'false'); b.textContent = '⏵ Automático'; }
  function tocar() { var b = $('#tour-play'); if (auto) return parar(); b.setAttribute('aria-pressed', 'true'); b.textContent = '⏸ Pausar'; auto = setInterval(function () { if (ti === PASSOS.length - 1) return parar(); ir(ti + 1); }, 5200); }
  $('#tour-prox').addEventListener('click', function () { parar(); ir(ti + 1); });
  $('#tour-ant').addEventListener('click', function () { parar(); ir(ti - 1); });
  $('#tour-play').addEventListener('click', tocar);
  var palco = $('#tour-palco'), noPalco = false;
  if (W.IntersectionObserver) new IntersectionObserver(function (e) { noPalco = e[0].isIntersecting; }, { threshold: .4 }).observe(palco);
  D.addEventListener('keydown', function (e) { if (!noPalco || /input|textarea|select/i.test(D.activeElement.tagName)) return; if (e.key === 'ArrowRight') { parar(); ir(ti + 1); } if (e.key === 'ArrowLeft') { parar(); ir(ti - 1); } });
  var x0 = null; palco.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  palco.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { parar(); ir(ti + (dx < 0 ? 1 : -1)); } });
  $$('[data-abrir-tour]').forEach(function (b) { b.addEventListener('click', function () { $('#tour').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' }); ir(0); if (!reduz && !auto) setTimeout(tocar, 600); }); });
  ir(0);
})();
