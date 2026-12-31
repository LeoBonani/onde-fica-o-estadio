"use strict";
/* Onde Fica o Estádio? — regras, telas e ranking global.
   HTML/CSS/JS puro, sem framework. A chave da ArcGIS fica em
   config.js e os dados dos estádios em estadios.js. */
/* vigia de abertura: se o jogo nao arrancar, mostra aviso com botao de recarregar.
   A tela inicial e HTML/CSS puro e aparece mesmo se todo o resto falhar. */
window.__ofePronto=false;
function mostrarAvisoInicial(){var a=document.getElementById("aviso-inicial");if(a)a.hidden=false}
window.addEventListener("error",function(){if(!window.__ofePronto)mostrarAvisoInicial()},true);
document.addEventListener("DOMContentLoaded",function(){
 var b=document.getElementById("btn-recarregar-inicial");
 if(b)b.addEventListener("click",function(){location.reload()});
 setTimeout(function(){if(!window.__ofePronto)mostrarAvisoInicial()},5000);
});
/* ===== CONFIGURAÇÃO DO MAPA · ArcGIS/Esri oficial =====
   A chave pública da ArcGIS (ARCGIS_API_KEY) mora em config.js, pra
   atualizar o jogo sem apagar a chave colada. Com a chave vazia, ou se
   a API falhar, o jogo usa as imagens locais de reserva (assets/) e
   continua jogável. */
const ARCGIS_SATELITE_URL = "https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=";
const ARCGIS_RUAS_URL = "https://static-map-tiles-api.arcgis.com/arcgis/rest/services/static-basemap-tiles-service/v1/arcgis/streets/static/tile/{z}/{y}/{x}?token=";
const ATRIBUICAO_SATELITE = 'Powered by <a href="https://www.esri.com/en-us/home" target="_blank" rel="noopener">Esri</a> | Sources: Esri, Maxar, Earthstar Geographics, and the GIS User Community';
const ATRIBUICAO_RUAS = 'Powered by <a href="https://www.esri.com/en-us/home" target="_blank" rel="noopener">Esri</a> | Sources: Esri, TomTom, Garmin, FAO, NOAA, USGS, © OpenStreetMap contributors, and the GIS User Community';

/* os estádios moram em estadios.js */
/* endereço oficial do jogo (Cloudflare): entra na última linha do texto de
   compartilhamento. Se o endereço mudar, troque aqui e nas meta tags do topo. */
var LINK_DO_JOGO="https://onde-fica-o-estadio.leonardobnn284.workers.dev/";
var TOTAL_RODADAS=5, PONTOS_MAX=5000, CUSTO_DICA=500;
var ESCALAS={diario:14917,brasil:4000,mundo:14917};
var NOMES_MODO={diario:"Desafio do dia",brasil:"Brasil",mundo:"Mundo"};
var EPOCA_DIARIO=Date.UTC(2026,0,1); /* desafio #1 em 1º de janeiro de 2026 */
/* imagens locais de reserva: a vista de cada estadio e o mapa-mundi acompanham
   o jogo. Sem a chave da ArcGIS, ou se os tiles oficiais falharem (chave
   invalida, rede, cota), o jogo cai pra elas e continua jogavel. */
var FOTOS_SATELITE=[
"assets/sat/00.jpg","assets/sat/01.jpg","assets/sat/02.jpg","assets/sat/03.jpg","assets/sat/04.jpg","assets/sat/05.jpg",
"assets/sat/06.jpg","assets/sat/07.jpg","assets/sat/08.jpg","assets/sat/09.jpg","assets/sat/10.jpg","assets/sat/11.jpg",
"assets/sat/12.jpg","assets/sat/13.jpg","assets/sat/14.jpg","assets/sat/15.jpg","assets/sat/16.jpg","assets/sat/17.jpg",
"assets/sat/18.jpg","assets/sat/19.jpg","assets/sat/20.jpg","assets/sat/21.jpg","assets/sat/22.jpg","assets/sat/23.jpg",
"assets/sat/24.jpg","assets/sat/25.jpg","assets/sat/26.jpg","assets/sat/27.jpg","assets/sat/28.jpg","assets/sat/29.jpg",
"assets/sat/30.jpg","assets/sat/31.jpg","assets/sat/32.jpg","assets/sat/33.jpg","assets/sat/34.jpg","assets/sat/35.jpg",
"assets/sat/36.jpg","assets/sat/37.jpg","assets/sat/38.jpg","assets/sat/39.jpg","assets/sat/40.jpg","assets/sat/41.jpg",
"assets/sat/42.jpg","assets/sat/43.jpg","assets/sat/44.jpg","assets/sat/45.jpg","assets/sat/46.jpg","assets/sat/47.jpg",
"assets/sat/48.jpg","assets/sat/49.jpg","assets/sat/50.jpg","assets/sat/51.jpg","assets/sat/52.jpg","assets/sat/53.jpg",
"assets/sat/54.jpg","assets/sat/55.jpg","assets/sat/56.jpg","assets/sat/57.jpg","assets/sat/58.jpg","assets/sat/59.jpg"
];
var FOTO_MAPA_MUNDO="assets/mapa-mundo.jpg";
var RECADOS=[
 {ate:0.05,frases:["Na boca do gol!","Cravou no gramado!","Isso é precisão de cobrador de falta."]},
 {ate:1,frases:["Na boca do gol!","Quase dentro do estádio.","Dava pra ouvir a torcida daí."]},
 {ate:10,frases:["Perto, bem perto.","Foi na trave!","Acertou o bairro, faltou a rua."]},
 {ate:100,frases:["Foi pra arquibancada.","Chutou da intermediária.","Acertou a região, errou o endereço."]},
 {ate:500,frases:["Isolou a bola.","Foi pro estacionamento.","O GPS pediu arrego."]},
 {ate:2000,frases:["Errou o país, hein...","Isso aí é outro fuso horário.","A bola caiu na casa do vizinho."]},
 {ate:1e9,frases:["Errou o continente, hein...","Isso foi um chute pra Lua.","Nem com passaporte chegava."]}
];
var RECADOS_SEM_PINO=["O relógio apitou e nada de chute.","Ficou olhando pra bola.","Nem saiu do vestiário."];

/* ===== utilidades ===== */
function $(id){return document.getElementById(id)}
function fmt(n){return Math.round(n).toLocaleString("pt-BR")}
function fmtDist(km){
 if(km===null||km===undefined)return "sem palpite";
 if(km<1)return Math.round(km*1000)+" m";
 if(km<10)return km.toFixed(1).replace(".",",")+" km";
 return fmt(km)+" km";
}
function haversineKm(a,b,c,d){
 var R=6371,rad=Math.PI/180,dLat=(c-a)*rad,dLng=(d-b)*rad;
 var h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin(dLng/2)*Math.sin(dLng/2);
 return 2*R*Math.asin(Math.sqrt(h));
}
function pontosDaRodada(distKm,modo,dicas){
 if(distKm===null)return 0;
 var p = distKm<0.05 ? PONTOS_MAX : Math.round(PONTOS_MAX*Math.exp(-10*distKm/ESCALAS[modo]));
 return Math.max(0,p-CUSTO_DICA*dicas);
}
function tituloDesempenho(total){
 if(total<=5000)return "Perdido no gramado";
 if(total<=10000)return "Reserva";
 if(total<=15000)return "Titular";
 if(total<=20000)return "Craque";
 return "Lenda";
}
function quadrado(pts){return pts>4000?"🟩":(pts>=2000?"🟨":"🟥")}
function embaralhar(lista,rng){
 var a=lista.slice();
 for(var i=a.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}
 return a;
}
function rngDaSeed(seed){ /* mulberry32: mesmo sorteio pra todo mundo */
 var s=seed>>>0;
 return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);
  return((t^(t>>>14))>>>0)/4294967296};
}
function seedDoTexto(txt){var h=2166136261;for(var i=0;i<txt.length;i++){h^=txt.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ===== data de Brasília ===== */
function hojeBrasilia(){
 try{
  return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 }catch(e){ /* reserva: Brasilia e UTC-3 o ano inteiro */
  return new Date(Date.now()-3*3600000).toISOString().slice(0,10);
 }
}
function numeroDoDesafio(dataStr){
 var p=dataStr.split("-"),utc=Date.UTC(+p[0],+p[1]-1,+p[2]);
 return Math.round((utc-EPOCA_DIARIO)/86400000)+1;
}
function ontemDe(dataStr){
 var p=dataStr.split("-"),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2])-86400000);
 return d.toISOString().slice(0,10);
}
function segundosAteMeiaNoiteBrasilia(){
 var agora=new Date(),horaBR;
 try{horaBR=new Date(agora.toLocaleString("en-US",{timeZone:"America/Sao_Paulo"}))}
 catch(e){horaBR=new Date(agora.getTime()-3*3600000+agora.getTimezoneOffset()*60000)}
 var fim=new Date(horaBR); fim.setHours(24,0,0,0);
 return Math.max(0,Math.floor((fim-horaBR)/1000));
}
function fmtRelogio(seg){
 var h=Math.floor(seg/3600),m=Math.floor(seg%3600/60),s=seg%60;
 function z(n){return (n<10?"0":"")+n}
 return z(h)+":"+z(m)+":"+z(s);
}

