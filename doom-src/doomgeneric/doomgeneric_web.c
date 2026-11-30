// doomgeneric platform layer for the browser: canvas video, JS input, WebAudio sound/music.
// No SDL. Video/audio are handed to JS functions defined in the page (window.DG).

#include "doomkeys.h"
#include "m_argv.h"
#include "m_misc.h"
#include "doomgeneric.h"
#include "i_sound.h"
#include "i_timer.h"
#include "w_wad.h"
#include "z_zone.h"
#include "deh_str.h"
#include "memio.h"
#include "mus2mid.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <emscripten.h>

/* ---------- video ---------- */
EM_JS(void, js_draw, (const void *buf, int w, int h), { DG.draw(HEAPU8, buf, w, h); });
EM_JS(void, js_title, (const char *t), { DG.title(UTF8ToString(t)); });

void DG_Init(void) {}
void DG_DrawFrame(void) { js_draw(DG_ScreenBuffer, DOOMGENERIC_RESX, DOOMGENERIC_RESY); }
void DG_SleepMs(uint32_t ms) { double end = emscripten_get_now() + ms; while (emscripten_get_now() < end) {} }
uint32_t DG_GetTicksMs(void) { return (uint32_t)emscripten_get_now(); }
void DG_SetWindowTitle(const char *title) { js_title(title); }

/* ---------- input: JS pushes doom key codes ---------- */
#define KEYQUEUE_SIZE 64
static unsigned short keyq[KEYQUEUE_SIZE];
static unsigned int kw = 0, kr = 0;

EMSCRIPTEN_KEEPALIVE void dg_key(int pressed, int key)
{
    keyq[kw] = (unsigned short)(((pressed ? 1 : 0) << 8) | (key & 0xff));
    kw = (kw + 1) % KEYQUEUE_SIZE;
    if (kw == kr) kr = (kr + 1) % KEYQUEUE_SIZE; /* drop oldest on overflow */
}

int DG_GetKey(int *pressed, unsigned char *doomKey)
{
    if (kr == kw) return 0;
    unsigned short d = keyq[kr];
    kr = (kr + 1) % KEYQUEUE_SIZE;
    *pressed = d >> 8;
    *doomKey = d & 0xff;
    return 1;
}

/* ---------- sound effects ---------- */
EM_JS(void, js_sfx_start, (int ch, int id, const unsigned char *data, int len, int vol, int sep), { DG.sfxStart(HEAPU8, ch, id, data, len, vol, sep); });
EM_JS(void, js_sfx_update, (int ch, int vol, int sep), { DG.sfxUpdate(ch, vol, sep); });
EM_JS(void, js_sfx_stop, (int ch), { DG.sfxStop(ch); });
EM_JS(int, js_sfx_playing, (int ch), { return DG.sfxPlaying(ch) ? 1 : 0; });

int use_libsamplerate = 0;          /* referenced by i_sound.c config bindings */
float libsamplerate_scale = 0.65f;
static boolean use_sfx_prefix;
static snddevice_t sound_devices[] = { SNDDEVICE_SB, SNDDEVICE_PAS, SNDDEVICE_GUS, SNDDEVICE_WAVEBLASTER, SNDDEVICE_SOUNDCANVAS, SNDDEVICE_AWE32 };

static boolean Web_InitSound(boolean prefix) { use_sfx_prefix = prefix; return true; }
static void Web_ShutdownSound(void) {}
static int Web_GetSfxLumpNum(sfxinfo_t *sfx)
{
    char name[9];
    if (sfx->link != NULL) sfx = sfx->link;
    if (use_sfx_prefix) M_snprintf(name, sizeof(name), "ds%s", DEH_String(sfx->name));
    else M_StringCopy(name, DEH_String(sfx->name), sizeof(name));
    return W_GetNumForName(name);
}
static void Web_UpdateSound(void) {}
static void Web_UpdateSoundParams(int ch, int vol, int sep) { js_sfx_update(ch, vol, sep); }
static int Web_StartSound(sfxinfo_t *sfx, int ch, int vol, int sep)
{
    int lump = sfx->lumpnum;
    if (lump < 0) return -1;
    unsigned char *data = W_CacheLumpNum(lump, PU_STATIC);
    js_sfx_start(ch, lump, data, W_LumpLength(lump), vol, sep);
    return ch;
}
static void Web_StopSound(int ch) { js_sfx_stop(ch); }
static boolean Web_SoundIsPlaying(int ch) { return js_sfx_playing(ch) ? true : false; }
static void Web_CacheSounds(sfxinfo_t *sounds, int num) {}

