# StickerAudio — Video Promocional (WebGL 60 fps + NVENC)

Proyecto de video programático de alta precisión (**Apple Keynote × Kinetic Motion Studio**) creado para promocionar **[StickerAudio](https://github.com/Mrtyking/StickerAudio)** (`StickerAudio Sync · by NexOAuth2`), el bot de WhatsApp + Discord para **Stickers con Sonido HD nativos**.

---

## Arquitectura

- **Motor Visual 3D + 2D (`proyecto/src/`):**
  - **Three.js WebGL2** a 60 fps con desenfoque óptico de lente (**Bokeh Depth-of-Field**), **Dual-Kawase Bloom** de 6 niveles, aberración cromática reactiva a impactos, reflejos en piso de estudio, acumulación temporal por sub-frames (**Motion Blur + Supersampling AA**) y conversión directa a **YUV 4:2:0 BT.709 en GPU**.
  - **10 Actos Cinéticos Apple Pro Monochrome (48.0 s · 2880 frames):**
    1. **Hook con Sticker Real (`0.0s – 4.6s`):** Sticker de WhatsApp en silencio (`🔇`) donde el cursor pulsa el icono de sonido (`🔊`) y activa en vivo el audio real del sticker → revelación minimalista de **StickerAudio**.
    2. **Órbita 3D con iPhone Titanium (`4.6s – 9.2s`):** iPhone 3D mostrando la interfaz real de WhatsApp iOS (`Sticker Audio`) con 6 insignias monocromáticas flotando con DOF (`Primeros 10s`, `Opus 48 kHz`, `512×512 HD`, `Panel Discord`, `Baileys v7`, `100% Nativo`).
    3. **Panel Discord Sync (`9.2s – 16.0s`):** Barra macro `/setuppanel` → ventana Discord 3D con banner animado `nobody.gif` y tarjetas **4K QR (`3840×3840`)** + **Pairing Code (`K7QX-29PM`)** emergiendo en 3D.
    4. **Auto-Sticker `/ready` + Collage (`16.0s – 20.6s`):** Comando `/ready` que se transforma en un switch táctil gigante rodeado por un collage monocromático de 8 grupos activos.
    5. **Selector Cinético + Conversión Real de 10s (`20.6s – 28.0s`):** Ruleta vertical a la izquierda + chat real de WhatsApp iOS a la derecha mostrando cómo cualquier video (`0:28`) recorta automáticamente sus **primeros 10 segundos con audio**, responde citándolo con el Sticker con Sonido y suena en vivo al pulsar el icono `🔇 → 🔊`.
    6. **Todo el Día ☀️ / Toda la Noche 🌙 (`28.0s – 31.4s`):** Transición arquitectónica de iluminación de estudio para sesión permanente `24/7` en Veltramon.
    7. **Rueda Cinética de Experiencia (`31.4s – 34.6s`):** Tambor tipográfico vertical destacando recorte de 10s, conservación del video original, guardado en Favoritos y uso en cualquier chat.
    8. **Bento Split + Favoritos de WhatsApp (`34.6s – 39.4s`):** Cuadrícula Bento de 6 categorías → demostración interactiva de **Añadir a Favoritos** para reutilizar los Stickers con Sonido en cualquier conversación.
    9. **Hardware Spec Slam (`39.4s – 42.6s`):** Columnas arquitectónicas en gris titanio + golpes tipográficos (`Primeros 10s` · `48 kHz Opus` · `100% Nativo`).
    10. **Cierre Obsidiana × NexOAuth2 (`42.6s – 48.0s`):** Tipografía minimalista `StickerAudio`, botón interactivo centrado (`discord.gg/nexoauth2`) y firma `nexoauth2.com`.
- **Diseño Sonoro Sincronizado (`proyecto/audio.js`):**
  - Genera automáticamente dos mezclas de estudio a `48 kHz` estéreo con limitador *lookahead* a `-1.5 dBFS` y *sidechain ducking* inteligente:
    - **`stems/mix.wav` (Versión Normal `16:9`):** Pista de fondo **`MONTAGEM ALQUIMIA`** equilibrada suavemente + todos los SFX sincronizados al milisegundo (clics, tecleo, switches, whooshes, notificación de Discord) + el **audio real de los primeros 10 segundos del sticker** al pulsar `🔊`.
    - **`stems/mix_tiktok.wav` (Versión TikTok `9:16` Narrada):** Locución dinámica en español estilo creador de TikTok + **`MONTAGEM ALQUIMIA`** con *ducking* automático + todos los SFX y el audio real del sticker sin superposición.

---

## Modos disponibles (`--mode user` vs `--mode full`)

1. **Modo Público / Cómo Funciona (`--mode user`):**
   - Diseñado para mostrar a los usuarios cómo usar el bot directamente entrando al grupo de WhatsApp (`https://chat.whatsapp.com/LXy0cShlRtTEFDzZQolIcg?s=cl&p=i&iam=2`), **sin mostrar el panel de Discord ni `/ready`**:
     - **Enlaces de TikTok e Instagram (`9.2s – 16.0s`):** Copias el link del video, lo pegas en el grupo y el bot **extrae el video limpio sin marca de agua** y enseguida **lo convierte en Sticker con Sonido** (primeros 10s con audio).
     - **Videos directos (`16.0s – 28.0s`):** Solo entras al grupo y envías cualquier video desde tu galería; el bot responde con el Sticker con Sonido listo para guardar en **Favoritos**.
     - **Cierre limpio (`42.6s – 48.0s`):** Botón directo al grupo de WhatsApp (`chat.whatsapp.com/LXy0cShlRtTEFDzZQolIcg`) y desvanecimiento musical suave sin saturación de efectos.
2. **Modo Completo Bot (`--mode full`):**
   - Incluye la demostración de sincronización por Discord (`/setuppanel` + QR 4K + Pairing Code) y activación `/ready`.

---

## Cómo renderizar (1 clic en Windows)

Abre **`HACER_VIDEO_STICKERAUDIO.bat`** y elige la opción:

1. **Cómo Funciona — TikTok `1080×1920` 60 fps (`9:16` + Voz narrada)** *(recomendado para redes)*
2. **Cómo Funciona — Horizontal `1920×1080` 60 fps (`16:9` sin voz)**
3. **Completa Bot — Horizontal `1920×1080` 60 fps (`16:9`)**
4. **Completa Bot — TikTok `1080×1920` 60 fps (`9:16` + Voz)**
5. **4K 60 fps Cómo Funciona (`3840×2160`)**
6. **Vista previa 540p**

### Comandos manuales (CLI)

```bash
cd proyecto
npm install
node audio.js

# Cómo Funciona — TikTok Vertical Narrada (1080x1920 60 fps)
node render.js ../temp/user_v.mp4 --fmt v --mode user --gpu --scale 1 --sub 8 --workers 4
ffmpeg -y -i ../temp/user_v.mp4 -i stems/mix_user_tiktok.wav -map 0:v -map 1:a -c:v copy -ar 48000 -c:a aac -b:a 320k -shortest -movflags +faststart ../videos/stickeraudio_como_funciona_tiktok_1080x1920.mp4

# Cómo Funciona — Horizontal (1920x1080 60 fps)
node render.js ../temp/user_h.mp4 --fmt h --mode user --gpu --scale 1 --sub 8 --workers 4
ffmpeg -y -i ../temp/user_h.mp4 -i stems/mix_user.wav -map 0:v -map 1:a -c:v copy -ar 48000 -c:a aac -b:a 320k -shortest -movflags +faststart ../videos/stickeraudio_como_funciona_1080p.mp4
```
