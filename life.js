/* MINIMO Life: suv, uyqu, ovqat, mashgʻulot, qadam (qoʻlda) va GPS yugurish. Asosiy skriptdan OLDIN yuklanadi. */
const LKN={run:'Yugurish',workout:'Mashgʻulot',water:'Suv',sleep:'Uyqu',meal:'Ovqat',steps:'Qadamlar'};
const LI={run:'run',workout:'dumb',water:'drop',sleep:'moon',meal:'food',steps:'foot'};
let LIFE_DB=false,lsec='home',lrep='week',lmet='water',lopen='';
const RUN={on:false,pts:[],dist:0,maxv:0,t0:0,wid:null,tick:null,last:null,gps:'GPS kutilmoqda…',wl:null};
const FLAME=`<svg width='64' height='64' viewBox='0 0 64 64'><path d='M32 4c3 12 18 17 18 33a18 18 0 0 1-36 0c0-8 4-13 8-17 0 7 4 10 7 10-3-9-1-18 3-26z' fill='#ff7a1a'/><path d='M32 28c2 6 9 8 9 17a9 9 0 0 1-18 0c0-5 3-8 5-10 0 4 2 6 4 6-1-5 0-9 0-13z' fill='#ffd34d'/></svg>`;
const lk=x=>ds(new Date(x.at));
const lby=(k,d)=>S.life.filter(x=>x.kind===k&&lk(x)===d);
const lsum=(k,d)=>lby(k,d).reduce((a,x)=>a+x.v,0);
const lrange=n=>{const o=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);o.push(ds(d))}return o};
const km=m=>(m/1000).toFixed(2);
const hm=min=>{min=Math.round(min);return Math.floor(min/60)+'s '+String(min%60).padStart(2,'0')+'d'};
const hms=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60;return (h?h+':':'')+String(m).padStart(h?2:1,'0')+':'+String(c).padStart(2,'0')};
const pace=(s,m)=>{if(!(m>0))return '—';const p=s/(m/1000);return Math.floor(p/60)+':'+String(Math.round(p%60)).padStart(2,'0')};
const lastSleep=()=>S.life.filter(x=>x.kind==='sleep').sort((a,b)=>b.at.localeCompare(a.at))[0]||null;
const LP=()=>S.lp||{};
const dtl=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
function hav(a,b){const R=6371000,t=Math.PI/180,dl=(b.la-a.la)*t,dn=(b.lo-a.lo)*t,x=Math.sin(dl/2)**2+Math.cos(a.la*t)*Math.cos(b.la*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function burst(el){try{const r=(el&&el.getBoundingClientRect?el:document.body).getBoundingClientRect(),c=document.createElement('div');c.className='burst';c.style.left=(r.left+r.width/2)+'px';c.style.top=(r.top+Math.min(r.height/2,200))+'px';
 for(let i=0;i<14;i++){const p=document.createElement('i'),a=i/14*6.283,d=40+Math.random()*40;p.style.setProperty('--x',Math.cos(a)*d+'px');p.style.setProperty('--y',Math.sin(a)*d+'px');p.style.background=['#F28C28','#ffb35c','#279B69','#1b1b1b'][i%4];c.appendChild(p)}
 document.body.appendChild(c);setTimeout(()=>c.remove(),800);if(navigator.vibrate)navigator.vibrate(15)}catch(e){}}
function lifeAdd(kind,v,d,at){const x={id:uuid(),kind,at:at||new Date().toISOString(),v,d:d||{}};S.life.push(x);mark();save();
 if(LIFE_DB)SB.from('life_logs').insert({id:x.id,kind,at:x.at,value:v,data:x.d}).then(r=>{if(r.error){LIFE_DB=false;toast('Life maʼlumoti bulutga yozilmadi, shu qurilmada saqlandi.')}});return x}
function lifeDel(id){S.life=S.life.filter(x=>x.id!==id);save();if(LIFE_DB)SB.from('life_logs').delete().eq('id',id).then(()=>{})}

/* GPS yugurish */
function runStart(){if(RUN.on)return;
 if(!navigator.geolocation){toast('Brauzeringiz GPS ni qoʻllamaydi.');return}
 Object.assign(RUN,{on:true,pts:[],dist:0,maxv:0,t0:Date.now(),last:null,gps:'GPS kutilmoqda…'});
 RUN.wid=navigator.geolocation.watchPosition(runPos,runErr,{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
 RUN.tick=setInterval(runUI,1000);
 try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{RUN.wl=w}).catch(()=>{})}catch(e){}
 lsec='run';view='life';R()}
function runPos(p){const c=p.coords;RUN.gps='GPS aniqligi: '+Math.round(c.accuracy)+' m';
 if(c.accuracy>40){RUN.gps='GPS signali zaif ('+Math.round(c.accuracy)+' m)';return}
 const pt={la:c.latitude,lo:c.longitude,t:p.timestamp};
 if(RUN.last){const d=hav(RUN.last,pt),dt=(pt.t-RUN.last.t)/1000;if(d<3||dt<=0)return;if(d/dt>12)return;RUN.dist+=d;const v=d/dt;if(v>RUN.maxv)RUN.maxv=v}
 RUN.pts.push(pt);RUN.last=pt}
function runErr(e){RUN.gps=e.code===1?'GPS ruxsati berilmagan. Brauzer sozlamalaridan joylashuvni yoqing.':e.code===2?'Joylashuvni aniqlab boʻlmadi.':'GPS javob bermadi.';if(e.code===1)runStop(false)}
function runEnd(){try{navigator.geolocation.clearWatch(RUN.wid)}catch(e){}clearInterval(RUN.tick);RUN.on=false;try{RUN.wl&&RUN.wl.release()}catch(e){}RUN.wl=null}
function runStop(save){if(!RUN.on)return;const dur=(Date.now()-RUN.t0)/1000;runEnd();
 if(!save){toast(RUN.gps);R();return}
 if(RUN.dist<100||dur<30){toast('Juda qisqa yugurish saqlanmadi (kamida 100 m va 30 soniya).');R();return}
 const w=LP().w,kcal=w?Math.round(w*RUN.dist/1000*1.036):null,step=Math.max(1,Math.floor(RUN.pts.length/400)),route=RUN.pts.filter((_,i)=>i%step===0).map(p=>[+p.la.toFixed(5),+p.lo.toFixed(5)]);
 lifeAdd('run',Math.round(RUN.dist),{dur:Math.round(dur),max:+RUN.maxv.toFixed(2),kcal,route,src:'GPS'},new Date(RUN.t0).toISOString());
 toast('Yugurish saqlandi.');burst();R()}
function runUI(){if(!RUN.on)return;const dur=(Date.now()-RUN.t0)/1000,s=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};
 s('rt',hms(dur));s('rd',km(RUN.dist));s('rp',pace(dur,RUN.dist));s('rs',(RUN.dist/Math.max(dur,1)*3.6).toFixed(1));s('rg',RUN.gps)}
function routeSVG(r){if(!r||r.length<2)return '';const k=Math.cos(r[0][0]*Math.PI/180),x=r.map(p=>p[1]*k),y=r.map(p=>-p[0]);
 const x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y),w=Math.max(x1-x0,1e-6),h=Math.max(y1-y0,1e-6),s=Math.min(260/w,140/h),ox=(300-w*s)/2,oy=(180-h*s)/2;
 const pts=r.map((p,i)=>((x[i]-x0)*s+ox).toFixed(1)+','+((y[i]-y0)*s+oy).toFixed(1)),a=pts[0].split(','),z=pts[pts.length-1].split(',');
 return `<svg viewBox='0 0 300 180' class='rt'><rect width='300' height='180' rx='18' fill='var(--ot)'/><polyline points='${pts.join(' ')}' fill='none' stroke='#F28C28' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/><circle cx='${a[0]}' cy='${a[1]}' r='7' fill='#279B69'/><circle cx='${z[0]}' cy='${z[1]}' r='7' fill='#D9534F'/></svg>`}

