# StickerAudio — Video Promocional (WebGL 60 fps + NVENC)

Proyecto de video programático de alta precisión (**Apple Keynote × Kinetic Motion Studio**) creado para promocionar **[StickerAudio](https://github.com/Mrtyking/StickerAudio)** (`StickerAudio Sync · by NexOAuth2`), el bot de WhatsApp + Discord Components V2 para **Stickers con Sonido HD nativos**.

---

## Arquitectura

- **Motor Visual 3D + 2D (`proyecto/src/`):**
  - **Three.js WebGL2** a 60 fps con desenfoque óptico de lente (**Bokeh Depth-of-Field**), **Dual-Kawase Bloom** de 6 niveles, aberración cromática reactiva a impactos, reflejos en piso de estudio, acumulación temporal por sub-frames (**Motion Blur + Supersampling AA**) y conversión directa a **YUV 4:2:0 BT.709 en GPU**.
  - **10 Actos Cinéticos (48.0 s · 2880 frames):**
    1. **Hook & Ignición Sónica (`0.0s – 4.6s`):** Tipografía cinética + píldora aurora en morfosis → impacto hacia estudio obsidiana con el emblema metálico de esquina doblada de **StickerAudio**.
    2. **Órbita 3D con iPhone Titanium (`4.6s – 9.2s`):** iPhone 3D en perspectiva con 6 insignias de vidrio flotando en profundidad real con DOF (`512×512 HD`, `Opus 48 kHz`, `PTS=0 Sync`, `Discord V2`, `Baileys v7`, `< 1 MB`).
    3. **Panel Discord Components V2 (`9.2s – 16.0s`):** Barra macro `/setuppanel` → ventana Discord 3D con banner animado `nobody.gif` y tarjetas **4K QR (`3840×3840`)** + **Pairing Code (`K7QX-29PM`)** emergiendo en 3D.
    4. **Auto-Sticker `/ready` + Collage (`16.0s – 20.6s`):** Comando `/ready` que se transforma en un switch táctil gigante rodeado por un collage de 8 grupos activos.
    5. **Selector Cinético + Conversión en Vivo (`20.6s – 28.0s`):** Ruleta vertical con esfera aurora a la izquierda + chat macro de WhatsApp a la derecha mostrando envío de video (sin borrarlo), reacción `⏳ → ✅`, rayos X de FFmpeg y reproducción en vivo del **Sticker con Sonido**.
    6. **Todo el Día ☀️ / Toda la Noche 🌙 (`28.0s – 31.4s`):** Transición arquitectónica de iluminación de estudio para sesión permanente `24/7` en Veltramon.
    7. **Rueda Cinética de Ingeniería (`31.4s – 34.6s`):** Tambor tipográfico vertical con deduplicación `SHA-256`, multi-grupo, whitelist de servidor/rol y cola de 4 workers FFmpeg.
    8. **Bento Split + `/servers` en 3D (`34.6s – 39.4s`):** Cuadrícula Bento de 6 categorías de Stickers con Sonido → telemetría `/servers` y `/status` en vivo.
    9. **Hardware Spec Slam (`39.4s – 42.6s`):** Columnas aurora ascendentes + golpes tipográficos (`512 × 512` · `48 kHz Opus` · `100% Nativo`).
    10. **Cierre Apple × NexOAuth2 (`42.6s – 48.0s`):** Emblema metálico con barrido especular, botones interactivos (`Mrtyking/StickerAudio` y `discord.gg/nexoauth2`) y firma `nexoauth2.com`.
- **Diseño Sonoro Sincronizado (`proyecto/audio.js`):**
  - Lee directamente `proyecto/src/timeline.js` para alinear al milisegundo cada tecla, clic, whoosh, switch, melodía del Sticker con Sonido y notificación de Discord con limitador *lookahead* a `-1.5 dBFS` (`48 kHz` estéreo).

---

## Cómo renderizar (1 clic en Windows)

Abre **`HACER_VIDEO_STICKERAUDIO.bat`** y elige la calidad:

1. **1080p 60 fps** *(recomendado — codificación por hardware NVIDIA NVENC)*
2. **1080p 60 fps Ultra** *(16 muestras de motion-blur por frame)*
3. **4K 60 fps** *(3840×2160)*
4. **Vista previa 540p** *(revisión rápida)*

### Comandos manuales (CLI)

```bash
cd proyecto
npm install
node audio.js
node render.js ../videos/stickeraudio_promo_1080p.mp4 --gpu --scale 1 --sub 8 --workers 4
```
