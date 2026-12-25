// Ajusta el tamaño de las paginas al ancho de la pantalla.
(function () {
  var main = document.querySelector('main');
  function ajustar() {
    var ancho = document.documentElement.clientWidth;
    main.style.zoom = ancho <= 760 ? ancho / 640 : Math.min(1, (ancho - 40) / 1080, 0.85);
  }
  ajustar();
  window.addEventListener('resize', ajustar);
})();
