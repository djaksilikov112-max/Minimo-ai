/* MINIMO personaji: SVG + holatlar mashinasi. Asosiy skriptdan OLDIN yuklanadi. */
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const WV=`<div class='wv'>${'<i></i>'.repeat(9)}</div>`;
const PF={strict:{emo:'angry',sp:.9,am:.6},happy:{emo:'happy',sp:1.3,am:1.4},romantic:{emo:'romantic',sp:.9,am:.9},calm:{emo:'calm',sp:.6,am:.7},smart:{emo:'professional',sp:1,am:.8}};
const EM={
 neutral:{k:'o',m:[26,5,5],aL:6,aR:6,tilt:0,nod:0},
 happy:{k:'^',m:[32,13,9],aL:14,aR:150,tilt:4,nod:0},
 sad:{k:'s',m:[20,2,-7],aL:3,aR:3,tilt:-5,nod:9},
 angry:{k:'a',m:[24,2,-6],aL:-62,aR:-62,tilt:0,nod:2},
 romantic:{k:'h',m:[22,9,7],aL:-40,aR:-40,tilt:6,nod:0},
 calm:{k:'c',m:[22,2,6],aL:24,aR:24,tilt:0,nod:0},
 professional:{k:'p',m:[26,3,6],aL:8,aR:35,tilt:0,nod:0}};
const VIS={A:{w:30,h:17},O:{w:17,h:17},U:{w:12,h:12},E:{w:32,h:8},I:{w:34,h:5},M:{w:24,h:1},F:{w:26,h:3},N:{w:24,h:6},S:{w:22,h:1}};
const AI={state:'idle',emo:'neutral',emoT:0};
const LS={txt:'',fb:0,fi:0};
const M={bob:0,sx:1,sy:1,tilt:0,nod:0,gx:0,gy:0,aL:6,aR:6,ear:1,cape:0,mw:26,mh:5,mc:5,ek:'o',eo:1,es:1,t:0,br:0,brK:0,pr:{heart:0,star:0,anger:0,calm:0,book:0,think:0}};
let mLast=0,mBlinkAt=2,mBlinkT=-1,mGazeAt=0,mGx=0,mGy=0,mFail=false,mRun=false;

