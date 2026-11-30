"""Gera a arte semanal da agenda do Amadeu Brutus em 3 formatos a partir de amadeu-brutus-agenda.json.

Uso: python3 amadeu-brutus-gerar-artes.py <pasta de saída> [post] [story] [reels]
Saída: post 1080x1350 (PNG), stories 1080x1920 (PNG), Reels 1080x1920 MP4 de 12 s (sem áudio) + capa.
Precisa de: playwright (Chromium/Chrome) e ffmpeg.
"""
import json, sys, subprocess, pathlib, urllib.parse, shutil
from playwright.sync_api import sync_playwright

base = pathlib.Path(__file__).parent.resolve()
saida = pathlib.Path(sys.argv[1]).resolve()
saida.mkdir(parents=True, exist_ok=True)
DIM = {"post": (1080, 1350), "story": (1080, 1920), "reels": (1080, 1920)}
modos = [m for m in sys.argv[2:] if m in DIM] or list(DIM)
dados = json.load(open(base / "amadeu-brutus-agenda.json", encoding="utf-8"))
d = urllib.parse.quote(json.dumps(dados, ensure_ascii=False))
nome = "Amadeu Brutus Agenda de Shows " + dados["semana"].replace("/", "-")
chrome = shutil.which("google-chrome") or shutil.which("chromium")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=chrome, args=["--allow-file-access-from-files"]) if chrome else p.chromium.launch(args=["--allow-file-access-from-files"])
    for f in modos:
        w, h = DIM[f]
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.goto(f"file://{base}/amadeu-brutus-arte-agenda.html?f={f}&d={d}")
        pg.evaluate("montar()")
        if f != "reels":
            pg.screenshot(path=str(saida / f"{nome} {f}.png"))
        else:
            fr = saida / "_quadros"
            fr.mkdir(exist_ok=True)
            fps, dur = 30, 12
            for i in range(fps * dur):
                pg.evaluate(f"quadro({i * 1000 / fps})")
                pg.screenshot(path=str(fr / f"{i:04d}.jpg"), type="jpeg", quality=92)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", str(fr / "%04d.jpg"),
                            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                            "-movflags", "+faststart", str(saida / f"{nome} reels.mp4")], check=True)
            shutil.rmtree(fr)
            pg.evaluate("quadro(11500)")
            pg.screenshot(path=str(saida / f"{nome} reels capa.png"))
        print("ok", f)
        pg.close()
    b.close()