/* Koʻrinishlar */
const wring=(ml,goal)=>{const p=goal?Math.min(1,ml/goal):0,y=(100-p*92-4).toFixed(1);return `<div class='wring'><svg viewBox='0 0 100 100'><defs><clipPath id='wc'><circle cx='50' cy='50' r='45'/></clipPath></defs><circle cx='50' cy='50' r='47' fill='var(--ot)' stroke='var(--ln)' stroke-width='2'/><g clip-path='url(#wc)'><path class='wave' d='M-100 ${y}q25-8 50 0t50 0t50 0t50 0t50 0V104H-100Z' fill='#F28C28' opacity='.85'/></g></svg><div class='wt'><b>${fmt(ml)}</b><small>${goal?'/ '+fmt(goal)+' ml':'ml'}</small></div></div>`};
const bars=(days,f)=>{const v=days.map(f),mx=Math.max(1,...v);return `<div class='cbar'>${days.map((d,i)=>`<div><i style='height:${(v[i]/mx*100).toFixed(0)}%'></i><small>${d.slice(8)}</small></div>`).join('')}</div>`};
function ldetail(x){const d=x.d||{};return x.kind==='run'?`${km(x.v)} km · ${hms(d.dur||0)} · pace ${pace(d.dur||0,x.v)}`:x.kind==='workout'?`${esc(d.name||'')} · ${x.v} daq${d.kcal?' · '+d.kcal+' kkal':''}`:x.kind==='water'?`${x.v} ml`:x.kind==='sleep'?hm(x.v):x.kind==='meal'?`${esc(d.type||'')} ${esc(d.name||'')} · ${x.v} kkal`:`${fmt(x.v)} qadam`}
function lrow(x){const t=new Date(x.at),op=lopen===x.id&&x.kind==='run',d=x.d||{};
 return `<div class='row' style='flex-wrap:wrap'><span class='tb'>${ic(LI[x.kind],18)}</span><div class='g' ${x.kind==='run'?`data-a='lopen' data-id='${x.id}' style='cursor:pointer'`:''}><b>${LKN[x.kind]}</b><div class='mu'>${ldetail(x)}</div><div class='mu'>${ds(t)} ${pad(t.getHours())}:${pad(t.getMinutes())} · ${d.src||'qoʻlda'}</div></div><button class='ib mini' data-a='ldel' data-id='${x.id}' aria-label='Oʻchirish'>${ic('trash',16)}</button>${op?`<div style='width:100%'>${routeSVG(d.route)||`<p class='mu'>Marshrut yoʻq.</p>`}<div class='rgrid' style='margin-top:8px'><div><b>${d.kcal||'—'}</b><small class='mu'>${d.kcal?'kkal (taxminiy)':'vazn kiritilmagan'}</small></div><div><b>${((d.max||0)*3.6).toFixed(1)}</b><small class='mu'>maks km/soat</small></div><div><b>${(x.v/Math.max(d.dur||1,1)*3.6).toFixed(1)}</b><small class='mu'>oʻrt km/soat</small></div></div></div>`:''}</div>`}
