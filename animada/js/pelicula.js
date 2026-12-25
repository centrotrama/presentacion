// Pelicula: pasa las hojas sola, con una hoja de titulo antes de cada bloque. Al final vuelve a empezar.
(function () {
  var r = document.documentElement, T = window.TRAMA; if (!T) return;
  var CAP = { quienes: 'Quiénes somos', trayectoria: 'Nuestro camino', personas: 'A quién acompañamos', equipo: 'Equipo y logros', calidad: 'Calidad reconocida', administraciones: 'Confianza y solvencia' };
  var hojas = [].slice.call(document.querySelectorAll('main section')), main = document.querySelector('main');
  var carta = document.createElement('section'); carta.id = 'capitulo'; carta.lang = 'es'; main.appendChild(carta);
  var pasos = [], ENTERO = { portada: 1, contraportada: 1, territorio: 1 };

  // --- Reparto: cada hoja cabe entera en la pantalla; si no cabe, se divide en varias ---
  function escala(k) { if (window.ESCALA !== k) { window.ESCALA = k; dispatchEvent(new Event('ajusta')); } }
  function piezas(h) { // cabecera (se repite) y bloques que se pueden repartir
    var cab = [], blo = [], ya = false, une = null;
    [].forEach.call(h.children, function (e) {
      if (e.matches('.foto,.raton,.pie')) return;
      if (!ya) { cab.push(e); if (/^H[12]$/.test(e.tagName)) ya = true; return; }
      if (e.tagName === 'H3') { une = e; return; }
      if (une) { blo.push([une, e]); une = null; return; }
      if (e.matches('.nota') && blo.length) { blo[blo.length - 1].push(e); return; }
      if (e.tagName === 'DIV' && !e.matches('.cifras,.caja') && h.id !== 'economia' && h.id !== 'mision') {
        var l = e.querySelectorAll('li'); [].forEach.call(l.length ? l : e.children, function (x) { blo.push([x]); }); return;
      }
      blo.push([e]);
    });
    return { cab: cab, blo: blo, rat: h.querySelector('.raton'), cohete: h.id === 'crecimiento' };
  }
  function ensena(P, d, a, rat) {
    P.blo.forEach(function (g, k) { g.forEach(function (x) { x.classList.toggle('fuera', k < d || k >= a); }); });
    if (P.rat) P.rat.classList.toggle('fuera', !rat || (P.cohete && a < P.blo.length));
  }
  // regla de medir dentro de la propia pagina: asi da igual como mida cada navegador los tamanos ampliados
  var regla = document.createElement('div'); regla.style.cssText = 'position:absolute;left:0;top:0;width:1px;visibility:hidden;pointer-events:none;height:var(--alto)'; regla.setAttribute('aria-hidden', 'true'); main.appendChild(regla);
  function cabe(h) { return h.getBoundingClientRect().height <= regla.getBoundingClientRect().height + 2; }
  function llena(h, P) { // cuantos bloques entran en cada parte
    var n = P.blo.length, p = [], d = 0, a;
    while (d < n) { a = d + 1; ensena(P, d, a, false); while (a < n) { ensena(P, d, a + 1, false); if (!cabe(h)) break; a++; } p.push([d, a]); d = a; }
    if (p.length > 1) { // iguala las partes para que ninguna quede casi vacia
      var m = p.length, eq = [], q = 0, bien = true;
      for (var k = 0; k < m; k++) { var c = Math.ceil((n - q) / (m - k)); eq.push([q, q + c]); q += c; }
      bien = eq.every(function (x) { ensena(P, x[0], x[1], false); return cabe(h); });
      if (bien) p = eq;
    }
    return p;
  }
  function reparte() {
    var antes = [].slice.call(main.querySelectorAll('.activa')); antes.forEach(function (x) { x.classList.remove('activa'); });
    r.classList.add('midiendo'); pasos = [];
    hojas.forEach(function (h) {
      var P = piezas(h), n = P.blo.length, k, S = r.classList.contains('movil') ? [1, .93] : [1, .92, .85];
      h.classList.add('activa'); if (CAP[h.id]) pasos.push({ e: carta, cap: 1, tit: CAP[h.id] });
      for (k = 0; k < S.length; k++) { escala(S[k]); ensena(P, 0, n, true); if (cabe(h)) break; ensena(P, 0, n, false); if (cabe(h)) break; }
      if (k < S.length || ENTERO[h.id]) {
        k = Math.min(k, S.length - 1);
        if (ENTERO[h.id]) for (var z = S[k]; z > .6 && !cabe(h); z -= .04) { escala(z); S[k] = z; }
        ensena(P, 0, n, true); pasos.push({ e: h, P: P, d: 0, a: n, z: S[k], rat: cabe(h) });
      } else {
        var mejor = null; S.forEach(function (z) { escala(z); var p = llena(h, P); if (!mejor || p.length < mejor.p.length) mejor = { p: p, z: z }; });
        escala(mejor.z);
        mejor.p.forEach(function (x, q) { ensena(P, x[0], x[1], true); pasos.push({ e: h, P: P, d: x[0], a: x[1], z: mejor.z, rat: cabe(h), parte: q }); });
      }
      h.classList.remove('activa');
    });
    r.classList.remove('midiendo'); antes.forEach(function (x) { x.classList.add('activa'); });
  }
  var i = 0, t = 0, dur = 7, ocupada = false, espera = 0, ult = 0, vela = null, cambio = 0;
  var b = document.getElementById('boton-anim'), mando = document.getElementById('mando');
  function peli() { return r.classList.contains('peli'); }
  function pausada() { return r.classList.contains('pausada'); }
  function sobra() { return Math.max(0, r.scrollHeight - innerHeight); }

  function duracion(p) {
    if (p.cap) return 2.7;
    if (p.e.id === 'portada') return 5.5;
    if (p.e.id === 'contraportada') return 11;
    var palabras = p.e.innerText.trim().split(/\s+/).length;
    return Math.max(p.parte === undefined ? 5 : 3.4, Math.min(p.e.id === "municipios" ? 10 : 13, 1.6 + palabras / 8), sobra() / 110 + 5);
  }
  function monta(p) {
    hojas.concat(carta).forEach(function (h) { h.classList.remove('activa'); });
    if (p.cap) {
      carta.innerHTML = '<h2>' + p.tit.split(' ').map(function (w, k) { return '<span class="pal" style="--i:' + k + '">' + w + '</span>'; }).join(' ') + '</h2><hr><img src="img/raton-corro3.png" alt="">';
      carta.style.setProperty('--W', main.clientWidth + 'px');
      escala(1);
    } else {
      escala(p.z); ensena(p.P, p.d, p.a, p.rat); T.prepara(p.e);
      if (p.parte) p.P.cab.forEach(function (x) { x.classList.add('ya'); });
    }
    p.e.classList.add('activa'); scrollTo(0, 0);
  }
  function llega(p) { if (!p.cap && peli()) T.observa(p.e); }

  function ir(n, atras) {
    if (ocupada) return;
    n = (n + pasos.length) % pasos.length;
    if (atras && pasos[n].cap) n = (n - 1 + pasos.length) % pasos.length;
    var p = pasos[n], tipo = p.cap || n === 0 ? 'telon' : pasos[i].cap ? 'iris' : 'hoja';
    if (atras) tipo = 'hoja';
    i = n; t = 0; ocupada = true; espera = 0;
    function fin() { r.classList.remove('hoja', 'telon', 'iris', 'atras', 'funde'); dur = duracion(p); ocupada = false; }
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      r.classList.add(tipo); if (atras) r.classList.add('atras');
      var v = document.startViewTransition(function () { monta(p); });
      setTimeout(function () { llega(p); }, 520);
      v.finished.then(fin, fin);
    } else {
      r.classList.add('funde');
      setTimeout(function () { monta(p); r.classList.remove('funde'); llega(p); fin(); }, 360);
    }
  }

  function cuadro(ahora) {
    var dt = Math.min(.1, (ahora - ult) / 1000 || 0); ult = ahora;
    if (peli()) {
      if (!pausada() && !ocupada && ahora > espera) {
        var s = sobra(), p = pasos[i];
        if (cambio && s > 4) { t = Math.max(t, dur * (.28 + .6 * Math.min(1, scrollY / s))); } // sigue desde donde la dejo el lector
        cambio = 0;
        t += dt;
        if (s > 4) { var k = Math.max(0, Math.min(1, (t / dur - .28) / .6)); if (k > 0) scrollTo(0, k * s); }
        if (!p.cap && t > dur * .86) T.todo(p.e);
        if (t >= dur) ir(i + 1);
      }
      T.avance((i + Math.min(1, t / dur)) / pasos.length);
    }
    requestAnimationFrame(cuadro);
  }

  function despierta() { // evita que la pantalla se apague durante la pelicula
    try { if (peli() && !pausada() && navigator.wakeLock && !vela) navigator.wakeLock.request('screen').then(function (w) { vela = w; w.addEventListener('release', function () { vela = null; }); }, function () {}); } catch (e) {}
  }
  function duerme() { if (vela) { vela.release(); vela = null; } }
  function rotula() {
    var m = !peli() ? (r.classList.contains('anim') ? 'Parar las animaciones' : 'Activar las animaciones') : pausada() ? 'Seguir la película' : 'Parar la película';
    b.setAttribute('aria-label', m); b.title = m;
    var parada = peli() ? pausada() : !r.classList.contains('anim');
    b.classList.toggle('parada', parada);
    document.getElementById('modo').textContent = peli() ? 'Leer a mi ritmo' : 'Ver la película';
  }
  function pausa(si) { r.classList.toggle('pausada', si); if (si) duerme(); else { cambio = 1; despierta(); } rotula(); }
  function cual(id) { for (var k = 0; k < pasos.length; k++) if (pasos[k].e.id === id) return k; return 0; }
  function empieza(n) {
    T.anima(true); r.classList.add('peli'); r.classList.remove('pausada'); dispatchEvent(new Event('ajusta'));
    hojas.forEach(function (h) { [].forEach.call(h.querySelectorAll('img[loading]'), function (m) { m.loading = 'eager'; }); });
    reparte(); i = typeof n === 'string' ? cual(n) : 0; t = 0; ocupada = false; monta(pasos[i]); llega(pasos[i]); dur = duracion(pasos[i]); despierta(); rotula();
  }
  function acaba() {
    var e = pasos[i].cap ? pasos[i + 1].e : pasos[i].e;
    [].forEach.call(document.querySelectorAll('.fuera'), function (x) { x.classList.remove('fuera'); }); window.ESCALA = 1;
    r.classList.remove('peli', 'pausada'); duerme(); hojas.concat(carta).forEach(function (h) { h.classList.remove('activa'); });
    hojas.forEach(function (h) { T.observa(h); }); dispatchEvent(new Event('ajusta')); e.scrollIntoView(); rotula();
  }

  b.addEventListener('click', function () { if (peli()) pausa(!pausada()); else { T.anima(!r.classList.contains('anim')); rotula(); } });
  document.getElementById('modo').addEventListener('click', function () {
    if (peli()) return acaba();
    var h = hojas.filter(function (x) { return x.getBoundingClientRect().bottom > innerHeight * .4; })[0] || hojas[0];
    empieza(h.id);
  });
  document.getElementById('ant').addEventListener('click', function () { ir(i - 1, true); });
  document.getElementById('sig').addEventListener('click', function () { ir(i + 1); });

  // Con el dedo: deslizar a los lados cambia de hoja; mover arriba o abajo hace una espera
  var x0, y0;
  function mira() { if (peli()) { espera = performance.now() + 10000; cambio = 1; } }
  addEventListener('wheel', mira, { passive: true });
  addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', mira, { passive: true });
  addEventListener('touchend', function (e) {
    if (!peli() || e.target.closest('button')) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.6 * Math.abs(dy)) ir(i + (dx < 0 ? 1 : -1), dx > 0);
  }, { passive: true });
  addEventListener('keydown', function (e) {
    if (!peli()) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); ir(i + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); ir(i - 1, true); }
    else if (e.key === ' ' && !(e.target.closest && e.target.closest('button,a'))) { e.preventDefault(); pausa(!pausada()); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') mira();
  });
  function rehaz() { // cambio de pantalla o de letra: vuelve a repartir y sigue por el mismo sitio
    if (!peli()) return;
    var id = pasos[i].cap ? pasos[i + 1].e.id : pasos[i].e.id, d = pasos[i].d || 0;
    window.ESCALA = 1; dispatchEvent(new Event('ajusta')); reparte(); i = cual(id);
    while (pasos[i + 1] && pasos[i + 1].e.id === id && pasos[i + 1].d <= d) i++;
    monta(pasos[i]); T.todo(pasos[i].e); dur = duracion(pasos[i]); t = Math.min(t, dur * .5);
  }
  var rr; addEventListener('resize', function () { clearTimeout(rr); rr = setTimeout(rehaz, 220); });
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('400 30px Nunito'), document.fonts.load('900 60px Nunito')]).then(function () { if (peli() && i === 0) { reparte(); monta(pasos[0]); llega(pasos[0]); } }, function () {});
  document.addEventListener('visibilitychange', function () { if (!document.hidden) despierta(); });

  requestAnimationFrame(cuadro);
  if (T.puede && !T.quieto) { if (history.scrollRestoration) history.scrollRestoration = 'manual'; empieza(0); } else rotula();
  window.PELI = { info: function (k) { var p = pasos[k]; return [p.e.id, p.d, p.a, p.z, p.rat]; }, tiempo: function () { var a = i, q = 0; pasos.forEach(function (p) { monta(p); q += duracion(p) + 1; }); monta(pasos[a]); return Math.round(q); }, ir: ir, total: function () { return pasos.length; }, donde: function () { return { i: i, t: t, dur: dur, id: pasos[i].e.id, cap: pasos[i].cap, sobra: sobra(), parte: pasos[i].parte, z: pasos[i].z, rat: pasos[i].rat }; } };
})();
