/* Amadeu Brutus — passar na TV (espelhamento)
   Botão "Passar na TV" no quadro de votação da primeira dobra e nos vídeos do site.
   Na TV vai sempre o modo telão (vídeos + QR de votação), nunca o vídeo solto sem o QR.
   Chrome com Chromecast/Google TV: escolhe a TV direto pelo botão (Presentation API).
   iPhone/iPad e demais casos: instrução curta para espelhar a tela ou abrir o endereço na TV. */
(()=>{
const TV={
 telao:location.origin+'/?telao',
 telaoTexto:'amadeubrutus.com.br/?telao',
 alvos:'.ab-pv-ctl,.ab-voto'
};
const ua=navigator.userAgent,ios=/iP(hone|ad|od)/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
const podeCast='PresentationRequest' in window&&window.isSecureContext;

const css=`.ab-tv-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 11px;border:1px solid rgba(217,221,228,.45);background:rgba(0,0,0,.7);color:#fff;font:800 10px/1 var(--ab-corpo,'Inter',system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;cursor:pointer;backdrop-filter:blur(4px);pointer-events:auto}
.ab-tv-btn:hover,.ab-tv-btn:focus-visible{background:var(--ab-vermelho,#ff263d);border-color:var(--ab-vermelho,#ff263d);outline:none}
.ab-voto>.ab-tv-btn{position:absolute;right:calc(100% + 6px);bottom:36px;font-size:9px;padding:6px 9px}
.ab-voto-clipe .ab-voto>.ab-tv-btn{right:auto;left:0;bottom:calc(100% + 38px)}
.ab-tv-dlg{width:min(94vw,480px);padding:0;border:1px solid rgba(217,221,228,.3);border-top:3px solid var(--ab-vermelho,#ff263d);background:#0b0b0d;color:#eee;font:15px/1.5 var(--ab-corpo,'Inter',system-ui,sans-serif)}
.ab-tv-dlg::backdrop{background:rgba(0,0,0,.72)}
.ab-tv-in{padding:22px 22px 20px}
.ab-tv-dlg h2{margin:0 0 6px;font:400 30px/1 var(--ab-display,'Anton',Impact,sans-serif);text-transform:uppercase;color:#fff}
.ab-tv-dlg p{margin:0 0 14px;color:#cfd1d6}
.ab-tv-cast:focus-visible{outline:2px solid #fff;outline-offset:2px}
.ab-tv-cast{display:flex;width:100%;justify-content:center;gap:10px;margin:4px 0 16px;padding:15px;border:0;background:var(--ab-vermelho,#ff263d);color:#fff;font:800 12px/1 var(--ab-corpo,'Inter',system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
.ab-tv-passos{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}
.ab-tv-passos li{padding:11px 13px;background:#131316;border:1px solid rgba(217,221,228,.12)}
.ab-tv-passos li.seu{border-color:var(--ab-vermelho,#ff263d)}
.ab-tv-passos b{display:block;margin-bottom:3px;color:#fff;font-size:13px;letter-spacing:.06em;text-transform:uppercase}
.ab-tv-passos span{color:#d6d7dc;font-size:14px}
.ab-tv-passos code{color:#fff;font:700 14px/1.3 var(--ab-corpo,'Inter',system-ui,sans-serif)}
.ab-tv-rod{display:flex;gap:10px;flex-wrap:wrap}
.ab-tv-rod a,.ab-tv-rod button{flex:1;padding:12px;border:1px solid rgba(217,221,228,.4);background:transparent;color:#fff;font:800 11px/1 var(--ab-corpo,'Inter',system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;text-align:center;text-decoration:none;cursor:pointer}
.ab-tv-rod a:hover,.ab-tv-rod button:hover{border-color:#fff}
.ab-tv-aviso{min-height:1em;margin:-6px 0 12px!important;color:#ffb3bb!important;font-size:13px}
@media (max-width:760px){.ab-voto>.ab-tv-btn{position:static;order:-1;align-self:flex-end;font-size:9px;padding:7px 9px}.ab-voto-clipe .ab-voto>.ab-tv-btn{display:none}}
.ab-telao .ab-tv-btn{display:none!important}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

let dlg=null;
function janela(){
 if(dlg)return dlg;
 dlg=document.createElement('dialog');dlg.className='ab-tv-dlg';dlg.setAttribute('aria-labelledby','ab-tv-titulo');
 const seu=ios?'ios':android?'android':'pc';
 dlg.innerHTML='<div class="ab-tv-in"><h2 id="ab-tv-titulo">Passar na TV</h2><p>Na TV aparecem os vídeos do Amadeu com o QR Code de votação o tempo todo.</p>'+
 (podeCast&&!ios?'<button type="button" class="ab-tv-cast"><span aria-hidden="true">📺</span> Escolher a TV (Chromecast / Google TV)</button><p class="ab-tv-aviso" role="status"></p>':'')+
 '<ol class="ab-tv-passos">'+
 '<li data-p="ios"><b>iPhone ou iPad</b><span>Abra a Central de Controle → <strong>Espelhar Tela</strong> → escolha a TV. Depois toque em <strong>Abrir modo telão</strong> aqui embaixo.</span></li>'+
 '<li data-p="android"><b>Android</b><span>Puxe o menu do topo da tela → <strong>Transmitir tela</strong> (ou Smart View) → escolha a TV. Depois toque em <strong>Abrir modo telão</strong>.</span></li>'+
 '<li data-p="pc"><b>Chrome no computador</b><span>Menu <strong>⋮</strong> → <strong>Transmitir…</strong> → escolha a TV, com o modo telão aberto.</span></li>'+
 '<li data-p="tv"><b>Smart TV com navegador</b><span>Abra o navegador da TV e digite <code>'+TV.telaoTexto+'</code></span></li></ol>'+
 '<div class="ab-tv-rod"><a href="'+TV.telao+'">Abrir modo telão</a><button type="button" class="ab-tv-fechar">Fechar</button></div></div>';
 const lista=dlg.querySelector('.ab-tv-passos'),meu=lista.querySelector('[data-p="'+seu+'"]');meu.classList.add('seu');lista.prepend(meu);
 dlg.querySelector('.ab-tv-fechar').addEventListener('click',()=>dlg.close());
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
 const c=dlg.querySelector('.ab-tv-cast');
 if(c)c.addEventListener('click',()=>{const av=dlg.querySelector('.ab-tv-aviso');av.textContent='';
  try{new PresentationRequest([TV.telao]).start().then(()=>{dlg.close()}).catch(e=>{av.textContent=e&&e.name==='NotAllowedError'?'':'Nenhuma TV encontrada por aqui. Use um dos caminhos abaixo.'})}
  catch(e){av.textContent='Este navegador não transmite direto. Use um dos caminhos abaixo.'}});
 document.body.appendChild(dlg);return dlg;
}
function abrir(){const d=janela();if(d.showModal)d.showModal();else location.href=TV.telao}

function botao(){const b=document.createElement('button');b.type='button';b.className='ab-tv-btn';b.innerHTML='<span aria-hidden="true">📺</span> Passar na TV';b.setAttribute('aria-label','Passar na TV, com o QR de votação');b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();abrir()});return b}
function colocar(){document.querySelectorAll(TV.alvos).forEach(a=>{if(!a.querySelector(':scope>.ab-tv-btn'))a.appendChild(botao())})}
colocar();
/* o quadro de votação e as camadas dos vídeos podem surgir depois: observa e completa */
let fila=0;new MutationObserver(()=>{if(!fila)fila=requestAnimationFrame(()=>{fila=0;colocar()})}).observe(document.body,{childList:true,subtree:true});
})();
