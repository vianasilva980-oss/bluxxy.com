/* Capa líquida: o mesmo mar de 3 camadas da barra de baixo, com uma ilha e o farol aceso (feixe de luz girando), para as capas de perfil sem imagem.
   - cria um <svg> dentro de cada capa (.pp-profile-cover, .pp-prof-cover, .fs-prof-cover, #pf-capa-preview) sem a classe .com-capa
   - só anima o que está na tela; respeita "reduzir movimento", o botão "Líquido da barra" (mar) e "Luz do farol" (feixe) nos Ajustes */
(function () {
  'use strict';
  var W = window, D = document, NS = 'http://www.w3.org/2000/svg';
  var SEL = '.capa-farol';
  var reduz = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function parado() { return !!reduz.matches || D.documentElement.classList.contains('sem-anim-liquido') || D.documentElement.classList.contains('reduzir-movimento'); }

  // camadas: nível da superfície (fração da altura, de cima p/ baixo), ondas somadas (amplitude em fração da altura), velocidade e fase
  var CAMADAS = [
    { cls: 'cl-fundo',  nivel: 0.46, a1: 0.050, f1: 1.6, s1: -0.55, a2: 0.026, f2: 2.9, s2: 0.80, fase: 0.0 },
    { cls: 'cl-meio',   nivel: 0.55, a1: 0.058, f1: 1.2, s1:  0.70, a2: 0.030, f2: 2.3, s2: -0.95, fase: 1.7 },
    { cls: 'cl-frente', nivel: 0.66, a1: 0.050, f1: 1.9, s1: -0.90, a2: 0.022, f2: 3.4, s2: 1.15, fase: 3.1 }
  ];
  function semFarol() { return D.documentElement.classList.contains('sem-anim-farol'); }
  var lista = [], raf = 0, ultimo = 0, t = 0, tf = 0, PERIODO = 4.2;   // PERIODO: segundos por volta completa do farol

  function el(tag, cls) { var e = D.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); return e; }

  // ---- cena dia/noite: sol + nuvens de dia, lua + estrelas à noite; o farol só acende à noite ----
  var CHAVE_CENA = 'bluxxy.capa.cena';   // 'auto' | 'dia' | 'noite'
  function modoCena() { try { var m = W.localStorage.getItem(CHAVE_CENA); if (m === 'dia' || m === 'noite') return m; } catch (e) {} return 'auto'; }
  function cenaAtual() { var m = modoCena(); if (m !== 'auto') return m; return D.documentElement.getAttribute('data-tema') === 'claro' ? 'dia' : 'noite'; }
  var ROTULO = { auto: 'Automático', dia: 'Dia', noite: 'Noite' };
  var ICONES = {
    auto: '<svg class="ic-auto" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17Z" fill="currentColor"/></svg>',
    dia: '<svg class="ic-dia" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
    noite: '<svg class="ic-noite" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.8 6.8 0 0 0 20 14.5Z" fill="currentColor"/></svg>'
  };
  function criarCeu(svg, defs, idx) {
    function lg(id, stops) {
      var g = el('linearGradient'); g.setAttribute('id', id); g.setAttribute('x1', '0'); g.setAttribute('x2', '0'); g.setAttribute('y1', '0'); g.setAttribute('y2', '1');
      stops.forEach(function (a) { var st = el('stop'); st.setAttribute('offset', a[0]); st.setAttribute('stop-color', a[1]); g.appendChild(st); }); defs.appendChild(g);
    }
    function rg(id, stops) {
      var g = el('radialGradient'); g.setAttribute('id', id);
      stops.forEach(function (a) { var st = el('stop'); st.setAttribute('offset', a[0]); st.setAttribute('stop-color', a[1]); g.appendChild(st); }); defs.appendChild(g);
    }
    lg('cl-ceun-' + idx, [['0', '#1668dc'], ['0.55', '#05256f'], ['1', '#02133a']]);
    lg('cl-ceud-' + idx, [['0', '#3d9bf0'], ['0.6', '#8fd3fb'], ['1', '#dff4ff']]);
    rg('cl-solg-' + idx, [['0', 'rgba(255,244,190,.95)'], ['0.3', 'rgba(255,226,130,.5)'], ['1', 'rgba(255,214,96,0)']]);
    rg('cl-luag-' + idx, [['0', 'rgba(214,228,255,.5)'], ['1', 'rgba(214,228,255,0)']]);
    var mk = el('mask'); mk.setAttribute('id', 'cl-lmask-' + idx); mk.setAttribute('maskUnits', 'userSpaceOnUse'); mk.setAttribute('x', '-20'); mk.setAttribute('y', '-20'); mk.setAttribute('width', '40'); mk.setAttribute('height', '40');
    var mr = el('rect'); mr.setAttribute('x', '-20'); mr.setAttribute('y', '-20'); mr.setAttribute('width', '40'); mr.setAttribute('height', '40'); mr.setAttribute('fill', '#fff'); mk.appendChild(mr);
    var mc = el('circle'); mc.setAttribute('cx', '4.6'); mc.setAttribute('cy', '-2.6'); mc.setAttribute('r', '8'); mc.setAttribute('fill', '#000'); mk.appendChild(mc); defs.appendChild(mk);
    var c = { estrelas: [], nuvens: [] };
    c.noite = el('rect', 'cl-ceu-n'); c.noite.setAttribute('fill', 'url(#cl-ceun-' + idx + ')'); svg.appendChild(c.noite);
    c.dia = el('rect', 'cl-ceu-d'); c.dia.setAttribute('fill', 'url(#cl-ceud-' + idx + ')'); svg.appendChild(c.dia);
    var gw = el('linearGradient'); gw.setAttribute('id', 'cl-ceuw-' + idx); gw.setAttribute('x1', '0'); gw.setAttribute('x2', '0'); gw.setAttribute('y1', '0'); gw.setAttribute('y2', '1');
    [['0', 'rgba(255,150,80,0)'], ['0.4', 'rgba(255,160,90,0)'], ['0.62', 'rgba(255,150,90,.8)'], ['0.8', 'rgba(255,105,135,.6)'], ['1', 'rgba(255,105,135,.3)']].forEach(function (a) { var st = el('stop'); st.setAttribute('offset', a[0]); st.setAttribute('stop-color', a[1].replace(/,[^,]*\)$/, ')').replace('rgba', 'rgb')); st.setAttribute('stop-opacity', a[1].match(/,([^,]*)\)$/)[1]); gw.appendChild(st); }); defs.appendChild(gw);
    c.quente = el('rect', 'cl-ceu-q'); c.quente.setAttribute('fill', 'url(#cl-ceuw-' + idx + ')'); c.quente.style.opacity = 0; svg.appendChild(c.quente);
    var ge = el('g', 'cl-estrelas'); svg.appendChild(ge); c.ge = ge;
    for (var i = 0; i < 36; i++) { var e = el('circle'); e.setAttribute('r', (0.5 + Math.random() * 0.9).toFixed(2)); e.setAttribute('fill', '#fff'); ge.appendChild(e); c.estrelas.push({ e: e, x: Math.random(), y: Math.random() * 0.58, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.8 }); }
    var cc = el('clipPath'); cc.setAttribute('id', 'cl-ceuclip-' + idx); c.clip = el('path'); cc.appendChild(c.clip); defs.appendChild(cc);
    c.astros = el('g', 'cl-astros'); c.astros.setAttribute('clip-path', 'url(#cl-ceuclip-' + idx + ')'); svg.appendChild(c.astros);
    c.sol = el('g', 'cl-sol'); c.astros.appendChild(c.sol);
    var sg = el('circle'); sg.setAttribute('r', 36); sg.setAttribute('fill', 'url(#cl-solg-' + idx + ')'); c.sol.appendChild(sg);
    c.raios = el('g', 'cl-raios'); c.sol.appendChild(c.raios);
    for (var r = 0; r < 12; r++) { var a = r * 30 * Math.PI / 180, ln = el('path'); ln.setAttribute('d', 'M' + (15 * Math.cos(a)).toFixed(2) + ' ' + (15 * Math.sin(a)).toFixed(2) + 'L' + ((r % 2 ? 20 : 23) * Math.cos(a)).toFixed(2) + ' ' + ((r % 2 ? 20 : 23) * Math.sin(a)).toFixed(2)); c.raios.appendChild(ln); }
    var sd = el('circle', 'cl-sol-disco'); sd.setAttribute('r', 10.5); c.sol.appendChild(sd);
    var sb = el('circle', 'cl-sol-brilho'); sb.setAttribute('r', 7); sb.setAttribute('cx', -1); sb.setAttribute('cy', -1); c.sol.appendChild(sb);
    c.lua = el('g', 'cl-lua'); c.astros.appendChild(c.lua);
    var lgl = el('circle'); lgl.setAttribute('r', 32); lgl.setAttribute('fill', 'url(#cl-luag-' + idx + ')'); c.lua.appendChild(lgl);
    c.luaGlow = lgl;
    var le = el('circle', 'cl-lua-escura'); le.setAttribute('r', 9.5); c.lua.appendChild(le);
    c.luaClara = el('path', 'cl-lua-clara'); c.lua.appendChild(c.luaClara); c.luaFrD = -1;
    var gn = el('g', 'cl-nuvens'); svg.appendChild(gn);
    var NUV = 'M0 22 Q-3 13 8 12 Q9 2 22 4 Q31 -5 42 4 Q55 0 57 13 Q66 14 63 22Z';
    [[0.05, 0.16, 1.0, 5], [0.38, 0.30, 0.7, 3.2], [0.62, 0.10, 1.25, 7], [0.85, 0.26, 0.85, 4.2], [0.2, 0.40, 0.6, 2.6]].forEach(function (d) {
      var p = el('path', 'cl-nuvem'); p.setAttribute('d', NUV); gn.appendChild(p); c.nuvens.push({ e: p, x0: d[0], y: d[1], sc: d[2], v: d[3] });
    });
    return c;
  }
  function posicionarCeu(o) {
    var w = o.w, h = o.h, c = o.ceu; if (!c) return;
    [c.noite, c.dia, c.quente].forEach(function (r) { r.setAttribute('x', 0); r.setAttribute('y', 0); r.setAttribute('width', w); r.setAttribute('height', h); });
    c.estrelas.forEach(function (s) { s.e.setAttribute('cx', (s.x * w).toFixed(1)); s.e.setAttribute('cy', (s.y * h).toFixed(1)); });
    o.ceuK = Math.max(0.8, Math.min(1.7, h / 160));
    colocarAstros(o);
  }
  // ---- lua: fase real pelo calendário lunar (mês sinódico), desenhada com a parte iluminada correta ----
  var TZ = ''; try { TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var SUL = !TZ || /Sao_Paulo|Recife|Fortaleza|Bahia|Belem|Manaus|Cuiaba|Campo_Grande|Maceio|Araguaina|Noronha|Porto_Velho|Rio_Branco|Boa_Vista|Santarem|Argentina|Santiago|Lima|La_Paz|Montevideo|Asuncion|Johannesburg|Maputo|Australia|Auckland|Sydney/i.test(TZ);   // hemisfério sul: a crescente aparece iluminada à esquerda
  function faseLua(d) { var SIN = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14); return ((((d.getTime() - ref) / 86400000) / SIN) % 1 + 1) % 1; }   // 0 = nova, .5 = cheia
  var NOMES_LUA = ['Lua nova', 'Lua crescente', 'Quarto crescente', 'Lua gibosa crescente', 'Lua cheia', 'Lua gibosa minguante', 'Quarto minguante', 'Lua minguante'];
  function indiceLua(fr) {   // 0 nova · 1 crescente · 2 quarto cresc. · 3 gibosa cresc. · 4 cheia · 5 gibosa ming. · 6 quarto ming. · 7 minguante
    if (fr < 0.03 || fr >= 0.97) return 0; if (fr < 0.22) return 1; if (fr < 0.28) return 2; if (fr < 0.47) return 3;
    if (fr < 0.53) return 4; if (fr < 0.72) return 5; if (fr < 0.78) return 6; return 7;
  }
  function nomeLua(fr) { return NOMES_LUA[indiceLua(fr)]; }
  function luaPath(fr, r) {
    var th = 2 * Math.PI * fr, cs = Math.cos(th), k = (1 - cs) / 2;
    if (k < 0.012) return '';
    if (k > 0.988) return 'M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 1 1 0 ' + r + 'A' + r + ' ' + r + ' 0 1 1 0 ' + (-r) + 'Z';
    var dir = ((fr < 0.5) !== SUL) ? 1 : 0, cresc = cs > 0;                       // dir 1 = iluminada à direita
    var limb = dir ? 1 : 0, term = cresc ? (dir ? 0 : 1) : (dir ? 1 : 0), rx = Math.abs(cs) * r;
    return 'M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 0 ' + limb + ' 0 ' + r + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + term + ' 0 ' + (-r) + 'Z';
  }
  // ---- trajetória: nasce atrás do penhasco (direita), sobe, cruza o céu e se põe no mar (esquerda); s: 0 = nascer, 1 = pôr ----
  var S_REP = 0.68, S_ESC = -0.15, S_POE = 1.15;
  function arco(o, s) { return [o.w * (0.90 - 0.96 * s), o.h * 0.63 - o.h * 0.47 * Math.sin(Math.PI * s)]; }
  function colocarAstros(o) {
    var c = o.ceu; if (!c || !o.w || o.s_sol === undefined) return;
    ['sol', 'lua'].forEach(function (n) {
      var pt = arco(o, o['s_' + n]);
      c[n].setAttribute('transform', 'translate(' + pt[0].toFixed(1) + ',' + pt[1].toFixed(1) + ') scale(' + o.ceuK.toFixed(3) + ')');
    });
  }
  function sua(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  // ---- ajustes do mar (botão de engrenagem): tamanho das ondas e distância entre as 3 camadas; ficam salvos no aparelho ----
  var CHAVE_MAR = 'bluxxy.capa.mar', CFG = { ondas: 1, dist: 1, luz: 1, mare: 'fixa' };
  (function () { try { var j = JSON.parse(W.localStorage.getItem(CHAVE_MAR) || 'null'); if (j) { CFG.ondas = Math.max(0.3, Math.min(2, +j.ondas || 1)); CFG.dist = Math.max(0.2, Math.min(2.4, +j.dist || 1)); CFG.luz = Math.max(0.25, Math.min(3, +j.luz || 1)); CFG.mare = j.mare === 'lua' || j.mare === 'dia' ? j.mare : 'fixa'; } } catch (e) {} })();
  function salvarMar() { try { W.localStorage.setItem(CHAVE_MAR, JSON.stringify(CFG)); } catch (e) {} lista.forEach(function (o) { desenhar(o, t); }); }
  // ---- maré: 'fixa' (padrão), 'lua' (marés vivas na lua nova/cheia, calmas nos quartos) ou 'dia' (preamar/baixa-mar a cada ~12h25, acompanhando a lua) ----
  function modoMare() { var m = W.BXMareModo || CFG.mare; return m === 'lua' || m === 'dia' ? m : 'fixa'; }
  function mareFator() {
    var m = modoMare(), fr = faseLua(agoraD());
    if (m === 'lua') { var vi = (1 + Math.cos(4 * Math.PI * fr)) / 2; return { amp: 0.72 + 0.62 * vi, rise: 0.65 + 0.7 * vi, nv: 0 }; }
    if (m === 'dia') { var d = agoraD(), hh = d.getHours() + d.getMinutes() / 60, tm = 12 + fr * 24; return { amp: 1, rise: 1, nv: Math.cos(2 * Math.PI * (hh - tm) / 12.42) }; }
    return { amp: 1, rise: 1, nv: 0 };
  }
  function agoraD() { return W.BXHoraSim ? new Date(W.BXHoraSim) : new Date(); }   // BXHoraSim: só para testar (simula data/hora)
  function horaAtual() { var d = agoraD(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
  function alvoCeu(o) {   // estado desejado do céu conforme o modo escolhido
    var m = modoCena();
    if (m === 'dia') return { f: 1, sol: S_REP, lua: S_POE };
    if (m === 'noite') return { f: 0, sol: S_POE, lua: S_REP };
    var h = horaAtual();                                                     // automático: hora real + fase real da lua
    var sol = Math.max(S_ESC, Math.min(S_POE, (h - 6) / 12));              // nasce às 6h, se põe às 18h
    var tm = 12 + o.luaFr * 24, u = ((((h - tm + 6) % 24) + 24) % 24) / 12;   // a lua culmina ~ (meio-dia + fase×24h): a cheia nasce ao pôr do sol
    var lua = u <= 1.15 ? u : (u < 1.5 ? S_POE : (u < 1.85 ? S_ESC : u - 2));
    var f = h < 12 ? sua((h - 5.25) / 1.5) : 1 - sua((h - 17.25) / 1.5);   // amanhecer e entardecer suaves (~1h30)
    return { f: f, sol: sol, lua: lua };
  }
  function ceuAnim(o, tt) {
    var c = o.ceu, w = o.w, h = o.h; if (!c) return;
    var par = parado();
    o.luaFr = faseLua(agoraD());
    if (Math.abs(o.luaFr - c.luaFrD) > 0.0015) { c.luaFrD = o.luaFr; c.luaClara.setAttribute('d', luaPath(o.luaFr, 9.5)); }
    var A = alvoCeu(o);
    if (o.f === undefined) { o.f = A.f; o.s_sol = A.sol; o.s_lua = A.lua; o.ult = tt; }
    var dt = Math.max(0, Math.min(0.1, tt - o.ult)); o.ult = tt;
    var kf = par ? 1 : 1 - Math.exp(-dt * 0.9);
    o.f += (A.f - o.f) * kf;
    ['sol', 'lua'].forEach(function (n) {
      var cur = o['s_' + n], tgt = A[n];
      if (cur > 1.0 && tgt < 0.9) cur = S_ESC;       // já se pôs: espera de novo atrás do penhasco para nascer
      else if (cur < 0.0 && tgt > 1.0) cur = S_POE;  // ainda nem nasceu e o pedido é "já se pôs": some pelo lado do mar
      o['s_' + n] = cur + (tgt - cur) * kf;
    });
    var f = o.f;
    if (o.capa.hasAttribute('data-muda-tema')) { var td = f.toFixed(3); if (o.tdUlt !== td) { o.tdUlt = td; D.documentElement.style.setProperty('--td', td); } var cl = D.documentElement.classList, ja = cl.contains('tt-claro'); if (f > 0.52 && !ja) cl.add('tt-claro'); else if (f < 0.48 && ja) cl.remove('tt-claro'); }   // só mexe na classe quando muda (senão o observador de classe redesenha em laço)   // site: o tema da página acompanha o céu, aos poucos (0 = noite, 1 = dia)
    o.svg.style.setProperty('--dia', f.toFixed(3));
    c.dia.style.opacity = f.toFixed(3);
    c.quente.style.opacity = Math.pow(Math.sin(Math.PI * f), 1.15).toFixed(3);   // clarão do amanhecer/entardecer no meio da troca
    c.ge.style.opacity = Math.max(0, 1 - f * 1.5).toFixed(3);
    c.lua.style.opacity = (0.55 + 0.45 * (1 - f)).toFixed(3); c.luaGlow.style.opacity = (1 - f).toFixed(3);
    colocarAstros(o);
    // recorta os astros pela linha do mar (a camada mais ao fundo): nascem de trás e afundam na água
    if (o.topo0) c.clip.setAttribute('d', 'M' + o.topo0.join('L') + 'L' + (w + 10) + ' ' + (h * 0.5).toFixed(0) + 'L' + (w + 10) + ' -50L-10 -50L-10 ' + (h * 0.5).toFixed(0) + 'Z');
    c.nuvens.forEach(function (n) {
      var x = ((n.x0 * (w + 200) + (par ? 0 : tt * n.v)) % (w + 200)) - 100, sc = n.sc * Math.max(0.8, Math.min(1.6, h / 170));
      n.e.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + (n.y * h).toFixed(1) + ') scale(' + sc.toFixed(2) + ')');
    });
    if (f < 0.7) c.estrelas.forEach(function (s) { s.e.style.opacity = par ? 0.7 : (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tt * s.sp + s.ph))).toFixed(2); });
    c.raios.setAttribute('transform', 'rotate(' + (par ? 0 : (tt * 5) % 360).toFixed(1) + ')');
  }

  // ---- janela "Fase da Lua": o que está no céu agora + próximas fases ----
  var TXT_LUA = ['A Lua está entre a Terra e o Sol, com o lado iluminado virado para longe de nós: ela não aparece no céu.',
    'Volta uma faixa fina de luz. A Lua surge depois do pôr do sol, perto do horizonte do poente, e logo se põe.',
    'Metade do disco está iluminada. A Lua já está alta quando o sol se põe e se põe por volta da meia-noite.',
    'Quase cheia: o disco já está mais da metade iluminado e a Lua passa boa parte da noite no céu.',
    'Disco inteiro iluminado: nasce quando o sol se põe e fica a noite toda no céu.',
    'Começa a perder luz: nasce um pouco depois do pôr do sol e fica no céu até perto do amanhecer.',
    'Metade do disco iluminada de novo. A Lua nasce perto da meia-noite e está alta pela manhã.',
    'Uma faixa fina de luz antes do amanhecer: nasce de madrugada e some com a claridade do dia.'];
  var MARE_LUA = ['Maré de sizígia: maior amplitude (marés mais altas e mais baixas).', 'A amplitude da maré vai diminuindo.', 'Maré de quadratura: menor amplitude.', 'A amplitude da maré vai aumentando.',
    'Maré de sizígia: maior amplitude (marés mais altas e mais baixas).', 'A amplitude da maré vai diminuindo.', 'Maré de quadratura: menor amplitude.', 'A amplitude da maré vai aumentando.'];
  function dataCurta(d) { try { return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', ''); } catch (e) { return d.getDate() + '/' + (d.getMonth() + 1); } }
  function abrirConfMar() {
    var corpo = D.createElement('div'); corpo.className = 'cl-mar';
    corpo.innerHTML = '<p class="cl-mar-t">Ajuste o mar, a maré e a luz do farol. Vale para as capas deste aparelho.</p>'
      + '<label class="cl-mar-l"><span>Tamanho das ondas <b class="cl-mar-vo"></b></span><input class="cl-mar-o" type="range" min="0.3" max="2" step="0.05"></label>'
      + '<label class="cl-mar-l"><span>Distância entre as 3 camadas <b class="cl-mar-vd"></b></span><input class="cl-mar-d" type="range" min="0.2" max="2.4" step="0.05"></label>'
      + '<div class="cl-mar-l"><span>Maré <b class="cl-mar-vm"></b></span><div class="cl-mar-seg"><button type="button" data-m="fixa">Mar fixo</button><button type="button" data-m="lua">Fase da lua</button><button type="button" data-m="dia">Maré do dia</button></div><small class="cl-mar-dm"></small></div>'
      + '<label class="cl-mar-l"><span>Velocidade da luz do farol <b class="cl-mar-vl"></b></span><input class="cl-mar-lz" type="range" min="0.25" max="3" step="0.05"></label>'
      + '<button type="button" class="cl-mar-reset">Restaurar padrão</button>';
    var io = corpo.querySelector('.cl-mar-o'), id = corpo.querySelector('.cl-mar-d'), vo = corpo.querySelector('.cl-mar-vo'), vd = corpo.querySelector('.cl-mar-vd'), segs = corpo.querySelectorAll('.cl-mar-seg button'), dm = corpo.querySelector('.cl-mar-dm'), il = corpo.querySelector('.cl-mar-lz'), vl = corpo.querySelector('.cl-mar-vl');
    function mostrar() { io.value = CFG.ondas; id.value = CFG.dist; vo.textContent = Math.round(CFG.ondas * 100) + '%'; vd.textContent = Math.round(CFG.dist * 100) + '%'; var DM = { fixa: 'Ondas sempre iguais, a qualquer hora.', lua: 'Lua nova e cheia: ondas maiores. Quartos: mar calmo.', dia: 'O nível sobe e desce ~2 vezes por dia, seguindo a lua.' }; segs.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === CFG.mare); }); dm.textContent = DM[CFG.mare]; il.value = CFG.luz; vl.textContent = Math.round(CFG.luz * 100) + '%'; }
    io.addEventListener('input', function () { CFG.ondas = +io.value; mostrar(); salvarMar(); });
    id.addEventListener('input', function () { CFG.dist = +id.value; mostrar(); salvarMar(); });
    segs.forEach(function (b) { b.addEventListener('click', function () { CFG.mare = b.getAttribute('data-m'); mostrar(); salvarMar(); }); });
    il.addEventListener('input', function () { CFG.luz = +il.value; mostrar(); salvarMar(); });
    corpo.querySelector('.cl-mar-reset').addEventListener('click', function () { CFG.ondas = 1; CFG.dist = 1; CFG.luz = 1; CFG.mare = 'fixa'; mostrar(); salvarMar(); });
    mostrar();
    if (W.BXJanela) { W.BXJanela.abrir({ titulo: 'Mar e farol', icone: 'tune', classe: 'bx-janela-mar', corpo: corpo }); return; }
    var ov = D.createElement('div'); ov.className = 'cl-li-overlay cl-mar-ov'; var cx = D.createElement('div'); cx.className = 'cl-li-cartao';
    var fe = D.createElement('button'); fe.type = 'button'; fe.className = 'cl-li-fechar'; fe.textContent = 'Fechar'; cx.appendChild(corpo); cx.appendChild(fe); ov.appendChild(cx); D.body.appendChild(ov);
    function sair() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    fe.addEventListener('click', sair); ov.addEventListener('click', function (e) { if (e.target === ov) sair(); });
  }
  function abrirInfoLua() {
    var d = agoraD(), fr = faseLua(d), SIN = 29.530588853, k = (1 - Math.cos(2 * Math.PI * fr)) / 2, ix = indiceLua(fr);
    var corpo = D.createElement('div'); corpo.className = 'cl-luainfo';
    corpo.innerHTML = '<div class="cl-li-topo"><svg viewBox="-13 -13 26 26" class="cl-li-svg" aria-hidden="true"><circle r="12.5" class="cl-li-halo"/><circle r="9.5" class="cl-li-escura"/><path class="cl-li-clara"/></svg>' +
      '<div class="cl-li-id"><b class="cl-li-nome"></b><span class="cl-li-sub"></span></div></div>' +
      '<p class="cl-li-txt"></p><p class="cl-li-hoje"></p><p class="cl-li-mare"></p><h4>Próximas fases</h4><ul class="cl-li-lista"></ul><p class="cl-li-nota"></p>';
    function q(c) { return corpo.querySelector(c); }
    q('.cl-li-clara').setAttribute('d', luaPath(fr, 9.5));
    q('.cl-li-nome').textContent = NOMES_LUA[ix];
    q('.cl-li-sub').textContent = Math.round(k * 100) + '% iluminada · ' + (fr * SIN).toFixed(1).replace('.', ',') + ' dias de 29,5';
    q('.cl-li-txt').textContent = TXT_LUA[ix];
    var tm = 12 + fr * 24, hh = function (x) { x = ((x % 24) + 24) % 24; var H = Math.floor(x), M = Math.round((x - H) * 60); if (M === 60) { H = (H + 1) % 24; M = 0; } return H + 'h' + (M ? (M < 10 ? '0' : '') + M : ''); };
    var hora = horaAtual(), uu = ((((hora - tm + 6) % 24) + 24) % 24) / 12, noCeu = uu <= 1 && ix !== 0;
    q('.cl-li-hoje').textContent = ix === 0 ? '🌑 Hoje a Lua quase não aparece: está perto do Sol, nasce e se põe junto com ele.'
      : (noCeu ? '🌙 Agora a Lua está no céu. ' : '🌙 Agora a Lua está abaixo do horizonte. ') + 'Hoje ela nasce por volta das ' + hh(tm - 6) + ' e se põe por volta das ' + hh(tm + 6) + ' (horários aproximados).';
    q('.cl-li-mare').textContent = '🌊 ' + MARE_LUA[ix];
    var alvos = [['Lua nova', 0], ['Quarto crescente', 0.25], ['Lua cheia', 0.5], ['Quarto minguante', 0.75]].map(function (a) { var dias = ((a[1] - fr + 1) % 1) * SIN; return { n: a[0], dias: dias, data: new Date(d.getTime() + dias * 86400000) }; }).sort(function (a, b) { return a.dias - b.dias; });
    var ul = q('.cl-li-lista');
    alvos.forEach(function (a) { var li = D.createElement('li'), n = D.createElement('span'), dt = D.createElement('b'); n.textContent = a.n; dt.textContent = dataCurta(a.data); li.appendChild(n); li.appendChild(dt); ul.appendChild(li); });
    q('.cl-li-nota').textContent = 'Datas aproximadas (±1 dia). Vista do hemisfério ' + (SUL ? 'sul' : 'norte') + '. No modo Automático, o sol e a lua da capa seguem a hora do seu aparelho e esta fase.';
    if (W.BXJanela) { W.BXJanela.abrir({ titulo: 'Fase da Lua', icone: 'bedtime', classe: 'bx-janela-lua', corpo: corpo }); return; }
    var ov = D.createElement('div'); ov.className = 'cl-li-overlay'; var cx = D.createElement('div'); cx.className = 'cl-li-cartao';
    var fe = D.createElement('button'); fe.type = 'button'; fe.className = 'cl-li-fechar'; fe.textContent = 'Fechar'; cx.appendChild(corpo); cx.appendChild(fe); ov.appendChild(cx); D.body.appendChild(ov);
    function sair() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    fe.addEventListener('click', sair); ov.addEventListener('click', function (e) { if (e.target === ov) sair(); });
  }

  function atualizarBotoes(mostrar) {
    var m = modoCena();
    lista.forEach(function (o) {
      if (!o.btn) return;
      var ex = m === 'auto' ? ' · hora real, ' + nomeLua(faseLua(agoraD())).toLowerCase() : '';
      o.btn.setAttribute('data-modo', m); o.btn.setAttribute('aria-label', 'Cena da capa: ' + ROTULO[m] + ex + ' (toque para trocar)'); o.btn.title = 'Cena da capa: ' + ROTULO[m] + ex;
      o.btn.querySelector('.cl-cena-txt').textContent = ROTULO[m];
      if (mostrar) { o.btn.classList.add('mostra'); clearTimeout(o.btnT); o.btnT = setTimeout(function () { o.btn.classList.remove('mostra'); }, 1700); }
    });
  }
  function ciclarCena() {
    var prox = { auto: 'dia', dia: 'noite', noite: 'auto' }[modoCena()];
    try { W.localStorage.setItem(CHAVE_CENA, prox); } catch (e) {}
    atualizarBotoes(true); lista.forEach(function (o) { desenhar(o, t); });
  }

  function montar(capa) {
    if (capa.__liq) return capa.__liq;
    var svg = el('svg', 'capa-liq'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('preserveAspectRatio', 'none');
    var defs = el('defs'), g = el('linearGradient'); g.setAttribute('id', 'cl-brilho-' + lista.length); g.setAttribute('x1', '0'); g.setAttribute('x2', '1'); g.setAttribute('y1', '0'); g.setAttribute('y2', '0');
    [['0', 'rgba(212,251,245,0)'], ['0.5', 'rgba(212,251,245,.95)'], ['1', 'rgba(212,251,245,0)']].forEach(function (s) { var st = el('stop'); st.setAttribute('offset', s[0]); st.setAttribute('stop-color', s[1]); g.appendChild(st); });
    defs.appendChild(g); svg.appendChild(defs);
    var paths = [], idx = lista.length;
    var ceu = criarCeu(svg, defs, idx);
    function camada(n) { var p = el('path', CAMADAS[n].cls); svg.appendChild(p); paths[n] = p; }
    camada(0);
    var ilha = ilhaComFarol(svg, defs, idx);
    camada(1); camada(2);
    var borda = el('path', 'cl-borda'); svg.appendChild(borda);
    var glints = [], gl = el('g', 'cl-glints'); svg.appendChild(gl);
    for (var q = 0; q < 28; q++) { var ln = el('path', 'cl-glint'); gl.appendChild(ln); glints.push({ e: ln, x: Math.random(), f: 0.08 + Math.random() * 0.9, v: 0.004 + Math.random() * 0.012, ph: Math.random() * 6.28, sp: 0.8 + Math.random() * 1.6 }); }
    var brilho = el('path', 'cl-brilho'); brilho.setAttribute('stroke', 'url(#cl-brilho-' + idx + ')'); svg.appendChild(brilho);
    capa.insertBefore(svg, capa.firstChild);
    var btn = D.createElement('button'); btn.type = 'button'; btn.className = 'cl-cena-btn';
    btn.innerHTML = ICONES.auto + ICONES.dia + ICONES.noite + '<span class="cl-cena-txt"></span>';
    btn.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); ciclarCena(); });
    capa.appendChild(btn);
    var ib = D.createElement('button'); ib.type = 'button'; ib.className = 'cl-info-btn'; ib.title = 'Fase da Lua e informações'; ib.setAttribute('aria-label', 'Fase da Lua e informações');
    ib.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.3" fill="currentColor"/></svg>';
    ib.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); abrirInfoLua(); });
    capa.appendChild(ib);
    var sb = D.createElement('button'); sb.type = 'button'; sb.className = 'cl-signo-btn'; sb.title = 'Signo do mês e horóscopo'; sb.setAttribute('aria-label', 'Signo do mês e horóscopo');
    sb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 5.8l1.5 4.7 4.7 1.5-4.7 1.5L12 18.2l-1.5-4.7L5.8 12l4.7-1.5z" fill="currentColor"/></svg>';
    sb.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); if (W.BXSignos) W.BXSignos.abrir(); });
    capa.appendChild(sb);
    var gb = D.createElement('button'); gb.type = 'button'; gb.className = 'cl-conf-btn'; gb.title = 'Ajustar o mar e a luz do farol'; gb.setAttribute('aria-label', 'Ajustar o mar e a luz do farol');
    gb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="16" cy="7" r="2.4" fill="currentColor"/><circle cx="8" cy="17" r="2.4" fill="currentColor"/></svg>';
    gb.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); abrirConfMar(); });
    if (!capa.hasAttribute('data-sem-ajustes')) capa.appendChild(gb);
    var o = { ceu: ceu, btn: btn, cena: '', capa: capa, svg: svg, paths: paths, borda: borda, glints: glints, brilho: brilho, ilha: ilha, w: 0, h: 0, vis: true, fase: Math.random() * 6.28 };
    capa.__liq = o; lista.push(o);
    if (W.ResizeObserver) new ResizeObserver(function () { medir(o); desenhar(o, t); }).observe(capa);
    if (W.IntersectionObserver) new IntersectionObserver(function (e) { o.vis = !!(e[0] && e[0].isIntersecting); if (o.vis) agendar(); }, { threshold: 0.01 }).observe(capa);
    medir(o); desenhar(o, t); atualizarBotoes(false);
    return o;
  }
  // ilha pequena com uma palmeira e o farol; o feixe gira "em perspectiva": cada facho é achatado por cos(ângulo) e, quando aponta
  // para quem olha, vira um clarão na lanterna (mesma ideia da luz do farol da barra de baixo)
  var FUNDO_ILHA = 170;   // profundidade (unid. locais) do leito do mar abaixo do nível da água
  function ilhaComFarol(svg, defs, idx) {
    var rg = el('radialGradient'); rg.setAttribute('id', 'cl-halo-' + idx);
    [['0', 'rgba(255,240,170,.95)'], ['0.35', 'rgba(255,226,120,.45)'], ['1', 'rgba(255,214,96,0)']].forEach(function (a) { var st = el('stop'); st.setAttribute('offset', a[0]); st.setAttribute('stop-color', a[1]); rg.appendChild(st); });
    var lg = el('linearGradient'); lg.setAttribute('id', 'cl-facho-' + idx); lg.setAttribute('x1', '0'); lg.setAttribute('x2', '1'); lg.setAttribute('y1', '0'); lg.setAttribute('y2', '0');
    [['0', 'rgba(255,240,170,.95)'], ['0.45', 'rgba(255,226,120,.42)'], ['1', 'rgba(255,214,96,0)']].forEach(function (a) { var st = el('stop'); st.setAttribute('offset', a[0]); st.setAttribute('stop-color', a[1]); lg.appendChild(st); });
    defs.appendChild(rg); defs.appendChild(lg);
    var g = el('g', 'cl-ilha');
    function pa(cls, d, parent) { var p = el('path', cls); p.setAttribute('d', d); (parent || g).appendChild(p); return p; }
    // palmeira (esquerda da ilha)
    var palma = el('g', 'cl-palma'); palma.setAttribute('transform', 'translate(8 10)'); g.appendChild(palma);
    pa('cl-tronco', 'M-33 -10 Q-31 -24 -28 -36 L-26 -36 Q-29 -23 -30 -10Z', palma);
    ['M-27 -36 Q-36 -44 -46 -38 Q-37 -41 -27 -35Z', 'M-27 -36 Q-32 -48 -42 -50 Q-33 -46 -27 -35Z', 'M-27 -36 Q-23 -48 -14 -50 Q-21 -45 -27 -35Z', 'M-27 -36 Q-16 -43 -8 -37 Q-17 -39 -27 -35Z'].forEach(function (d) { pa('cl-folha', d, palma); });
    // penhasco encostado na lateral direita da capa: topo de musgo, paredão facetado, mar batendo na base
    // costão em lajes: degraus de pedra descendo até o mar, planos claros e escuros, fendas e tufos de grama
    pa('cl-r2', 'M-52 7 L-36 2 L-32 6 L-30 22 L-44 28 L-58 16Z M-10 -1 L40 -1 L30 14 L6 20 L-8 14Z M14 44 L40 40 L70 50 L60 70 L30 80Z M50 24 L70 18 L110 22 L100 44 L70 50Z');
    pa('cl-r1d', 'M-72 21 L-58 16 L-44 28 L-46 40 L-62 44 L-78 31Z M-44 28 L-30 22 L-24 40 L-34 50 L-46 40Z');
    pa('cl-r2d', 'M-94 36 L-78 31 L-62 44 L-66 56 L-84 60 L-100 46Z M-62 44 L-46 40 L-34 50 L-38 64 L-56 66 L-66 56Z M30 14 L40 -1 L80 0 L70 18 L50 24Z M6 20 L30 14 L50 24 L40 40 L14 44Z M70 50 L100 44 L140 52 L130 80 L90 78Z M-30 22 L-8 14 L6 20 L14 44 L-4 56 L-24 40Z');
    // ilha rochosa: massa de pedra que desce até o leito do mar e se alarga na base (F = profundidade do leito)
    var F = FUNDO_ILHA, sd = 7;
    function al() { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; }
    function lx(y) { var u = Math.max(0, Math.min(1, (y - 60) / (F - 60))); return -100 - Math.pow(u, 1.35) * 330; }
    var leito = el('path', 'cl-leito'); leito.setAttribute('d', 'M-1600 ' + (F + 3) + ' Q-900 ' + (F - 5) + ' -430 ' + (F - 1) + ' Q0 ' + (F - 4) + ' 400 ' + (F + 2) + ' L400 600 L-1600 600Z'); g.insertBefore(leito, g.firstChild);
    var cont = 'M' + lx(F).toFixed(1) + ' ' + (F + 2);
    for (var yc = F - 14; yc >= 60; yc -= 14) cont += ' L' + (lx(yc) - al() * 8).toFixed(1) + ' ' + yc;
    cont += ' L-104 62';
    var r3 = pa('cl-r3', cont + ' L-100 46 L-94 36 L-78 31 L-72 21 L-58 16 L-52 7 L-36 2 L-10 -1 L240 0 L240 ' + (F + 2) + 'Z');
    g.insertBefore(r3, leito.nextSibling);
    for (var yy = 80; yy < F - 8; yy += 36) {
      var hh = Math.min(34 + al() * 12, F - yy + 3);
      for (var xx = lx(yy + hh * 0.5) - 4 - al() * 6; xx < 250; ) {
        var ww = 30 + al() * 34, j = function () { return (al() - 0.5) * 10; };
        var cl = al() < 0.5 ? 'cl-r2d' : (al() < 0.6 ? 'cl-r2' : 'cl-r1d');
        var d = 'M' + xx.toFixed(1) + ' ' + (yy + j()).toFixed(1) + ' L' + (xx + ww).toFixed(1) + ' ' + (yy + j()).toFixed(1) + ' L' + (xx + ww + j() * 0.6).toFixed(1) + ' ' + Math.min(F + 2, yy + hh + j()).toFixed(1) + ' L' + (xx + j() * 0.6).toFixed(1) + ' ' + Math.min(F + 2, yy + hh + j()).toFixed(1) + 'Z';
        pa(cl, d);
        xx += ww + 3 + al() * 3;
      }
    }
    // pedras soltas no leito, ao pé da ilha
    for (var kp = 0; kp < 9; kp++) { var px = lx(F) - 20 - kp * 38 - al() * 22, pw = 10 + al() * 16; pa('cl-leito-pedra', 'M' + px.toFixed(1) + ' ' + (F + 3) + ' L' + (px + pw * 0.2).toFixed(1) + ' ' + (F - pw * 0.55).toFixed(1) + ' L' + (px + pw * 0.7).toFixed(1) + ' ' + (F - pw * 0.7).toFixed(1) + ' L' + (px + pw).toFixed(1) + ' ' + (F + 3) + 'Z'); }
    var gs = el('linearGradient'); gs.setAttribute('id', 'cl-prof-' + idx); gs.setAttribute('gradientUnits', 'userSpaceOnUse'); gs.setAttribute('x1', '0'); gs.setAttribute('x2', '0'); gs.setAttribute('y1', '48'); gs.setAttribute('y2', String(F));
    [['0', 'rgba(3,16,36,0)'], ['1', 'rgba(3,16,36,.45)']].forEach(function (a) { var st = el('stop'); st.setAttribute('offset', a[0]); st.setAttribute('stop-color', a[1]); gs.appendChild(st); });
    defs.appendChild(gs);
    var sb = el('path', 'cl-prof'); sb.setAttribute('d', cont + ' L-100 48 L240 48 L240 ' + (F + 2) + 'Z'); sb.setAttribute('fill', 'url(#cl-prof-' + idx + ')'); g.appendChild(sb);
    pa('cl-r0', 'M-36 2 L-52 7 L-50 10 L-32 6Z M-58 16 L-72 21 L-70 24 L-55 20Z M-78 31 L-94 36 L-92 39 L-75 35Z');
    pa('cl-fenda', 'M-52 7 L-58 16 L-72 21 L-78 31 L-94 36 M-44 28 L-46 40 L-62 44 L-66 56 M-30 22 L-34 50 L-38 64 M-8 14 L6 20 L30 14 L40 -1 M30 14 L50 24 L70 18 L80 0 M6 20 L14 44 L40 40 L50 24 M40 40 L70 50 L100 44 M14 44 L30 80 M70 50 L60 70 L90 78');
    pa('cl-realce', 'M-52 7 L-36 2 L-10 -1 L130 0 M-72 21 L-58 16 M-94 36 L-78 31 M-8 14 L6 20 L30 14 M50 24 L70 18 L110 22');
    pa('cl-musgo', 'M-36 2 L-10 -1 L140 -1 L140 2.5 L0 3.5 L-30 4.5 L-38 4Z');
    pa('cl-musgo', 'M-100 46 L-99 40 L-97 46 L-95 41 L-93 47Z M-82 31 L-81 26 L-79 31 L-77 27 L-76 32Z M-62 17 L-61 12 L-59 17Z M-45 29 L-44 24 L-42 29 L-40 25 L-39 30Z');
    // lajes soltas no nível da água
    pa('cl-r1d', 'M-114 54 L-109 45 L-99 43 L-93 49 L-96 58Z M-92 62 L-88 54 L-78 53 L-74 60 L-78 66Z');
    pa('cl-r0', 'M-109 45 L-99 43 L-98 48 L-108 50Z M-88 54 L-78 53 L-77 58 L-87 59Z');
    pa('cl-fenda', 'M-108 50 L-109 45 M-108 50 L-96 58 M-87 59 L-88 54');
    var FACE = 'M-114 ' + FUNDO_ILHA + ' L-114 46 L-94 36 L-78 31 L-72 21 L-58 16 L-52 7 L-36 2 L-32 6 L-30 22 L-24 40 L-20 ' + FUNDO_ILHA + 'Z';
    var cr = el('clipPath'); cr.setAttribute('id', 'cl-rocha-' + idx); var crp = el('path'); crp.setAttribute('d', FACE); cr.appendChild(crp); defs.appendChild(cr);
    var gm = el('g'); gm.setAttribute('clip-path', 'url(#cl-rocha-' + idx + ')'); g.appendChild(gm);
    var agua = pa('cl-agua-pedra', 'M-70 100 L-10 100Z', gm);
    var crista = pa('cl-crista', 'M-70 44 L-10 44', gm);
    var espuma = pa('cl-espuma', 'M-76 44 Q-66 41.6 -56 43.6 Q-46 41.2 -36 43.8 Q-26 41.6 -18 43.6 Q-10 42 -4 44.4 Q-10 46.6 -18 45.6 Q-28 47.2 -38 45.8 Q-48 47.2 -58 45.8 Q-68 47 -76 44Z');
    var bolhas = [], gb = el('g', 'cl-bolhas'); g.appendChild(gb);
    for (var kb = 0; kb < 12; kb++) { var bo = el('circle', 'cl-bolha'); bo.setAttribute('r', (0.9 + (kb % 4) * 0.45).toFixed(2)); gb.appendChild(bo); bolhas.push(bo); }
    var gotas = [], gg = el('g', 'cl-respingo'); g.appendChild(gg);
    for (var k = 0; k < 14; k++) { var gt = el('circle', 'cl-gota'); gt.setAttribute('r', (0.7 + (k % 3) * 0.45).toFixed(2)); gg.appendChild(gt); gotas.push(gt); }
    // farol desenhado do zero: torre alta e esguia, faixas escuras com janelas, galeria com grade, lanterna de vidro com cúpula
    var cx = 0, cy = -62;
    var halo = el('circle', 'cl-halo'); halo.setAttribute('cx', cx); halo.setAttribute('cy', cy); halo.setAttribute('r', 24); halo.setAttribute('fill', 'url(#cl-halo-' + idx + ')'); g.appendChild(halo);
    var torre = el('g', 'cl-torre'); g.appendChild(torre);
    var CORPO = 'M-8.2 0 L-5.6 -52 L5.6 -52 L8.2 0Z';
    var cp = el('clipPath'); cp.setAttribute('id', 'cl-corpo-' + idx); var cpp = el('path'); cpp.setAttribute('d', CORPO); cp.appendChild(cpp); defs.appendChild(cp);
    pa('cl-t-corpo', CORPO, torre);
    var fx = el('g'); fx.setAttribute('clip-path', 'url(#cl-corpo-' + idx + ')'); torre.appendChild(fx);
    pa('cl-t-faixa', 'M-10 -11 H10 V-21 H-10Z M-10 -30 H10 V-40 H-10Z', fx);
    pa('cl-t-sombra', 'M2.6 -52 L10 -52 L10 0 L4.6 0Z', fx);
    pa('cl-t-janela', 'M-1 -14.5 H1 V-18 H-1Z M-1 -33.5 H1 V-37 H-1Z', torre);
    pa('cl-t-detalhe', 'M-2.2 0 V-5.6 Q0 -8.8 2.2 -5.6 V0Z', torre);
    pa('cl-t-plat', 'M-9.6 0 V-3 H9.6 V0Z', torre);
    pa('cl-t-grade', 'M-9 -3 V-6.4 M-6 -3 V-6.4 M-3 -3 V-6.4 M0 -3 V-6.4 M3 -3 V-6.4 M6 -3 V-6.4 M9 -3 V-6.4 M-9.4 -6.4 H9.4', torre);
    pa('cl-t-degrau', 'M-4 0 H4 V1 H-4Z M-5.2 1 H5.2 V2 H-5.2Z', torre);
    pa('cl-t-galeria', 'M-10 -52 H10 V-54.4 H-10Z', torre);
    pa('cl-t-apoio', 'M-8.2 -52 H8.2 L6.8 -50 H-6.8Z', torre);
    pa('cl-t-grade', 'M-9.3 -54.4 V-60 M-6.2 -54.4 V-60 M-3.1 -54.4 V-60 M0 -54.4 V-60 M3.1 -54.4 V-60 M6.2 -54.4 V-60 M9.3 -54.4 V-60 M-9.7 -60 H9.7', torre);
    pa('cl-t-base', 'M-5.6 -54.4 H5.6 V-56 H-5.6Z', torre);
    pa('cl-t-vidro', 'M-4.4 -56 H4.4 V-67 H-4.4Z', torre);
    pa('cl-t-esquadria', 'M-1.5 -56 V-67 M1.5 -56 V-67 M-4.4 -56 H4.4 V-67 H-4.4Z', torre);
    pa('cl-t-cornija', 'M-7 -67 H7 V-68.6 H-7Z', torre);
    pa('cl-t-telhado', 'M-7 -68.6 Q-5 -69.6 -4.6 -72 Q-3 -75.4 0 -75.8 Q3 -75.4 4.6 -72 Q5 -69.6 7 -68.6Z', torre);
    pa('cl-t-pinaculo', 'M-0.45 -75.2 H0.45 V-79.2 H-0.45Z', torre);
    var bola = el('circle', 'cl-t-bola'); bola.setAttribute('cx', 0); bola.setAttribute('cy', -79.6); bola.setAttribute('r', 1.1); torre.appendChild(bola);
    var lamp = el('circle', 'cl-lampada'); lamp.setAttribute('cx', cx); lamp.setAttribute('cy', cy); lamp.setAttribute('r', 2.6); g.appendChild(lamp);
    // dois fachos opostos saindo da lanterna
    var feixes = el('g', 'cl-feixes'); feixes.setAttribute('transform', 'translate(' + cx + ',' + cy + ')'); g.appendChild(feixes);
    var f1 = el('path', 'cl-facho'), f2 = el('path', 'cl-facho');
    f1.setAttribute('d', 'M0 -1.6 L150 -22 L150 22 L0 1.6Z'); f2.setAttribute('d', 'M0 -1.6 L150 -22 L150 22 L0 1.6Z');
    f1.setAttribute('fill', 'url(#cl-facho-' + idx + ')'); f2.setAttribute('fill', 'url(#cl-facho-' + idx + ')');
    feixes.appendChild(f1); feixes.appendChild(f2);
    svg.appendChild(g);
    return { bolhas: bolhas, agua: agua, crista: crista, espuma: espuma, gotas: gotas, g: g, halo: halo, lamp: lamp, f1: f1, f2: f2, cx: cx, cy: cy };
  }
  function posicionarIlha(o) {
    // a ilha fica à direita, com a base escondida atrás das ondas; tudo em escala pela altura da capa
    var hh = hE(o.h), off = o.h - hh;
    var s = 0.78 * Math.max(0.62, Math.min(1.5, hh / 150)), x = o.w * (o.w < 520 ? 0.80 : 0.88), yb = off + Math.max(hh * 0.43, 90 * s + 4);
    o.escala = s; o.ilha.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + yb.toFixed(1) + ') scale(' + s.toFixed(3) + ')');   // penhasco encostado na lateral direita
  }
  function acender(o, tt) {
    var ang = parado() || semFarol() ? 0 : tt * 6.2832 / PERIODO;
    var c = Math.cos(ang);
    var frente = parado() || semFarol() ? 0.25 : Math.pow(1 - Math.abs(c), 3);   // 1 quando o facho aponta para quem olha
    o.ilha.f1.setAttribute('transform', 'scale(' + c.toFixed(3) + ',1)');
    o.ilha.f2.setAttribute('transform', 'scale(' + (-c).toFixed(3) + ',1)');
    var fo = semFarol() ? 0 : 0.18 + 0.82 * Math.abs(c);
    o.ilha.f1.style.opacity = o.ilha.f2.style.opacity = fo.toFixed(3);
    o.ilha.halo.style.opacity = (0.35 + 0.65 * frente).toFixed(3);
    o.ilha.halo.setAttribute('r', (20 + 9 * frente).toFixed(1));
    o.ilha.lamp.style.opacity = (0.8 + 0.2 * frente).toFixed(3);
    var lf = Math.max(0, Math.min(1, 1.25 - 1.5 * (o.f || 0)));   // a luz esmaece conforme o sol sobe e só acende à noite
    o.ilha.f1.style.opacity = o.ilha.f2.style.opacity = (fo * lf).toFixed(3); o.ilha.halo.style.opacity = ((0.35 + 0.65 * frente) * lf).toFixed(3); o.ilha.lamp.style.opacity = ((0.8 + 0.2 * frente) * lf).toFixed(3);
  }
  var MARE = 6.4;   // segundos por onda batendo
  function mar(o, tt) {
    var il = o.ilha, par = parado(), i, x;
    var fase = par ? 0.25 : (tt / MARE) % 1;
    var sobe = Math.pow(Math.sin(fase * 3.1416), 2);   // 0 recuada, 1 no máximo
    var base = 46 + (o.mareDy || 0) - 17 * sobe * (o.mareRise || 1);                          // y menor = água mais alta no paredão
    var topo = [];
    for (x = -72; x <= -8; x += 3) topo.push(x + ' ' + (base + 1.5 * Math.sin(x * 0.12 + tt * 2.0) + 0.7 * Math.sin(x * 0.24 - tt * 2.6)).toFixed(2));
    il.agua.setAttribute('d', 'M' + topo.join('L') + 'L-8 100L-72 100Z');
    il.crista.setAttribute('d', 'M' + topo.join('L'));
    il.espuma.style.opacity = (0.35 + 0.65 * sobe).toFixed(2);
    il.espuma.setAttribute('transform', 'translate(-62 ' + (base - 44).toFixed(2) + ')');
    for (i = 0; i < il.bolhas.length; i++) {   // espuma em bolhas na linha d'água, balançando com a maré
      var bo = il.bolhas[i], bx = -112 + i * 6.5 + 2 * Math.sin(tt * 1.3 + i * 1.9);
      bo.setAttribute('cx', bx.toFixed(1));
      bo.setAttribute('cy', (base + 1.2 + 1.6 * Math.sin(tt * 2.1 + i * 2.3) - (i % 3)).toFixed(1));
      bo.style.opacity = (0.25 + 0.6 * sobe * (0.6 + 0.4 * Math.sin(tt * 1.7 + i))).toFixed(2);
    }
    for (i = 0; i < il.gotas.length; i++) {   // respingos lançados quando a onda bate no paredão
      var gt = il.gotas[i];
      var f = par ? -1 : (((tt / MARE) - 0.42 - (i % 7) * 0.012) % 1 + 1) % 1, dur = 0.28;
      if (f < 0 || f > dur) { gt.style.opacity = 0; continue; }
      var u = f / dur;
      var x0 = -102 - (i % 5) * 4, vx = -(5 + (i % 4) * 3), vy = 18 + (i % 5) * 5;
      gt.setAttribute('cx', (x0 + vx * u * 2).toFixed(1));
      gt.setAttribute('cy', (base - 3 - vy * u + 24 * u * u).toFixed(1));
      gt.style.opacity = (1 - u).toFixed(2);
    }
  }
  function medir(o) {
    var w = o.capa.clientWidth, h = o.capa.clientHeight;
    if (!w || !h) return false;
    o.w = w; o.h = h; o.svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); posicionarIlha(o); posicionarCeu(o); return true;
  }
  function y(c, h, px, w, tt, fase, A, N) {
    A = A || 1; N = N || 0; var ha = Math.min(h, 250) * CFG.ondas;   // a amplitude das ondas não cresce com a tela
    var ks = px / (Math.min(w, 560) * CFG.ondas) * 6.2832, kr = px / (Math.min(w, 220) * CFG.ondas) * 6.2832;   // em telas largas aparecem mais ondas, do mesmo tamanho
    var ph = tt * c.s1 + c.fase + fase;
    var ondulacao = Math.sin(ks * c.f1 * 0.8 + ph * 0.7) * 0.8 + Math.sin(ks * c.f1 * 1.7 - ph * 0.5 + 1.3) * 0.25;   // marola longa e suave
    var ondinhas = Math.sin(kr * c.f2 + tt * c.s2 + c.fase * 0.6 + fase) * 0.55 + Math.sin(kr * c.f1 * 1.6 + ph + 2.1) * 0.3;   // ondinhas miúdas por cima
    return h * (0.55 + (c.nivel - 0.55) * CFG.dist) - N * 0.035 * h + A * ha * (c.a1 * 1.15 * ondulacao + c.a2 * 0.8 * ondinhas);
  }

  // em capas muito altas (topo do site) o mar mantém o tamanho e a altura de uma capa normal, ancorado no pé da cena
  function hE(h) { return Math.min(h, 380); }
  function desenhar(o, tt) {
    var w = o.w, h = o.h; if (!w || !h) return;
    var passo = Math.max(4, Math.min(6, Math.round(w / 90))), i, px, mf = mareFator();
    o.mareRise = mf.rise; o.mareDy = -mf.nv * 0.035 * hE(h) / (o.escala || 1);
    var ultimaFrente = null;
    CAMADAS.forEach(function (c, idx) {
      var d = 'M-2 ' + (h + 2), topo = [];
      for (px = -passo; px <= w + passo; px += passo) { var yy = y(c, hE(h), px, w, tt, o.fase, mf.amp, mf.nv) + (h - hE(h)); topo.push(px.toFixed(1) + ' ' + yy.toFixed(1)); }
      d = 'M' + topo.join('L') + 'L' + (w + passo) + ' ' + (h + 2) + 'L' + (-passo) + ' ' + (h + 2) + 'Z';
      o.paths[idx].setAttribute('d', d);
      if (idx === 0) o.topo0 = topo;
      if (idx === 1) o.borda.setAttribute('d', 'M' + topo.join('L'));
      if (idx === 2) ultimaFrente = topo;
    });
    ceuAnim(o, tt);
    acender(o, tf);
    mar(o, t);
    // espuma correndo pela crista (carneirinhos) e brilhos de luz na superfície
    o.borda.setAttribute('stroke-dashoffset', (-tt * 14).toFixed(1));
    var c1 = CAMADAS[1], par = parado();
    o.glints.forEach(function (gq) {
      var px = ((gq.x + (par ? 0 : tt * gq.v)) % 1) * w, topoY = y(c1, hE(h), px, w, tt, o.fase, mf.amp, mf.nv) + (h - hE(h));
      var gy = topoY + 5 + gq.f * (h - topoY - 8), len = 4 + 20 * gq.f;
      gq.e.setAttribute('d', 'M' + px.toFixed(1) + ' ' + gy.toFixed(1) + 'h' + len.toFixed(1));
      gq.e.style.opacity = par ? 0.25 : (0.85 * Math.pow(Math.max(0, Math.sin(tt * gq.sp + gq.ph)), 3)).toFixed(2);
    });
    // fio de luz que corre pela crista da camada da frente
    o.brilho.setAttribute('d', 'M' + ultimaFrente.join('L'));
  }
  function passo(now) {
    raf = 0;
    if (D.hidden) { ultimo = 0; return; }
    if (!ultimo) ultimo = now;
    var dt = Math.min((now - ultimo) / 1000, 0.05); ultimo = now;
    var algum = false;
    lista = lista.filter(function (o) { return o.capa.isConnected; });
    lista.forEach(function (o) {
      if (o.capa.classList.contains('com-capa') || !o.vis) return;
      if (!o.w && !medir(o)) return;
      algum = true;
    });
    if (!algum) { ultimo = 0; return; }
    if (!parado()) { t += dt; tf += dt * CFG.luz; }
    lista.forEach(function (o) { if (!o.capa.classList.contains('com-capa') && o.vis && o.w) desenhar(o, t); });
    if (!parado()) raf = requestAnimationFrame(passo); else ultimo = 0;
  }
  function agendar() { if (!raf && !D.hidden) raf = requestAnimationFrame(passo); }

  function varrer() {
    D.querySelectorAll(SEL).forEach(function (c) { if (!c.classList.contains('com-capa')) { montar(c); c.classList.add('capa-liq-on'); } });
    agendar();
  }
  // capas podem surgir/trocar depois (abrir perfil de outra pessoa, remover a imagem de capa): observa o DOM de leve
  var pend = 0;
  if (W.MutationObserver) new MutationObserver(function () { if (pend) return; pend = setTimeout(function () { pend = 0; varrer(); }, 120); })
    .observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  D.addEventListener('visibilitychange', function () { if (!D.hidden) { ultimo = 0; agendar(); } });
  W.addEventListener('bluxxy:dock-anim', function () { lista.forEach(function (o) { desenhar(o, t); }); agendar(); });
  new MutationObserver(function () { lista.forEach(function (o) { desenhar(o, t); }); }).observe(D.documentElement, { attributes: true, attributeFilter: ['class', 'data-tema'] });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', varrer); else varrer();
})();
