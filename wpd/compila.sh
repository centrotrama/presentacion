set -e; cd /home/claude/wpd; R=src/librevenge-0.0.5 W=src/libwpd-0.10.3 G=src/libwpg-0.3.4
F="-Oz -std=c++14 -fexceptions -DNDEBUG -DBOOST_ALL_NO_LIB -Iinc -I$R/inc -I$R/src/lib -I$W/inc -I$W/src/lib -I$G/inc -I$G/src/lib -Wno-everything"
L="lector.cpp zip.cpp $(ls $R/src/lib/*.cpp | grep -vE 'ZipStream|CSV|Dummy|HTML|Raw|Presentation|TextSpreadsheet|TextDrawing|TextText') $W/src/lib/*.cpp $G/src/lib/*.cpp"
for f in $L; do o=obj/$(echo $f | tr / _).o; [ $o -nt $f ] || echo "$f $o"; done | xargs -P 8 -L 1 sh -c 'emcc '"$F"' -c $0 -o $1'
emcc -Oz -fexceptions obj/*.o -o lector.js -sMODULARIZE=1 -sEXPORT_NAME=LectorWpd -sSINGLE_FILE=1 -sALLOW_MEMORY_GROWTH=1 -sENVIRONMENT=web,node -sEXPORTED_FUNCTIONS=_malloc,_free,_lee,_texto,_largo -sEXPORTED_RUNTIME_METHODS=UTF8ToString,HEAPU8 -sFILESYSTEM=0
ls -l lector.js