function lhome(){const t=today(),lp=LP(),st=lsum('steps',t),kc=lsum('meal',t),sl=lastSleep(),wm=lsum('water',t),rk=lrange(7).reduce((a,d)=>a+lsum('run',d),0);
 const ovc=(i,l,v,sub,sec)=>`<button class='card ovc' data-a='lsec' data-id='${sec}'><div class='mu'>${l}</div><div class='ov'><span class='oi'>${ic(i,22)}</span><b>${v}</b></div><small class='mu'>${sub}</small></button>`;
 return `<div class='ov4'>${ovc('foot','Qadamlar',st?fmt(st):'—',st?'qoʻlda kiritilgan':'sensor ulanmagan','home')}${ovc('food','Ovqat',kc?fmt(kc)+' kkal':'—','bugun','meal')}${ovc('moon','Uyqu',sl?hm(sl.v):'—',sl?'oxirgi yozuv':'yozuv yoʻq','sleep')}${ovc('drop','Suv',fmt(wm)+' ml',lp.wat?'maqsad '+fmt(lp.wat):'maqsad yoʻq','water')}${ovc('run','Yugurish',km(rk)+' km','oxirgi 7 kun','run')}${ovc('life','Yurak urishi','—','qurilma ulanmagan','home')}</div>
<div class='card'><h3>Qadamlarni qoʻlda kiritish</h3><p class='mu'>Brauzer qadam sensoriga kira olmaydi. Android ilova ulangach, qadamlar avtomatik keladi.</p><div class='f' style='margin-top:8px'><input id='l-st' type='number' inputmode='numeric' placeholder='Bugungi qadamlar'><button class='btn' data-a='stepadd'>Qoʻshish</button></div></div>
<div class='card'><h3>Shaxsiy maqsadlar (ixtiyoriy)</h3><p class='mu'>Maqsad qoʻymaguningizcha hech narsa majburlanmaydi.</p><div class='f' style='margin-top:8px'><input id='lg-w' type='number' placeholder='Vazn, kg (kaloriya hisobi uchun)' value='${lp.w||''}'><input id='lg-wa' type='number' placeholder='Suv, ml/kun' value='${lp.wat||''}'></div><div class='f' style='margin-top:8px'><input id='lg-st' type='number' placeholder='Qadam/kun' value='${lp.stp||''}'><input id='lg-sl' type='number' step='.5' placeholder='Uyqu, soat' value='${lp.slp||''}'><input id='lg-ru' type='number' placeholder='Yugurish, km/hafta' value='${lp.run||''}'></div><button class='btn' data-a='lgoal' style='margin-top:10px'>Saqlash</button></div>
<div class='card'><button class='btn s' data-a='lai' data-id='rep' style='width:100%'>${ic('spark',16)} AI haftalik sharh</button><p class='mu' style='margin:8px 0 0'>Bosganingizda oxirgi 7 kunlik Life maʼlumotlari AI’ga yuboriladi. AI tibbiy tashxis qoʻymaydi.</p></div>`}
function lrun(){const runs=S.life.filter(x=>x.kind==='run').sort((a,b)=>b.at.localeCompare(a.at));let h='';
 if(RUN.on)h+=`<div class='card'><div class='rbig' id='rt'>0:00</div><div class='rgrid'><div><b id='rd'>0.00</b><small class='mu'>km</small></div><div><b id='rp'>—</b><small class='mu'>pace /km</small></div><div><b id='rs'>0.0</b><small class='mu'>km/soat</small></div></div><p class='mu' id='rg' style='text-align:center'>${RUN.gps}</p><div class='f'><button class='btn' data-a='runstop' style='flex:1'>Tugatish va saqlash</button><button class='btn d' data-a='runcancel'>Bekor</button></div><p class='mu'>Yugurish paytida ekran yoniq va sahifa ochiq turishi kerak: brauzer fonda GPS ni ushlab turmaydi.</p></div>`;
 else h+=`<div class='card' style='text-align:center'>${ic('run',34)}<h3 style='margin:6px 0'>Yugurishni boshlash</h3><p class='mu'>GPS orqali masofa, vaqt, pace va tezlik oʻlchanadi. Joylashuv faqat yugurish paytida ishlatiladi.</p><button class='btn' data-a='runstart' style='width:100%'>Boshlash</button></div>`;
 let cmp='';if(runs.length>1){const a=runs[0],b=runs[1],dd=(a.v-b.v)/1000,pa=(a.d.dur||0)/(a.v/1000||1),pb=(b.d.dur||0)/(b.v/1000||1);cmp=`<p class='mu' style='margin:8px 0 0'>Oxirgi yugurish oldingisiga nisbatan: masofa ${dd>=0?'+':''}${dd.toFixed(2)} km, pace ${Math.round(pa-pb)>=0?'+':''}${Math.round(pa-pb)} s/km.</p>`}
 return h+`<h3 class='sec'>Yugurishlar tarixi</h3><div class='card' style='margin-top:10px'>${runs.map(lrow).join('')||empty('run','Hali yugurish yoʻq.')}${cmp}</div>`+(runs.length?`<div class='card'><button class='btn s' data-a='lai' data-id='run' style='width:100%'>${ic('spark',16)} AI yugurish sharhi</button></div>`:'')}
