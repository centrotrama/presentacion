// Musica de fondo. Los navegadores no dejan sonar nada hasta el primer toque: se intenta al abrir y, si no, empieza al tocar.
(function () {
  var a = document.getElementById('sonido'), b = document.getElementById('boton-musica'), aviso = document.getElementById('aviso-musica'), r = document.documentElement;
  if (!a || !b) return;
  var quiere = true, meta = 0, reloj = 0, VOL = .8;
  function parada() { return r.classList.contains('pausada') || document.hidden; }
  function pinta() {
    var suena = quiere && !a.paused; b.classList.toggle('callada', !suena);
    b.setAttribute('aria-label', suena ? 'Quitar la música' : 'Poner la música'); b.title = b.getAttribute('aria-label');
  }
  function sube(v, fin) { // entra y sale poco a poco
    meta = v; clearInterval(reloj);
    reloj = setInterval(function () {
      var d = meta - a.volume; if (Math.abs(d) < .03) { a.volume = meta; clearInterval(reloj); if (fin) fin(); return; }
      a.volume += d > 0 ? .03 : -.05 < d ? d : -.05;
    }, 40);
    if (fin) setTimeout(function () { if (meta === 0) { clearInterval(reloj); fin(); } }, 900); // iPhone no deja cambiar el volumen
  }
  function suena() {
    if (!quiere || parada()) return Promise.resolve();
    try { if (a.paused) a.volume = 0; } catch (e) {}
    var p = a.play(); return (p || Promise.resolve()).then(function () { sube(VOL); quita(); pinta(); });
  }
  function calla() { sube(0, function () { a.pause(); pinta(); }); }
  function quita() { aviso.hidden = true; ['click', 'touchend', 'keydown'].forEach(function (t) { removeEventListener(t, primero, true); }); }
  function primero(e) {
    if (e.target.closest && e.target.closest('#boton-musica,#boton-anim,a')) return;
    suena().catch(function () {});
  }
  ['click', 'touchend', 'keydown'].forEach(function (t) { addEventListener(t, primero, true); });
  b.addEventListener('click', function () {
    if (quiere && !a.paused) { quiere = false; quita(); calla(); b.classList.add('callada'); }
    else { quiere = true; clearInterval(reloj); suena().catch(pinta); }
  });
  function sigue() { if (parada()) { if (!a.paused) calla(); } else if (quiere && aviso.hidden) suena().catch(function () {}); }
  new MutationObserver(sigue).observe(r, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { a.pause(); pinta(); } else sigue(); });
  a.addEventListener('playing', pinta); a.addEventListener('pause', pinta);
  aviso.hidden = false; pinta();
  if (r.classList.contains('peli')) suena().catch(pinta);
  setTimeout(function () { if (!aviso.hidden) aviso.classList.add('breve'); }, 14000);
})();
