# Monta a página de prévia (todas as peças) com fontes e imagens embutidas.
# Uso: python3 amadeu-brutus-assets-build.py <pasta-dos-arquivos> <pasta-das-fontes-woff2> <saida.html>
import base64,sys,os
D,F,OUT=sys.argv[1],sys.argv[2],sys.argv[3]
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
j=lambda n:os.path.join(D,n)
h=open(j('amadeu-brutus-assets-template.html')).read()
m={'ANTON':os.path.join(F,'amadeu-brutus-anton-400.woff2'),'INTER400':os.path.join(F,'amadeu-brutus-inter-400.woff2'),'INTER800':os.path.join(F,'amadeu-brutus-inter-800.woff2'),
 'VIOLAO':j('amadeu-brutus-recorte-estudio-violao-ombro.webp'),'EMPE':j('amadeu-brutus-recorte-estudio-em-pe.webp'),'REF':j('amadeu-brutus-refletor.webp'),'LOGO':j('amadeu-brutus-logo.png'),
 'CANVAS':j('amadeu-brutus-canvas-previa.mp4'),'PALCO':j('amadeu-brutus-recorte-estudio-em-pe.webp'),
 'SHERO':j('amadeu-brutus-recorte-primeira-dobra.webp'),
 'R1':j('amadeu-brutus-refrao-ate-onde-meus-olhos-3m21.m4a')}
for k,v in m.items(): h=h.replace('{{%s}}'%k,b(v))
assert '{{' not in h, 'faltou algum arquivo'
open(OUT,'w').write(h);print('ok',OUT)