function lwater(){const t=today(),lp=LP(),ml=lsum('water',t),d7=lrange(7);
 return `<div class='card'>${wring(ml,lp.wat)}<div class='wb'>${[150,250,350,500].map(v=>`<button class='btn s' data-a='wadd' data-id='${v}'>+${v}</button>`).join('')}</div><div class='f' style='margin-top:10px'><input id='l-wc' type='number' inputmode='numeric' placeholder='Boshqa miqdor (ml)'><button class='btn' data-a='wcustom'>Qoʻshish</button></div>${lp.wat?'':`<p class='mu' style='margin:10px 0 0'>Maqsad belgilanmagan. “Umumiy” boʻlimida ixtiyoriy maqsad qoʻyishingiz mumkin.</p>`}</div>
<div class='card'><h3>Oxirgi 7 kun</h3>${bars(d7,d=>lsum('water',d))}<p class='mu' style='margin:8px 0 0'>Kuniga oʻrtacha: ${fmt(d7.reduce((a,d)=>a+lsum('water',d),0)/7)} ml</p></div>
<div class='card'>${lby('water',t).map(lrow).join('')||empty('drop','Bugun suv qayd etilmagan.')}</div>`}
function lsleep(){const now=new Date(),w=new Date(now);w.setHours(7,0,0,0);const s=new Date(w);s.setDate(s.getDate()-1);s.setHours(23,0,0,0);const d7=lrange(7),l=S.life.filter(x=>x.kind==='sleep').sort((a,b)=>b.at.localeCompare(a.at)).slice(0,10);
 return `<div class='card'><h3>Uyquni qayd etish</h3><div class='f col' style='margin-top:8px'><label class='mu'>Yotgan vaqt</label><input id='l-s1' type='datetime-local' value='${dtl(s)}'><label class='mu'>Uygʻongan vaqt</label><input id='l-s2' type='datetime-local' value='${dtl(w)}'></div><button class='btn' data-a='sleepadd' style='margin-top:10px'>Saqlash</button><p class='mu' style='margin:8px 0 0'>Uyqu sifati faqat mos qurilma maʼlumoti boʻlsa koʻrsatiladi. Hozir qurilma ulanmagan, shuning uchun sifat baholanmaydi.</p></div>
<div class='card'><h3>Oxirgi 7 kun (soat)</h3>${bars(d7,d=>lsum('sleep',d)/60)}</div><div class='card'>${l.map(lrow).join('')||empty('moon','Uyqu yozuvi yoʻq.')}</div>`}
function lmeal(){const t=today(),l=lby('meal',t),k=l.reduce((a,x)=>a+x.v,0),p=l.reduce((a,x)=>a+(x.d.p||0),0),c=l.reduce((a,x)=>a+(x.d.c||0),0),f=l.reduce((a,x)=>a+(x.d.f||0),0);
 return `<div class='card'><div class='fs'><div><span class='mu'>Kaloriya</span><b>${fmt(k)}</b></div><div><span class='mu'>Oqsil / Uglevod / Yogʻ</span><b>${Math.round(p)} / ${Math.round(c)} / ${Math.round(f)} g</b></div></div></div>
<div class='card'><h3>Taom qoʻshish</h3><div class='f' style='margin-top:8px'><select id='l-mt' style='width:auto;flex:none'><option>Nonushta</option><option>Tushlik</option><option>Kechki ovqat</option><option>Gazak</option></select><input id='l-mn' placeholder='Taom nomi'></div><div class='f' style='margin-top:8px'><input id='l-mk' type='number' placeholder='Kaloriya (kkal)'><input id='l-mp' type='number' placeholder='Oqsil, g'><input id='l-mc' type='number' placeholder='Uglevod, g'><input id='l-mf' type='number' placeholder='Yogʻ, g'></div><button class='btn' data-a='mealadd' style='margin-top:10px'>Qoʻshish</button><p class='mu' style='margin:8px 0 0'>Kaloriyani siz kiritasiz: ilova uni taxmin qilib toʻldirmaydi.</p></div>
<div class='card'><button class='btn s' data-a='lai' data-id='menu' style='width:100%'>${ic('spark',16)} AI: bugungi menyu va sogʻlom retsept</button></div>
<div class='card'>${l.map(lrow).join('')||empty('food','Bugun taom qayd etilmagan.')}</div>`}
function lwork(){const l=S.life.filter(x=>x.kind==='workout').sort((a,b)=>b.at.localeCompare(a.at)).slice(0,20);
 return `<div class='card'><h3>Mashgʻulot qoʻshish</h3><div class='f' style='margin-top:8px'><select id='l-wt' style='width:auto;flex:none'><option>Yurish</option><option>Velosiped</option><option>Suzish</option><option>Futbol</option><option>Kuch mashqlari</option><option>Yoga</option><option>Boshqa</option></select><input id='l-wm' type='number' placeholder='Davomiyligi, daq'><input id='l-wk' type='number' placeholder='Kkal (ixtiyoriy)'></div><button class='btn' data-a='wkadd' style='margin-top:10px'>Qoʻshish</button><p class='mu' style='margin:8px 0 0'>Yurak urishi faqat ulangan qurilma boʻlsa koʻrsatiladi. Hozir qurilma ulanmagan.</p></div><div class='card'>${l.map(lrow).join('')||empty('dumb','Mashgʻulot yoʻq.')}</div>`}
