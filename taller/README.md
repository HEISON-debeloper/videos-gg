# Taller de contenido de Heison — rutina diaria (4:00 a. m., hora Colombia)

Canal "El taller de H": videos 3D de motos (motor Victory Nitro 151 R y Bajaj Boxer CT100).
Idioma: español. Calidad máxima: render crf 18, 1080p. Nada de bajar calidad.

## Arranque
1. `bash /home/claude/videos-gg/taller/setup.sh` (clona primero el repo HEISON-debeloper/videos-gg con add_repo, acceso push).
2. Lee `calendario.md` (qué ya se hizo) e `ideas.md` (qué falta).

## Qué hacer en cada corrida
- Revisa en Metricool (blogId 8439292, zona America/Bogota) con getScheduledPosts los próximos 21 días.
- **Cada día:** crea 1 clip vertical nuevo (30–55 s) con guion propio, narrado, y prográmalo a las 19:00 del siguiente día libre (Facebook REEL, Instagram REEL, TikTok, YouTube short; misma estructura de texto que los clips anteriores: gancho, explicación, "Arma el motor en 3D, gratis 👉 <url> (link en el perfil)", "Video completo en YouTube: El taller de H", 5 hashtags).
- **3 videos largos por semana: lunes, miércoles y viernes a las 12:00** (YouTube video + Facebook POST con título, descripción y capítulos). En las corridas de **sábado, lunes y miércoles**, si quedan ≥ 6 000 caracteres, en vez del clip suelto crea un video largo nuevo (1–2,5 min) para el siguiente lunes/miércoles/viernes libre a las 12:00, con 2–3 clips cortados de él (sin gastar voz extra) en los siguientes días libres a las 19:00. Ejemplo completo: ct100/filme (encendido de la Boxer). Haz su miniatura (plantillas `ct100/film/out/thumb*.html`, `/tmp/thshot.mjs`) y súbela a Drive/envíala al usuario con SendUserMessage.
- No dupliques temas que ya estén en `calendario.md`.

## Voz (ElevenLabs)
- Voz HEISON VOZ (voz clonada de Heison, la del dueño del canal) `gQtf7pRRLRMlJ6QwQrwb` — SIEMPRE esta, nunca MATIUS ni otra, modelo `eleven_v4`, generations_count 1, flow `62ZOIk1OFGK5OQSMtpdl`.
- Antes de generar, revisa `account_get_usage`. Si quedan < 1 500 caracteres: NO generes voz; avisa al usuario y termina.
- Nunca repitas una generación para "reintentar" (cobra doble).

## Pipeline de video (una carpeta por video, copia de `motor3d/filmc` o `ct100/filmf`)
script.js (escenas con marcas {x}) → audio por escena en audio/raw/<id>.mp3 → `python3 tools/align.py` → `node tools/mktiming.mjs` → `node tools/timeline.mjs` → `python3 tools/audio.py` (narracion.m4a) → `node tools/render.mjs` (2 workers, crf 18) → concat -c copy + mux audio. Clips verticales: `tools/mkcaps.js` + `tools/clip.mjs` (+ workers en /tmp) + mux del tramo de audio con fades (ver `/tmp/mux.py`).
- Las rutas están fijas dentro de cada carpeta: al copiar una carpeta de film, reemplaza la ruta vieja por la nueva en tools/*.
- Antes de renderizar todo, saca 3–4 fotogramas de prueba y míralos.
- Servidor: `tools/lib.mjs` sirve /home/claude/motor3d (symlinks ct100, ct100film…).

## Dinamismo y efectos de sonido (obligatorio en todo video nuevo)
- film.js ya trae cámara dinámica (deriva suave, golpe de zoom en cada resaltado/título, sacudida cuando una pieza llega) y registra cada acción en `film.events`. En una carpeta de film nueva copiada de otra ya viene; si no, `python3 /home/claude/videos-gg/taller/dyn_patch.py film.js`.
- Ritmo: escenas cortas, cámara moviéndose en cada paso, un resaltado (flash) o giro cada 2–4 s; nada quieto más de 3 s.
- Efectos: `node /tmp/evdump.mjs <carpeta-servida> out/events.json` → `python3 tools/sfx.py out/events.json out/sfx.wav` (whoosh en cámara, golpe metálico al encajar, ding en resaltado, pop en rótulos, zumbido de engranes en giros, zap en rayos X, boom en títulos; sintetizados, no gastan créditos) → `bash tools/mezcla.sh out/narracion.m4a out/sfx.wav out/mezcla.m4a`. Usa **mezcla.m4a** (no narracion.m4a) para el video largo y para cortar el audio de los clips.

## Historias de Facebook (una por cada video programado)
- Por cada clip nuevo, crea también su historia: 12 s verticales, clip al centro sobre fondo difuminado, píldora naranja "HOY · 7:00 P. M." (o "HOY · 12 M · YOUTUBE" para videos largos) + título, efectos whoosh/pop/ding. Plantilla y scripts en taller/historias (ov.html → shot.mjs → build.py; copia ov.html a /home/claude/motor3d/historias/).
- Prográmala en Metricool solo en Facebook con facebookData.type "STORY", sin texto, el mismo día del clip a las 12:00 (videos largos: 10:00 y la del clip del día a las 16:00).

## Recordatorio de miniatura (cada video largo)
- Guarda la miniatura en `videos-gg/miniaturas/<nombre>.jpg` (se queda en el repo, no se borra).
- Crea una tarea programada de una sola vez (create_trigger con run_once_at = fecha de publicación a las 12:10, zona America/Bogota, initiation human_schedule) cuyo prompt diga: "Recordatorio de miniatura: el video '<título>' salió hoy en YouTube. Descarga https://raw.githubusercontent.com/HEISON-debeloper/videos-gg/main/miniaturas/<nombre>.jpg, envíaselo al usuario con SendUserFile y recuérdale en una línea subirla en YouTube Studio (Contenido → el video → Miniatura → Subir archivo). No hagas nada más."

## Publicar
- Sube los mp4 a `videos-gg/<carpeta>/` (Git LFS), usa `https://media.githubusercontent.com/media/HEISON-debeloper/videos-gg/main/<ruta>` como media en createScheduledPost. Metricool copia el archivo; después `git rm` de esos mp4 y push.
- Miniaturas en Metricool no (canal sin verificar): se las mandas al usuario.

## Reglas de seguridad
- Nunca uses ni guardes tokens pegados por el usuario. Solo acceso por add_repo.
- No borres con rm -rf carpetas del usuario; si un control de seguridad bloquea algo, no lo esquives.
- Al terminar: actualiza `calendario.md` (fecha, tema, archivo, fecha programada), haz commit/push, y manda al usuario un resumen corto en español con SendUserMessage (qué se creó, cuándo sale, créditos de voz restantes).
