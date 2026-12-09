/* Amadeu Brutus — votação do The Voice Brasil
   Camada de votação (QR Code no computador e tablet, botão no celular) sobre os vídeos do site,
   blocos de votação marcados com data-ab-voto e um selo flutuante.
   Os vídeos e os players continuam intactos: tudo aqui é uma camada independente por cima deles.
   Para mudar link, arte, textos, posição ou a data de término, altere só o objeto VOTO abaixo. */
(()=>{
const VOTO={
 url:'https://thevoicebrasil.sbt.com.br/vote/',
 qr:'/public/brand/amadeu-brutus-qr-votacao-the-voice-final.webp',
 css:'/public/css/amadeu-brutus-votacao-palco.css',
 fim:'2026-12-21T03:00:00-03:00',            /* depois desta data nada aparece */
 celular:'(max-width: 760px)',               /* abaixo disso: botão no lugar do QR */
 posicao:{lado:'direita',acimaDosControles:'54px',margem:'12px'},
 textos:{
  programa:'THE VOICE BRASIL',
  chamada:'VOTE NO AMADEU BRUTUS',
  apoio:'Aponte a câmera e participe da votação.',
  botao:'VOTAR NO AMADEU',
  final:'Final em 20 de dezembro',
  bloco:'Na página de votação, role até o Time Paulo e toque em Amadeu Brutus, o primeiro nome. Dá para votar várias vezes.',
  telaCheia:'Tela cheia',sairTela:'Sair',
  rotuloLink:'Votar em Amadeu Brutus no The Voice Brasil (abre a página oficial de votação)',
  altQr:'QR Code para votar em Amadeu Brutus no The Voice Brasil'
 },
 /* contêineres de vídeo: "embrulhar" coloca o player dentro de uma moldura nossa; "dentro" usa o próprio elemento */
 videos:[
  {sel:'.ab-ato .ab-embed',modo:'embrulhar',tipo:'tv'},
  {sel:'.ab-yt-play',modo:'embrulhar',tipo:'yt'},
  {sel:'.ab-clipe',modo:'dentro',tipo:'clipe'}
 ],
 flutuante:true,
 /* primeira dobra durante a votação: as 3 apresentações em sequência, com o QR sempre exposto */
 palco:{
  dobra:'#inicio',atraso:500,
  titulo:'A hora de votar é <em>agora</em>',
  sub:'Coloque Amadeu Brutus na final do The Voice Brasil.',
  videos:[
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
const link=(cls,html)=>{const a=el('a',cls,html);a.href=VOTO.url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',T.rotuloLink);return a};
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
document.querySelectorAll('[data-ab-voto]').forEach(b=>{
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
 const st=el('div','ab-palco-voto');st.setAttribute('role','region');st.setAttribute('aria-label','Votação do The Voice Brasil: assista e vote');
 const pontos=P.videos.map((v,i)=>'<i data-i="'+i+'"></i>').join('');
 st.innerHTML='<div class="ab-pv-tela"><div class="ab-pv-video" data-formato="'+P.videos[0].formato+'"><div class="ab-pv-player"></div>'+
  '<div class="ab-pv-ctl"><button type="button" class="ab-pv-som" aria-pressed="false"><span aria-hidden="true">🔇</span> <span class="ab-pv-som-txt">Ativar som</span></button></div></div>'+
  '<p class="ab-pv-legenda"><span class="ab-pv-fase"></span> <strong class="ab-pv-musica"></strong><span class="ab-pv-pontos" aria-hidden="true">'+pontos+'</span></p></div>'+
  '<div class="ab-pv-painel"><p class="ab-pv-kicker">'+T.programa+' · '+T.final+'</p>'+
  '<h2 class="ab-pv-titulo">'+P.titulo+'</h2><p class="ab-pv-sub">'+P.sub+'</p>'+
  '<div class="ab-pv-qr-slot"></div><div class="ab-pv-botao-slot"></div>'+
  '<ol class="ab-pv-passos"><li><b>1</b><span><span class="so-tela">Aponte a câmera do celular para o QR Code</span><span class="so-cel">Toque em <strong>Votar agora</strong></span></span></li><li><b>2</b><span>Role até o <strong>Time Paulo</strong>, o último da lista</span></li><li><b>3</b><span>Toque em <strong>Amadeu Brutus</strong>, o primeiro nome</span></li></ol>'+
  '<p class="ab-pv-mais"><strong>Vote quantas vezes quiser</strong> · '+VOTO.url.replace(/^https?:\/\//,'').replace(/\/$/,'')+'</p>'+
  '<p class="ab-pv-links"><a href="#contato" data-assunto="Shows e contratações">Contratar show</a><a href="#proximos-shows">Agenda da semana <span aria-hidden="true">↓</span></a></p></div>';
 const qr=link('ab-pv-qr');qr.appendChild(qrImg());qr.querySelector('img').loading='eager';st.querySelector('.ab-pv-qr-slot').replaceWith(qr);
 st.querySelector('.ab-pv-botao-slot').replaceWith(link('ab-pv-botao','<span class="ab-voto-ponto" aria-hidden="true"></span>Votar agora <span aria-hidden="true">↗</span>'));
 hero.appendChild(st);
 const caixa=st.querySelector('.ab-pv-video'),somB=st.querySelector('.ab-pv-som');
 let i=0,player=null,ligado=false,visivel=true;
 const mostrar=n=>{const v=P.videos[n];caixa.dataset.formato=v.formato;st.dataset.formato=v.formato;
  st.querySelector('.ab-pv-fase').textContent=v.fase;st.querySelector('.ab-pv-musica').textContent='“'+v.musica+'”';
  st.querySelectorAll('.ab-pv-pontos i').forEach((p,k)=>p.classList.toggle('on',k===n));};
 const proxima=()=>{i=(i+1)%P.videos.length;mostrar(i);if(player&&player.loadVideoById)player.loadVideoById(P.videos[i].id)};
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
 const ligar=()=>{if(ligado)return;ligado=true;hero.classList.add('ab-pv-on');carregarApi()};
 const pronto=()=>!hero.classList.contains('actions-pending');
 if(pronto())setTimeout(ligar,P.atraso);
 else{new MutationObserver((m,o)=>{if(pronto()){o.disconnect();setTimeout(ligar,P.atraso)}}).observe(hero,{attributes:true,attributeFilter:['class']});setTimeout(ligar,9000)}
 /* fora da tela, o vídeo pausa; ao voltar, continua */
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visivel=es[0].isIntersecting;if(!player||!player.playVideo)return;visivel?player.playVideo():player.pauseVideo()},{threshold:.25}).observe(st);
 /* telão: sem cabeçalho, tela sempre acesa, cursor some parado */
 if(telao){let trava=null;const pedir=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(t=>trava=t).catch(()=>{})}catch(e){}};
  pedir();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pedir()});
  let t;const mexeu=()=>{document.documentElement.classList.remove('ab-telao-parado');clearTimeout(t);t=setTimeout(()=>document.documentElement.classList.add('ab-telao-parado'),3000)};
  addEventListener('mousemove',mexeu);mexeu();}
})();

/* selo flutuante: some quando um vídeo ou bloco de votação está na tela */
if(VOTO.flutuante){
 const s=el('aside','ab-voto-selo');s.setAttribute('aria-label','Votação do The Voice Brasil');
 const cartao=link('ab-voto-selo-cartao');
 cartao.append(qrImg(),el('span','ab-voto-selo-txt','<small>'+T.programa+'</small><strong>'+T.chamada+'</strong><span>'+T.apoio+'</span>'));
 const fechar=el('button','ab-voto-selo-fechar','×');fechar.type='button';fechar.setAttribute('aria-label','Recolher o selo de votação');
 const abrir=link('ab-voto-selo-pilula','<span class="ab-voto-ponto" aria-hidden="true"></span>'+T.botao+' <span aria-hidden="true">↗</span>');
 s.append(cartao,fechar,abrir);
 let recolhido=false;try{recolhido=sessionStorage.getItem('abVotoSelo')==='0'}catch(e){}
 if(recolhido)s.classList.add('recolhido');
 fechar.addEventListener('click',()=>{s.classList.add('recolhido');try{sessionStorage.setItem('abVotoSelo','0')}catch(e){}});
 abrir.addEventListener('click',e=>{if(s.classList.contains('recolhido')&&!matchMedia(VOTO.celular).matches){e.preventDefault();s.classList.remove('recolhido');try{sessionStorage.removeItem('abVotoSelo')}catch(e){}}});
 if(document.querySelector('.ab-fixo'))s.classList.add('acima-do-fixo');
 document.body.appendChild(s);
 const vistos=new Set();
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vistos.add(e.target):vistos.delete(e.target));s.classList.toggle('oculto',vistos.size>0)},{threshold:.35});
  document.querySelectorAll('.ab-voto-palco,.ab-voto-bloco,.ab-voto-nota,.ab-palco-voto').forEach(x=>io.observe(x));
 }
 /* aparece depois da primeira tela, para não cobrir os botões do topo */
 const rolou=()=>s.classList.toggle('entrou',scrollY>innerHeight*.6||document.documentElement.scrollHeight<=innerHeight*1.4);
 addEventListener('scroll',rolou,{passive:true});addEventListener('resize',rolou);requestAnimationFrame(rolou);
}
})();