/* ===== estado salvo no navegador ===== */
function ler(chave,padrao){
 try{var v=localStorage.getItem(chave);return v?JSON.parse(v):padrao}catch(e){return padrao}
}
function gravar(chave,valor){try{localStorage.setItem(chave,JSON.stringify(valor))}catch(e){}}
function apagar(chave){try{localStorage.removeItem(chave)}catch(e){}}
var stats=ler("ofe_stats",{sequencia:0,melhorSequencia:0,ultimoDiario:null,melhor:{diario:0,brasil:0,mundo:0},partidas:0});
var ranking=ler("ofe_ranking",{diario:[],brasil:[],mundo:[]});
/* ===== partida ===== */
var partida=null; /* {modo,relogio,ids,rodada,resultados,dicasRodada,pino,dataDiario,numero} */
var mapaPalpite=null,mapaResultado=null,mapaFinal=null;
var mapaSatelite=null,camadaSatelite=null,vigiaSatelite=null,sateliteOnline=false;
var arcgisSateliteFalhou=false,arcgisRuasFalhou=false; /* por sessao: nao insiste num servico que ja falhou */
var intervaloRelogio=null,segundosRestantes=0,timerSatelite=null,sateliteCarregou=false;
var reduzMovimento=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function estadioAtual(){return ESTADIOS[partida.ids[partida.rodada]]}
function totalAtual(){return partida.resultados.reduce(function(s,r){return s+r.pts},0)}

function salvarPartida(){
 if(!partida)return;
 if(partida.modo==="diario"){
   gravar("ofe_diario",{data:partida.dataDiario,numero:partida.numero,partida:partida,concluida:partida.resultados.length>=TOTAL_RODADAS});
 }else{
   gravar("ofe_partida",partida);
 }
}
function sortearIds(modo){
 var pool=ESTADIOS.map(function(_,i){return i}).filter(function(i){return modo!=="brasil"||ESTADIOS[i].pais==="Brasil"});
 return embaralhar(pool,Math.random).slice(0,TOTAL_RODADAS);
}
function idsDoDiario(dataStr){
 var pool=ESTADIOS.map(function(_,i){return i});
 return embaralhar(pool,rngDaSeed(seedDoTexto("onde-fica-o-estadio:"+dataStr))).slice(0,TOTAL_RODADAS);
}
function novaPartida(modo,relogio){
 partida={modo:modo,relogio:relogio,ids:sortearIds(modo),rodada:0,resultados:[],dicasRodada:0,pino:null};
 salvarPartida(); entrarEmCampo();
}
function iniciarDiario(){
 var hoje=hojeBrasilia(),salvo=ler("ofe_diario",null);
 if(salvo&&salvo.data===hoje){
   partida=salvo.partida;
   if(salvo.concluida){mostrarFinal(true);return}
   entrarEmCampo();return;
 }
 partida={modo:"diario",relogio:0,ids:idsDoDiario(hoje),rodada:0,resultados:[],dicasRodada:0,pino:null,
          dataDiario:hoje,numero:numeroDoDesafio(hoje)};
 salvarPartida(); entrarEmCampo();
}

/* ===== mapas locais: imagem do jogo + matematica de Mercator =====
   O mapa-mundi e uma imagem unica que vem com o jogo. Arrastar, pinca,
   roda do mouse e botoes de zoom movem a cena; o clique vira latitude
   e longitude pela projecao de Mercator, a mesma dos mapas da web. */
