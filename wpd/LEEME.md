# Lector de WordPerfect

`lector.js` permite a la aplicación «Imagen corporativa» leer documentos de WordPerfect (.wpd) dentro del navegador. El documento no se envía a ningún servidor.

Contiene, compiladas sin cambios con Emscripten 3.1.6 desde el código de Ubuntu 24.04, estas bibliotecas libres (licencia MPL 2.0 o LGPL 2.1; aquí se usan con la MPL 2.0, incluida en `LICENCIA_MPL.txt`):

- libwpd 0.10.3 y libwpg 0.3.4: https://libwpd.sourceforge.net y https://libwpg.sourceforge.net
- librevenge 0.0.5: https://sourceforge.net/projects/libwpd/ (la parte de ZIP se sustituye por `zip.cpp`)

`lector.cpp`, `zip.cpp` y `compila.sh` son los archivos propios con los que se genera.