const MET={water:['Suv','ml',d=>lsum('water',d)],steps:['Qadam','',d=>lsum('steps',d)],sleep:['Uyqu','soat',d=>lsum('sleep',d)/60],meal:['Ovqat','kkal',d=>lsum('meal',d)],run:['Yugurish','km',d=>lsum('run',d)/1000],workout:['Mashgʻulot','daq',d=>lsum('workout',d)]};
function repV(){const n=lrep==='day'?1:lrep==='week'?7:30,days=lrange(n),prev=lrange(n*2).slice(0,n),m=MET[lmet];
 const tot=d=>d.reduce((a,x)=>a+m[2](x),0),T=tot(days),P=tot(prev),pc=P>0?Math.round((T-P)/P*100):null,fx=v=>v>=100?fmt(v):(Math.round(v*10)/10);
 const tabs=[['day','Kun'],['week','Hafta'],['month','Oy']].map(x=>`<button class='pc ${lrep===x[0]?'on':''}' data-a='lrep' data-id='${x[0]}'>${x[1]}</button>`).join('');
 const mets=Object.keys(MET).map(k=>`<button class='pc ${lmet===k?'on':''}' data-a='lmet' data-id='${k}'>${MET[k][0]}</button>`).join('');
 const todayL=S.life.filter(x=>lk(x)===today()).sort((a,b)=>b.at.localeCompare(a.at));
 return `<div class='chips'>${tabs}</div><div class='card'><div class='chips' style='padding-top:0'>${mets}</div><div class='fs'><div><span class='mu'>Jami</span><b>${fx(T)} ${m[1]}</b></div><div><span class='mu'>Kuniga oʻrtacha</span><b>${fx(T/n)} ${m[1]}</b></div><div><span class='mu'>Oldingi davr</span><b>${pc===null?'—':(pc>0?'+':'')+pc+'%'}</b></div></div>${n>1?bars(days,m[2]):''}${P?'':`<p class='mu' style='margin:8px 0 0'>Oldingi davr uchun maʼlumot yoʻq, taqqoslash yoʻq.</p>`}</div>
${lrep==='day'?`<div class='card'>${todayL.map(lrow).join('')||empty('chart','Bugun yozuv yoʻq.')}</div>`:''}
<div class='card'><button class='btn s' data-a='lai' data-id='rep' style='width:100%'>${ic('spark',16)} AI sharh (oxirgi 7 kun)</button></div>`}
function lifeV(){const chips=[['home','Umumiy'],['run','Yugurish'],['water','Suv'],['sleep','Uyqu'],['meal','Ovqat'],['workout','Mashgʻulot'],['rep','Hisobot']];
 const head=`<div class='tr'><span class='tb'>${ic('life',22)}</span><h1 class='big' style='margin:0;font-size:28px'>MINIMO Life</h1></div>${LIFE_DB?'':`<p class='mu' style='margin:6px 4px 0'>Life maʼlumotlari hozircha faqat shu qurilmada saqlanadi.</p>`}<div class='chips'>${chips.map(c=>`<button class='pc ${lsec===c[0]?'on':''}' data-a='lsec' data-id='${c[0]}'>${c[1]}</button>`).join('')}</div>`;
 const live=RUN.on&&lsec!=='run'?`<div class='card' style='display:flex;gap:10px;align-items:center'><div class='g'><b>Yugurish davom etmoqda</b><div class='mu'>Ochish uchun bosing</div></div><button class='btn' data-a='lsec' data-id='run'>Ochish</button></div>`:'';
 return head+live+({home:lhome,run:lrun,water:lwater,sleep:lsleep,meal:lmeal,workout:lwork,rep:repV}[lsec]||lhome)()}