const MSVG=(w)=>`<svg class='mc' viewBox='0 0 300 380' width='${w}' height='${Math.round(w*1.2667)}' role='img' aria-label='MINIMO AI personaji' style='overflow:visible'>
<g class='m-root'>
<ellipse cx='150' cy='357' rx='70' ry='9' fill='rgba(0,0,0,.16)'/>
<g class='m-cape'><path d='M96 205C62 262 60 318 74 334C130 346 170 346 226 334C240 318 238 262 204 205Z' fill='url(#gCape)'/></g>
<rect x='113' y='290' width='26' height='52' rx='13' fill='url(#gWhite)'/><rect x='161' y='290' width='26' height='52' rx='13' fill='url(#gWhite)'/>
<path d='M104 340c0-9 8-14 22-14s20 6 20 14c0 7-9 12-22 12s-20-5-20-12z' fill='#1a1a1d'/><path d='M154 340c0-9 8-14 22-14s20 6 20 14c0 7-9 12-22 12s-20-5-20-12z' fill='#1a1a1d'/>
<path d='M106 214c0-10 12-15 44-15s44 5 44 15v58c0 24-16 34-44 34s-44-10-44-34z' fill='url(#gBlack)'/>
<path d='M108 258l22 14-22 18z' fill='#F28C28'/><path d='M192 262l-20 12 20 16z' fill='#F28C28'/>
<path class='m-mlogo' d='M129 268V242l21 18 21-18v26' fill='none' stroke='#ffa733' stroke-width='7' stroke-linecap='round' stroke-linejoin='round' filter='url(#fGlow)'/>
<path class='m-pHeart' opacity='0' d='M150 296c-28-14-34-32-23-43 9-8 19-4 23 4 4-8 14-12 23-4 11 11 5 29-23 43z' fill='#ff6f9c' stroke='#ffd0de' stroke-width='2'/>
<g class='m-pBook' opacity='0'><path d='M208 258l36-6v44l-36 6z' fill='#2a4aa0'/><path d='M212 262l28-5v36l-28 5z' fill='#f4f0e6'/></g>
<ellipse cx='150' cy='205' rx='27' ry='8' fill='url(#gOr)'/>
<g class='m-head'>
<rect x='72' y='62' width='156' height='146' rx='62' fill='url(#gWhite)'/>
<ellipse cx='112' cy='80' rx='30' ry='9' fill='#fff' opacity='.55'/>
<rect x='86' y='94' width='128' height='88' rx='36' fill='url(#gBlack)'/>
<ellipse cx='118' cy='105' rx='28' ry='6' fill='#fff' opacity='.1'/>
<g class='m-eyes' filter='url(#fGlow)'><path class='m-eL' d='M115 128A9 13 0 1 0 133 128A9 13 0 1 0 115 128Z' fill='#ffb02e'/><path class='m-eR' d='M167 128A9 13 0 1 0 185 128A9 13 0 1 0 167 128Z' fill='#ffb02e'/></g>
<path class='m-brL' d='M110 112L134 104' stroke='#ffb02e' stroke-width='4' stroke-linecap='round' fill='none' opacity='0' filter='url(#fGlow)'/>
<path class='m-brR' d='M166 104L190 112' stroke='#ffb02e' stroke-width='4' stroke-linecap='round' fill='none' opacity='0' filter='url(#fGlow)'/>
<path class='m-mouth' d='M137 158Q150 163 163 158' fill='none' stroke='#ffb02e' stroke-width='4' stroke-linecap='round' filter='url(#fGlow)'/>
<g class='m-glasses' opacity='0' fill='none' stroke='#e8b04a' stroke-width='3.2'><circle cx='124' cy='128' r='19'/><circle cx='176' cy='128' r='19'/><path d='M143 126h14'/></g>
<path d='M76 135C72 38 228 38 224 135' fill='none' stroke='url(#gOr)' stroke-width='15' stroke-linecap='round'/>
<path d='M76 135C72 38 228 38 224 135' fill='none' stroke='#18181b' stroke-width='3.5'/>
<g class='m-earL'><ellipse cx='66' cy='136' rx='19' ry='33' fill='url(#gOr)'/><ellipse cx='66' cy='136' rx='11' ry='23' fill='#1a1a1d'/><ellipse cx='66' cy='136' rx='19' ry='33' fill='none' stroke='#ffc266' stroke-width='2' opacity='.8'/></g>
<g class='m-earR'><ellipse cx='234' cy='136' rx='19' ry='33' fill='url(#gOr)'/><ellipse cx='234' cy='136' rx='11' ry='23' fill='#1a1a1d'/><ellipse cx='234' cy='136' rx='19' ry='33' fill='none' stroke='#ffc266' stroke-width='2' opacity='.8'/></g>
</g>
<g class='m-armL'><rect x='99' y='219' width='18' height='56' rx='9' fill='url(#gWhite)'/><rect x='98' y='254' width='20' height='8' rx='3' fill='#1a1a1d'/><rect x='98' y='260' width='20' height='3' fill='url(#gOr)'/><circle cx='108' cy='281' r='12' fill='url(#gWhite)'/></g>
<g class='m-armR'><rect x='183' y='219' width='18' height='56' rx='9' fill='url(#gWhite)'/><rect x='182' y='254' width='20' height='8' rx='3' fill='#1a1a1d'/><rect x='182' y='260' width='20' height='3' fill='url(#gOr)'/><circle cx='192' cy='281' r='12' fill='url(#gWhite)'/></g>
<g class='m-pStar' opacity='0' fill='#ffc233'><path d='M44 78l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z'/><path d='M262 96l3 7 8 1-6 5 2 8-7-5-7 5 2-8-6-5 8-1z'/></g>
<g class='m-pAnger' opacity='0' fill='none' stroke='#ff5a3c' stroke-width='5' stroke-linecap='round'><path d='M40 70q16-6 10 12'/><path d='M60 46q14 2 6 16'/></g>
<g class='m-pCalm' opacity='0' fill='none' stroke='#8fd3ff' stroke-width='2.4'><ellipse cx='150' cy='252' rx='104' ry='20'/><ellipse cx='150' cy='284' rx='86' ry='15' opacity='.6'/></g>
<g class='m-pThink' opacity='0' fill='#ffd28a' stroke='#e8a040'><circle cx='238' cy='70' r='4'/><circle cx='252' cy='52' r='6'/><circle cx='272' cy='28' r='9'/></g>
</g></svg>`;

