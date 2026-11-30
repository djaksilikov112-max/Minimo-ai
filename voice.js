/* MINIMO ovozli suhbat: bosib turib gapirish (Push-to-Talk). Asosiy skriptdan OLDIN yuklanadi. */
const MIC={s:null,ctx:null},REC={on:false,ch:[],rate:48000,src:null,pr:null};
const PT={held:false,ctl:null,tm:0,t0:0};
let ACT=null;
const IDLE='Gapirish uchun bosib turing';
function vs(t,s){const e=$('#vs');if(e)e.textContent=t;mset({listen:'listening',think:'thinking',speak:'speaking'}[s]||'idle')}
async function micOpen(){if(MIC.s)return MIC.s;MIC.s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});return MIC.s}
function micClose(){try{if(REC.on)recStop()}catch(e){}if(MIC.s){MIC.s.getTracks().forEach(t=>t.stop());MIC.s=null}if(MIC.ctx){try{MIC.ctx.close()}catch(e){}MIC.ctx=null}}
function micErr(e){const n=e&&e.name;toast(n==='NotAllowedError'||n==='SecurityError'?'Mikrofonga ruxsat berilmagan. Brauzer sozlamalarida mikrofonni yoqing.':n==='NotFoundError'?'Mikrofon topilmadi.':'Mikrofonni ochib boʻlmadi: '+(e&&e.message));vs(IDLE,'idle')}
function recStart(){const C=window.AudioContext||window.webkitAudioContext,ctx=MIC.ctx||(MIC.ctx=new C());try{ctx.resume()}catch(e){}
 REC.rate=ctx.sampleRate;REC.ch=[];const src=ctx.createMediaStreamSource(MIC.s),pr=ctx.createScriptProcessor(4096,1,1);
 pr.onaudioprocess=e=>{if(REC.on)REC.ch.push(new Float32Array(e.inputBuffer.getChannelData(0)))};
 src.connect(pr);pr.connect(ctx.destination);REC.src=src;REC.pr=pr;REC.on=true}
function recStop(){REC.on=false;try{REC.pr.disconnect();REC.src.disconnect()}catch(e){}
 const n=REC.ch.reduce((a,c)=>a+c.length,0),all=new Float32Array(n);let o=0;REC.ch.forEach(c=>{all.set(c,o);o+=c.length});REC.ch=[];return {pcm:all,rate:REC.rate}}
function toWav(pcm,rate){const R=16000,ratio=rate/R,len=Math.floor(pcm.length/ratio),out=new Int16Array(len);
 for(let i=0;i<len;i++){const p=i*ratio,i0=Math.floor(p),i1=Math.min(i0+1,pcm.length-1),f=p-i0;let v=pcm[i0]*(1-f)+pcm[i1]*f;v=Math.max(-1,Math.min(1,v));out[i]=v<0?v*32768:v*32767}
 const buf=new ArrayBuffer(44+len*2),dv=new DataView(buf),w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');dv.setUint32(4,36+len*2,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,R,true);dv.setUint32(28,R*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,len*2,true);
 new Int16Array(buf,44,len).set(out);return buf}
function b64(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
function interrupt(){sp++;stopAudio();try{speechSynthesis.cancel()}catch(e){}LS.txt='';if(ACT){try{ACT.abort()}catch(e){}ACT=null}if(PT.ctl){try{PT.ctl.abort()}catch(e){}PT.ctl=null}}
async function listenAI(b,signal){const {data:{session}}=await SB.auth.getSession();if(!session)throw new Error('Kirish talab qilinadi.');
 const r=await fetch(FN+'/listen',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token,'apikey':KEY},body:JSON.stringify({audio:b}),signal});
 let j={};try{j=await r.json()}catch(e){}if(!r.ok||!j.text)throw new Error(j.error||'Ovozni tushunib boʻlmadi ('+r.status+').');return j.text}
async function pttStart(){
 interrupt();
 if(!MIC.s){try{await micOpen()}catch(e){PT.held=false;micErr(e);return}}
 if(!PT.held)return;
 try{recStart()}catch(e){PT.held=false;toast('Yozishni boshlab boʻlmadi: '+e.message);vs(IDLE,'idle');return}
 PT.t0=Date.now();vs('MINIMO sizni tinglayapti','listen');const b=$('#ptt');if(b)b.classList.add('on');if(navigator.vibrate)navigator.vibrate(12);
 PT.tm=setTimeout(()=>{if(PT.held){PT.held=false;pttStop(true)}},60000)}
async function pttStop(send){
 clearTimeout(PT.tm);const b=$('#ptt');if(b)b.classList.remove('on');
 if(!REC.on){if(vm)vs(IDLE,'idle');return}
 const dur=Date.now()-PT.t0,r=recStop();
 if(!send){vs(IDLE,'idle');return}
 if(dur<500||r.pcm.length<r.rate*.3){toast('Juda qisqa. Tugmani bosib turib gapiring.');vs(IDLE,'idle');return}
 vs('Tahlil qilinmoqda','think');
 const ctl=new AbortController();PT.ctl=ctl;let text='';
 try{text=await listenAI(b64(toWav(r.pcm,r.rate)),ctl.signal)}catch(e){if(ctl.signal.aborted)return;toast(e.message);vs(IDLE,'idle');return}
 PT.ctl=null;if(!vm)return;
 const vt=$('#vtx');if(vt)vt.textContent=text;
 const spk=mkSpeaker(),m=await ask(text,1,spk);
 if(!vm)return;
 if(m.r==='a')await spk.done;else{if(m.t)toast(m.t);spk.end()}
 if(vm&&!PT.held)vs(IDLE,'idle')}
function startVoice(){unlock();warm();
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!(window.AudioContext||window.webkitAudioContext)){toast('Brauzeringiz mikrofon yozuvini qoʻllamaydi. Android Chrome ishlating.');return}
 vm=true;view='chat';R();$('#mcv').innerHTML=MSVG(230)+WV;$('#vo').hidden=false;$('#vtx').textContent='';vs(IDLE,'idle');
 const b=$('#ptt');
 if(b&&!b._b){b._b=1;
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(PT.held)return;PT.held=true;try{b.setPointerCapture(e.pointerId)}catch(x){}pttStart()});
  b.addEventListener('pointerup',()=>{if(!PT.held)return;PT.held=false;pttStop(true)});
  b.addEventListener('pointercancel',()=>{if(!PT.held)return;PT.held=false;pttStop(false)});
  b.addEventListener('lostpointercapture',()=>{if(PT.held){PT.held=false;pttStop(false)}});
  b.addEventListener('contextmenu',e=>e.preventDefault())}
 micOpen().catch(micErr)}
function stopVoice(){vm=false;PT.held=false;clearTimeout(PT.tm);interrupt();micClose();mset('idle');LS.txt='';$('#vo').hidden=true;view='chat';R();down()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&PT.held){PT.held=false;pttStop(false)}});
