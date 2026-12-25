// Pelicula: pasa las hojas sola, con cartela en cada capitulo. Al final vuelve a empezar.
(function () {
  var r = document.documentElement, T = window.TRAMA; if (!T) return;
  var CAP = { quienes: 'Quiénes somos', trayectoria: 'Nuestro camino', personas: 'A quién acompañamos', equipo: 'Equipo y logros', calidad: 'Calidad reconocida', administraciones: 'Confianza y solvencia' };
  var hojas = [].slice.call(document.querySelectorAll('main section')), main = document.querySelector('main');
  var carta = document.createElement('section'); carta.id = 'capitulo'; carta.lang = 'es'; main.appendChild(carta);
  var pasos = [], nc = 0;
  hojas.forEach(function (h) { if (CAP[h.id]) pasos.push({ e: carta, cap: ++nc, tit: CAP[h.id] }); pasos.push({ e: h }); });
  var i = 0, t = 0, dur = 7, ocupada = false, espera = 0, ult = 0, vela = null, cambio = 0;
  var b = document.getElementById('boton-anim'), mando = document.getElementById('mando');
  function peli() { return r.classList.contains('peli'); }
  function pausada() { return r.classList.contains('pausada'); }
  function sobra() { return Math.max(0, r.scrollHeight - innerHeight); }

  function duracion(p) {
    if (p.cap) return 3.5;
    if (p.e.id === 'portada') return 7;
    if (p.e.id === 'contraportada') return 14;
    var palabras = p.e.textContent.trim().split(/\s+/).length;
    return Math.max(7.5, Math.min(p.e.id === "municipios" ? 13 : 18, 2.5 + palabras / 5.5), sobra() / 110 + 5);
  }
  function monta(p) {
    hojas.concat(carta).forEach(function (h) { h.classList.remove('activa'); });
    if (p.cap) {
      carta.innerHTML = '<p class="n">Capítulo ' + p.cap + '</p><h2>' + p.tit.split(' ').map(function (w, k) { return '<span class="pal" style="--i:' + k + '">' + w + '</span>'; }).join(' ') + '</h2><hr><img src="img/raton-corro3.png" alt="">';
      carta.style.setProperty('--W', main.clientWidth + 'px');
    } else T.prepara(p.e);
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
  function empieza(n) {
    T.anima(true); r.classList.add('peli'); r.classList.remove('pausada'); dispatchEvent(new Event('ajusta'));
    hojas.forEach(function (h) { [].forEach.call(h.querySelectorAll('img[loading]'), function (m) { m.loading = 'eager'; }); });
    i = n || 0; t = 0; ocupada = false; monta(pasos[i]); llega(pasos[i]); dur = duracion(pasos[i]); despierta(); rotula();
  }
  function acaba() {
    var e = pasos[i].cap ? pasos[i + 1].e : pasos[i].e;
    r.classList.remove('peli', 'pausada'); duerme(); hojas.concat(carta).forEach(function (h) { h.classList.remove('activa'); });
    hojas.forEach(function (h) { T.observa(h); }); dispatchEvent(new Event('ajusta')); e.scrollIntoView(); rotula();
  }

  b.addEventListener('click', function () { if (peli()) pausa(!pausada()); else { T.anima(!r.classList.contains('anim')); rotula(); } });
  document.getElementById('modo').addEventListener('click', function () {
    if (peli()) return acaba();
    var h = hojas.filter(function (x) { return x.getBoundingClientRect().bottom > innerHeight * .4; })[0] || hojas[0];
    empieza(pasos.map(function (p) { return p.e; }).indexOf(h));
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
  addEventListener('resize', function () { if (peli()) setTimeout(function () { dur = duracion(pasos[i]); carta.style.setProperty('--W', main.clientWidth + 'px'); cambio = 1; }, 60); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) despierta(); });

  requestAnimationFrame(cuadro);
  if (T.puede && !T.quieto) { if (history.scrollRestoration) history.scrollRestoration = 'manual'; empieza(0); } else rotula();
  window.PELI = { ir: ir, pasos: pasos, donde: function () { return { i: i, t: t, dur: dur, id: pasos[i].e.id, cap: pasos[i].cap, sobra: sobra() }; } };
})();