const mset=s=>{AI.state=s};
const mEmo=(e,ms=9000)=>{AI.emo=EM[e]?e:'neutral';AI.emoT=Date.now()+ms};
const mBase=()=>PF[(typeof S!=='undefined'&&S.persona)||'calm']||PF.calm;
const VM=c=>{c=(c||' ').toLowerCase();return 'aä'.includes(c)?'A':'oʻ'.includes(c)?'O':c==='u'?'U':c==='e'?'E':'iyı'.includes(c)?'I':'mbp'.includes(c)?'M':'fv'.includes(c)?'F':/[a-zа-я]/.test(c)?'N':'S'};
function mAmp(){
 if(!AU.paused){
  if(!AN)return .6;
  AN.getByteTimeDomainData(AB);let s=0;for(let i=0;i<AB.length;i++){const v=(AB[i]-128)/128;s+=v*v}
  return Math.min(1,Math.sqrt(s/AB.length)*5)}
 const d=performance.now()-LS.fb;return d<230?.55*(1-d/230):0}
function mVis(){
 const t=LS.txt;if(!t)return 'S';let i;
 if(!AU.paused&&AU.duration>0)i=Math.floor(AU.currentTime/AU.duration*t.length);
 else if(performance.now()-LS.fb<260)i=LS.fi;else return 'S';
 return VM(t[Math.min(Math.max(i,0),t.length-1)])}

