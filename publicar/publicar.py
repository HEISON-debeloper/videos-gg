"""Publica en Facebook e Instagram los videos de publicar/cola.json cuando llega su hora.

Corre en GitHub Actions (ver .github/workflows/publicar.yml). Usa la API oficial de Meta
con un token de página guardado en el secreto META_PAGE_TOKEN; nunca imprime el token.

Modos:
  python publicar/publicar.py probar     -> solo revisa el token y muestra página e Instagram
  python publicar/publicar.py            -> publica lo que ya tocó (hasta 6 horas de retraso)
"""
import json
import os
import sys
import tempfile
import time
import urllib.parse
from datetime import datetime, timedelta, timezone

import requests

VER = os.environ.get("GRAPH_VERSION", "v23.0")
TOKEN = os.environ.get("META_PAGE_TOKEN", "")
GRAPH = f"https://graph.facebook.com/{VER}"
GRAPH_VIDEO = f"https://graph-video.facebook.com/{VER}"
RUPLOAD = "https://rupload.facebook.com"
COLA = os.path.join(os.path.dirname(__file__), "cola.json")
REPO_RAW = "https://media.githubusercontent.com/media/HEISON-debeloper/videos-gg/main/"
MINI_RAW = "https://raw.githubusercontent.com/HEISON-debeloper/videos-gg/main/"
COLOMBIA = timezone(timedelta(hours=-5))
MAX_RETRASO = timedelta(hours=6)


class ErrorMeta(Exception):
    pass


def api(metodo, url, **kw):
    """Llama a la API y devuelve el JSON; si Meta responde error, lanza ErrorMeta sin mostrar el token."""
    kw.setdefault("timeout", 300)
    r = requests.request(metodo, url, **kw)
    try:
        datos = r.json()
    except ValueError:
        datos = {"texto": r.text[:300]}
    if r.status_code >= 400 or (isinstance(datos, dict) and "error" in datos):
        err = datos.get("error", datos) if isinstance(datos, dict) else datos
        if isinstance(err, dict):
            err = {k: err.get(k) for k in ("message", "type", "code", "error_subcode") if err.get(k) is not None}
        raise ErrorMeta(f"HTTP {r.status_code}: {err}")
    return datos


def cuenta():
    """Página e Instagram conectados al token."""
    d = api("GET", f"{GRAPH}/me", params={
        "fields": "id,name,instagram_business_account{id,username}",
        "access_token": TOKEN})
    ig = d.get("instagram_business_account") or {}
    return d["id"], d.get("name", ""), ig.get("id"), ig.get("username", "")


def bajar(ruta_o_url, carpeta):
    url = ruta_o_url if ruta_o_url.startswith("http") else REPO_RAW + urllib.parse.quote(ruta_o_url)
    destino = os.path.join(carpeta, "video.mp4")
    with requests.get(url, stream=True, timeout=600) as r:
        r.raise_for_status()
        with open(destino, "wb") as f:
            for trozo in r.iter_content(1 << 20):
                f.write(trozo)
    return destino


def subir_binario(url, archivo):
    tam = os.path.getsize(archivo)
    with open(archivo, "rb") as f:
        return api("POST", url, data=f, timeout=900, headers={
            "Authorization": f"OAuth {TOKEN}", "offset": "0", "file_size": str(tam)})


def fb_reel(page_id, item, archivo):
    ini = api("POST", f"{GRAPH}/{page_id}/video_reels", data={
        "upload_phase": "start", "access_token": TOKEN})
    vid = ini["video_id"]
    subir_binario(ini.get("upload_url") or f"{RUPLOAD}/video-upload/{VER}/{vid}", archivo)
    api("POST", f"{GRAPH}/{page_id}/video_reels", data={
        "upload_phase": "finish", "video_id": vid, "video_state": "PUBLISHED",
        "description": item["texto"], "access_token": TOKEN})
    return vid


def fb_video(page_id, item, archivo, carpeta):
    datos = {"title": item["titulo"], "description": item["texto"], "access_token": TOKEN}
    archivos = {"source": ("video.mp4", open(archivo, "rb"), "video/mp4")}
    if item.get("miniatura"):
        try:
            r = requests.get(MINI_RAW + item["miniatura"], timeout=60)
            r.raise_for_status()
            archivos["thumb"] = ("miniatura.jpg", r.content, "image/jpeg")
        except requests.RequestException:
            print("  (no se pudo bajar la miniatura; sale sin ella)")
    try:
        return api("POST", f"{GRAPH_VIDEO}/{page_id}/videos", data=datos, files=archivos, timeout=1800)["id"]
    finally:
        archivos["source"][1].close()


