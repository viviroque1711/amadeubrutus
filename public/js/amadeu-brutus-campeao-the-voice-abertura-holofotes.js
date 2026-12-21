/* Amadeu Brutus — campeão do The Voice Brasil 2026 (primeira dobra com os vídeos da jornada, sem votação)
   Camada de votação (QR Code no computador e tablet, botão no celular) sobre os vídeos do site,
   blocos de votação marcados com data-ab-voto e um selo flutuante.
   Os vídeos e os players continuam intactos: tudo aqui é uma camada independente por cima deles.
   Para mudar link, arte, textos, posição ou a data de término, altere só o objeto VOTO abaixo. */
(()=>{
const VOTO={
 url:'#contato',
 qr:'/public/brand/amadeu-brutus-qr-votacao-the-voice-final.webp',
 css:'/public/css/amadeu-brutus-votacao-selo-fixo.css',
 fim:'2027-03-01T00:00:00-03:00',            /* depois desta data nada aparece */
 celular:'(max-width: 760px)',               /* abaixo disso: botão no lugar do QR */
 posicao:{lado:'direita',acimaDosControles:'54px',margem:'12px'},
 textos:{
  programa:'THE VOICE BRASIL',
  chamada:'VOTE NO AMADEU BRUTUS',
  apoio:'Aponte a câmera e vote no Amadeu na Grande Final de hoje.',
  botao:'VOTAR NO AMADEU',
  final:'Campeão 2026',
  bloco:'A votação da Grande Final está aberta. Na página oficial, encontre Amadeu Brutus, do Time Paulo Ricardo, e toque no nome dele. Dá para votar várias vezes.',
  telaCheia:'Tela cheia',sairTela:'Sair',
  rotuloLink:'Votar em Amadeu Brutus na Grande Final do The Voice Brasil (abre a página oficial de votação)',
  altQr:'QR Code para votar em Amadeu Brutus na Grande Final do The Voice Brasil'
 },
 /* contêineres de vídeo: "embrulhar" coloca o player dentro de uma moldura nossa; "dentro" usa o próprio elemento */
 videos:[
 ],
 flutuante:false,
 /* primeira dobra durante a votação: as 3 apresentações em sequência, com o QR sempre exposto */
 palco:{
  dobra:'#inicio',atraso:500,
  titulo:'Amadeu <em>Brutus</em>',
  sub:'Com 43,01% dos votos na Grande Final, Amadeu Brutus, do Time Paulo Ricardo, é o campeão do The Voice Brasil 2026. Obrigado, Brasil, por cada voto!',
  videos:[
   {id:'Qn4oy4tcBkQ',musica:'Primeiros Erros',fase:'Grande Final · 1ª fase · Time Paulo Ricardo',formato:'v'},
   {id:'Cmg6eAS-UUQ',musica:'Será',fase:'Grande Final · decisão · Campeão',formato:'v'},
   {id:'L31baBgqHkQ',musica:'O campeão',fase:'Depois da vitória',formato:'v'},
   {id:'NYHnDtG6uh0',musica:'Obrigado, Brasil!',fase:'Campeão · 20/12',formato:'v'},
   {id:'VndoklUsgf0',musica:'Use Somebody',fase:'Semifinal · 13/12',formato:'v'},
   {id:'UJ-K_vaYQ4s',musica:'Ordinary',fase:'Audições às Cegas',formato:'h'},
   {id:'PzbhZEQUvJw',musica:'Chão de Giz',fase:'Batalhas · com Damatta',formato:'v'},
   {id:'nYu585TXzeI',musica:'Human',fase:'Rodada de Fogo',formato:'v'}
  ]
 }
};
if(Date.now()>Date.parse(VOTO.fim))return;
const T=VOTO.textos;

/* estilos centralizados */
if(!document.querySelector('link[data-ab-voto-css]')){const l=document.createElement('link');l.rel='stylesheet';l.href=VOTO.css;l.dataset.abVotoCss='';document.head.appendChild(l);}
const raiz=document.documentElement.style;
raiz.setProperty('--ab-voto-base',VOTO.posicao.acimaDosControles);raiz.setProperty('--ab-voto-margem',VOTO.posicao.margem);
if(VOTO.posicao.lado==='esquerda')document.documentElement.classList.add('ab-voto-esquerda');

const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const link=(cls,html)=>{const a=el('a',cls,html);a.href=VOTO.url;if(!VOTO.url.startsWith('#')){a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',T.rotuloLink)}else a.dataset.assunto='Shows e contratações';return a};
const qrImg=()=>{const i=el('img','ab-voto-qr');i.src=VOTO.qr;i.alt=T.altQr;i.width=480;i.height=480;i.loading='lazy';i.decoding='async';i.draggable=false;return i};
const podeTela=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const telaAtual=()=>document.fullscreenElement||document.webkitFullscreenElement;

/* camada sobre cada vídeo */
function camada(palco){
 const c=el('div','ab-voto');
 const cartao=link('ab-voto-cartao');
 cartao.append(el('span','ab-voto-programa',T.programa),qrImg(),el('strong','ab-voto-chamada',T.chamada),el('span','ab-voto-apoio',T.apoio));
 const botao=link('ab-voto-botao',T.botao+' <span aria-hidden="true">↗</span>');
 c.append(cartao,botao);
 if(podeTela){
  const t=el('button','ab-voto-tela','<span aria-hidden="true">⛶</span> <span class="ab-voto-tela-txt">'+T.telaCheia+'</span>');t.type='button';
  t.setAttribute('aria-label','Ver o vídeo em tela cheia com a votação');
  t.addEventListener('click',()=>alternarTela(palco));
  c.append(t);
 }
 palco.appendChild(c);
}
function iniciarVideo(palco){
 const capa=palco.querySelector('.ab-embed');if(capa){capa.click();return}
 const yt=palco.querySelector('.ab-yt-play');if(yt&&!yt.querySelector('iframe')){yt.click();return}
 const som=palco.querySelector('.ab-som');if(som&&!palco.classList.contains('com-som'))som.click();
}
function alternarTela(palco){
 if(telaAtual()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
 iniciarVideo(palco);
 const pedir=palco.requestFullscreen||palco.webkitRequestFullscreen;
 if(pedir){try{const r=pedir.call(palco);if(r&&r.catch)r.catch(()=>{})}catch(e){}}
}
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{
 const f=telaAtual();
 document.querySelectorAll('.ab-voto-palco').forEach(p=>{
  const ativo=p===f;p.classList.toggle('ab-voto-cheia',ativo);
  const t=p.querySelector('.ab-voto-tela-txt');if(t)t.textContent=ativo?T.sairTela:T.telaCheia;
 });
}));

VOTO.videos.forEach(({sel,modo,tipo})=>document.querySelectorAll(sel).forEach(alvo=>{
 if(alvo.closest('.ab-voto-palco'))return;
 let palco=alvo;
 if(modo==='embrulhar'){palco=el('div');alvo.parentNode.insertBefore(palco,alvo);palco.appendChild(alvo);
  if(alvo.classList.contains('ab-embed-ig'))palco.classList.add('ab-voto-ig');}
 palco.classList.add('ab-voto-palco','ab-voto-'+tipo);
 camada(palco);
}));

/* blocos de votação marcados no HTML: data-ab-voto="bloco" (completo) ou "nota" (QR ao lado de um texto) */
document.querySelectorAll('[data-ab-voto-desligado]').forEach(b=>{
 const v=b.dataset.abVoto;b.classList.add('ab-voto-'+v);
 const qr=link('ab-voto-bloco-qr');qr.appendChild(qrImg());
 if(v==='nota'){b.append(qr,el('p','ab-voto-nota-txt','<strong>No computador?</strong> '+T.apoio));return}
 const txt=el('div','ab-voto-bloco-txt');
 txt.append(el('p','ab-voto-programa',T.programa+' · '+T.final),el('h3','ab-voto-bloco-titulo',T.chamada.replace('AMADEU BRUTUS','<em>AMADEU BRUTUS</em>')),el('p','ab-voto-bloco-apoio',T.bloco),el('p','ab-voto-bloco-dica',T.apoio));
 txt.append(link('ab-voto-botao ab-voto-botao-bloco',T.botao+' <span aria-hidden="true">↗</span>'));
 b.append(qr,txt);
});

/* palco de votação na primeira dobra: depois da entrada atual, os vídeos do The Voice passam em sequência,
   sem tela cheia, com o QR sempre exposto. Endereço para telão: amadeubrutus.com.br/?telao */
(()=>{
 const P=VOTO.palco,hero=P&&document.querySelector(P.dobra);if(!hero)return;
 const telao=/[?&]telao(=|&|$)/.test(location.search);
 if(telao)document.documentElement.classList.add('ab-telao');
 const st=el('div','ab-palco-voto');st.setAttribute('role','region');st.setAttribute('aria-label','Amadeu Brutus, campeão do The Voice Brasil 2026');
 const pontos=P.videos.map((v,i)=>'<i data-i="'+i+'"></i>').join('');
 st.innerHTML='<div class="ab-pv-tela"><div class="ab-pv-video" data-formato="'+P.videos[0].formato+'"><div class="ab-pv-player"></div>'+
  '<div class="ab-pv-ctl"><button type="button" class="ab-pv-som" aria-pressed="false"><span aria-hidden="true">🔇</span> <span class="ab-pv-som-txt">Ativar som</span></button></div></div>'+
  '<p class="ab-pv-legenda"><span class="ab-pv-fase"></span> <strong class="ab-pv-musica"></strong><span class="ab-pv-pontos" aria-hidden="true">'+pontos+'</span></p></div>'+
  '<div class="ab-pv-painel"><p class="ab-pv-kicker">Campeão do The Voice Brasil 2026</p>'+
  '<h2 class="ab-pv-titulo">'+P.titulo.replace(/(<em>|<\/em>)|([^\s<>]+)/g,(m,t,w)=>t?t:'<span class="ab-pv-w">'+w+'</span>')+'</h2><p class="ab-pv-sub">'+P.sub+'</p>'+
  '<div class="ab-pv-botao-slot"></div>'+
  '<p class="ab-pv-mais">Shows, eventos e imprensa: fale com a produção</p>'+
  '<p class="ab-pv-links"><a href="#contato" data-assunto="Shows e contratações">Contratar show</a><a href="#proximos-shows">Agenda da semana <span aria-hidden="true">↓</span></a></p></div>';
 st.querySelector('.ab-pv-botao-slot').replaceWith(link('ab-pv-botao','Contratar show <span aria-hidden="true">→</span>'));
 hero.appendChild(st);
 {const cs=document.createElement('style');cs.textContent='.ab-abertura{position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 4vw;background:none;opacity:0;visibility:hidden;pointer-events:none;overflow:hidden}.hero.ab-abrindo .hero-intro{display:none!important}.ab-abertura.on{opacity:1;visibility:visible}.ab-abertura::before,.ab-abertura::after{content:"";position:absolute;top:-10%;width:42vw;height:95%;background:linear-gradient(180deg,rgba(255,240,210,.34),rgba(255,230,190,.07) 65%,transparent);clip-path:polygon(46% 0,54% 0,100% 100%,0 100%);filter:blur(10px);mix-blend-mode:screen;opacity:0}.ab-abertura::before{left:2vw;transform:rotate(-20deg);transform-origin:50% 0}.ab-abertura::after{right:2vw;transform:rotate(20deg);transform-origin:50% 0}.ab-abertura::before,.ab-abertura::after{display:none}.ab-ab-txt{position:relative;perspective:800px}.ab-ab-l{margin:0;font-family:\'Anton\',Impact,\'Arial Narrow\',sans-serif;font-weight:400;text-transform:uppercase;line-height:1.04;letter-spacing:.01em}.ab-ab-l span{display:inline-block;opacity:0;padding:.22em .02em .06em;margin:-.22em -.02em -.06em;background:var(--g);background-size:260% 100%,100% 100%;background-position:130% 0,0 0;-webkit-background-clip:text;background-clip:text;color:transparent}.ab-ab-0{--g:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%),linear-gradient(180deg,#ffffff 0%,#e7e9ec 40%,#9aa1a9 58%,#f2f3f5 80%,#c4c9cf 100%);font-size:clamp(1.4rem,3.4vw,2.8rem);letter-spacing:.22em;margin-bottom:.05em;filter:drop-shadow(0 3px 10px rgba(0,0,0,.8))}.ab-ab-1{--g:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.9) 50%,transparent 60%),linear-gradient(180deg,#d9a032 0%,#f6cf6a 14%,#fff1bd 30%,#f0c04e 46%,#9a650d 64%,#f3cf6c 82%,#fff2bf 100%);font-size:clamp(4rem,15vw,12.5rem);padding-top:.12em;filter:drop-shadow(0 4px 0 #5b3a05) drop-shadow(0 14px 40px rgba(0,0,0,.8)) drop-shadow(0 0 40px rgba(240,180,60,.25))}.ab-ab-2{--g:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%),linear-gradient(180deg,#ffffff 0%,#e7e9ec 36%,#8f969f 52%,#f5f6f8 68%,#c9a9ad 86%,#ff6a7b 100%);font-size:clamp(1.9rem,6.4vw,5.4rem);margin-top:.1em;filter:drop-shadow(0 3px 0 rgba(0,0,0,.6)) drop-shadow(0 10px 30px rgba(0,0,0,.8))}.ab-ab-3{--g:linear-gradient(100deg,transparent 40%,rgba(255,240,210,.95) 50%,transparent 60%),linear-gradient(180deg,#ff7a88 0%,#ff2a44 35%,#b30f25 62%,#ff4d61 82%,#ffd0a0 100%);font-size:clamp(2.2rem,7.6vw,6.2rem);margin-top:.3em;filter:drop-shadow(0 3px 0 #4a0710) drop-shadow(0 0 26px rgba(255,40,60,.45)) drop-shadow(0 10px 30px rgba(0,0,0,.8))}.ab-ab-traco{display:block;width:min(46vw,520px);height:3px;margin:.6em auto 0;background:linear-gradient(90deg,transparent,#a5700f,#ffe08a,#a5700f,transparent);transform:scaleX(0);opacity:0}.ab-abertura.on .ab-ab-l span{animation:abLetra .9s cubic-bezier(.16,.84,.24,1) both,abReflexo 1.3s ease both;animation-delay:calc(var(--d) + var(--k)*.045s),calc(2.3s + var(--k)*.025s)}.ab-abertura.on .ab-ab-traco{animation:abTraco .9s cubic-bezier(.2,.7,.2,1) 1.3s both}.ab-abertura.sai{animation:abSai .9s cubic-bezier(.6,0,.8,.4) both}.ab-abertura.sai .ab-ab-txt{animation:abSaiTxt .9s cubic-bezier(.6,0,.8,.4) both}@keyframes abLuz{from{opacity:0}to{opacity:1}}@keyframes abLetra{0%{opacity:0;transform:translateY(.4em) scale(1.35) rotateX(70deg);filter:blur(14px)}55%{opacity:1;filter:blur(0)}100%{opacity:1;transform:none;filter:none}}@keyframes abReflexo{from{background-position:130% 0,0 0}to{background-position:-40% 0,0 0}}@keyframes abTraco{from{opacity:0;transform:scaleX(0)}to{opacity:1;transform:scaleX(1)}}@keyframes abSai{0%{opacity:1;visibility:visible}100%{opacity:0;visibility:hidden}}@keyframes abSaiTxt{0%{transform:none;filter:none}35%{filter:brightness(1.6)}100%{transform:scale(1.12);filter:blur(12px) brightness(2)}}@media (max-width:700px){.ab-ab-0{font-size:6vw}.ab-ab-1{font-size:21vw}.ab-ab-2{font-size:8.4vw}.ab-ab-3{font-size:10.4vw}.ab-ab-traco{width:70vw}}@media (prefers-reduced-motion:reduce){.ab-abertura.on .ab-ab-l span,.ab-abertura.on .ab-ab-traco{animation:none;opacity:1;transform:none}}'+'.ab-palco-voto .ab-pv-botao{display:inline-flex!important;margin-top:18px}'+'.ab-palco-voto .ab-pv-kicker,.ab-palco-voto .ab-pv-w,.ab-palco-voto .ab-pv-sub,.ab-palco-voto .ab-pv-botao,.ab-palco-voto .ab-pv-mais,.ab-palco-voto .ab-pv-links,.ab-palco-voto .ab-pv-video,.ab-palco-voto .ab-pv-legenda{opacity:0}.ab-pv-w{display:inline-block;margin-right:.22em}.ab-pv-titulo em .ab-pv-w:last-child{margin-right:0}.ab-pv-in .ab-pv-kicker{animation:abSobe .7s cubic-bezier(.2,.7,.2,1) .15s both}.ab-pv-in .ab-pv-w{animation:abPalavra 1s cubic-bezier(.16,.84,.24,1) both;animation-delay:calc(.45s + var(--k)*.14s)}.ab-pv-in .ab-pv-titulo{position:relative}.ab-pv-in .ab-pv-titulo::after{content:"";position:absolute;inset:-6% -4%;background:linear-gradient(105deg,transparent 35%,rgba(255,236,190,.55) 50%,transparent 65%);background-size:250% 100%;mix-blend-mode:overlay;pointer-events:none;animation:abBrilho 1.4s ease 1.35s both}.ab-pv-in .ab-pv-sub{animation:abSobe .8s cubic-bezier(.2,.7,.2,1) 1.35s both}.ab-pv-in .ab-pv-botao{animation:abSobe .8s cubic-bezier(.2,.7,.2,1) 1.6s both}.ab-pv-in .ab-pv-mais{animation:abSobe .8s ease 1.8s both}.ab-pv-in .ab-pv-links{animation:abSobe .8s ease 1.95s both}.ab-pv-in .ab-pv-video{animation:abTela 1.3s cubic-bezier(.16,.84,.24,1) 1.1s both}.ab-pv-in .ab-pv-legenda{animation:abSobe .8s ease 2.1s both}.ab-pv-video .ab-pv-player,.ab-pv-video iframe{transition:opacity .55s ease,filter .55s ease}.ab-pv-video.ab-pv-troca .ab-pv-player,.ab-pv-video.ab-pv-troca iframe{opacity:0;filter:blur(10px) brightness(.4)}.ab-pv-video::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 50% at 50% 50%,rgba(255,220,160,.35),transparent 70%);opacity:0;transition:opacity .55s ease}.ab-pv-video.ab-pv-troca::after{opacity:1}.ab-pv-legenda{transition:opacity .4s ease}.ab-pv-legenda.ab-pv-troca{opacity:.15!important}@keyframes abSobe{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}@keyframes abPalavra{0%{opacity:0;transform:translateY(.45em) scale(1.18);filter:blur(12px)}60%{opacity:1;filter:blur(0)}100%{opacity:1;transform:none;filter:none}}@keyframes abBrilho{from{background-position:120% 0;opacity:1}to{background-position:-30% 0;opacity:0}}@keyframes abTela{0%{opacity:0;transform:scale(.9);clip-path:inset(46% 0 46% 0);filter:brightness(2.2) blur(6px)}45%{opacity:1;clip-path:inset(0 0 0 0)}100%{opacity:1;transform:none;clip-path:inset(0 0 0 0);filter:none}}@media (prefers-reduced-motion:reduce){.ab-pv-in *{animation-duration:.01s!important;animation-delay:0s!important}}';document.head.appendChild(cs);}
 st.querySelectorAll('.ab-pv-w').forEach((w,k)=>w.style.setProperty('--k',k));
 const caixa=st.querySelector('.ab-pv-video'),somB=st.querySelector('.ab-pv-som');
 let i=0,player=null,ligado=false,visivel=true;
 const mostrar=n=>{const v=P.videos[n];caixa.dataset.formato=v.formato;st.dataset.formato=v.formato;
  st.querySelector('.ab-pv-fase').textContent=v.fase;st.querySelector('.ab-pv-musica').textContent='“'+v.musica+'”';
  st.querySelectorAll('.ab-pv-pontos i').forEach((p,k)=>p.classList.toggle('on',k===n));};
 const leg=st.querySelector('.ab-pv-legenda');let trocando=false;
 const proxima=()=>{if(trocando)return;trocando=true;i=(i+1)%P.videos.length;caixa.classList.add('ab-pv-troca');leg.classList.add('ab-pv-troca');
  setTimeout(()=>{mostrar(i);leg.classList.remove('ab-pv-troca');if(player&&player.loadVideoById)player.loadVideoById(P.videos[i].id);setTimeout(()=>{caixa.classList.remove('ab-pv-troca');trocando=false},700)},600)};
 mostrar(0);
 const criar=()=>{player=new YT.Player(st.querySelector('.ab-pv-player'),{host:'https://www.youtube-nocookie.com',videoId:P.videos[0].id,
  playerVars:{autoplay:1,mute:1,controls:0,fs:0,disablekb:1,playsinline:1,rel:0,iv_load_policy:3,modestbranding:1},
  events:{onReady:e=>{e.target.mute();if(visivel)e.target.playVideo()},onStateChange:e=>{if(e.data===0)proxima()},onError:()=>setTimeout(proxima,800)}})};
 const carregarApi=()=>{if(window.YT&&YT.Player)return criar();const antes=window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady=()=>{antes&&antes();criar()};
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;document.head.appendChild(s)};
 somB.addEventListener('click',()=>{if(!player||!player.isMuted)return;const mudo=player.isMuted();
  if(mudo){player.unMute();player.setVolume(100);player.playVideo();const m=document.getElementById('siteMusic');m&&m.pause()}else player.mute();
  somB.setAttribute('aria-pressed',String(mudo));somB.querySelector('span').textContent=mudo?'🔊':'🔇';somB.querySelector('.ab-pv-som-txt').textContent=mudo?'Som ligado':'Ativar som'});
 /* entra depois da animação de abertura atual */
 const ligar=()=>{if(ligado)return;ligado=true;hero.classList.add('ab-pv-on');requestAnimationFrame(()=>st.classList.add('ab-pv-in'));carregarApi()};
 const ab=hero.querySelector('.ab-abertura');
 if(ab&&!telao){
  const d=[.15,.5,1.0,1.55];ab.querySelectorAll('.ab-ab-l').forEach((l,n)=>{const t=l.textContent.normalize('NFC');l.setAttribute('aria-label',t);
   l.innerHTML=[...t].map((c,k)=>c===' '?' ':'<span aria-hidden="true" style="--k:'+k+';--d:'+d[n]+'s">'+c+'</span>').join('')});
  hero.classList.add('ab-abrindo');requestAnimationFrame(()=>ab.classList.add('on'));
  const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* os holofotes da abertura original batem enquanto o título entra; aos 3,4 s o título sai,
     a foto da primeira dobra entra com os holofotes mirando nela e, depois, começam os vídeos */
  setTimeout(()=>{ab.classList.add('sai');setTimeout(()=>{ab.classList.remove('on','sai');ab.hidden=true},950)},reduz?2600:3400);
  setTimeout(ligar,reduz?5200:8200);
 }else setTimeout(ligar,P.atraso);
 /* fora da tela, o vídeo pausa; ao voltar, continua */
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visivel=es[0].isIntersecting;if(!player||!player.playVideo)return;visivel?player.playVideo():player.pauseVideo()},{threshold:.25}).observe(st);
 /* telão: sem cabeçalho, tela sempre acesa, cursor some parado */
 if(telao){let trava=null;const pedir=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(t=>trava=t).catch(()=>{})}catch(e){}};
  pedir();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pedir()});
  let t;const mexeu=()=>{document.documentElement.classList.remove('ab-telao-parado');clearTimeout(t);t=setTimeout(()=>document.documentElement.classList.add('ab-telao-parado'),3000)};
  addEventListener('mousemove',mexeu);mexeu();}
})();

/* selo flutuante: fixo o tempo todo depois da primeira dobra, sem opção de fechar */
if(VOTO.flutuante){
 const s=el('aside','ab-voto-selo');s.setAttribute('aria-label','Final do The Voice Brasil');
 const cartao=link('ab-voto-selo-cartao');
 cartao.append(qrImg(),el('span','ab-voto-selo-txt','<small>'+T.programa+'</small><strong>'+T.chamada+'</strong><span>'+T.apoio+'</span>'));
 const abrir=link('ab-voto-selo-pilula','<span class="ab-voto-ponto" aria-hidden="true"></span>'+T.botao+' <span aria-hidden="true">↗</span>');
 s.append(cartao,abrir);
 if(document.querySelector('.ab-fixo'))s.classList.add('acima-do-fixo');
 document.body.appendChild(s);
 /* aparece depois da primeira tela, para não cobrir os botões do topo */
 const temPalco=!!document.querySelector('.ab-palco-voto');const rolou=()=>s.classList.toggle('entrou',!temPalco||scrollY>innerHeight*.6);
 addEventListener('scroll',rolou,{passive:true});addEventListener('resize',rolou);requestAnimationFrame(rolou);
}
})();