sound_module_t DG_sound_module = {
    sound_devices, sizeof(sound_devices) / sizeof(*sound_devices),
    Web_InitSound, Web_ShutdownSound, Web_GetSfxLumpNum, Web_UpdateSound,
    Web_UpdateSoundParams, Web_StartSound, Web_StopSound, Web_SoundIsPlaying, Web_CacheSounds,
};

/* ---------- music: MUS -> MIDI, played by a small JS synth ---------- */
EM_JS(void, js_music_play, (const unsigned char *midi, int len, int loop), { DG.musicPlay(HEAPU8, midi, len, loop); });
EM_JS(void, js_music_stop, (void), { DG.musicStop(); });
EM_JS(void, js_music_pause, (int p), { DG.musicPause(p); });
EM_JS(void, js_music_volume, (int v), { DG.musicVolume(v); });
EM_JS(int, js_music_playing, (void), { return DG.musicPlaying() ? 1 : 0; });

typedef struct { unsigned char *buf; int len; } song_t;

static boolean Web_InitMusic(void) { return true; }
static void Web_ShutdownMusic(void) { js_music_stop(); }
static void Web_SetMusicVolume(int v) { js_music_volume(v); }
static void Web_PauseMusic(void) { js_music_pause(1); }
static void Web_ResumeMusic(void) { js_music_pause(0); }
static void *Web_RegisterSong(void *data, int len)
{
    song_t *s = malloc(sizeof(song_t));
    if (len >= 4 && memcmp(data, "MThd", 4) == 0) {
        s->buf = malloc(len); memcpy(s->buf, data, len); s->len = len;
        return s;
    }
    MEMFILE *in = mem_fopen_read(data, len), *out = mem_fopen_write();
    if (mus2mid(in, out)) { mem_fclose(in); mem_fclose(out); free(s); return NULL; }
    void *buf; size_t blen;
    mem_get_buf(out, &buf, &blen);
    s->buf = malloc(blen); memcpy(s->buf, buf, blen); s->len = (int)blen;
    mem_fclose(in); mem_fclose(out);
    return s;
}
static void Web_UnRegisterSong(void *h) { song_t *s = h; if (s) { free(s->buf); free(s); } }
static void Web_PlaySong(void *h, boolean looping) { song_t *s = h; if (s) js_music_play(s->buf, s->len, looping ? 1 : 0); }
static void Web_StopSong(void) { js_music_stop(); }
static boolean Web_MusicIsPlaying(void) { return js_music_playing() ? true : false; }
static void Web_Poll(void) {}

static snddevice_t music_devices[] = { SNDDEVICE_PAS, SNDDEVICE_GUS, SNDDEVICE_WAVEBLASTER, SNDDEVICE_SOUNDCANVAS, SNDDEVICE_GENMIDI, SNDDEVICE_AWE32, SNDDEVICE_SB };
music_module_t DG_music_module = {
    music_devices, sizeof(music_devices) / sizeof(*music_devices),
    Web_InitMusic, Web_ShutdownMusic, Web_SetMusicVolume, Web_PauseMusic, Web_ResumeMusic,
    Web_RegisterSong, Web_UnRegisterSong, Web_PlaySong, Web_StopSong, Web_MusicIsPlaying, Web_Poll,
};

/* ---------- main loop: run a tick only when Doom time has advanced ---------- */
static int last_tic = -1;
static void web_loop(void)
{
    int t = I_GetTime();
    if (t == last_tic) return;
    last_tic = t;
    doomgeneric_Tick();
}

int main(void)
{
    static char *argv[] = { "doom", "-iwad", "/wad/freedoom1.wad", NULL };
    doomgeneric_Create(3, argv);
    emscripten_set_main_loop(web_loop, 0, 1);
    return 0;
}