var SVG_BANDEIRINHA='<svg width="34" height="44" viewBox="0 0 34 44"><rect x="2" y="2" width="3.5" height="40" fill="#1A1A17"/><path d="M5.5 3 L31 10 L5.5 18 Z" fill="#F2C230" stroke="#1A1A17" stroke-width="2"/><ellipse cx="4" cy="42" rx="4" ry="2" fill="#1A1A17"/></svg>';
var SVG_BOLA='<svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="15" fill="#F4EFE2" stroke="#1A1A17" stroke-width="2.5"/><path d="M17 10 L23 14.5 L20.7 21.5 L13.3 21.5 L11 14.5 Z" fill="#1A1A17"/><path d="M17 10 V3 M23 14.5 L29.5 12 M20.7 21.5 L24.5 27.5 M13.3 21.5 L9.5 27.5 M11 14.5 L4.5 12" stroke="#1A1A17" stroke-width="2"/></svg>';
function fracaoDoMapa(lat,lng){
 var r=Math.max(-85.05,Math.min(85.05,lat))*Math.PI/180;
 return [(lng+180)/360,(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2];
}
function latLngDaFracao(fx,fy){
 var lng=fx*360-180;
 var lat=Math.atan(Math.sinh(Math.PI*(1-2*fy)))*180/Math.PI;
 return [lat,lng];
}
function criarMapaMundo(el,aoClicar){
 el.innerHTML='<div class="mapa-cena"><img alt="" draggable="false">'+
  '<svg class="mapa-linhas" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"></svg>'+
  '<div class="mapa-pinos"></div></div>'+
  '<div class="mapa-zoom"><button type="button" data-zoom="mais" aria-label="Aproximar o mapa">+</button>'+
  '<button type="button" data-zoom="menos" aria-label="Afastar o mapa">−</button></div>'+
  '<div class="atribuicao">Mapa: Esri, HERE, Garmin, © OpenStreetMap contributors</div>'+
  '<div class="mapa-erro" hidden><span>Não conseguimos carregar o mapa.</span>'+
  '<button type="button" class="btn btn-amarelo">Tentar de novo</button></div>';
 var cena=el.querySelector(".mapa-cena"),img=el.querySelector("img"),
     svg=el.querySelector(".mapa-linhas"),pinos=el.querySelector(".mapa-pinos"),
     erro=el.querySelector(".mapa-erro");
 var lado=300,escala=1,tx=0,ty=0,centro=[18,5],pinoUnico=null;
 img.addEventListener("load",function(){erro.hidden=true});
 img.addEventListener("error",function(){erro.hidden=false});
 erro.querySelector("button").addEventListener("click",function(){
   erro.hidden=true; img.src=FOTO_MAPA_MUNDO;
 });
 img.src=FOTO_MAPA_MUNDO;
 function limitarPan(){
   var larg=lado*escala,w=el.clientWidth,h=el.clientHeight;
   if(!w||!h)return;
   tx=larg<=w?(w-larg)/2:Math.min(0,Math.max(w-larg,tx));
   ty=larg<=h?(h-larg)/2:Math.min(0,Math.max(h-larg,ty));
 }
 function aplicar(){
   limitarPan();
   cena.style.transform="translate("+tx+"px,"+ty+"px) scale("+escala+")";
   cena.style.setProperty("--inv",String(1/escala));
 }
 function guardarCentro(){
   if(!el.clientWidth)return;
   centro=latLngDaFracao((el.clientWidth/2-tx)/(lado*escala),
                          (el.clientHeight/2-ty)/(lado*escala));
 }
 function centrar(lat,lng,esc){
   centro=[lat,lng];
   escala=Math.max(1,Math.min(18,esc||escala));
   var f=fracaoDoMapa(lat,lng);
   tx=el.clientWidth/2-f[0]*lado*escala;
   ty=el.clientHeight/2-f[1]*lado*escala;
   aplicar();
 }
 function ajustar(){ /* chamou quando a caixa muda de tamanho ou aparece */
   if(!el.clientWidth||!el.clientHeight)return;
   lado=el.clientWidth;
   cena.style.width=lado+"px"; cena.style.height=lado+"px";
   centrar(centro[0],centro[1],escala);
 }
 function zoomEm(fator,cx,cy){
   var nova=Math.max(1,Math.min(18,escala*fator));
   var wx=(cx-tx)/escala,wy=(cy-ty)/escala;
   tx=cx-wx*nova; ty=cy-wy*nova; escala=nova;
   aplicar(); guardarCentro();
 }
 el.querySelectorAll("[data-zoom]").forEach(function(b){
   b.addEventListener("click",function(e){
     e.stopPropagation();
     zoomEm(b.dataset.zoom==="mais"?1.6:1/1.6,el.clientWidth/2,el.clientHeight/2);
   });
 });
 el.addEventListener("wheel",function(e){
   e.preventDefault();
   var r=el.getBoundingClientRect();
   zoomEm(Math.exp(-e.deltaY*0.0016),e.clientX-r.left,e.clientY-r.top);
 },{passive:false});
 var ponteiros={},ultimo=null,distPinca=0,andou=0;
 el.addEventListener("pointerdown",function(e){
   if(e.target.closest(".mapa-zoom")||e.target.closest(".mapa-erro"))return;
   ponteiros[e.pointerId]={x:e.clientX,y:e.clientY};
   ultimo={x:e.clientX,y:e.clientY}; andou=0; distPinca=0;
   try{el.setPointerCapture(e.pointerId)}catch(err){}
 });
 el.addEventListener("pointermove",function(e){
   if(!ponteiros[e.pointerId])return;
   ponteiros[e.pointerId]={x:e.clientX,y:e.clientY};
   var ids=Object.keys(ponteiros);
   if(ids.length===2){
     var a=ponteiros[ids[0]],b=ponteiros[ids[1]];
     var d=Math.hypot(a.x-b.x,a.y-b.y),r=el.getBoundingClientRect();
     if(distPinca>0)zoomEm(d/distPinca,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);
     distPinca=d; andou=99;
   }else if(ultimo){
     var dx=e.clientX-ultimo.x,dy=e.clientY-ultimo.y;
     andou+=Math.abs(dx)+Math.abs(dy);
     if(andou>6){tx+=dx;ty+=dy;aplicar();guardarCentro()}
     ultimo={x:e.clientX,y:e.clientY};
   }
 });
 function soltar(e){
   var tinha=!!ponteiros[e.pointerId];
   delete ponteiros[e.pointerId];
   if(tinha&&andou<=6&&aoClicar&&!e.target.closest(".mapa-zoom")){
     var r=el.getBoundingClientRect();
     var fx=((e.clientX-r.left-tx)/escala)/lado;
     var fy=((e.clientY-r.top-ty)/escala)/lado;
     if(fx>=0&&fx<=1&&fy>=0&&fy<=1){
       var ll=latLngDaFracao(fx,fy);
       aoClicar(ll[0],ll[1]);
     }
   }
   ultimo=null; distPinca=0;
 }
 el.addEventListener("pointerup",soltar);
 el.addEventListener("pointercancel",function(e){delete ponteiros[e.pointerId];ultimo=null;distPinca=0});
 function porPino(lat,lng,tipo){
   var f=fracaoDoMapa(lat,lng),d=document.createElement("div");
   d.className="pino-mapa "+tipo;
   d.style.left=(f[0]*100)+"%"; d.style.top=(f[1]*100)+"%";
   d.innerHTML=tipo==="bola"?SVG_BOLA:SVG_BANDEIRINHA;
   pinos.appendChild(d);
   return d;
 }
 return {
  ajustar:ajustar,
  centrar:centrar,
  limpar:function(){pinos.innerHTML="";svg.innerHTML="";pinoUnico=null},
  pino:porPino,
  linha:function(a,b){
    var fa=fracaoDoMapa(a[0],a[1]),fb=fracaoDoMapa(b[0],b[1]);
    var l=document.createElementNS("http://www.w3.org/2000/svg","polyline");
    l.setAttribute("points",(fa[0]*1000)+","+(fa[1]*1000)+" "+(fb[0]*1000)+","+(fb[1]*1000));
    svg.appendChild(l);
  },
  mostrarPalpite:function(lat,lng){
    var f=fracaoDoMapa(lat,lng);
    if(!pinoUnico)pinoUnico=porPino(lat,lng,"bandeirinha");
    pinoUnico.style.left=(f[0]*100)+"%";
    pinoUnico.style.top=(f[1]*100)+"%";
  },
  enquadrar:function(pontos){
    if(!pontos.length)return;
    ajustar();
    if(pontos.length===1){centrar(pontos[0][0],pontos[0][1],4);return}
    var fs=pontos.map(function(p){return fracaoDoMapa(p[0],p[1])});
    var xs=fs.map(function(f){return f[0]}),ys=fs.map(function(f){return f[1]});
    var dx=Math.max.apply(null,xs)-Math.min.apply(null,xs);
    var dy=Math.max.apply(null,ys)-Math.min.apply(null,ys);
    var esc=Math.min(el.clientWidth/(Math.max(dx,0.01)*lado*1.6),
                     el.clientHeight/(Math.max(dy,0.01)*lado*1.6));
    var meio=latLngDaFracao((Math.max.apply(null,xs)+Math.min.apply(null,xs))/2,
                            (Math.max.apply(null,ys)+Math.min.apply(null,ys))/2);
    centrar(meio[0],meio[1],Math.max(1,Math.min(10,esc)));
  }
 };
}
/* ===== ArcGIS/Esri oficial via Leaflet, com reserva local =====
   Com a chave preenchida, os mapas usam os tiles oficiais da Esri.
   Sem chave, com chave invalida, erro de rede ou cota esgotada, a
   vigia detecta a falha (erros de tile ou tempo esgotado sem carregar)
   e o mapa troca sozinho pra imagem local, sem tela em branco. */
function temChaveArcGIS(){return typeof ARCGIS_API_KEY==="string"&&ARCGIS_API_KEY.trim().length>0}
function urlComChave(base){return base+encodeURIComponent(ARCGIS_API_KEY.trim())}
function vigiarCamada(camada,aoFalhar,aoCarregar,estaVisivel){
 var carregou=false,erros=0,seguidos=0,encerrado=false,timer=null,timerErro=null;
 function limpar(){
   if(timer)clearInterval(timer);
   if(timerErro)clearTimeout(timerErro);
   camada.off("tileload",noLoad); camada.off("tileerror",noErro);
 }
 function falhar(){if(encerrado)return;encerrado=true;limpar();aoFalhar()}
 function noLoad(){
   seguidos=0;
   if(timerErro){clearTimeout(timerErro);timerErro=null}
   if(!carregou){carregou=true;if(timer)clearInterval(timer);if(aoCarregar)aoCarregar()}
 }
 function noErro(){
   erros++; seguidos++;
   if(seguidos>=12)falhar();
   else if(!carregou&&erros>=3)falhar();
   else if(!carregou&&!timerErro){
     /* em zoom baixo sao poucos tiles na tela: um erro sem nenhum
        carregamento em seguida ja e sinal de chave/cota/rede */
     timerErro=setTimeout(function(){if(!carregou)falhar()},2500);
   }
 }
 camada.on("tileload",noLoad);
 camada.on("tileerror",noErro);
 /* o prazo de 8s so conta com o mapa visivel: o minimapa do celular
    nasce escondido e nao pode cair pra reserva antes de ser aberto */
 var restante=8000,ultimo=Date.now();
 timer=setInterval(function(){
   var agora=Date.now();
   if(!estaVisivel||estaVisivel())restante-=agora-ultimo;
   ultimo=agora;
   if(!carregou&&restante<=0)falhar();
 },500);
 return {cancelar:function(){if(encerrado)return;encerrado=true;limpar()}};
}
function criarMapa(el,aoClicar){
 el.innerHTML='<div class="mapa-online" hidden></div><div class="mapa-local mapa-mundo" hidden></div>';
 var onlineEl=el.querySelector(".mapa-online"),localEl=el.querySelector(".mapa-local");
 var local=null,mapa=null,camada=null,grupo=null,marcadorPalpite=null,vigia=null;
 var modoOnline=false,centroAtual=[18,5],escalaAtual=1.05,zoomAtual=1;
 var pinos=[],linhas=[],palpite=null;
 function zoomDaEscala(esc){
   var larg=el.clientWidth||300;
   return Math.max(1,Math.min(18,Math.log(larg*(esc||1)/256)/Math.LN2));
 }
 function escalaDoZoom(z){
   var larg=el.clientWidth||300;
   return 256*Math.pow(2,z)/larg;
 }
 function iconeFolha(tipo){
   return L.divIcon({
     className:"pino-folha",
     html:tipo==="bola"?SVG_BOLA:SVG_BANDEIRINHA,
     iconSize:tipo==="bola"?[34,34]:[34,44],
     iconAnchor:tipo==="bola"?[17,17]:[4,42]
   });
 }
 function desenharOnline(){
   if(!grupo)return;
   grupo.clearLayers(); marcadorPalpite=null;
   linhas.forEach(function(l){
     L.polyline([l[0],l[1]],{color:"#D6402B",weight:3,dashArray:"6 6",lineCap:"round"}).addTo(grupo);
   });
   pinos.forEach(function(p){
     L.marker([p[0],p[1]],{icon:iconeFolha(p[2]),interactive:false,keyboard:false}).addTo(grupo);
   });
   if(palpite){
     marcadorPalpite=L.marker(palpite,{icon:iconeFolha("bandeirinha"),interactive:false,keyboard:false}).addTo(grupo);
   }
 }
 function desenharLocal(){
   if(!local)return;
   local.limpar();
   linhas.forEach(function(l){local.linha(l[0],l[1])});
   pinos.forEach(function(p){local.pino(p[0],p[1],p[2])});
   if(palpite)local.mostrarPalpite(palpite[0],palpite[1]);
 }
 function garantirVigia(){
   if(vigia||!camada)return;
   vigia=vigiarCamada(camada,function(){
     arcgisRuasFalhou=true;
     ativarLocal();
   },null,function(){return !!onlineEl.clientWidth});
 }
 function ativarLocal(){
   modoOnline=false;
   onlineEl.hidden=true; localEl.hidden=false;
   if(!local)local=criarMapaMundo(localEl,aoClicar);
   desenharLocal();
   local.ajustar();
   local.centrar(centroAtual[0],centroAtual[1],escalaAtual);
 }
 function ativarOnline(){
   if(!temChaveArcGIS()||arcgisRuasFalhou||!window.L){ativarLocal();return}
   modoOnline=true;
   localEl.hidden=true; onlineEl.hidden=false;
   if(!mapa){
     mapa=L.map(onlineEl,{
       zoomControl:true,attributionControl:true,
       minZoom:1,maxZoom:18,worldCopyJump:true,
       scrollWheelZoom:!!aoClicar,doubleClickZoom:true,boxZoom:false,keyboard:true
     });
     mapa.attributionControl.setPrefix(false);
     mapa.zoomControl.setPosition("topright");
     camada=L.tileLayer(urlComChave(ARCGIS_RUAS_URL),{
       tileSize:512,zoomOffset:-1,minZoom:1,maxZoom:18,keepBuffer:1,
       attribution:ATRIBUICAO_RUAS
     }).addTo(mapa);
     grupo=L.layerGroup().addTo(mapa);
     if(aoClicar)mapa.on("click",function(e){aoClicar(e.latlng.lat,e.latlng.lng)});
     mapa.on("moveend",function(){
       var c=mapa.getCenter();
       centroAtual=[c.lat,c.lng]; zoomAtual=mapa.getZoom(); escalaAtual=escalaDoZoom(zoomAtual);
     });
     mapa.setView(centroAtual,zoomAtual,{animate:false});
   }else{
     mapa.invalidateSize({animate:false});
   }
   desenharOnline();
   garantirVigia();
 }
 ativarOnline();
 return {
  ajustar:function(){
    if(modoOnline){
      if(mapa&&onlineEl.clientWidth){mapa.invalidateSize({animate:false});garantirVigia()}
    }else if(local)local.ajustar();
  },
  centrar:function(lat,lng,esc,zoomOnline){
    centroAtual=[lat,lng];
    if(esc)escalaAtual=esc;
    zoomAtual=(zoomOnline!==undefined&&zoomOnline!==null)?zoomOnline:zoomDaEscala(escalaAtual);
    if(modoOnline&&mapa)mapa.setView([lat,lng],zoomAtual,{animate:false});
    else if(local)local.centrar(lat,lng,escalaAtual);
  },
  limpar:function(){
    pinos=[]; linhas=[]; palpite=null;
    if(modoOnline)desenharOnline(); else desenharLocal();
  },
  pino:function(lat,lng,tipo){
    pinos.push([lat,lng,tipo]);
    if(modoOnline)desenharOnline(); else if(local)local.pino(lat,lng,tipo);
  },
  linha:function(a,b){
    linhas.push([a,b]);
    if(modoOnline)desenharOnline(); else if(local)local.linha(a,b);
  },
  mostrarPalpite:function(lat,lng){
    palpite=[lat,lng];
    if(modoOnline){
      if(marcadorPalpite)marcadorPalpite.setLatLng(palpite);
      else desenharOnline();
    }else if(local)local.mostrarPalpite(lat,lng);
  },
  enquadrar:function(pontos){
    if(!pontos.length)return;
    if(modoOnline&&mapa){
      garantirVigia();
      if(pontos.length===1||!onlineEl.clientWidth){
        centroAtual=pontos[0]; zoomAtual=5; escalaAtual=escalaDoZoom(zoomAtual);
        mapa.setView(pontos[0],zoomAtual,{animate:false});
      }else{
        mapa.fitBounds(L.latLngBounds(pontos),{padding:[36,36],maxZoom:15,animate:false});
        var c=mapa.getCenter();
        centroAtual=[c.lat,c.lng]; zoomAtual=mapa.getZoom(); escalaAtual=escalaDoZoom(zoomAtual);
      }
    }else if(local){
      local.enquadrar(pontos);
    }
  }
 };
}
function desenharRodadaNoMapa(mapa,r){
 var est=ESTADIOS[r.id];
 if(r.palpite)mapa.linha(r.palpite,[est.lat,est.lng]);
 mapa.pino(est.lat,est.lng,"bola");
 if(r.palpite)mapa.pino(r.palpite[0],r.palpite[1],"bandeirinha");
}
/* vista de satelite: com a chave, tiles oficiais World Imagery travados no
   zoom 17, sem arrastar, sem zoom e sem rotulos; sem chave ou se os tiles
   falharem, entra a imagem local de reserva do estadio. */
function carregarSatelite(){
 if(!partida)return;
 var chip=$("carregando-satelite");
 sateliteCarregou=false;
 chip.hidden=false;
 $("aviso-mapa").classList.remove("mostra");
 clearTimeout(timerSatelite);
 if(vigiaSatelite){vigiaSatelite.cancelar();vigiaSatelite=null}
 if(temChaveArcGIS()&&!arcgisSateliteFalhou&&window.L)carregarSateliteOnline();
 else carregarSateliteLocal();
}
function carregarSateliteOnline(){
 var est=estadioAtual(),chip=$("carregando-satelite");
 sateliteOnline=true;
 $("img-satelite").hidden=true;
 $("atribuicao-satelite").hidden=true; /* a atribuicao do Leaflet fica visivel no mapa */
 $("mapa-satelite").hidden=false;
 if(!mapaSatelite){
   mapaSatelite=L.map($("mapa-satelite"),{
     zoomControl:false,attributionControl:true,
     dragging:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,
     keyboard:false,touchZoom:false,
     minZoom:17,maxZoom:17,zoomSnap:1,
     fadeAnimation:false,zoomAnimation:false,markerZoomAnimation:false
   });
   mapaSatelite.attributionControl.setPrefix(false);
   mapaSatelite.attributionControl.setPosition("bottomleft");
   camadaSatelite=L.tileLayer(urlComChave(ARCGIS_SATELITE_URL),{
     minZoom:17,maxZoom:17,keepBuffer:1,attribution:ATRIBUICAO_SATELITE
   }).addTo(mapaSatelite);
 }
 mapaSatelite.invalidateSize({animate:false});
 mapaSatelite.setView([est.lat,est.lng],17,{animate:false});
 vigiaSatelite=vigiarCamada(camadaSatelite,function(){
   arcgisSateliteFalhou=true;
   sateliteOnline=false;
   if(partida)carregarSateliteLocal();
 },function(){
   sateliteCarregou=true; chip.hidden=true;
   $("aviso-mapa").classList.remove("mostra");
 });
}
function carregarSateliteLocal(){
 if(!partida)return;
 var img=$("img-satelite"),chip=$("carregando-satelite");
 sateliteOnline=false;
 $("mapa-satelite").hidden=true;
 $("atribuicao-satelite").hidden=false;
 img.hidden=false;
 sateliteCarregou=false;
 chip.hidden=false;
 $("aviso-mapa").classList.remove("mostra");
 img.onload=function(){
   sateliteCarregou=true; chip.hidden=true;
   $("aviso-mapa").classList.remove("mostra");
   clearTimeout(timerSatelite);
 };
 img.onerror=function(){
   chip.hidden=true;
   $("aviso-mapa").classList.add("mostra");
 };
 img.src=FOTOS_SATELITE[partida.ids[partida.rodada]];
 if(img.complete&&img.naturalWidth>0)img.onload();
 clearTimeout(timerSatelite);
 timerSatelite=setTimeout(function(){
   if(!sateliteCarregou){chip.hidden=true;$("aviso-mapa").classList.add("mostra")}
 },8000);
}

/* ===== fluxo da rodada ===== */
function entrarEmCampo(){
 $("tela-inicio").hidden=true;
 $("overlay-final").hidden=true;
 $("overlay-resultado").hidden=true;
 $("tela-jogo").hidden=false;
 if(!mapaPalpite)mapaPalpite=criarMapa($("mapa-palpite"),function(lat,lng){fincaPino(lat,lng)});
 prepararRodada();
}
function prepararRodada(){
 var est=estadioAtual();
 $("hud-rodada").textContent="Rodada "+(partida.rodada+1)+"/"+TOTAL_RODADAS;
 $("hud-modo").textContent=partida.modo==="diario"?"Diário #"+partida.numero:NOMES_MODO[partida.modo];
 $("hud-pontos").textContent=fmt(totalAtual());
 $("dicas").innerHTML="";
 for(var i=0;i<partida.dicasRodada;i++)mostrarDica(i,est);
 atualizarBotaoDica();
 fecharMinimapa();
 carregarSatelite();
 /* minimapa comeca longe da resposta */
 mapaPalpite.limpar();
 mapaPalpite.ajustar();
 if(partida.modo==="brasil")mapaPalpite.centrar(-14.2,-52.5,3.4,3);
 else mapaPalpite.centrar(18,5,1.05,1);
 if(partida.pino)mapaPalpite.mostrarPalpite(partida.pino[0],partida.pino[1]);
 atualizarBotaoConfirmar();
 iniciarRelogio();
}
function fincaPino(lat,lng){
 lat=Math.max(-85,Math.min(85,lat));
 lng=((lng+540)%360)-180;
 partida.pino=[lat,lng];
 mapaPalpite.mostrarPalpite(lat,lng);
 atualizarBotaoConfirmar();
 salvarPartida();
}
function atualizarBotaoConfirmar(){
 var btn=$("btn-confirmar");
 if(partida&&partida.pino){btn.disabled=false;btn.textContent="Confirmar palpite"}
 else{btn.disabled=true;btn.textContent="Finca a bandeirinha primeiro"}
}
function abrirMinimapa(){
 $("minimapa").classList.add("aberto");
 setTimeout(function(){if(mapaPalpite)mapaPalpite.ajustar()},60);
 setTimeout(function(){if(mapaPalpite)mapaPalpite.ajustar()},350);
}
function fecharMinimapa(){$("minimapa").classList.remove("aberto")}

/* ===== relógio ===== */
function iniciarRelogio(){
 pararRelogio();
 var caixa=$("hud-tempo");
 if(!partida.relogio){caixa.hidden=true;return}
 segundosRestantes=partida.relogio;
 caixa.hidden=false; pintarRelogio();
 intervaloRelogio=setInterval(function(){
   segundosRestantes--; pintarRelogio();
   if(segundosRestantes<=0){pararRelogio();confirmarPalpite(true)}
 },1000);
}
function pintarRelogio(){
 var m=Math.floor(segundosRestantes/60),s=segundosRestantes%60;
 var caixa=$("hud-tempo");
 caixa.textContent=m+":"+(s<10?"0":"")+s;
 caixa.classList.toggle("apertado",segundosRestantes<=10);
}
function pararRelogio(){if(intervaloRelogio){clearInterval(intervaloRelogio);intervaloRelogio=null}}

/* ===== dicas ===== */
function textoDica(indice,est){
 return indice===0
   ? "Capacidade: "+fmt(est.cap)+" torcedores"
   : "Inaugurado em "+est.ano;
}
function mostrarDica(indice,est){
 var chip=document.createElement("div");
 chip.className="dica-chip"; chip.textContent=textoDica(indice,est);
 $("dicas").appendChild(chip);
}
function atualizarBotaoDica(){
 var btn=$("btn-dica");
 if(partida.dicasRodada>=2){btn.disabled=true;btn.textContent="Sem dicas restantes"}
 else{btn.disabled=false;btn.textContent="Dica −500 ("+(2-partida.dicasRodada)+")"}
}
function pedirDica(){
 if(!partida||partida.dicasRodada>=2)return;
 mostrarDica(partida.dicasRodada,estadioAtual());
 partida.dicasRodada++;
 atualizarBotaoDica(); salvarPartida();
}

/* ===== confirmar e resultado ===== */
function recadoPara(dist){
 if(dist===null)return RECADOS_SEM_PINO[Math.floor(Math.random()*RECADOS_SEM_PINO.length)];
 for(var i=0;i<RECADOS.length;i++)
   if(dist<=RECADOS[i].ate)return RECADOS[i].frases[Math.floor(Math.random()*RECADOS[i].frases.length)];
 return RECADOS[RECADOS.length-1].frases[0];
}
function confirmarPalpite(porTempo){
 if(!partida||partida.resultados.length>partida.rodada)return;
 if(!porTempo&&!partida.pino)return; /* sem pino, sem chute */
 pararRelogio();
 var est=estadioAtual();
 var dist=partida.pino?haversineKm(partida.pino[0],partida.pino[1],est.lat,est.lng):null;
 var pts=pontosDaRodada(dist,partida.modo,partida.dicasRodada);
 var r={id:partida.ids[partida.rodada],palpite:partida.pino,dist:dist,pts:pts,dicas:partida.dicasRodada};
 partida.resultados.push(r);
 salvarPartida();
 mostrarResultado(r);
}
function contarNumero(el,alvo){
 if(reduzMovimento){el.textContent=fmt(alvo);return}
 var inicio=null,dur=450;
 function passo(t){
   if(!inicio)inicio=t;
   var p=Math.min(1,(t-inicio)/dur);
   el.textContent=fmt(alvo*p);
   if(p<1)requestAnimationFrame(passo);
 }
 requestAnimationFrame(passo);
 setTimeout(function(){el.textContent=fmt(alvo)},dur+150); /* garante o valor final */
}
function mostrarResultado(r){
 var est=ESTADIOS[r.id];
 fecharMinimapa();
 $("res-serie").textContent="Rodada "+(partida.rodada+1)+" de "+TOTAL_RODADAS+" · "+NOMES_MODO[partida.modo]+
   (partida.modo==="diario"?" #"+partida.numero:"");
 $("res-recado").textContent=recadoPara(r.dist);
 $("res-nome").textContent=est.nome;
 $("res-local").textContent=est.cidade+", "+est.pais+" · casa do "+est.clube;
 $("res-curiosidade").textContent=est.cur;
 $("res-distancia").textContent=r.dist===null?"sem palpite":fmtDist(r.dist);
 $("btn-proxima").textContent=partida.rodada+1>=TOTAL_RODADAS?"Ver o apito final":"Próxima rodada";
 var carimbo=$("res-carimbo");
 carimbo.classList.remove("bate"); void carimbo.offsetWidth; carimbo.classList.add("bate");
 $("overlay-resultado").hidden=false;
 $("overlay-resultado").scrollTop=0;
 contarNumero($("res-pontos"),r.pts);
 if(!mapaResultado)mapaResultado=criarMapa($("mapa-resultado"),null);
 mapaResultado.limpar();
 desenharRodadaNoMapa(mapaResultado,r);
 setTimeout(function(){
   var pontos=[[est.lat,est.lng]];
   if(r.palpite)pontos.push(r.palpite);
   mapaResultado.enquadrar(pontos);
 },80);
 $("btn-proxima").focus();
}
function proximaRodada(){
 $("overlay-resultado").hidden=true;
 if(partida.rodada+1>=TOTAL_RODADAS){encerrarPartida();return}
 partida.rodada++; partida.dicasRodada=0; partida.pino=null;
 salvarPartida(); prepararRodada();
}

/* ===== fim de partida ===== */
function encerrarPartida(){
 var total=totalAtual();
 stats.partidas++;
 if(total>(stats.melhor[partida.modo]||0))stats.melhor[partida.modo]=total;
 if(partida.modo==="diario"){
   var hoje=partida.dataDiario;
   if(stats.ultimoDiario!==hoje){
     stats.sequencia=(stats.ultimoDiario===ontemDe(hoje))?stats.sequencia+1:1;
     if(stats.sequencia>stats.melhorSequencia)stats.melhorSequencia=stats.sequencia;
     stats.ultimoDiario=hoje;
   }
   salvarPartida(); /* marca concluída: uma partida por dia */
 }else{
   apagar("ofe_partida");
 }
 gravar("ofe_stats",stats);
 mostrarFinal(false);
}
function mostrarFinal(reabrindo){
 $("tela-jogo").hidden=true;
 $("tela-inicio").hidden=true;
 $("overlay-resultado").hidden=true;
 var total=totalAtual();
 $("fin-serie").textContent=partida.modo==="diario"
   ? "Súmula · Desafio do dia #"+partida.numero
   : "Súmula · "+NOMES_MODO[partida.modo]+(partida.relogio?" · "+partida.relogio+" s por rodada":" · sem relógio");
 $("fin-titulo").textContent=tituloDesempenho(total);
 $("fin-quadrados").textContent=partida.resultados.map(function(r){return quadrado(r.pts)}).join("");
 var resumo=$("fin-resumo"); resumo.innerHTML="";
 partida.resultados.forEach(function(r,i){
   var est=ESTADIOS[r.id],li=document.createElement("li");
   var esq=document.createElement("span");
   esq.textContent=(i+1)+". "+est.nome+" ("+est.cidade+")";
   var dir=document.createElement("span"); dir.className="mono";
   dir.textContent=(r.dist===null?"sem palpite":fmtDist(r.dist))+" · "+fmt(r.pts)+" pts";
   li.appendChild(esq); li.appendChild(dir); resumo.appendChild(li);
 });
 $("form-apelido").hidden=false;
 $("input-apelido").value=ler("ofe_apelido","");
 prepararEnvioRanking();
 $("btn-de-novo").hidden=partida.modo==="diario";
 $("btn-de-novo").textContent="Jogar de novo no "+NOMES_MODO[partida.modo];
 var cont=$("fin-contagem");
 if(partida.modo==="diario"){cont.hidden=false;atualizarContagens()}
 else cont.hidden=true;
 var carimbo=$("fin-carimbo");
 carimbo.classList.remove("bate"); void carimbo.offsetWidth; carimbo.classList.add("bate");
 $("overlay-final").hidden=false;
 $("overlay-final").scrollTop=0;
 contarNumero($("fin-total"),total);
 if(!mapaFinal)mapaFinal=criarMapa($("mapa-final"),null);
 mapaFinal.limpar();
 var todos=[];
 partida.resultados.forEach(function(r){
   desenharRodadaNoMapa(mapaFinal,r);
   var est=ESTADIOS[r.id]; todos.push([est.lat,est.lng]);
   if(r.palpite)todos.push(r.palpite);
 });
 setTimeout(function(){mapaFinal.enquadrar(todos)},80);
 atualizarInicio();
}

/* ===== ranking global (API do mesmo domínio) + ranking da casa de reserva =====
   Contrato: GET /api/ranking?modo=diario|brasil|mundo&data=YYYY-MM-DD
   devolve {ok,modo,data,ranking:[{posicao,apelido,pontos,criadoEm}]} (top 20;
   brasil/mundo vão com data vazia e o ranking é geral). POST /api/ranking
   recebe {apelido,modo,data,jogadorToken,rodadas:[{estadio,palpiteLat,
   palpiteLng,dicasUsadas,semPalpite}]} e o servidor recalcula a pontuação
   pelas coordenadas. Se a API não responder (arquivo local, prévia fora do
   site oficial, rede), o jogo segue normal e mostra o ranking da casa,
   guardado neste aparelho, identificado como reserva. */
var API_RANKING="/api/ranking";
var abaRanking="diario";
var cacheRankingGlobal={}; /* modo -> lista vinda da API nesta sessão */
var pedidoRanking=0; /* descarta resposta atrasada de aba trocada */
var enviandoRanking=false;

function jogadorToken(){
 var token=ler("ofe_jogador_token","");
 if(typeof token==="string"&&token.length>=16)return token;
 if(window.crypto&&crypto.randomUUID)token=crypto.randomUUID();
 else if(window.crypto&&crypto.getRandomValues){
   var bytes=new Uint8Array(16); crypto.getRandomValues(bytes);
   token=Array.prototype.map.call(bytes,function(b){return (b<16?"0":"")+b.toString(16)}).join("");
 }else{
   token="jogador-"+Date.now().toString(36)+"-"+Math.floor(Math.random()*1e12).toString(36);
 }
 gravar("ofe_jogador_token",token);
 return token;
}
function dataDoRanking(modo){
 return modo==="diario"?hojeBrasilia():"";
}
function chamarApiRanking(url,opcoes){
 opcoes=opcoes||{};
 opcoes.headers=opcoes.headers||{};
 opcoes.headers["Accept"]="application/json";
 var controlador=null,temporizador=null;
 if(window.AbortController){
   controlador=new AbortController();
   opcoes.signal=controlador.signal;
   temporizador=setTimeout(function(){controlador.abort()},10000);
 }
 function limpar(){if(temporizador)clearTimeout(temporizador)}
 return fetch(url,opcoes).then(function(resposta){
   return resposta.json().catch(function(){return null}).then(function(dados){
     limpar();
     if(!dados||dados.ok!==true){
       var erro=new Error((dados&&dados.erro)||"O ranking global não respondeu como esperado.");
       erro.mensagemServidor=!!(dados&&dados.erro);
       throw erro;
     }
     return dados;
   });
 },function(e){limpar();throw e});
}
function buscarRankingGlobal(modo){
 var url=API_RANKING+"?modo="+encodeURIComponent(modo)+"&data="+encodeURIComponent(dataDoRanking(modo));
 return chamarApiRanking(url,{method:"GET"});
}
/* monta a tabela com DOM (apelido é texto de fora: nunca entra como HTML) */
function tabelaRanking(lista,destaque){
 var tabela=document.createElement("table"); tabela.className="ranking";
 var corpo=document.createElement("tbody");
 lista.forEach(function(item,i){
   var posicao=item.posicao||(i+1);
   var tr=document.createElement("tr");
   var ehVoce=!!destaque&&posicao===destaque.posicao&&
     String(item.apelido||"")===String(destaque.apelido||"")&&
     Number(item.pontos)===Number(destaque.pontos);
   if(ehVoce)tr.className="voce";
   var tdPos=document.createElement("td"); tdPos.className="pos"; tdPos.textContent=posicao+"º";
   var tdNome=document.createElement("td"); tdNome.textContent=item.apelido||"Torcedor anônimo";
   if(ehVoce){
     var selo=document.createElement("span"); selo.className="voce-selo"; selo.textContent="você";
     tdNome.appendChild(selo);
   }
   var tdPts=document.createElement("td"); tdPts.className="pts"; tdPts.textContent=fmt(item.pontos||0);
   tr.appendChild(tdPos); tr.appendChild(tdNome); tr.appendChild(tdPts);
   corpo.appendChild(tr);
 });
 tabela.appendChild(corpo);
 return tabela;
}
function pintarStatusRanking(texto,tipo){
 var status=$("ranking-status");
 status.textContent=texto;
 status.className="ranking-status"+(tipo?" "+tipo:"");
}
function rotuloRankingGlobal(modo){
 if(modo==="diario"){
   var hoje=hojeBrasilia();
   return "Desafio de hoje ("+hoje.split("-").reverse().join("/")+") · os 20 melhores de todo mundo.";
 }
 return "Melhores pontuações de todo mundo no modo "+NOMES_MODO[modo]+" · top 20.";
}
function pintarRankingGlobal(modo,lista){
 var corpo=$("ranking-corpo"); corpo.innerHTML="";
 if(!lista.length){
   var vazio=document.createElement("p"); vazio.className="vazio";
   vazio.textContent=modo==="diario"
     ? "Ninguém entrou no ranking de hoje ainda. O primeiro lugar tá vago, aproveita."
     : "Ninguém entrou nesse ranking ainda. O primeiro lugar tá vago, aproveita.";
   corpo.appendChild(vazio);
   return;
 }
 corpo.appendChild(tabelaRanking(lista,null));
}
function pintarRankingDaCasa(modo){
 var corpo=$("ranking-corpo"); corpo.innerHTML="";
 var origem=document.createElement("p"); origem.className="ranking-origem";
 origem.textContent="Reserva · ranking da casa, só neste aparelho";
 corpo.appendChild(origem);
 var lista=(ranking[modo]||[]).map(function(item,i){
   return {posicao:i+1,apelido:item.nome,pontos:item.pts};
 });
 if(!lista.length){
   var vazio=document.createElement("p"); vazio.className="vazio";
   vazio.textContent="Ninguém carimbou o nome aqui ainda. O primeiro lugar tá vago, aproveita.";
   corpo.appendChild(vazio);
   return;
 }
 corpo.appendChild(tabelaRanking(lista,null));
}
function selecionarAbaRanking(modo){
 abaRanking=modo;
 document.querySelectorAll("[data-aba]").forEach(function(b){
   b.setAttribute("aria-selected",b.dataset.aba===modo?"true":"false");
 });
}
function atualizarRanking(modo){
 selecionarAbaRanking(modo);
 var pedido=++pedidoRanking;
 pintarStatusRanking("Carregando o ranking global…","");
 if(!cacheRankingGlobal[modo]){
   var corpo=$("ranking-corpo"); corpo.innerHTML="";
   var carregando=document.createElement("p"); carregando.className="vazio";
   carregando.textContent="Carregando o ranking global…";
   corpo.appendChild(carregando);
 }
 buscarRankingGlobal(modo).then(function(dados){
   if(pedido!==pedidoRanking)return; /* aba trocou no caminho */
   var lista=Array.isArray(dados.ranking)?dados.ranking:[];
   cacheRankingGlobal[modo]=lista;
   pintarStatusRanking(rotuloRankingGlobal(modo),"");
   pintarRankingGlobal(modo,lista);
 }).catch(function(){
   if(pedido!==pedidoRanking)return;
   delete cacheRankingGlobal[modo];
   pintarStatusRanking("O ranking global não respondeu agora — pode ser que você esteja jogando fora do site oficial ou sem rede. O jogo continua normal; abaixo fica a reserva deste aparelho.","erro");
   pintarRankingDaCasa(modo);
 });
}
/* ranking da casa: reserva local, uma vez por partida */
function salvarNoRankingDaCasa(apelido){
 var lista=ranking[partida.modo]||[];
 lista.push({nome:apelido,pts:totalAtual(),quando:new Date().toISOString().slice(0,10)});
 lista.sort(function(a,b){return b.pts-a.pts});
 ranking[partida.modo]=lista.slice(0,10);
 gravar("ofe_ranking",ranking);
}
/* impressão digital da partida: impede enviar a mesma partida duas vezes,
   mesmo reabrindo a súmula do diário depois */
function chaveDaPartida(){
 return JSON.stringify([partida.modo,partida.dataDiario||"",partida.ids,
   partida.resultados.map(function(r){return [r.id,r.palpite,r.dicas]})]);
}
function registroDeEnvio(){
 var envios=ler("ofe_envios_ranking",{});
 return envios[chaveDaPartida()]||null;
}
function gravarRegistroDeEnvio(registro){
 var envios=ler("ofe_envios_ranking",{});
 envios[chaveDaPartida()]=registro;
 var chaves=Object.keys(envios);
 while(chaves.length>20)delete envios[chaves.shift()]; /* não incha o aparelho */
 gravar("ofe_envios_ranking",envios);
}
function pintarStatusFinal(texto,tipo){
 var status=$("fin-ranking-status");
 status.textContent=texto;
 status.className="ranking-status"+(tipo?" "+tipo:"");
}
function pintarListaFinal(lista,destaque){
 var corpo=$("fin-ranking-corpo"); corpo.innerHTML="";
 if(!lista||!lista.length)return;
 var origem=document.createElement("p"); origem.className="ranking-origem";
 origem.textContent=partida.modo==="diario"
   ? "Ranking global do desafio de hoje · top 20"
   : "Ranking global · "+NOMES_MODO[partida.modo]+" · top 20";
 corpo.appendChild(origem);
 corpo.appendChild(tabelaRanking(lista,destaque));
}
function prepararEnvioRanking(){
 var btn=$("btn-salvar-ranking"),input=$("input-apelido");
 $("fin-ranking-corpo").innerHTML="";
 var registro=registroDeEnvio();
 if(registro&&registro.enviado){
   input.value=registro.apelido||input.value;
   input.disabled=true; btn.disabled=true;
   btn.textContent="Já enviado pro ranking global";
   pintarStatusFinal("Você ficou em "+registro.posicao+"º com "+fmt(registro.pontos)+
     " pontos no ranking global"+(partida.modo==="diario"?" do desafio de hoje":" do modo "+NOMES_MODO[partida.modo])+".","sucesso");
   pintarListaFinal(registro.ranking,{posicao:registro.posicao,apelido:registro.apelido,pontos:registro.pontos});
   return;
 }
 if(registro&&registro.bloqueado){
   input.disabled=true; btn.disabled=true;
   btn.textContent="Ranking global já carimbado";
   pintarStatusFinal(registro.mensagem||"Essa partida já entrou no ranking global.","erro");
   return;
 }
 input.disabled=false; btn.disabled=false;
 btn.textContent="Enviar pro ranking global";
 pintarStatusFinal(partida.modo==="diario"
   ? "Uma entrada por jogador no desafio de hoje. Depois de enviar, não dá pra trocar."
   : "Vale a sua melhor pontuação no quadro geral do modo "+NOMES_MODO[partida.modo]+".","");
}
function enviarParaRankingGlobal(){
 if(enviandoRanking||!partida)return;
 var registro=registroDeEnvio();
 if(registro&&(registro.enviado||registro.bloqueado)){prepararEnvioRanking();return}
 var apelido=$("input-apelido").value.trim().replace(/\s+/g," ");
 if(apelido.length<2){
   pintarStatusFinal("Escolhe um apelido com pelo menos 2 letras pra entrar no ranking global.","erro");
   $("input-apelido").focus();
   return;
 }
 if(partida.resultados.length<TOTAL_RODADAS){
   pintarStatusFinal("A partida ainda não terminou, então não tem o que enviar.","erro");
   return;
 }
 gravar("ofe_apelido",apelido);
 var modo=partida.modo;
 var data=modo==="diario"?(partida.dataDiario||hojeBrasilia()):"";
 var corpoEnvio={
   apelido:apelido,
   modo:modo,
   data:data,
   jogadorToken:jogadorToken(),
   rodadas:partida.resultados.map(function(r){
     return {
       estadio:ESTADIOS[r.id].nome,
       palpiteLat:r.palpite?r.palpite[0]:null,
       palpiteLng:r.palpite?r.palpite[1]:null,
       dicasUsadas:r.dicas||0,
       semPalpite:!r.palpite
     };
   })
 };
 var btn=$("btn-salvar-ranking");
 enviandoRanking=true;
 btn.disabled=true; btn.textContent="Enviando…";
 pintarStatusFinal("Enviando pro ranking global…","");
 chamarApiRanking(API_RANKING,{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify(corpoEnvio)
 }).then(function(dados){
   enviandoRanking=false;
   var lista=Array.isArray(dados.ranking)?dados.ranking:[];
   var pontos=typeof dados.pontos==="number"?dados.pontos:totalAtual();
   var posicao=dados.posicao||null;
   if(!registro||!registro.localSalvo)salvarNoRankingDaCasa(apelido);
   gravarRegistroDeEnvio({enviado:true,localSalvo:true,apelido:apelido,modo:modo,data:data,
     pontos:pontos,posicao:posicao,ranking:lista,quando:new Date().toISOString()});
   if(modo!=="diario"||data===hojeBrasilia())cacheRankingGlobal[modo]=lista;
   selecionarAbaRanking(modo);
   $("input-apelido").disabled=true;
   btn.disabled=true; btn.textContent="Carimbado no ranking global";
   pintarStatusFinal(posicao
     ? "Você ficou em "+posicao+"º com "+fmt(pontos)+" pontos no ranking global"+
       (modo==="diario"?" do desafio de hoje":" do modo "+NOMES_MODO[modo])+"."
     : "Entrou no ranking global com "+fmt(pontos)+" pontos.","sucesso");
   pintarListaFinal(lista,{posicao:posicao,apelido:apelido,pontos:pontos});
 }).catch(function(e){
   enviandoRanking=false;
   var mensagemServidor=e&&e.mensagemServidor?e.message:null;
   if(mensagemServidor&&/já|ja jogou|duplicad|registrad/i.test(mensagemServidor)){
     /* diário já carimbado (ex.: outro aparelho): mostra o recado e trava o reenvio */
     if(!registro||!registro.localSalvo)salvarNoRankingDaCasa(apelido);
     gravarRegistroDeEnvio({bloqueado:true,localSalvo:true,apelido:apelido,modo:modo,data:data,
       mensagem:mensagemServidor,quando:new Date().toISOString()});
     $("input-apelido").disabled=true;
     btn.disabled=true; btn.textContent="Ranking global já carimbado";
     pintarStatusFinal(mensagemServidor,"erro");
     buscarRankingGlobal(modo).then(function(dados){
       var lista=Array.isArray(dados.ranking)?dados.ranking:[];
       if(modo!=="diario"||data===hojeBrasilia())cacheRankingGlobal[modo]=lista;
       pintarListaFinal(lista,null);
     }).catch(function(){});
     return;
   }
   if(!registro||!registro.localSalvo){
     salvarNoRankingDaCasa(apelido);
     gravarRegistroDeEnvio({localSalvo:true,apelido:apelido,modo:modo,data:data,
       quando:new Date().toISOString()});
   }
   btn.disabled=false; btn.textContent="Tentar enviar de novo";
   pintarStatusFinal(mensagemServidor
     ? mensagemServidor+" Sua pontuação ficou guardada no ranking da casa, neste aparelho."
     : "Não consegui falar com o ranking global agora — pode ser rede ou você estar fora do site oficial. Guardei sua pontuação no ranking da casa, neste aparelho, e você pode tentar enviar de novo.","erro");
 });
}

/* ===== compartilhar ===== */
function textoCompartilhar(){
 var total=totalAtual();
 var quadrados=partida.resultados.map(function(r){return quadrado(r.pts)}).join("");
 var linhas=[];
 if(partida.modo==="diario"){
   linhas.push("Onde Fica o Estádio? #"+partida.numero+" 🌍 "+fmt(total)+"/25.000");
   linhas.push(quadrados);
   linhas.push("🔥 Sequência: "+stats.sequencia);
 }else{
   linhas.push("Onde Fica o Estádio? · "+NOMES_MODO[partida.modo]+" 🌍 "+fmt(total)+"/25.000");
   linhas.push(quadrados);
 }
 linhas.push(LINK_DO_JOGO);
 return linhas.join("\n");
}
function compartilhar(){
 var texto=textoCompartilhar(),btn=$("btn-compartilhar");
 function copiado(){
   var antes=btn.textContent; btn.textContent="Copiado!";
   setTimeout(function(){btn.textContent=antes},2200);
 }
 if(navigator.share){
   navigator.share({text:texto}).catch(function(){copiarTexto(texto,copiado)});
 }else copiarTexto(texto,copiado);
}
function copiarTexto(texto,aoCopiar){
 if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(texto).then(aoCopiar).catch(function(){copiaAntiga(texto,aoCopiar)});
 }else copiaAntiga(texto,aoCopiar);
}
function copiaAntiga(texto,aoCopiar){
 var ta=document.createElement("textarea");
 ta.value=texto; ta.style.position="fixed"; ta.style.opacity="0";
 document.body.appendChild(ta); ta.select();
 try{document.execCommand("copy");aoCopiar()}catch(e){}
 document.body.removeChild(ta);
}

