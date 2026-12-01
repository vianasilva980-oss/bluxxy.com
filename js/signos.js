/* BLUXXY — Signos do horóscopo (curiosidade, sem base científica).
   - janela "Signo do mês": o signo solar de hoje + botão para a tela de detalhes
   - tela própria (oculta): os 12 signos; toque em um para ver os detalhes. Só abre por este fluxo (ícone de signos da capa do perfil).
   Uso: BXSignos.abrir() */
(function () {
  'use strict';
  var W = window, D = document;

  // ini/fim: [mês, dia]; el: elemento; mod: modalidade
  var SIGNOS = [
    { id: 'aries', nome: 'Áries', g: '♈', ini: [3, 21], fim: [4, 19], el: 'Fogo', mod: 'Cardinal', reg: 'Marte', cor: '#e5484d',
      pal: ['coragem', 'iniciativa', 'energia'], txt: 'Pioneiro e direto, Áries gosta de começar coisas e de ir à frente. Age rápido e encara desafios de cabeça erguida.',
      fortes: ['Coragem', 'Entusiasmo', 'Liderança'], desafios: ['Impaciência', 'Impulsividade'], mar: 'O primeiro a içar a vela quando o vento muda.', afin: ['leao', 'sagitario', 'gemeos'] },
    { id: 'touro', nome: 'Touro', g: '♉', ini: [4, 20], fim: [5, 20], el: 'Terra', mod: 'Fixo', reg: 'Vênus', cor: '#3fa66b',
      pal: ['constância', 'prazer', 'segurança'], txt: 'Paciente e firme, Touro valoriza conforto, bons sabores e relações duradouras. Quando decide, não muda de rota facilmente.',
      fortes: ['Persistência', 'Lealdade', 'Praticidade'], desafios: ['Teimosia', 'Apego à rotina'], mar: 'Âncora firme: mantém o barco no lugar com qualquer maré.', afin: ['virgem', 'capricornio', 'cancer'] },
    { id: 'gemeos', nome: 'Gêmeos', g: '♊', ini: [5, 21], fim: [6, 20], el: 'Ar', mod: 'Mutável', reg: 'Mercúrio', cor: '#e8b931',
      pal: ['curiosidade', 'comunicação', 'versatilidade'], txt: 'Curioso e conversador, Gêmeos aprende rápido e adora trocar ideias. Está sempre em busca de novidades.',
      fortes: ['Adaptação', 'Bom humor', 'Comunicação'], desafios: ['Dispersão', 'Indecisão'], mar: 'Muda de rota e de assunto com a mesma facilidade da brisa.', afin: ['libra', 'aquario', 'aries'] },
    { id: 'cancer', nome: 'Câncer', g: '♋', ini: [6, 21], fim: [7, 22], el: 'Água', mod: 'Cardinal', reg: 'Lua', cor: '#9db4d6',
      pal: ['cuidado', 'memória', 'acolhimento'], txt: 'Sensível e protetor, Câncer cria laços profundos e faz de qualquer lugar um lar. Percebe o clima ao redor com facilidade.',
      fortes: ['Empatia', 'Cuidado com os outros', 'Intuição'], desafios: ['Oscilação de humor', 'Apego ao passado'], mar: 'Conhece cada enseada e sempre volta ao porto de origem.', afin: ['escorpiao', 'peixes', 'touro'] },
    { id: 'leao', nome: 'Leão', g: '♌', ini: [7, 23], fim: [8, 22], el: 'Fogo', mod: 'Fixo', reg: 'Sol', cor: '#f0a020',
      pal: ['brilho', 'generosidade', 'confiança'], txt: 'Caloroso e confiante, Leão gosta de brilhar e de fazer os outros brilharem junto. Leva a vida com generosidade e orgulho.',
      fortes: ['Carisma', 'Generosidade', 'Determinação'], desafios: ['Orgulho', 'Necessidade de reconhecimento'], mar: 'O farol da tripulação: chama atenção e anima todo mundo.', afin: ['aries', 'sagitario', 'libra'] },
    { id: 'virgem', nome: 'Virgem', g: '♍', ini: [8, 23], fim: [9, 22], el: 'Terra', mod: 'Mutável', reg: 'Mercúrio', cor: '#7da66a',
      pal: ['análise', 'cuidado', 'organização'], txt: 'Atenta aos detalhes, Virgem gosta de melhorar o que faz e de ajudar de forma prática. Prefere planejar a improvisar.',
      fortes: ['Organização', 'Senso crítico', 'Disposição para ajudar'], desafios: ['Perfeccionismo', 'Autocrítica'], mar: 'Confere cartas náuticas, nós e mantimentos antes de zarpar.', afin: ['touro', 'capricornio', 'escorpiao'] },
    { id: 'libra', nome: 'Libra', g: '♎', ini: [9, 23], fim: [10, 22], el: 'Ar', mod: 'Cardinal', reg: 'Vênus', cor: '#e58fb0',
      pal: ['equilíbrio', 'harmonia', 'diplomacia'], txt: 'Diplomática e sociável, Libra busca equilíbrio e justiça nas relações. Valoriza beleza e boa convivência.',
      fortes: ['Diplomacia', 'Senso de justiça', 'Gentileza'], desafios: ['Indecisão', 'Evitar conflitos'], mar: 'Equilibra o barco e a tripulação para navegar em paz.', afin: ['gemeos', 'aquario', 'leao'] },
    { id: 'escorpiao', nome: 'Escorpião', g: '♏', ini: [10, 23], fim: [11, 21], el: 'Água', mod: 'Fixo', reg: 'Plutão', cor: '#b0344f',
      pal: ['intensidade', 'foco', 'profundidade'], txt: 'Intenso e reservado, Escorpião vai fundo nas coisas e nas pessoas. Tem foco, memória e muita força de vontade.',
      fortes: ['Determinação', 'Lealdade', 'Intuição'], desafios: ['Ciúme', 'Dificuldade de perdoar'], mar: 'Mergulha onde poucos vão e volta com a resposta.', afin: ['cancer', 'peixes', 'virgem'] },
    { id: 'sagitario', nome: 'Sagitário', g: '♐', ini: [11, 22], fim: [12, 21], el: 'Fogo', mod: 'Mutável', reg: 'Júpiter', cor: '#8e5fd1',
      pal: ['aventura', 'otimismo', 'liberdade'], txt: 'Aventureiro e otimista, Sagitário vive atrás de novos horizontes, ideias e lugares. Fala o que pensa e ama a liberdade.',
      fortes: ['Otimismo', 'Sinceridade', 'Espírito explorador'], desafios: ['Falta de tato', 'Pouca paciência com rotina'], mar: 'Quer cruzar o oceano só para ver o que existe do outro lado.', afin: ['aries', 'leao', 'aquario'] },
    { id: 'capricornio', nome: 'Capricórnio', g: '♑', ini: [12, 22], fim: [1, 19], el: 'Terra', mod: 'Cardinal', reg: 'Saturno', cor: '#8b7765',
      pal: ['disciplina', 'ambição', 'responsabilidade'], txt: 'Disciplinado e responsável, Capricórnio constrói metas passo a passo. Confia mais no trabalho constante do que em atalhos.',
      fortes: ['Disciplina', 'Persistência', 'Visão de longo prazo'], desafios: ['Rigidez', 'Excesso de cobrança'], mar: 'Traça a rota inteira antes de sair e a cumpre até o fim.', afin: ['touro', 'virgem', 'peixes'] },
    { id: 'aquario', nome: 'Aquário', g: '♒', ini: [1, 20], fim: [2, 18], el: 'Ar', mod: 'Fixo', reg: 'Urano', cor: '#2fb7d9',
      pal: ['originalidade', 'independência', 'futuro'], txt: 'Original e independente, Aquário pensa fora da caixa e se importa com o coletivo. Gosta de ideias novas e de causas.',
      fortes: ['Criatividade', 'Visão de futuro', 'Espírito de grupo'], desafios: ['Distanciamento emocional', 'Teimosia nas ideias'], mar: 'Inventa um jeito novo de navegar enquanto os outros seguem o mapa.', afin: ['gemeos', 'libra', 'sagitario'] },
    { id: 'peixes', nome: 'Peixes', g: '♓', ini: [2, 19], fim: [3, 20], el: 'Água', mod: 'Mutável', reg: 'Netuno', cor: '#4fb3a6',
      pal: ['sensibilidade', 'imaginação', 'empatia'], txt: 'Sonhador e sensível, Peixes percebe emoções que os outros nem notam. Tem muita imaginação e compaixão.',
      fortes: ['Empatia', 'Criatividade', 'Intuição'], desafios: ['Dispersão', 'Dificuldade de impor limites'], mar: 'Parece parte da água: segue a correnteza e sente o mar.', afin: ['cancer', 'escorpiao', 'capricornio'] }
  ];
  var POR_ID = {}; SIGNOS.forEach(function (s, i) { s.i = i; POR_ID[s.id] = s; });

  function el(tag, cls, tx) { var e = D.createElement(tag); if (cls) e.className = cls; if (tx != null) e.textContent = tx; return e; }
  function dd(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(md) { return dd(md[1]) + '/' + dd(md[0]); }
  function periodo(s) { return fmt(s.ini) + ' a ' + fmt(s.fim); }
  function glifo(s) { return s.g + '︎'; }   // força o desenho em texto (não em emoji colorido)
  function signoDe(d) {
    var md = (d.getMonth() + 1) * 100 + d.getDate();
    for (var i = 0; i < SIGNOS.length; i++) {
      var s = SIGNOS[i], a = s.ini[0] * 100 + s.ini[1], b = s.fim[0] * 100 + s.fim[1];
      if (a <= b ? (md >= a && md <= b) : (md >= a || md <= b)) return s;
    }
    return SIGNOS[0];
  }
  function diasAteMudar(s, d) {   // dias até o Sol entrar no próximo signo (dia seguinte ao fim do período)
    var fim = new Date(d.getFullYear(), s.fim[0] - 1, s.fim[1]);
    if (fim < new Date(d.getFullYear(), d.getMonth(), d.getDate())) fim = new Date(d.getFullYear() + 1, s.fim[0] - 1, s.fim[1]);
    return Math.round((fim - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000) + 1;
  }
  var AVISO = 'Horóscopo é curiosidade e entretenimento, sem base científica: use como brincadeira, não para decidir nada importante.';

  function chips(lista, cls) { var w = el('div', 'sg-chips'); lista.forEach(function (t) { w.appendChild(el('span', 'sg-chip' + (cls ? ' ' + cls : ''), t)); }); return w; }
  function emblema(s, grande) { var e = el('div', 'sg-emb' + (grande ? ' grande' : ''), glifo(s)); e.style.setProperty('--sg', s.cor); return e; }

  // ---------- tela própria (oculta): lista de signos + detalhes ----------
  function abrirTela(inicial) {
    var corpo = el('div', 'sg-tela');
    var hoje = signoDe(new Date());
    function lista() {
      corpo.innerHTML = '';
      corpo.appendChild(el('p', 'sg-intro', 'Toque em um signo para ver os detalhes. O destaque é o signo do mês, onde o Sol está hoje.'));
      var g = el('div', 'sg-grade');
      SIGNOS.forEach(function (s) {
        var b = el('button', 'sg-card' + (s === hoje ? ' atual' : '')); b.type = 'button'; b.style.setProperty('--sg', s.cor);
        b.appendChild(el('span', 'sg-card-g', glifo(s))); b.appendChild(el('b', null, s.nome)); b.appendChild(el('small', null, periodo(s)));
        if (s === hoje) b.appendChild(el('em', null, 'signo do mês'));
        b.addEventListener('click', function () { detalhe(s); });
        g.appendChild(b);
      });
      corpo.appendChild(g); corpo.appendChild(el('p', 'sg-aviso', AVISO));
      corpo.scrollTop = 0; if (corpo.parentNode) corpo.parentNode.scrollTop = 0;
    }
    function detalhe(s) {
      corpo.innerHTML = '';
      var volta = el('button', 'sg-volta'); volta.type = 'button'; volta.innerHTML = '<span aria-hidden="true">←</span> Todos os signos'; volta.addEventListener('click', lista); corpo.appendChild(volta);
      var topo = el('div', 'sg-topo'); topo.appendChild(emblema(s, true));
      var id = el('div', 'sg-id'); id.appendChild(el('b', 'sg-nome', s.nome)); id.appendChild(el('span', 'sg-sub', periodo(s) + (s === hoje ? ' · signo do mês' : ''))); topo.appendChild(id); corpo.appendChild(topo);
      corpo.appendChild(chips([s.el, s.mod, 'Regente: ' + s.reg], 'forte'));
      corpo.appendChild(el('p', 'sg-txt', s.txt));
      corpo.appendChild(el('h4', null, 'Palavras-chave')); corpo.appendChild(chips(s.pal));
      var duas = el('div', 'sg-duas');
      var f = el('div', 'sg-bloco'); f.appendChild(el('h4', null, 'Pontos fortes')); var ul = el('ul'); s.fortes.forEach(function (t) { ul.appendChild(el('li', null, t)); }); f.appendChild(ul);
      var c = el('div', 'sg-bloco'); c.appendChild(el('h4', null, 'Pontos de atenção')); var ul2 = el('ul'); s.desafios.forEach(function (t) { ul2.appendChild(el('li', null, t)); }); c.appendChild(ul2);
      duas.appendChild(f); duas.appendChild(c); corpo.appendChild(duas);
      var mar = el('p', 'sg-mar'); mar.appendChild(el('b', null, '⚓ No mar: ')); mar.appendChild(D.createTextNode(s.mar)); corpo.appendChild(mar);
      corpo.appendChild(el('h4', null, 'Afinidades (tradição astrológica)'));
      var af = el('div', 'sg-chips');
      s.afin.forEach(function (id) { var o = POR_ID[id], b = el('button', 'sg-chip ir'); b.type = 'button'; b.textContent = glifo(o) + ' ' + o.nome; b.addEventListener('click', function () { detalhe(o); }); af.appendChild(b); });
      corpo.appendChild(af); corpo.appendChild(el('p', 'sg-aviso', AVISO));
      if (corpo.parentNode) corpo.parentNode.scrollTop = 0;
    }
    var j = null;
    if (W.BXJanela) j = W.BXJanela.abrir({ titulo: 'Signos do horóscopo', icone: 'stars', classe: 'bx-janela-signos', corpo: corpo });
    else {
      var ov = el('div', 'sg-overlay'), cx = el('div', 'sg-cartao'), fe = el('button', 'sg-fechar', 'Fechar'); fe.type = 'button';
      cx.appendChild(corpo); cx.appendChild(fe); ov.appendChild(cx); D.body.appendChild(ov);
      var sair = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }; fe.addEventListener('click', sair); ov.addEventListener('click', function (e) { if (e.target === ov) sair(); });
    }
    if (inicial) detalhe(inicial); else lista();
  }

  // ---------- janela "Signo do mês" ----------
  function abrir() {
    var d = new Date(), s = signoDe(d), prox = SIGNOS[(s.i + 1) % 12], dias = diasAteMudar(s, d);
    var corpo = el('div', 'sg-mes');
    var topo = el('div', 'sg-topo'); topo.appendChild(emblema(s, true));
    var id = el('div', 'sg-id'); id.appendChild(el('span', 'sg-rot', 'Signo do mês')); id.appendChild(el('b', 'sg-nome', s.nome)); id.appendChild(el('span', 'sg-sub', periodo(s))); topo.appendChild(id); corpo.appendChild(topo);
    corpo.appendChild(chips([s.el, s.mod, 'Regente: ' + s.reg], 'forte'));
    corpo.appendChild(el('p', 'sg-txt', s.txt));
    corpo.appendChild(el('p', 'sg-hoje', '☀ O Sol está em ' + s.nome + ' e muda para ' + prox.nome + ' em ' + dias + (dias === 1 ? ' dia' : ' dias') + ' (' + fmt(prox.ini) + ').'));
    var b = el('button', 'sg-btn'); b.type = 'button'; b.innerHTML = '<span>Ver detalhes de cada signo</span><span aria-hidden="true">→</span>';
    b.addEventListener('click', function () { abrirTela(); });
    corpo.appendChild(b); corpo.appendChild(el('p', 'sg-aviso', AVISO));
    if (W.BXJanela) { W.BXJanela.abrir({ titulo: 'Signo do mês', icone: 'auto_awesome', classe: 'bx-janela-signos', corpo: corpo }); return; }
    var ov = el('div', 'sg-overlay'), cx = el('div', 'sg-cartao'), fe = el('button', 'sg-fechar', 'Fechar'); fe.type = 'button';
    cx.appendChild(corpo); cx.appendChild(fe); ov.appendChild(cx); D.body.appendChild(ov);
    var sair = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }; fe.addEventListener('click', sair); ov.addEventListener('click', function (e) { if (e.target === ov) sair(); });
    // no fallback (sem BXJanela) a tela de detalhes abre por cima; fecha esta antes
    b.addEventListener('click', sair);
  }

  W.BXSignos = { abrir: abrir, abrirTela: abrirTela, signoDe: signoDe, SIGNOS: SIGNOS };
})();