/* AI tahlili */
const HRULE='Qoidalar: tibbiy tashxis qoʻyma. Quyida faqat foydalanuvchi qayd etgan maʼlumot bor; yoʻq narsani taxmin qilma, “maʼlumot yoʻq” de. Xavfli tavsiya berma (qattiq diyeta, oʻta kuchli mashq, dori). Zarur boʻlsa shifokorga murojaat qilishni maslahat ber. Tabiiy, qisqa, oʻzbek tilida javob ber. ';
function lsummary(n){return lrange(n).map(d=>{const a=[],r=lsum('run',d),w=lsum('workout',d),s=lsum('steps',d),wa=lsum('water',d),sl=lsum('sleep',d),m=lsum('meal',d);
 if(r)a.push('yugurish '+km(r)+' km');if(w)a.push('mashgʻulot '+w+' daq');if(s)a.push('qadam '+s);if(wa)a.push('suv '+wa+' ml');if(sl)a.push('uyqu '+hm(sl));if(m)a.push('ovqat '+m+' kkal');return d+': '+(a.join(', ')||'maʼlumot yoʻq')}).join('\n')}
async function lifeAI(kind){if(kind!=='menu'&&!S.life.length){toast('Avval Life boʻlimida maʼlumot qayd eting.');return}
 const lp=LP(),g=Object.keys(lp).length?'Foydalanuvchi maqsadlari: '+JSON.stringify(lp)+'. ':'Foydalanuvchi maqsad belgilamagan. ';
 const q={rep:'Oxirgi 7 kunlik faollik, suv, uyqu va ovqatlanishni tahlil qilib, hisobotni tabiiy tilda sharhla va 3 ta xavfsiz tavsiya ber.',menu:'Bugun uchun nonushta, tushlik va kechki ovqat boʻyicha sogʻlom menyu va bitta oddiy retsept tavsiya et. Kaloriyalarni taxminiy deb belgila.',run:'Oxirgi yugurishlarimni tushuntirib, oʻzgarishni aniqla va mashgʻulot boʻyicha xavfsiz tavsiya ber.'}[kind]||'';
 view='chat';cur=null;R();await sendText(HRULE+g+q+'\nMaʼlumot (oxirgi 7 kun):\n'+lsummary(7))}