/* ===== tela inicial ===== */
function atualizarContagens(){
 var txt=fmtRelogio(segundosAteMeiaNoiteBrasilia());
 $("meta-contagem").textContent=txt;
 var cont=$("fin-contagem");
 if(!cont.hidden)cont.textContent="Próximo desafio em "+txt+" (meia-noite de Brasília).";
}
function atualizarInicio(){
 var hoje=hojeBrasilia(),numero=numeroDoDesafio(hoje);
 $("serie-diario").textContent="Ingresso nº "+numero+" · "+hoje.split("-").reverse().join("/");
 $("meta-sequencia").textContent=stats.sequencia;
 $("meta-melhor-sequencia").textContent=stats.melhorSequencia;
 var salvo=ler("ofe_diario",null),btn=$("btn-diario");
 if(salvo&&salvo.data===hoje&&salvo.concluida){
   var total=salvo.partida.resultados.reduce(function(s,r){return s+r.pts},0);
   $("texto-diario").textContent="Você já jogou hoje e fez "+fmt(total)+" pontos. Amanhã tem estádio novo.";
   btn.textContent="Ver o resultado de hoje";
   $("carimbo-diario").hidden=false;
 }else if(salvo&&salvo.data===hoje){
   $("texto-diario").textContent="Partida de hoje em andamento, rodada "+(salvo.partida.rodada+1)+" de "+TOTAL_RODADAS+". Bora terminar.";
   btn.textContent="Continuar o desafio de hoje";
   $("carimbo-diario").hidden=true;
 }else{
   $("texto-diario").textContent="Cinco estádios sorteados pra hoje. Os mesmos pra todo mundo. Uma chance só, sem replay.";
   btn.textContent="Jogar o desafio de hoje";
   $("carimbo-diario").hidden=true;
 }
 $("stat-partidas").textContent=stats.partidas;
 $("stat-melhor-diario").textContent=stats.melhor.diario?fmt(stats.melhor.diario):"—";
 $("stat-melhor-brasil").textContent=stats.melhor.brasil?fmt(stats.melhor.brasil):"—";
 $("stat-melhor-mundo").textContent=stats.melhor.mundo?fmt(stats.melhor.mundo):"—";
 var aberta=ler("ofe_partida",null);
 $("continuar-wrap").hidden=!(aberta&&aberta.resultados.length<TOTAL_RODADAS);
 if(aberta&&aberta.resultados.length<TOTAL_RODADAS)
   $("btn-continuar").textContent="Continuar: "+NOMES_MODO[aberta.modo]+", rodada "+(aberta.rodada+1)+" de "+TOTAL_RODADAS;
 atualizarContagens();
}
function voltarInicio(){
 pararRelogio();
 clearTimeout(timerSatelite);
 if(vigiaSatelite){vigiaSatelite.cancelar();vigiaSatelite=null}
 $("aviso-mapa").classList.remove("mostra");
 partida=null;
 $("tela-jogo").hidden=true;
 $("overlay-resultado").hidden=true;
 $("overlay-final").hidden=true;
 $("tela-inicio").hidden=false;
 atualizarInicio();
 atualizarRanking(abaRanking); /* quadro fresco ao voltar pra arquibancada */
 window.scrollTo(0,0);
}

