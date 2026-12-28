// Presentacion breve de Trama (menos de un minuto). Las escenas cambian con los compases de la musica.
(function () {
  var COMPAS = 4 * 60 / 116, r = document.documentElement, $ = function (s) { return document.querySelector(s); };
  var E = [].slice.call(document.querySelectorAll('.e')), ini = [], tot = 0;
  E.forEach(function (e) { ini.push(tot); tot += +e.dataset.b * COMPAS; });
  var t = 0, ult = 0, act = -1, quieta = false, fin = false, z = 1, son = $('#sonido'), quiere = true, aviso = $('#aviso'), bm = $('#musica'), bp = $('#pausa');

  function numeros(e, dt) { // cifras que corren hasta su valor
    [].forEach.call(e.querySelectorAll('.n'), function (n) {
      var a = +n.dataset.a, de = +(n.dataset.de || 0), li = n.closest('li'), d = li ? parseFloat(li.style.getPropertyValue('--d')) * COMPAS / 4 : .1;
      var k = Math.max(0, Math.min(1, (dt - d) / (n.dataset.sin ? 1.1 : .9))), v = Math.round(de + (a - de) * (1 - Math.pow(1 - k, 3)));
      var s = n.dataset.sin ? String(v) : String(v).replace(/\B(?=(\d{3})+$)/g, '.'); if (n.textContent !== s) n.textContent = s;
    });
  }
  function pon(i) {
    if (i === act) return; var a = E[act], b = E[i];
    E.forEach(function (e) { if (e !== a) e.classList.remove('sale', 'on'); });
    if (a) { a.classList.remove('on'); a.classList.add('sale'); clearTimeout(pon.q); pon.q = setTimeout(function () { a.classList.remove('sale'); }, 620); }
    b.style.zIndex = ++z; b.classList.remove('sale'); void b.offsetWidth; b.classList.add('on'); act = i;
  }
  function pinta() {
    var k = Math.min(1, t / tot), v = $('#via'); v.firstElementChild.style.transform = 'scaleX(' + k + ')'; v.lastElementChild.style.transform = 'translateX(' + k * v.clientWidth + 'px)';
  }
  function cuadro(h) {
    var dt = Math.min(.1, (h - ult) / 1000 || 0); ult = h;
    if (!quieta && !fin) {
      t += dt;
      if (!son.paused && Math.abs(son.currentTime - t) < .5) t += (son.currentTime - t) * .08; // va al paso de la musica
      if (t >= tot) { t = tot; fin = true; rotula(); }
      var i = E.length - 1; while (i > 0 && t < ini[i]) i--;
      pon(i); pinta();
    }
    if (act >= 0) numeros(E[act], t - ini[act]);
    requestAnimationFrame(cuadro);
  }
  function rotula() {
    r.classList.toggle('quieta', quieta || fin); bp.setAttribute('aria-label', fin ? 'Verla otra vez' : quieta ? 'Seguir' : 'Parar');
    var s = !son.paused; bm.classList.toggle('callada', !s); bm.setAttribute('aria-label', s ? 'Quitar la música' : 'Poner la música');
  }
  function toca() { // el primer sonido necesita un toque en la pantalla
    if (!quiere || quieta || t > tot + 3) return Promise.resolve();
    try { son.currentTime = Math.min(t, son.duration || t); son.volume = .85; } catch (e) {}
    return Promise.resolve(son.play()).then(function () { aviso.hidden = true; rotula(); }).catch(rotula);
  }
  function para(si) {
    quieta = si; document.getAnimations && document.getAnimations().forEach(function (a) { si ? a.pause() : a.play(); });
    if (si) son.pause(); else if (aviso.hidden) toca(); rotula();
  }
  function empieza() { t = 0; fin = false; quieta = false; if (act === 0) { E[0].classList.remove('on'); act = -1; } pon(0); if (aviso.hidden) toca(); rotula(); }

  bp.addEventListener('click', function () { if (fin) empieza(); else para(!quieta); });
  $('#otra').addEventListener('click', empieza);
  bm.addEventListener('click', function () { if (!son.paused) { quiere = false; son.pause(); aviso.hidden = true; } else { quiere = true; if (fin) empieza(); aviso.hidden = true; toca(); } rotula(); });
  ['click', 'keydown'].forEach(function (n) { addEventListener(n, function (e) { if (aviso.hidden || (e.target.closest && e.target.closest('#musica,#pausa,#otra,a'))) return; toca(); }); });
  addEventListener('keydown', function (e) { if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); fin ? empieza() : para(!quieta); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) son.pause(); else if (!quieta && !fin && aviso.hidden) toca(); });
  son.addEventListener('ended', rotula); son.addEventListener('pause', rotula); addEventListener('resize', pinta);

  // la musica se carga entera: asi puede saltar siempre al punto exacto de la pelicula
  if (window.fetch) fetch(son.getAttribute('src')).then(function (x) { if (!x.ok) throw 0; return x.blob(); }).then(function (m) { var sonaba = !son.paused; son.src = URL.createObjectURL(m); if (sonaba) son.addEventListener('loadedmetadata', function () { toca(); }, { once: true }); }).catch(function () {});

  var listo = false;
  function abre() {
    if (listo) return; listo = true; requestAnimationFrame(cuadro); pon(0); rotula(); toca();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(function () { para(true); }, 2600);
  }
  // espera a la letra y a los dibujos de la portada, como mucho 2,5 segundos
  Promise.all([document.fonts ? document.fonts.load('900 40px Nunito') : 0].concat([].map.call(E[0].querySelectorAll('img'), function (m) { return m.decode ? m.decode().catch(function () {}) : 0; }))).then(abre, abre); setTimeout(abre, 2500);
  window.BREVE = { ir: function (s) { t = s; }, total: tot, ini: ini, estado: function () { return [act, +t.toFixed(2), fin, !son.paused, +son.currentTime.toFixed(2)]; } };
})();
