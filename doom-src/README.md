# Исходники Freedoom для браузера

`doom.html` собран из этих файлов.

- `doomgeneric/` — движок [doomgeneric](https://github.com/ozkl/doomgeneric) (коммит `e257a09`), основан на исходном коде DOOM. Лицензия GPL-2.0, см. `doomgeneric-LICENSE`.
- `doomgeneric/doomgeneric_web.c` — платформенный слой для браузера, написан для этого проекта: вывод в canvas, ввод из JS, звуки и музыка через WebAudio, без SDL.
- `shell.html` — страница: интерфейс, сенсорное управление, синтезатор MIDI, загрузка уровней.
- `build.py` — собирает `doom.html` из `shell.html`, движка и сжатого WAD.
- `FREEDOOM-COPYRIGHT` — лицензия Freedoom (BSD). WAD взят из пакета Ubuntu `freedoom` 0.13.0.

## Сборка (Ubuntu 24.04)

```sh
sudo apt-get install emscripten
apt-get download freedoom && dpkg-deb -x freedoom_*.deb fd
mkdir out && gzip -9 -c fd/usr/share/games/doom/freedoom1.wad > out/freedoom1.wad.gz
cd doomgeneric
SRC=$(grep '^SRC_DOOM' Makefile.emscripten | sed 's/SRC_DOOM = //; s/doomgeneric_emscripten.o/doomgeneric_web.o/; s/i_sdlmusic.o//; s/i_sdlsound.o//; s/\.o/.c/g')
emcc -O2 -DFEATURE_SOUND -DDOOMGENERIC_RESX=320 -DDOOMGENERIC_RESY=200 -w $SRC \
  -s ENVIRONMENT=web -s SINGLE_FILE=1 -s ALLOW_MEMORY_GROWTH=1 -s INITIAL_MEMORY=67108864 \
  -s FORCE_FILESYSTEM=1 -s INVOKE_RUN=0 -s EXPORTED_FUNCTIONS='["_main","_dg_key"]' \
  -s EXPORTED_RUNTIME_METHODS='["FS","callMain","IDBFS"]' -lidbfs.js -o ../out/doom.js
cd .. && python3 build.py out
```
