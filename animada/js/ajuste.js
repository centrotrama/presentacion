// Reconoce la pantalla y elige el tamano y la colocacion. Se repite al girar el movil o cambiar la ventana.
(function () {
  var r = document.documentElement, wa = 0, ha = 0, BANDA = 60;
  function modo(w, h) { return w < 600 ? 'movil' : w / h < 1.05 ? 'tableta' : 'ancho'; }
  function ajustar() {
    var w = r.clientWidth, h = window.innerHeight;
    if (w === wa && Math.abs(h - ha) < (r.classList.contains('peli') ? 3 : 130)) return; // la barra del navegador que aparece y desaparece
    var sec = null, parte = 0;
    if (wa) [].some.call(document.querySelectorAll('section'), function (s) { // recuerda por donde iba la lectura
      var b = s.getBoundingClientRect(); if (b.bottom > h * .3) { sec = s; parte = (h * .3 - b.top) / b.height; return true; }
    });
    wa = w; ha = h;
    var m = modo(w, h), z, st = r.style, medio = m === 'tableta' && r.classList.contains('peli');
    if (medio) m = 'movil'; r.classList.toggle('medio', medio);
    if (medio) z = w / 860;
    else if (m === 'movil') z = w / 640;
    else if (m === 'tableta') z = w / 1080;
    else z = Math.min(Math.max(Math.min(w / 1700, h / 900), .5), w / 1390);
    z *= window.ESCALA || 1;
    r.classList.remove('movil', 'tableta', 'ancho'); r.classList.add(m); r.classList.toggle('bajo', m === 'ancho' && h < 520);
    st.setProperty('--z', z); st.setProperty('--dx', (w / z - 1080) + 'px');
    st.setProperty('--alto', (h - BANDA) / z + 'px');
    if (m === 'ancho') {
      var W = w / z, f = Math.min(W * .46, W - 1000), pad = Math.max(50, (W - f - 960) / 2);
      st.setProperty('--f', f + 'px'); st.setProperty('--fm', f + 'px'); st.setProperty('--pad', pad + 'px'); st.setProperty('--mitad', W / 2 + 'px');
    }
    if (sec) { var b = sec.getBoundingClientRect(); window.scrollBy(0, b.top + b.height * parte - h * .3); }
  }
  r.classList.add('js'); ajustar();
  document.addEventListener('DOMContentLoaded', function () { wa = 0; ajustar(); });
  addEventListener('resize', ajustar);
  addEventListener('ajusta', function () { wa = 0; ajustar(); });
  addEventListener('orientationchange', function () { setTimeout(ajustar, 250); });
})();
