"""Gera a arte semanal da agenda (post, stories e Reels) a partir de amadeu-brutus-agenda.json.
Uso: python3 amadeu-brutus-gerar-artes.py <pasta de saída> [post] [story] [reels] [--audio caminho.mp3|mp4]"""
import json, sys, subprocess, pathlib, urllib.parse, shutil
from playwright.sync_api import sync_playwright
base = pathlib.Path(__file__).parent.resolve()
CFG = json.load(open(base / "amadeu-brutus-ativos.json", encoding="utf-8"))
args = sys.argv[1:]
audio = None
if "--audio" in args:
    i = args.index("--audio"); audio = args[i + 1]; del args[i:i + 2]
saida = pathlib.Path(args[0]).resolve(); saida.mkdir(parents=True, exist_ok=True)
DIM = {"post": (1080, 1350), "story": (1080, 1920), "reels": (1080, 1920)}
modos = [m for m in args[1:] if m in DIM] or list(DIM)
dados = json.load(open(base / "amadeu-brutus-agenda.json", encoding="utf-8"))
d = urllib.parse.quote(json.dumps(dados, ensure_ascii=False))
html = (base / "amadeu-brutus-arte-agenda.html").read_text(encoding="utf-8")
for k, v in CFG.items():
    html = html.replace(k, str((base / v).resolve()) if k != "FONTES" else str((base / v).resolve()))
tmp = base / "_arte_render.html"; tmp.write_text(html, encoding="utf-8")
bat = ""
if audio:
    jb = pathlib.Path(audio).resolve().with_name(pathlib.Path(audio).stem + "-batidas.json")
    if jb.exists(): bat = "&b=" + urllib.parse.quote(jb.read_text(encoding="utf-8"))
nome = "Amadeu Brutus Agenda de Shows " + dados["semana"].replace("/", "-")
chrome = shutil.which("google-chrome") or shutil.which("chromium")
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path=chrome, args=["--allow-file-access-from-files"]) if chrome else p.chromium.launch(args=["--allow-file-access-from-files"])
    for f in modos:
        w, h = DIM[f]
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
        pg.goto(f"file://{tmp}?f={f}&d={d}" + (bat if f == "reels" else ""))
        dur = pg.evaluate("montar()")
        if f != "reels":
            pg.screenshot(path=str(saida / f"{nome} {f}.png"))
        else:
            fr = saida / "_quadros"; fr.mkdir(exist_ok=True)
            fps = 30; n = int(dur / 1000 * fps)
            for i in range(n):
                pg.evaluate(f"quadro({i * 1000 / fps})")
                pg.screenshot(path=str(fr / f"{i:04d}.jpg"), type="jpeg", quality=95)
            cmd = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", str(fr / "%04d.jpg")]
            if audio:
                cmd += ["-i", audio, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-af", f"afade=t=out:st={dur/1000-1.5}:d=1.5", "-shortest"]
            cmd += ["-vf", "scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(saida / f"{nome} reels.mp4")]
            subprocess.run(cmd, check=True); shutil.rmtree(fr)
            pg.evaluate(f"quadro({dur - 300})")
            pg.screenshot(path=str(saida / f"{nome} reels capa.png"))
        print("ok", f); pg.close()
    b.close()
finally:
    tmp.unlink(missing_ok=True)