function mstep(t,dt){
 const pf=mBase(),emo=Date.now()<AI.emoT?AI.emo:pf.emo,e=EM[emo]||EM.neutral,st=AI.state;
 const spk=st==='speaking',lis=st==='listening',thk=st==='thinking';
 const s=(a,b,r)=>a+(b-a)*(1-Math.exp(-r*dt));
 const am=pf.am*(RM?.4:1);
 let amp=0,vz='S';if(spk){amp=mAmp();vz=mVis()}
 M.t=t;
 const br=Math.sin(t*1.7*pf.sp);
 const bn=(emo==='happy'||(spk&&emo!=='sad'))?Math.abs(Math.sin(t*5.5*pf.sp))*(emo==='happy'?7:2.5)*am:0;
 M.sy=1+.013*br*am*(emo==='calm'?1.4:1);M.sx=1-.006*br*am;M.bob=s(M.bob,-bn,12);
 let tilt=e.tilt,nod=e.nod,sc=1,gx=0,gy=0;
 if(lis){tilt+=9;sc=1.12}
 if(thk){tilt-=7;nod-=3;gx=7+Math.sin(t*1.3)*2;gy=-7+Math.sin(t*.9)*1.5}
 if(spk){tilt+=Math.sin(t*2.1)*2.2*am;nod+=amp*3*am}
 if(!spk&&!lis&&!thk){if(t>mGazeAt){mGx=(Math.random()-.5)*6;mGy=(Math.random()-.5)*4;mGazeAt=t+2+Math.random()*3}gx=mGx;gy=mGy;tilt+=Math.sin(t*.7)*1.5*am}
 M.tilt=s(M.tilt,tilt,6);M.nod=s(M.nod,nod,6);M.gx=s(M.gx,gx,8);M.gy=s(M.gy,gy,8);M.es=s(M.es,sc,8);
 if(t>mBlinkAt&&mBlinkT<0){mBlinkT=t;mBlinkAt=t+2+Math.random()*3.5}
 let o=1;if(mBlinkT>=0){const x=(t-mBlinkT)/.16;if(x>=1)mBlinkT=-1;else o=Math.abs(2*x-1)}
 M.eo=o;M.ek=(lis||thk)?'o':e.k;
 let aL=e.aL,aR=e.aR;
 if(lis){aL=12;aR=12}
 if(thk){aL=8;aR=-110}
 if(spk){aL+=Math.sin(t*3)*7*am*(.4+amp);aR+=Math.cos(t*2.6)*7*am*(.4+amp)}
 if(emo==='happy'&&!thk&&!lis)aR=150+Math.sin(t*7)*16;
 M.aL=s(M.aL,aL,7);M.aR=s(M.aR,aR,7);
 let mw,mh,mc;
 if(spk){const v=VIS[vz],op=amp<.035?0:Math.min(1,amp*1.7);mw=v.w;mh=op?Math.max(1.5,v.h*(.3+op*.95)):1.2;mc=e.m[2]*.5}
 else if(thk){mw=14;mh=2;mc=-1}else if(lis){mw=20;mh=4;mc=3}else{mw=e.m[0];mh=e.m[1];mc=e.m[2]}
 const mr=spk?30:10;M.mw=s(M.mw,mw,mr);M.mh=s(M.mh,mh,mr);M.mc=s(M.mc,mc,mr);
 const tg={heart:emo==='romantic',star:emo==='happy',anger:emo==='angry',calm:emo==='calm',book:emo==='professional',think:thk};
 for(const k in tg)M.pr[k]=s(M.pr[k],tg[k]?1:0,6);
 M.br=emo==='sad'?1:thk?.9:0;M.brK=thk?1:0;
 M.cape=Math.sin(t*1.3*pf.sp)*2.2*am+M.bob*.2;
 M.ear=lis?1+.07*Math.sin(t*9):1;
 M.glow=spk?1:.82+.18*Math.sin(t*2.4);
}
function eyeD(k,cx,cy,d,o,sc){
 if(k==='^')return {d:`M${cx-11} ${cy+5}Q${cx} ${cy-13} ${cx+11} ${cy+5}`,s:5.5,c:'#ffb02e'};
 if(k==='c')return {d:`M${cx-11} ${cy-2}Q${cx} ${cy+9} ${cx+11} ${cy-2}`,s:5.5,c:'#ffb02e'};
 if(k==='h')return {d:`M${cx} ${cy+10}C${cx-19} ${cy-1} ${cx-9} ${cy-15} ${cx} ${cy-6}C${cx+9} ${cy-15} ${cx+19} ${cy-1} ${cx} ${cy+10}Z`,s:0,c:'#ff7aa8'};
 if(k==='a')return {d:`M${cx-d*11} ${cy-8}L${cx+d*11} ${cy}L${cx+d*8} ${cy+12}Q${cx} ${cy+14} ${cx-d*9} ${cy+8}Z`,s:0,c:'#ffcc33'};
 const rx=(k==='p'?10:9)*sc,ry=Math.max(1.5,(k==='s'?10:k==='p'?12:13)*o*sc);
 return {d:`M${cx-rx} ${cy}A${rx} ${ry} 0 1 0 ${cx+rx} ${cy}A${rx} ${ry} 0 1 0 ${cx-rx} ${cy}Z`,s:0,c:'#ffb02e'}}
