# Renderiza quadro a quadro (30 fps) a vinheta 16:9 e 9:16, as thumbs 1280x720 e as capas 1080x1920.
# Uso: python3 amadeu-brutus-assets-render.py <previa.html> <pasta-saida>
# Depois: ffmpeg -framerate 30 -i <saida>/vin/%04d.png -i refrao.m4a -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a copy -shortest vinheta.mp4
import asyncio,sys,os
from playwright.async_api import async_playwright
PAGE='file://'+os.path.abspath(sys.argv[1]);OUT=sys.argv[2]
async def frames(pg,key,fps,D,outdir):
  os.makedirs(outdir,exist_ok=True)
  await pg.evaluate("""(k)=>{const P=window.__players[k];const s=P.S.s;let h=document.createElement('div');h.id='solo';h.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#000';document.body.appendChild(h);s.style.transform='none';h.appendChild(s);window.scrollTo(0,0)}""",key)
  W=await pg.evaluate(f"window.__players['{key}'].S.W");H=await pg.evaluate(f"window.__players['{key}'].S.H")
  await pg.set_viewport_size({'width':W,'height':H})
  for i in range(int(D*fps)):
    await pg.evaluate("([k,t])=>window.__players[k].render(t)",[key,i/fps])
    await pg.screenshot(path=f'{outdir}/{i:04d}.png',clip={'x':0,'y':0,'width':W,'height':H})
async def stills(pg,sel,names,W,H):
  await pg.set_viewport_size({'width':W,'height':H})
  for i,n in enumerate(names):
    await pg.evaluate("""([sel,i])=>{const s=document.querySelectorAll(sel+' .stage')[i];s.style.transform='none';let h=document.getElementById('solo');if(!h){h=document.createElement('div');h.id='solo';h.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#000';document.body.appendChild(h)}h.innerHTML='';h.appendChild(s.cloneNode(true))}""",[sel,i])
    await pg.wait_for_timeout(200)
    await pg.screenshot(path=f'{OUT}/{n}.png',clip={'x':0,'y':0,'width':W,'height':H})
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for key in ['vin','vinv']:
      pg=await b.new_page(viewport={'width':1920,'height':1080});await pg.add_init_script("window.__RENDER=1")
      await pg.goto(PAGE);await pg.wait_for_function('window.__ready')
      await frames(pg,key,30,7,f'{OUT}/{key}');await pg.close()
    pg=await b.new_page(viewport={'width':1280,'height':720});await pg.add_init_script("window.__RENDER=1")
    await pg.goto(PAGE);await pg.wait_for_function('window.__ready')
    tn=await pg.evaluate("Array.from(document.querySelectorAll('.thumb')).map(f=>f.closest('figure').querySelector('figcaption').textContent.replace('.jpg',''))")
    cn=await pg.evaluate("Array.from(document.querySelectorAll('.capa')).map(f=>f.closest('figure').querySelector('figcaption').textContent.replace('.jpg',''))")
    await stills(pg,'.thumb',tn,1280,720);await stills(pg,'.capa',cn,1080,1920)
    await b.close()
asyncio.run(main())