def ig_reel(ig_id, item, archivo):
    cont = api("POST", f"{GRAPH}/{ig_id}/media", data={
        "media_type": "REELS", "upload_type": "resumable", "caption": item["texto"],
        "share_to_feed": "true", "thumb_offset": "2000", "access_token": TOKEN})
    cid = cont["id"]
    subir_binario(cont.get("uri") or f"{RUPLOAD}/ig-api-upload/{VER}/{cid}", archivo)
    for _ in range(60):  # hasta 10 minutos procesando
        est = api("GET", f"{GRAPH}/{cid}", params={"fields": "status_code,status", "access_token": TOKEN})
        if est.get("status_code") == "FINISHED":
            break
        if est.get("status_code") in ("ERROR", "EXPIRED"):
            raise ErrorMeta(f"Instagram no procesó el video: {est.get('status')}")
        time.sleep(10)
    else:
        raise ErrorMeta("Instagram tardó demasiado procesando el video")
    return api("POST", f"{GRAPH}/{ig_id}/media_publish", data={
        "creation_id": cid, "access_token": TOKEN})["id"]


def main():
    if not TOKEN:
        print("Falta el secreto META_PAGE_TOKEN en GitHub (Settings → Secrets and variables → Actions).")
        # En las corridas automáticas no se marca como falla, para no llenar el correo de avisos.
        sys.exit(1 if len(sys.argv) > 1 and sys.argv[1] == "probar" else 0)
    page_id, nombre, ig_id, ig_user = cuenta()
    print(f"Página de Facebook: {nombre} ({page_id})")
    print(f"Instagram: @{ig_user} ({ig_id})" if ig_id else "Instagram: NO está conectado a la página")
    if len(sys.argv) > 1 and sys.argv[1] == "probar":
        print("Token correcto. Listo para publicar.")
        return

    cola = json.load(open(COLA, encoding="utf-8"))
    ahora = datetime.now(COLOMBIA)
    cambios, fallas = 0, []
    for item in cola:
        hora = datetime.fromisoformat(item["fecha"]).replace(tzinfo=COLOMBIA)
        pend = [r for r, e in item["redes"].items() if e == "pendiente"]
        if not pend or hora > ahora:
            continue
        if ahora - hora > MAX_RETRASO:
            for r in pend:
                item["redes"][r] = "vencido"
            print(f"- {item['fecha']} {item['titulo']}: muy atrasado, no se publica solo (súbelo a mano)")
            cambios += 1
            continue
        print(f"- {item['fecha']} {item['titulo']}")
        with tempfile.TemporaryDirectory() as carpeta:
            try:
                archivo = bajar(item["video"], carpeta)
            except requests.RequestException as e:
                fallas.append(f"{item['titulo']}: no se pudo bajar el video ({e.__class__.__name__})")
                continue
            for red in pend:
                try:
                    if red == "facebook":
                        rid = fb_video(page_id, item, archivo, carpeta) if item["tipo"] == "largo" else fb_reel(page_id, item, archivo)
                    elif red == "instagram":
                        if not ig_id:
                            raise ErrorMeta("Instagram no está conectado a la página")
                        rid = ig_reel(ig_id, item, archivo)
                    else:
                        continue
                    item["redes"][red] = "publicado"
                    item.setdefault("ids", {})[red] = rid
                    print(f"  {red}: publicado")
                except (ErrorMeta, requests.RequestException) as e:
                    intentos = item.setdefault("intentos", {})
                    intentos[red] = intentos.get(red, 0) + 1
                    if intentos[red] >= 3:
                        item["redes"][red] = "error"
                    fallas.append(f"{item['titulo']} en {red}: {e}")
                    print(f"  {red}: ERROR {e}")
                cambios += 1
    if cambios:
        with open(COLA, "w", encoding="utf-8") as f:
            json.dump(cola, f, ensure_ascii=False, indent=1)
            f.write("\n")
    if fallas:
        print("\nFALLAS:\n" + "\n".join(fallas))
        sys.exit(1)
    print("Nada pendiente." if not cambios else "Listo.")


if __name__ == "__main__":
    main()