/* ===== debug ===== */
function mostrarDebug(){
 $("tela-inicio").hidden=true;
 $("tela-debug").hidden=false;
 var br=ESTADIOS.filter(function(e){return e.pais==="Brasil"}).length;
 $("debug-resumo").textContent=ESTADIOS.length+" estádios no total: "+br+" do Brasil e "+(ESTADIOS.length-br)+" do resto do mundo. Clique em conferir pra abrir o ponto no Google Maps.";
 var corpo=$("debug-corpo");
 ESTADIOS.forEach(function(e,i){
   var tr=document.createElement("tr");
   [String(i+1),e.nome,e.cidade,e.pais,e.lat.toFixed(4),e.lng.toFixed(4)].forEach(function(v){
     var td=document.createElement("td"); td.textContent=v; tr.appendChild(td);
   });
   var td=document.createElement("td"),a=document.createElement("a");
   a.href="https://www.google.com/maps?q="+e.lat+","+e.lng;
   a.target="_blank"; a.rel="noopener"; a.textContent="conferir";
   td.appendChild(a); tr.appendChild(td); corpo.appendChild(tr);
 });
}

/* ===== ligações ===== */
function relogioEscolhido(){
 var marcado=document.querySelector('input[name="relogio"]:checked');
 return marcado?parseInt(marcado.value,10):0;
}
$("btn-diario").addEventListener("click",iniciarDiario);
$("btn-brasil").addEventListener("click",function(){novaPartida("brasil",relogioEscolhido())});
$("btn-mundo").addEventListener("click",function(){novaPartida("mundo",relogioEscolhido())});
$("btn-continuar").addEventListener("click",function(){
 var aberta=ler("ofe_partida",null);
 if(aberta){partida=aberta;entrarEmCampo()}
});
$("btn-confirmar").addEventListener("click",function(){confirmarPalpite(false)});
$("btn-abrir-mapa").addEventListener("click",abrirMinimapa);
$("btn-fechar-mapa").addEventListener("click",fecharMinimapa);
$("btn-dica").addEventListener("click",pedirDica);
$("btn-sair").addEventListener("click",voltarInicio);
$("btn-proxima").addEventListener("click",proximaRodada);
$("btn-tentar-mapa").addEventListener("click",function(){if(partida)carregarSatelite()});
$("btn-aviso-inicio").addEventListener("click",voltarInicio);
$("btn-compartilhar").addEventListener("click",compartilhar);
$("btn-inicio").addEventListener("click",voltarInicio);
$("btn-de-novo").addEventListener("click",function(){
 if(partida&&partida.modo!=="diario")novaPartida(partida.modo,partida.relogio);
});
$("form-apelido").addEventListener("submit",function(e){e.preventDefault();enviarParaRankingGlobal()});
$("btn-atualizar-ranking").addEventListener("click",function(){
 delete cacheRankingGlobal[abaRanking];
 atualizarRanking(abaRanking);
});
document.querySelectorAll("[data-aba]").forEach(function(b){
 b.addEventListener("click",function(){atualizarRanking(b.dataset.aba)});
});
document.addEventListener("keydown",function(e){
 if(e.key==="Escape")fecharMinimapa();
});
/* o minimapa expande no hover e a janela muda de tamanho: o Leaflet e o
   mapa local precisam recalcular a caixa pra nao deixar faixa em branco */
$("minimapa").addEventListener("transitionend",function(){
 if(mapaPalpite)mapaPalpite.ajustar();
});
window.addEventListener("resize",function(){
 [mapaPalpite,mapaResultado,mapaFinal].forEach(function(m){if(m)m.ajustar()});
 if(mapaSatelite&&sateliteOnline&&partida&&!$("tela-jogo").hidden){
   var est=estadioAtual();
   mapaSatelite.invalidateSize({animate:false});
   mapaSatelite.setView([est.lat,est.lng],17,{animate:false});
 }
});
var diaNaTela=hojeBrasilia();
setInterval(function(){
 atualizarContagens();
 var hoje=hojeBrasilia();
 if(hoje!==diaNaTela){ /* virada de dia com a pagina aberta */
   diaNaTela=hoje;
   if(!$("tela-inicio").hidden){atualizarInicio();atualizarRanking(abaRanking)}
 }
},1000);

/* ===== arranque ===== */
try{
 if(/[?&]debug=1(&|$)/.test(location.search)){
   mostrarDebug();
 }else{
   atualizarInicio();
   atualizarRanking("diario");
 }
 window.__ofePronto=true;
 $("aviso-inicial").hidden=true;
}catch(e){
 mostrarAvisoInicial();
}