const MN=['root','head','armL','armR','eL','eR','eyes','brL','brR','mouth','cape','earL','earR','mlogo','glasses','pHeart','pStar','pAnger','pCalm','pBook','pThink'];
const MP=el=>el._p||(el._p=Object.fromEntries(MN.map(k=>[k,el.querySelector('.m-'+k)])));
function mdraw(el){
 const p=MP(el),f=n=>n.toFixed(2),at=(n,a,v)=>n.setAttribute(a,v);
 at(p.root,'transform',`translate(0 ${f(M.bob)}) translate(150 360) scale(${M.sx.toFixed(4)} ${M.sy.toFixed(4)}) translate(-150 -360)`);
 at(p.head,'transform',`translate(0 ${f(M.nod)}) rotate(${f(M.tilt)} 150 205)`);
 at(p.armL,'transform',`rotate(${f(M.aL)} 108 225)`);
 at(p.armR,'transform',`rotate(${f(-M.aR)} 192 225)`);
 at(p.cape,'transform',`rotate(${f(M.cape)} 150 205)`);
 at(p.earL,'transform',`translate(66 136) scale(${f(M.ear)}) translate(-66 -136)`);
 at(p.earR,'transform',`translate(234 136) scale(${f(M.ear)}) translate(-234 -136)`);
 [['eL',124,1],['eR',176,-1]].forEach(([k,cx,d])=>{const e=eyeD(M.ek,cx,128,d,M.eo,M.es),n=p[k];at(n,'d',e.d);
  if(e.s){at(n,'fill','none');at(n,'stroke',e.c);at(n,'stroke-width',e.s);at(n,'stroke-linecap','round')}else{at(n,'fill',e.c);at(n,'stroke','none')}});
 at(p.eyes,'transform',`translate(${f(M.gx)} ${f(M.gy)})`);
 const bl=M.br>.5;
 if(bl){if(M.brK){at(p.brL,'d','M112 114L136 112');at(p.brR,'d','M164 102L190 106')}else{at(p.brL,'d','M110 116L134 106');at(p.brR,'d','M166 106L190 116')}}
 at(p.brL,'opacity',bl?1:0);at(p.brR,'opacity',bl?1:0);
 const x1=150-M.mw/2,x2=150+M.mw/2,n=p.mouth;
 if(M.mh<2.2){at(n,'d',`M${x1} 158Q150 ${158+M.mc*1.6} ${x2} 158`);at(n,'fill','none');at(n,'stroke','#ffb02e');at(n,'stroke-width',4)}
 else{at(n,'d',`M${x1} 158Q150 ${158+M.mc*.4} ${x2} 158Q150 ${158+M.mh*2+M.mc*.4} ${x1} 158Z`);at(n,'fill','#ffb02e');at(n,'stroke','none')}
 at(p.glasses,'opacity',f(M.pr.book));
 at(p.mlogo,'opacity',f(M.glow));
 at(p.pHeart,'opacity',f(M.pr.heart));at(p.pAnger,'opacity',f(M.pr.anger));at(p.pCalm,'opacity',f(M.pr.calm));at(p.pBook,'opacity',f(M.pr.book));at(p.pThink,'opacity',f(M.pr.think));
 at(p.pStar,'opacity',f(M.pr.star));at(p.pStar,'transform',`rotate(${f(Math.sin(M.t*3)*8)} 150 120)`);
}
function mwave(t){
 const w=document.querySelector('.wv');if(!w)return;const b=w.children,n=b.length;
 if(AI.state==='speaking'&&AN&&!AU.paused){AN.getByteFrequencyData(FB);for(let i=0;i<n;i++)b[i].style.height=(4+FB[2+i*3]/255*30).toFixed(0)+'px'}
 else if(AI.state==='listening'){for(let i=0;i<n;i++)b[i].style.height=(6+14*Math.abs(Math.sin(t*5+i*.7))).toFixed(0)+'px'}
 else for(let i=0;i<n;i++)b[i].style.height='4px'}
function mframe(ts){
 requestAnimationFrame(mframe);
 if(mFail||document.hidden)return;
 const els=document.querySelectorAll('.mc');if(!els.length)return;
 const gap=AI.state==='idle'?(RM?66:34):(RM?33:0);
 if(ts-mLast<gap)return;
 const dt=Math.min(.06,(ts-mLast)/1000||.016);mLast=ts;
 try{mstep(ts/1000,dt);els.forEach(mdraw);mwave(ts/1000)}catch(x){mFail=true;console.warn('personaj animatsiyasi toʻxtadi',x)}}
function mstart(){if(!mRun){mRun=true;requestAnimationFrame(mframe)}}
