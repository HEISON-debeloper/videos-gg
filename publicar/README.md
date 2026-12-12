# Publicador propio (Facebook e Instagram)

Reemplaza a Metricool para Facebook e Instagram. YouTube y TikTok se siguen subiendo a mano por ahora.

- `cola.json`: lista de videos con fecha (hora Colombia), texto y estado por red (`pendiente`, `publicado`, `vencido`, `error`).
- `publicar.py`: cada 30 minutos (GitHub Actions, `.github/workflows/publicar.yml`) publica lo que ya tocó.
  - Shorts → Reel en Facebook y en Instagram.
  - Largos → video en la página de Facebook, con título y miniatura.
  - Si un video lleva más de 6 horas atrasado no se publica solo: queda `vencido` para subirlo a mano.
  - Si una red falla 3 veces, queda `error` y GitHub te avisa por correo.
- `video` puede ser una URL (los guardados en Metricool) o una ruta del repo (por ejemplo `paquete/video.mp4`, con Git LFS).

## Configuración (una sola vez)
1. Crea el secreto `META_PAGE_TOKEN` en GitHub: Settings → Secrets and variables → Actions → New repository secret.
2. Prueba: Actions → "Publicar en Facebook e Instagram" → Run workflow → modo `probar`. Debe mostrar el nombre de la página y el @ de Instagram.
3. (Opcional) Si Meta cambia de versión, crea la variable `GRAPH_VERSION` (por ejemplo `v24.0`) en la misma pantalla, pestaña Variables.

El token nunca se escribe en los registros. Si crees que se filtró, bórralo en Meta (Configuración de la página → Integraciones comerciales) y crea uno nuevo.