const LA={
 lsec(id){lsec=id;R()},golife(id){view='life';lsec=id||'home';R();scrollTo(0,0)},
 lrep(id){lrep=id;R()},lmet(id){lmet=id;R()},lopen(id){lopen=lopen===id?'':id;R()},
 wadd(id,b){lifeAdd('water',+id,{src:'qoʻlda'});burst(b);if(view!=='life')toast(id+' ml suv qayd etildi.');R()},
 wcustom(){const v=+$('#l-wc').value;if(!(v>0&&v<=3000)){toast('Suv miqdorini kiriting (1–3000 ml).');return}lifeAdd('water',v,{src:'qoʻlda'});R()},
 stepadd(){const v=+$('#l-st').value;if(!(v>0&&v<=100000)){toast('Qadamlar sonini kiriting.');return}lifeAdd('steps',Math.round(v),{src:'qoʻlda'});R()},
 sleepadd(){const a=$('#l-s1').value,b=$('#l-s2').value;if(!a||!b){toast('Yotgan va uygʻongan vaqtni kiriting.');return}const m=(new Date(b)-new Date(a))/60000;if(!(m>30&&m<1200)){toast('Uyqu davomiyligi 30 daqiqadan 20 soatgacha boʻlishi kerak.');return}lifeAdd('sleep',Math.round(m),{from:a,to:b,src:'qoʻlda'},new Date(b).toISOString());R()},
 mealadd(){const n=$('#l-mn').value.trim(),k=+$('#l-mk').value;if(!n||!(k>0)){toast('Taom nomi va kaloriyani kiriting.');return}lifeAdd('meal',k,{name:n,type:$('#l-mt').value,p:+$('#l-mp').value||0,c:+$('#l-mc').value||0,f:+$('#l-mf').value||0,src:'qoʻlda'});R()},
 wkadd(){const m=+$('#l-wm').value;if(!(m>0)){toast('Davomiylikni kiriting.');return}lifeAdd('workout',m,{name:$('#l-wt').value,kcal:+$('#l-wk').value||null,src:'qoʻlda'});R()},
 ldel(id){lifeDel(id);R()},
 runstart:runStart,runstop(){runStop(true)},runcancel(){runStop(false)},
 lgoal(){const g=id=>+$('#'+id).value||0,o={w:g('lg-w'),wat:g('lg-wa'),stp:g('lg-st'),slp:g('lg-sl'),run:g('lg-ru')};Object.keys(o).forEach(k=>{if(!o[k])delete o[k]});S.lp=o;save();
  SB.auth.updateUser({data:{life:o}}).then(r=>{if(r.error)toast('Maqsadlarni bulutga saqlab boʻlmadi: '+r.error.message)});toast('Maqsadlar saqlandi.');R()},
 lai(id){lifeAI(id)}};
