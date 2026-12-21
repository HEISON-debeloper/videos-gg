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
- Voz "HEISON" (clon nuevo de Heison, regrabado el 20 dic 2026) `istlYl68mIvJzpSwibxZ` — SIEMPRE esta; ya no la vieja, ni MATIUS ni otra. Modelo `eleven_v4`, generations_count 1, un flow nuevo por video.
- Antes de generar, revisa `account_get_usage`. Si quedan < 1 500 caracteres: NO generes voz; avisa al usuario y termina.
- Nunca repitas una generación para "reintentar" (cobra doble).

## Pipeline de video (una carpeta por video, copia de `motor3d/filmc` o `ct100/filmf`)
script.js (escenas con marcas {x}) → audio por escena en audio/raw/<id>.mp3 → `python3 tools/align.py` → `node tools/mktiming.mjs` → `node tools/timeline.mjs` → `python3 tools/audio.py` (narracion.m4a) → `node tools/render.mjs` (2 workers, crf 18) → concat -c copy + mux audio. Clips verticales: `tools/mkcaps.js` + `tools/clip.mjs` (+ workers en /tmp) + mux del tramo de audio con fades (ver `/tmp/mux.py`).
- Las rutas están fijas dentro de cada carpeta: al copiar una carpeta de film, reemplaza la ruta vieja por la nueva en tools/*.
- Antes de renderizar todo, saca 3–4 fotogramas de prueba y míralos.
- Servidor: `tools/lib.mjs` sirve /home/claude/motor3d (symlinks ct100, ct100film…).

## TANDAS DE MEJORA (el usuario quiere que cada tanda nueva se vea más profesional; NO tocar videos ya programados)
Lleva en `calendario.md` la tanda de cada video. Cada semana (lunes) sube a la siguiente tanda y aplica TODO lo de las anteriores.
- **Tanda 1 (hasta 4 dic):** cámara dinámica + efectos sintetizados.
- **Tanda 2 (desde 5 dic) — sonido profesional + marca:**
  - Efectos con sonidos reales de ElevenLabs: `python3 taller/sonidos/sfx2.py out/events.json out/sfx.wav` (reemplaza a sfx.py).
  - Música de fondo (ElevenLabs Music, instrumental, uso comercial) que baja sola cuando habla la voz, y volumen final de YouTube −14 LUFS: `bash taller/sonidos/mezcla2.sh out/narracion.m4a out/sfx.wav out/mezcla.m4a musica_tech|musica_taller <seg_inicio>` (alterna las pistas y el segundo de inicio entre videos para que no suenen igual).
  - GANCHO en vez de intro (decidido con datos de vidIQ, 5 dic: los videos largos pierden el 76 % del público en el primer 10 %; NO poner intro de logo): `bash taller/gancho/gancho.sh video.mp4 <seg_del_momento_más_llamativo> "¿Pregunta gancho corta?" final.mp4` — abre con 4 s del mejor momento del mismo video, recortado y con zoom, pregunta grande arriba, golpe de sonido. Capítulos +4 s. La narración debe arrancar con la respuesta prometida en los primeros 10 s (nada de "hola, hoy vamos a ver…").
- **Tanda 3 (desde 14 dic) — gancho cinematográfico:** primeros 3–5 s de cada video largo con una toma de apertura generada en ElevenLabs (creative_generate_video, ~5 s, motor/moto genérica sin marcas ni logos, que no muestre datos técnicos falsos) + pregunta gancho en pantalla ("¿Sabes por qué…?"). Pide estimate_only antes; máx. 1 toma por video. Costos medidos (14 dic): bytedance-seedance-v2.5 ≈ 14 000 créditos (NO), kling-2.5-turbo ≈ 2 100, **veo-3.1-lite-generate-001 ≈ 1 200 reales (usar este)**, 8 s 720p. Montaje: `bash taller/gancho/gancho3.sh toma.mp4 0 4.5 "¿Pregunta?" largo.mp4 final.mp4`. En clips: `Q='¿Pregunta con *palabra* resaltada?' node tools/clip.mjs t0 t1 salida.mp4` (pregunta grande los primeros 3 s). Subtítulos de clips palabra por palabra resaltada (estilo karaoke).
- **Tanda 4 (desde 21 dic) — gráficos de datos:** rótulos animados con cifras (relaciones de caja, rpm, voltajes) como barras/contadores; cámara lenta en el momento clave (chispa, cambio de marcha); pantalla final de 8 s con "Suscríbete" y espacio para las pantallas finales de YouTube.
  - Ya hecho en `ct100/filmaa` (21 dic): `dat(t0, t1, título, filas, fuente)` en film.js = tarjeta con barras y contadores; `slow.push([t0, t1])` = cámara lenta con aviso; `?hk=1` = toma limpia y centrada para el gancho (`HK=1 node tools/clip.mjs t0 t1 salida.mp4`); cierre de 8 s con espacio libre. NO pongas "Suscríbete": lo agrega el robot.
  - La toma de apertura con IA solo sirve si lo que muestra es mecánicamente cierto (la del 21 dic botaba un chorro por la culata y no se usó). Si dudas, usa la toma `hk` del propio 3D: es gratis y exacta.
- **Tanda 5 (desde 28 dic):** revisa qué videos tuvieron más vistas/retención en Metricool (getAnalyticsDataByMetrics) y aplica lo que mejor funcionó (duración, tipo de gancho, horario). Propón al usuario la siguiente mejora.
Biblioteca de sonidos: taller/sonidos (whoosh, clank, ding, pop, gears, zap, boom, riser, slide, ratchet, musica_tech, musica_taller). Si falta un sonido, genéralo UNA vez con ElevenLabs (node_type sfx, eleven_text_to_sound_v3, ~17 créditos) y guárdalo ahí.

## Dinamismo y efectos de sonido (obligatorio en todo video nuevo)
- film.js ya trae cámara dinámica (deriva suave, golpe de zoom en cada resaltado/título, sacudida cuando una pieza llega) y registra cada acción en `film.events`. En una carpeta de film nueva copiada de otra ya viene; si no, `python3 /home/claude/videos-gg/taller/dyn_patch.py film.js`.
- Ritmo: escenas cortas, cámara moviéndose en cada paso, un resaltado (flash) o giro cada 2–4 s; nada quieto más de 3 s.
- Efectos: `node /tmp/evdump.mjs <carpeta-servida> out/events.json` → `python3 tools/sfx.py out/events.json out/sfx.wav` (whoosh en cámara, golpe metálico al encajar, ding en resaltado, pop en rótulos, zumbido de engranes en giros, zap en rayos X, boom en títulos; sintetizados, no gastan créditos) → `bash tools/mezcla.sh out/narracion.m4a out/sfx.wav out/mezcla.m4a`. Usa **mezcla.m4a** (no narracion.m4a) para el video largo y para cortar el audio de los clips.

## Historias de Facebook (una por cada video programado)
- Por cada clip nuevo, crea también su historia: 12 s verticales, clip al centro sobre fondo difuminado, píldora naranja "HOY · 7:00 P. M." (o "HOY · 12 M · YOUTUBE" para videos largos) + título, efectos whoosh/pop/ding. Plantilla y scripts en taller/historias (ov.html → shot.mjs → build.py; copia ov.html a /home/claude/motor3d/historias/).
- Prográmala en Metricool solo en Facebook con facebookData.type "STORY", sin texto, el mismo día del clip a las 12:00 (videos largos: 10:00 y la del clip del día a las 16:00).

## Estadísticas (vidIQ + Metricool)
- Hallazgos del 5 dic (auditoría vidIQ): Shorts = el motor del canal (2,7 mil vistas, 51 % visto en promedio, 91 % del feed de Shorts); el Short con más suscriptores fue "Así es por dentro el motor" (5 subs). Video largo: 14 % visto en promedio, 24 % sigue a 10 % del video → el problema es el arranque. Público: 98 % hombres, 25–54 años, más 25–34. En Shorts la gente se va entre el 10 % y el 25 %: mete un giro/pregunta nueva a los 5–8 s.
- YouTube: vidIQ (conector conectado). Canal El taller de H = `UCaykcmghnXOiQgQtRfdDJEQ`. Números públicos: `vidiq_channel_stats` (5 créditos vidIQ). Si `vidiq_user_channels` ya lista el canal (el usuario autorizó), usa también `vidiq_channel_analytics` (retención, fuentes de tráfico) y `vidiq_youtube_channel_audit` (1 vez por semana máx).
- Instagram, TikTok, Facebook: Metricool getAnalyticsDataByMetrics (IGRE02/23/11/10/30, TKPO02/07/08, FBRE02/10/08). Llegan con 1 día de atraso.
- Cada LUNES manda al usuario un resumen corto: suscriptores YouTube, vistas por red en la semana, el mejor y el peor video, y una conclusión práctica para la siguiente tanda.
- Para escoger temas: `vidiq_keyword_research` / `vidiq_outliers` en español (motos, mecánica) antes de cada video largo.

## Recordatorio de miniatura (cada video largo)
- Guarda la miniatura en `videos-gg/miniaturas/<nombre>.jpg` (se queda en el repo, no se borra).
- Si vidIQ tiene el canal autorizado (`vidiq_user_channels` lo lista), en vez del recordatorio sube la miniatura sola el día de publicación con `vidiq_update_video_thumbnail` (crea la tarea de una vez para ese día y que haga la subida y avise). Si no, recordatorio:
- Crea una tarea programada de una sola vez (create_trigger con run_once_at = fecha de publicación a las 12:10, zona America/Bogota, initiation human_schedule) cuyo prompt diga: "Recordatorio de miniatura: el video '<título>' salió hoy en YouTube. Descarga https://raw.githubusercontent.com/HEISON-debeloper/videos-gg/main/miniaturas/<nombre>.jpg, envíaselo al usuario con SendUserFile y recuérdale en una línea subirla en YouTube Studio (Contenido → el video → Miniatura → Subir archivo). No hagas nada más."

## Publicar
- Sube los mp4 a `videos-gg/<carpeta>/` (Git LFS), usa `https://media.githubusercontent.com/media/HEISON-debeloper/videos-gg/main/<ruta>` como media en createScheduledPost. Metricool copia el archivo; después `git rm` de esos mp4 y push.
- Miniaturas en Metricool no (canal sin verificar): se las mandas al usuario.

## Reglas de seguridad
- Nunca uses ni guardes tokens pegados por el usuario. Solo acceso por add_repo.
- No borres con rm -rf carpetas del usuario; si un control de seguridad bloquea algo, no lo esquives.
- Al terminar: actualiza `calendario.md` (fecha, tema, archivo, fecha programada), haz commit/push, y manda al usuario un resumen corto en español con SendUserMessage (qué se creó, cuándo sale, créditos de voz restantes).

## REGLA DE CLIPS (6 dic, por datos de YouTube)
- **Clips de máximo 30 s.** Los Shorts del canal retienen ~20 s de promedio sin importar la duración: el de 27 s pasó del 100 % visto (se repite) y fue de los mejores; los de 45–50 s quedan en ~45 % visto y YouTube los empuja menos. "Armado del cárter y la caja" (50 s, 5 dic) llevaba ~170 vistas a las 5 h contra ~390 del anterior (39 s) a la misma hora.
- Cortar siempre en el final de una escena (frase completa), 1–2 escenas por clip, con el gancho/pregunta en los primeros 2 s.
- Título que nombre la falla o la pregunta (ej. "Moto sin chispa…"), no solo "Armado de…".
