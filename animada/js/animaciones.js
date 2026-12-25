(function () {
  var raiz = document.documentElement, $ = function (s, f) { [].forEach.call(document.querySelectorAll(s), f); };
  raiz.classList.add('js');
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var puede = 'IntersectionObserver' in window;

  // Palabras sueltas en los titulos y en las frases de las administraciones
  $('h1,h2,#confianza div:not(.pie)>p:first-child', function (e) {
    var i = 0;
    [].slice.call(e.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (p) {
        if (!p.trim()) { f.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement('span'); s.className = 'pal'; s.textContent = p; s.style.setProperty('--i', i++); f.appendChild(s);
      });
      e.replaceChild(f, n);
    });
    e.classList.add('a', 't');
  });

  function marca(sel, extra) { $(sel, function (e) { if (!e.classList.contains('pie')) { e.classList.add('a'); if (extra) e.classList.add(extra); } }); }
  marca('section>p:not(.pie)'); marca('.cifra'); marca('li'); marca('.raton'); marca('section>h3');
  marca('#portada>div>p'); marca('#mision>div:not(.pie):not(.foto)');
  marca('#valores>div:not(.pie):not(.foto)>div'); marca('#comunidad>div:not(.pie)>div');
  marca('#igualdad>div:not(.pie):not(.foto)>div'); marca('#logros>div:not(.pie):not(.foto)>div');
  marca('#calidad>div:not(.pie):not(.foto)>div,#reconocimientos>div:not(.pie):not(.foto)>div');
  marca('#calidad .sello,#reconocimientos .sello');
  marca('#trayectoria>div:not(.pie):not(.foto)>div,#crecimiento>div:nth-of-type(2)>div,#administraciones>div:nth-of-type(2)>div', 'fila');
  marca('#crecimiento>div[style*="F4AD15"],#municipios>div[style*="F4AD15"]', 'caja');
  marca('#municipios>div>p[style*="F4F1EC"]', 'chip');
  marca('#confianza>div:not(.pie):not(.foto)>div>p:last-child');
  marca('#territorio>div:nth-of-type(1)'); marca('#territorio>div:nth-of-type(2)>div,#personas>div:not(.pie):not(.foto)>div');
  marca('#contraportada>div:not(.foto),#contraportada>.boton,#contraportada>img[alt^="Logotipo"]');
  marca('.barra,#personas div[style*="height:26px"]', 'barraH'); marca('#economia div[style*="24px 24px 0 0"]', 'barraV');
  var np = 0; $('#territorio path[fill="#F4AD15"]', function (e) { e.classList.add('prov'); e.style.setProperty('--i', np++); });

  // Cifras que cuentan hasta su valor
  var cifras = [];
  $('.cifra .n,#personas>p:nth-of-type(1),#personas div>p:last-child,#territorio .barra+p,#comunidad h3+p,#economia div>p:first-child', function (e) {
    var m = /^([\d.]+(?:,\d+)?)(\s.*)?$/.exec(e.textContent.trim());
    if (!m || e.children.length || cifras.some(function (c) { return c.e === e; })) return;
    var dec = (m[1].split(',')[1] || '').length;
    cifras.push({ e: e, fin: e.textContent, v: parseFloat(m[1].replace(/\./g, '').replace(',', '.')), dec: dec, cola: m[2] || '' });
    e.style.fontVariantNumeric = 'tabular-nums'; e.classList.add('cuenta');
  });
  function escribe(v, dec) { var p = v.toFixed(dec).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+$)/g, '.'); return p.join(','); }
  function cuenta(c) {
    if (c.hecho) return; c.hecho = true; var t0;
    (function paso(t) {
      if (!t0) t0 = t || performance.now();
      var k = Math.min(1, ((t || t0) - t0) / 1500);
      if (k >= 1 || !raiz.classList.contains('anim')) { c.e.textContent = c.fin; return; }
      c.e.textContent = escribe(c.v * (1 - Math.pow(1 - k, 3)), c.dec) + c.cola; requestAnimationFrame(paso);
    })();
  }

  // Nieve, hojas, confeti, luciernagas y burbujas sobre algunos dibujos
  function lluvia(id, n, tipo) {
    var f = document.querySelector('#' + id + ' .foto'); if (!f) return;
    var c = document.createElement('div'); c.className = 'copos'; c.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i'), r = Math.random, t = 6 + r() * 9, h = '';
      if (tipo === 'nieve') h = 'top:0;border-radius:50%;background:#B9CCDC;--k:cae;width:' + t + 'px;height:' + t + 'px';
      if (tipo === 'hojas') h = 'top:0;border-radius:0 100% 0 100%;background:' + ['#C8452D', '#E08A2B', '#8FA33A'][i % 3] + ';--k:cae;width:' + (t + 9) + 'px;height:' + (t + 5) + 'px';
      if (tipo === 'confeti') h = 'top:0;border-radius:3px;background:' + ['#F4AD15', '#D5472F', '#2B8A96', '#FFFFFF'][i % 4] + ';--k:cae;width:' + (t + 2) + 'px;height:' + (t * .6 + 3) + 'px';
      if (tipo === 'luz') h = 'top:' + (25 + r() * 60) + '%;border-radius:50%;background:#FFE27A;box-shadow:0 0 14px 5px rgba(255,220,110,.6);--k:luz;width:7px;height:7px';
      if (tipo === 'burbujas') h = 'top:' + (45 + r() * 25) + '%;border-radius:50%;border:3px solid rgba(255,255,255,.9);--k:flota;width:' + (t + 5) + 'px;height:' + (t + 5) + 'px';
      var dur = 5 + r() * 5;
      s.style.cssText = h + ';left:' + (r() * 98) + '%;--x:' + (r() * 90 - 45).toFixed(0) + 'px;--v:' + dur.toFixed(1) + 's;--r:-' + (r() * dur).toFixed(1) + 's';
      c.appendChild(s);
    }
    f.firstElementChild.appendChild(c);
  }
  lluvia('quienes', 26, 'nieve'); lluvia('trayectoria', 12, 'hojas');
  lluvia('equipo', 22, 'confeti'); lluvia('logros', 14, 'burbujas'); lluvia('municipios', 14, 'luz'); lluvia('contraportada', 12, 'hojas');

  function muestra(e) {
    if (e.classList.contains('ya')) return;
    e.classList.add('ya');
    cifras.forEach(function (c) { if (raiz.classList.contains('anim') && (c.e === e || e.contains(c.e))) cuenta(c); });
  }
  var ver = null;
  if (puede) {
    ver = new IntersectionObserver(function (l) {
      var i = 0;
      l.filter(function (x) { return x.isIntersecting; }).forEach(function (x) {
        var e = x.target, dentro = e.parentElement.closest('.a');
        if (!dentro) e.style.setProperty('--d', Math.min(i++, 12) * 0.08 + 's');
        muestra(e); ver.unobserve(e);
      });
    }, { rootMargin: '0px 0px -3% 0px' });
    $('.a', function (e) { ver.observe(e); });
    var vista = new IntersectionObserver(function (l) { l.forEach(function (x) { x.target.classList.toggle('vista', x.isIntersecting); }); });
    $('.foto,#tela', function (e) { vista.observe(e); });
  }

  // Barra de avance con el raton caminante
  var av = document.getElementById('avance'), ba = av.querySelector('i'), ra = av.querySelector('span'), antes = 0, reposo, oculta, pide = false;
  function pinta(k) { ba.style.transform = 'scaleX(' + k + ')'; ra.style.transform = 'translateX(' + k * av.clientWidth + 'px)'; }
  function avanza() {
    pide = false; if (raiz.classList.contains('peli')) { ra.classList.remove('atras'); return; }
    var total = raiz.scrollHeight - innerHeight, y = Math.max(0, scrollY), k = total > 0 ? Math.min(1, y / total) : 0;
    pinta(k);
    if (Math.abs(y - antes) > 2) { ra.classList.toggle('atras', y < antes); av.classList.add('anda'); clearTimeout(reposo); reposo = setTimeout(function () { av.classList.remove('anda'); }, 260); av.classList.add('visto'); clearTimeout(oculta); oculta = setTimeout(function () { av.classList.remove('visto'); }, 1300); }
    antes = y;
    if (total - y < 6) $('#contraportada .a:not(.ya)', muestra); // el final de la pagina siempre se ve
  }
  addEventListener('scroll', function () { if (!pide) { pide = true; requestAnimationFrame(avanza); } }, { passive: true });
  addEventListener('resize', avanza);

  // Al tocar un raton, da un brinco
  $('.raton', function (e) {
    e.addEventListener('click', function () {
      if (!e.animate) return;
      e.animate([{ transform: 'none' }, { transform: 'translateY(-70px) rotate(-12deg)', offset: .3 }, { transform: 'translateY(-60px) rotate(14deg)', offset: .5 }, { transform: 'translateY(0) scale(1.12,.85)', offset: .8 }, { transform: 'none' }], { duration: 750, easing: 'ease-in-out' });
    });
  });

  function pon(si) {
    raiz.classList.toggle('anim', si);
    if (!si) cifras.forEach(function (c) { c.e.textContent = c.fin; });
  }
  pon(puede && !quieto); avanza();
  // lo que necesita la pelicula (pelicula.js)
  function de(s) { return [].slice.call(s.querySelectorAll('.a')); }
  window.TRAMA = {
    puede: puede, quieto: quieto, anima: pon, avance: pinta,
    prepara: function (s) { de(s).forEach(function (e) { e.classList.remove('ya'); if (ver) ver.unobserve(e); }); cifras.forEach(function (c) { if (s.contains(c.e)) { c.hecho = false; c.e.textContent = c.fin; } }); },
    observa: function (s) { de(s).forEach(function (e) { if (!e.classList.contains('ya') && ver) ver.observe(e); }); },
    todo: function (s) { de(s).forEach(muestra); }
  };
})();
