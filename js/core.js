/* State, memory engine, audio, speech. Plain globals shared by the other scripts. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DAY=864e5, now=()=>Date.now();
const dkey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------- content ---------- */
let D=null, ICONS={}, AUD={}, WORDS={}, WLIST=[], OCEAN=[];
const ALONE=!!window.STANDALONE; /* the copy that runs without Claude, for example on GitHub Pages */
const icon=n=>`<svg class="pic" viewBox="3 3 66 66" aria-hidden="true">${ICONS[n]||ICONS['star']||''}</svg>`;
const QUESTS=[
  {k:'a',en:'Meet seven words',fi:'Uudet sanat',sk:'listen',min:10},
  {k:'g',en:'Grammar workshop',fi:'Kielioppipaja',sk:'read',min:12},
  {k:'s',en:'Story',fi:'Tarina',sk:'listen',min:12},
  {k:'b',en:'Seven more words',fi:'Lisää sanoja',sk:'listen',min:10},
  {k:'p',en:'Speak it',fi:'Puhu ääneen',sk:'speak',min:12},
  {k:'k',en:'Build sentences',fi:'Rakenna lauseita',sk:'write',min:12},
  {k:'m',en:'Out in the world',fi:'Tehtävä ulkona',sk:'write',min:15}];
function indexContent(){
  D.ch.forEach(c=>{
    c.weeks.forEach((w,i)=>{w.id=c.n+'.'+(i+1);w.ch=c;w.i=i;
      w.words=w.words.map((x,j)=>{const o={fi:x[0],en:x[1],ic:x[2],ex:x[3],exEn:x[4],f:x[5],wk:w.id,ch:c.n,j};WORDS[o.fi]=o;WLIST.push(o);return o})});
    c.more=(c.more||[]).map(x=>{const o={fi:x[0],en:x[1],ic:x[2],ex:x[3],exEn:x[4],f:x[5],ch:c.n,wk:'m'+c.n,x:2};if(!WORDS[o.fi]){WORDS[o.fi]=o;WLIST.push(o)}return o});
    c.extra=c.extra.map(x=>{const o={fi:x[0],en:x[1],ic:x[2],ch:c.n,wk:'x'+c.n,x:1};WORDS[o.fi]=o;WLIST.push(o);return o})});
  OCEAN=OCEAN.map((x,i)=>{const o={fi:x[0],en:x[1],p:x[2],ic:'',o:i+1,ch:0,wk:'o'};if(!WORDS[o.fi])WORDS[o.fi]=o;return o});
}
const totalWords=()=>WLIST.length+OCEAN.length;
/* the next words worth learning: this month's themes first, then the most used words in Finnish */
function nextWords(n,ch){const a=[];for(const c of D.ch){if(c.n>ch)break;for(const w of c.more)if(!S.srs[w.fi]&&a.length<n)a.push(w)}for(const w of OCEAN){if(a.length>=n)break;if(!S.srs[w.fi])a.push(w)}return a}
function know(w){S.srs[w]=[90,now(),1,0];save()}
const weekById=id=>{const[c,w]=id.split('.');return D.ch[c-1].weeks[w-1]};
const allWeeks=()=>D.ch.flatMap(c=>c.weeks);

/* ---------- save ---------- */
const KEY='vuosi-suomeksi-1';
const blank=()=>({v:1,t:0,goal:0,why:'',start:dkey(),done:{},srs:{},days:{},own:[],cp:{},can:{},journal:[],best:{},set:{slow:0,sound:1,fi:0,flat:0,nw:8,reg:1}});
let S=blank(), dbDoc=null, partDoc=null, dbReady=false, saveT=0;
function mergeState(a,b){ /* keep the furthest progress from two devices */
  if(!b)return a;const n=(b.t||0)>(a.t||0),o={...blank(),...(n?a:b),...(n?b:a)};
  o.done={...a.done,...b.done};o.cp={...a.cp};for(const k in b.cp||{})o.cp[k]=Math.max(o.cp[k]||0,b.cp[k]);
  o.can={...a.can,...b.can};o.sec={...a.sec,...b.sec};o.read={...a.read,...b.read};o.acts={...a.acts,...b.acts};o.sights={...a.sights,...b.sights};o.best={...a.best};for(const k in b.best||{})o.best[k]=Math.max(o.best[k]||0,b.best[k]);
  o.srs={...a.srs};for(const k in b.srs||{})if(!o.srs[k]||b.srs[k][1]>o.srs[k][1])o.srs[k]=b.srs[k];
  o.days={...a.days};for(const k in b.days||{})if(!o.days[k]||(b.days[k].m||0)>(o.days[k].m||0))o.days[k]=b.days[k];
  const m=new Map();[...(a.own||[]),...(b.own||[])].forEach(x=>m.set(x.fi,x));o.own=[...m.values()];
  const j=new Map();[...(a.journal||[]),...(b.journal||[])].forEach(x=>j.set(x.t,x));o.journal=[...j.values()].sort((x,y)=>y.t-x.t);
  return o}
function loadLocal(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x)S={...blank(),...x,set:{...blank().set,...x.set}}}catch(e){}}
function save(){S.t=now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  if(dbReady){clearTimeout(saveT);saveT=setTimeout(pushDb,2500)}}
let pushing=false,again=false;
async function pushDb(){if(!dbDoc)return;if(pushing){again=true;return}pushing=true;
  try{const{srs,...rest}=S,e=Object.entries(srs),t=S.t,P=Math.ceil(e.length/1500)||1; /* words go in pieces so the save stays small */
    for(let i=0;i<P;i++)await partDoc(i).set({t,json:JSON.stringify(Object.fromEntries(e.slice(i*1500,i*1500+1500)))});
    await dbDoc.set({json:JSON.stringify({...rest,srs:{}}),parts:P,t});syncNote('Progress saved to your account')}catch(e){syncNote('Saved on this device only for now')}
  pushing=false;if(again){again=false;pushDb()}}
let syncText='Saved on this device';const syncNote=s=>{syncText=s;const e=$('#syncnote');if(e)e.textContent=s};
async function connectDb(done){try{
  if(!window.claude?.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;dbDoc=db.doc('data/users/'+id+'/save');partDoc=i=>db.doc('data/users/'+id+'/words-'+i);
  const snap=await dbDoc.get();
  if(snap.exists){let r=null;try{r=JSON.parse(snap.data().json);const n=snap.data().parts||0;for(let i=0;i<n;i++){const p=await partDoc(i).get();if(p.exists)Object.assign(r.srs,JSON.parse(p.data().json))}}catch(e){r=null}
    if(!r){syncNote('Saved on this device only for now');return}
    if(r){S=mergeState(S,r);S.set={...blank().set,...S.set};save()}dbReady=true;syncNote('Progress saved to your account');done()}
  else if(!snap.metadata?.fromCache){dbReady=true;if(S.goal)pushDb()}
 }catch(e){syncNote('Saved on this device only for now')}}

/* ---------- memory: each word is a star that fades ----------
   srs[word]=[stability in days, last review ms, reps, lapses]. Brightness = 0.9^(days/stability). */
const bright=w=>{const c=S.srs[w];return c?Math.pow(.9,(now()-c[1])/DAY/c[0]):0};
const isDue=w=>{const c=S.srs[w];return c&&(now()-c[1])/DAY>=c[0]*.95};
const dueList=()=>Object.keys(S.srs).filter(w=>isDue(w)&&wordObj(w)).sort((a,b)=>bright(a)-bright(b));
const wordObj=w=>WORDS[w]||S.own.find(o=>o.fi===w);
function learn(w){if(!S.srs[w]){S.srs[w]=[.35,now(),0,0];today().n=(today().n||0)+1;save();FXstar&&FXstar()}}
function grade(w,g){ /* 0 forgot, 1 hard, 2 good, 3 easy */
  const c=S.srs[w]||[.35,now(),0,0];const el=(now()-c[1])/DAY;let s=c[0];
  if(g===0){s=Math.max(.2,s*.25);c[3]++}
  else{const over=clamp(el/s,.15,2.5),k=[0,1.25,2.3,3.4][g];s=el<s*.3&&c[2]>0?s*1.05:s*(1+(k-1)*clamp(over,.6,1.6));if(c[2]===0)s=[0,.7,1,2.5][g]}
  S.srs[w]=[+Math.min(s,240).toFixed(2),now(),c[2]+(g>0?1:0),c[3]];save()}
let FXstar=null;
const learnedCount=()=>Object.keys(S.srs).length;
const today=()=>S.days[dkey()]||(S.days[dkey()]={m:0,sk:{}});
function streak(){let n=0,miss=0,d=new Date();if(!(S.days[dkey(d)]?.m>=3))d=new Date(+d-DAY);
  for(let i=0;i<400;i++){const x=S.days[dkey(d)];if(x&&x.m>=3){n++;}else{miss++;if(miss>1||n===0)break}/* one rest day in a row is forgiven */ if(x&&x.m>=3)miss=0;d=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1)}return n}
const markDone=(id)=>{if(!S.done[id]){S.done[id]=now()}save()};
const weekDone=id=>QUESTS.filter(q=>S.done[id+'.'+q.k]).length;
function nextQuest(){for(const w of allWeeks())for(const q of QUESTS)if(!S.done[w.id+'.'+q.k]&&!(S.skip&&+w.ch.n<S.skip))return{w,q};return null}
/* honest time tracking: only while you are active */
let lastAct=0,curSkill='';['pointerdown','keydown'].forEach(e=>addEventListener(e,()=>lastAct=now(),true));
setInterval(()=>{if(!curSkill||document.hidden)return;if(now()-lastAct<60000||playingNow){const d=today();d.m=+(d.m+1/12).toFixed(3);d.sk[curSkill]=+((d.sk[curSkill]||0)+1/12).toFixed(3);
  if((tick=(tick+1)%6)===0){save();window.refreshChips&&refreshChips()}}},5000);let tick=0;

/* ---------- audio ---------- */
let AC=null,playingNow=false,curStop=null;const bufs=new Map();
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC}
addEventListener('pointerdown',()=>ac(),{capture:true});
/* Each mp3 holds hundreds of clips. Only the few frames around one clip are decoded, so memory stays small on a phone. */
async function loadSprite(f){if(bufs.has(f)){const b=bufs.get(f);bufs.delete(f);bufs.set(f,b);return b}
  const p=(async()=>{const r=await fetch('audio/'+f+'.mp3');if(!r.ok)throw 0;const b=new Uint8Array(await r.arrayBuffer()),fr=[];
    const BR=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];let i=0;if(b[0]===73&&b[1]===68&&b[2]===51)i=10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9]);
    while(i+4<b.length){if(b[i]!==255||(b[i+1]&0xfe)!==0xf2){i++;continue}fr.push(i);i+=Math.floor(72000*BR[b[i+2]>>4]/22050)+(b[i+2]>>1&1)}fr.push(b.length);return{b,fr}})();
  bufs.set(f,p);p.catch(()=>bufs.delete(f));if(bufs.size>14)bufs.delete(bufs.keys().next().value);return p}
const clean=t=>t.replace(/\s*\([^)]*\)/g,'').trim();
/* one recording for each text, whoever says it */
let anyK=null;const audKey=t=>{t=clean(t);if(AUD[t])return t;if(!anyK||anyK.n!==AUD){anyK=new Map();anyK.n=AUD;for(const k in AUD){const m=k.match(/^(?:f|[A-ZÅÄÖ][a-zåäö]+):(\S.*)$/s);if(m&&!AUD[m[1]]&&!anyK.has(m[1]))anyK.set(m[1],k)}}return anyK.get(t)||null};
/* who says a text in the stories, so that the same sentence always has the same voice */
let whoM=null;const whoSays=t=>{if(!whoM){whoM=new Map();const add=(x,n)=>{if(typeof x==='string'&&x){x=clean(x);if(!whoM.has(x))whoM.set(x,n)}};D.ch.forEach(c=>c.weeks.forEach(w=>w.lines.forEach(l=>add(l[1],l[0]))));D.x.fic.forEach(f=>(f.l||[]).forEach(l=>{add(l[1],l[0]);add(l[2],l[0])}))}return whoM.get(t)};
const MEN=/^(Mikko|Eero|Shane|Ilja|Myyjä|Mies|Omistaja|Huoltomies|Puheenjohtaja|Opas)$/;
const goodV=v=>/natural|neural|enhanced|premium|google/i.test(v.name+v.voiceURI)||/Android/i.test(navigator.userAgent);
let devBad=false;const useDev=()=>!devBad&&voices.length>0&&(S.set.va===1||S.set.va!==0&&voices.some(goodV));
const pickV=t=>{const G=voices.filter(goodV),L=G.length?G:voices,man=L.find(v=>/harri|onni/i.test(v.name)),main=L.find(v=>/noora/i.test(v.name))||L.find(v=>/selma|satu|heidi/i.test(v.name))||L.find(v=>v!==man)||L[0];return man&&MEN.test(whoSays(t)||'')?man:main};
async function clipBuffer(t,f){const k=audKey(t,f);if(!k)return null;const[file,s,d]=AUD[k],{b,fr}=await loadSprite(file);
  const a=clamp(Math.floor(s*22050/576)-1,0,fr.length-2),z=clamp(Math.ceil(((s+d)*22050+1105)/576)+2,a+1,fr.length-1),part=b.slice(fr[a],fr[z]).buffer;
  const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new O(1,1,22050),raw=await new Promise((y,n)=>{const q=o.decodeAudioData(part,y,n);q&&q.then&&q.then(y,n)});
  /* trim the silence that padding and the decoder leave */
  const x=raw.getChannelData(0),T=.004;let i=0,j=x.length-1;while(i<j&&Math.abs(x[i])<T)i++;while(j>i&&Math.abs(x[j])<T)j--;i=Math.max(0,i-700);j=Math.min(x.length,j+1500);
  const out=new AudioBuffer({length:Math.max(1,j-i),sampleRate:raw.sampleRate,numberOfChannels:1});out.copyToChannel(x.slice(i,j),0);
  /* nobody should rush at a learner: anything faster than an easy pace is slowed, at the same pitch */
  const L=(t.replace(/^[^ :]+:/,'').match(/[a-zåäöšž]/gi)||[]).length,cap=/^[nq]?d(9|1\d|l)/.test(file)?12.4:11.2,q=L>2?L/cap/Math.max(.15,out.duration-.17):1;return q>1.3?stretchBuf(out,Math.min(q/1.1,1.3)):out}
/* overlapping short slices, each laid where it best matches the last one */
function stretchBuf(b,k){const x=b.getChannelData(0),sr=b.sampleRate,H=Math.round(sr*.013),W=H*2,R=Math.round(sr*.009),n=Math.round(x.length*k),y=new Float32Array(n+W),w=new Float32Array(W);for(let i=0;i<W;i++)w[i]=.5-.5*Math.cos(Math.PI*2*(i+.5)/W);let p=0;for(let o=0;o<n;o+=H){let a=Math.round(o/k);if(o){const want=p+H;let best=-1e9,at=a;for(let d=-R;d<=R;d+=2){const s=a+d;if(s<0||s+H>x.length||want+H>x.length)continue;let c=0,e=1e-6;for(let i=0;i<H;i+=2){c+=x[s+i]*x[want+i];e+=x[s+i]*x[s+i]}c/=Math.sqrt(e);if(c>best){best=c;at=s}}a=at}p=a;for(let i=0;i<W;i++){const v=x[a+i];if(v!==undefined)y[o+i]+=v*(o===0&&i<H?1:w[i])}}
  const q=new AudioBuffer({length:n,sampleRate:sr,numberOfChannels:1});q.copyToChannel(y.subarray(0,n),0);return q}
function wavBlob(b){const x=b.getChannelData(0),n=x.length,v=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,b.sampleRate,true);v.setUint32(28,b.sampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,clamp(x[i],-1,1)*32767,true);return new Blob([v],{type:'audio/wav'})}
function stopAudio(){curStop&&curStop();curStop=null;playingNow=false;try{speechSynthesis.cancel()}catch(e){}ttsC&&ttsC.stop&&Promise.resolve(ttsC.stop()).catch(()=>{})}
/* say(text): recorded voice first, then a Finnish voice on the device, never a foreign one. Resolves true if something was heard. */
async function say(t,{f=0,slow=S.set.slow}={}){stopAudio();const my={};say.my=my;
  getV();if(useDev()){if(await sayLive(clean(t),slow))return true;if(say.my!==my)return false}
  try{let b=await clipBuffer(t,f);if(say.my!==my)return false;if(b&&slow)b=stretchBuf(b,slow===2?1.2:1.48);
    if(b){const c=ac();playingNow=true;
      return await new Promise(res=>{let done=()=>{done=()=>{};playingNow=false;res(true)};
        {const s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.onended=()=>done();curStop=()=>{try{s.stop()}catch(e){}done()};s.start();setTimeout(()=>done(),b.duration*1000+600)}})}}
  catch(e){playingNow=false}
  return sayLive(clean(t),slow)}
let voices=[];const getV=()=>{try{voices=speechSynthesis.getVoices().filter(v=>/^fi([-_]|$)/i.test(v.lang)&&!/espeak/i.test(v.name+v.voiceURI)&&!/^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)/i.test(v.name))}catch(e){}};if('speechSynthesis'in window){getV();speechSynthesis.onvoiceschanged=getV}
let ttsC=null;
async function sayLive(t,slow){getV();
  if(voices.length&&!devBad){return new Promise(r=>{const u=new SpeechSynthesisUtterance(t);u.lang='fi-FI';u.voice=pickV(t);u.rate=slow===2?.78:slow?.6:.88;playingNow=true;const e=()=>{playingNow=false;r(true)};let on=0;u.onstart=()=>on=1;setTimeout(()=>{if(!on&&playingNow){speechSynthesis.cancel();devBad=true;playingNow=false;r(false)}},2800);u.onend=e;u.onerror=()=>{playingNow=false;r(false)};speechSynthesis.speak(u);setTimeout(e,4000+t.length*(slow?240:160))})}
  /* onlyFi: an English voice reading Finnish teaches the wrong sounds, so silence is better */
  if(!sayLive.told){sayLive.told=1;toast('No Finnish voice for this one')}
  return false}
/* small kantele-like sounds */
function pluck(f,t=0,g=.16){if(!S.set.sound)return;const c=ac();if(!c)return;const o=c.createOscillator(),h=c.createOscillator(),a=c.createGain(),T=c.currentTime+t;o.type='triangle';h.type='sine';o.frequency.value=f;h.frequency.value=f*2.01;a.gain.setValueAtTime(0,T);a.gain.linearRampToValueAtTime(g,T+.008);a.gain.exponentialRampToValueAtTime(.0008,T+.9);o.connect(a);h.connect(a);a.connect(c.destination);o.start(T);h.start(T);o.stop(T+1);h.stop(T+1)}
const FX={ok(){pluck(587);pluck(880,.09)},no(){pluck(196,0,.12)},star(){[587,740,880,1175].forEach((f,i)=>pluck(f,i*.08,.12))},win(){[440,587,659,880,1175].forEach((f,i)=>pluck(f,i*.11,.14))},tap(){pluck(740,0,.05)}};

/* ---------- speech in ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let srBlocked=false,dictC=null;
const inp=()=>!srBlocked&&SR?'sr':'dict';
function listen(onPartial){ /* call straight from a click */
  if(SR&&!srBlocked){let r,fin='';const p=new Promise((res,rej)=>{r=new SR();r.lang='fi-FI';r.interimResults=true;r.maxAlternatives=3;
      r.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript+' ';fin=t.trim();onPartial&&onPartial(fin)};
      r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){srBlocked=true;rej('blocked')}else if(e.error==='no-speech')res('');else rej(e.error)};r.onend=()=>res(fin);
      try{r.start()}catch(e){rej('blocked')}});return{done:p,stop:()=>{try{r.stop()}catch(e){}}}}
  if(dictC){let fin='',res,offs=[];const p=new Promise((y,n)=>{res=y;offs=[dictC.onPartial(({text})=>onPartial&&onPartial((fin+' '+text).trim())),dictC.onFinal(({text})=>{fin=(fin+' '+text).trim();onPartial&&onPartial(fin)}),dictC.onState(({state})=>{if(state==='idle')y(fin)})];dictC.start().catch(e=>n('blocked'))});
    return{done:p,stop:()=>{Promise.resolve(dictC.stop()).then(()=>res(fin)).catch(()=>res(fin))}}}
  return null}
const canListen=()=>!!((SR&&!srBlocked)||dictC);
setTimeout(async()=>{try{if(window.claude?.use)dictC=await claude.use('dictation')}catch(e){}},0);
let micBlocked=false;
async function recorder(){const st=await navigator.mediaDevices.getUserMedia({audio:true});const m=new MediaRecorder(st),ch=[];m.ondataavailable=e=>ch.push(e.data);
  const c=ac(),src=c.createMediaStreamSource(st),an=c.createAnalyser();an.fftSize=512;src.connect(an);m.start();
  return{an,stop:()=>new Promise(r=>{m.onstop=async()=>{st.getTracks().forEach(t=>t.stop());src.disconnect();const b=new Blob(ch,{type:m.mimeType});let buf=null;try{buf=await c.decodeAudioData(await b.arrayBuffer())}catch(e){}r({blob:b,buf})};m.stop()})}}

/* ---------- text ---------- */
const norm=s=>s.toLowerCase().normalize('NFC').replace(/[.,!?:;"”“'’…()–-]/g,' ').replace(/\s+/g,' ').trim();
const undot=s=>s.replace(/ä/g,'a').replace(/ö/g,'o').replace(/å/g,'a');
function lev(a,b){const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]!==b[j-1]));p=t}}return m[b.length]}
function check(ans,want){const a=norm(ans),w=norm(want);if(a===w)return{ok:2};if(undot(a)===undot(w))return{ok:1,why:'Mind the dots: ä and ö are their own letters.'};
  const d=lev(a,w);if(w.length>5&&d===1){const dbl=x=>x.replace(/(.)\1+/g,'$1');return{ok:1,why:dbl(a)===dbl(w)?'Check the length: one letter or two?':'One letter off.'}}return{ok:0}}
/* word-by-word match for speech */
function match(said,want){const s=norm(said).split(' '),used=new Set();return want.split(/\s+/).map(w=>{const n=norm(w);if(!n)return{w,ok:true};const i=s.findIndex((x,k)=>!used.has(k)&&(x===n||undot(x)===undot(n)||(n.length>4&&lev(x,n)<=1)||(n.length>7&&lev(x,n)<=2)));if(i>=0)used.add(i);return{w,ok:i>=0}})}
const tapText=t=>t.split(/([A-Za-zÅÄÖåäöŠšŽž]+(?:-[A-Za-zÅÄÖåäö]+)*)/).map((x,i)=>i%2?`<button class="tw" type="button">${esc(x)}</button>`:esc(x)).join('');

/* ---------- Claude inside the game ---------- */
let sampleC;async function claudeAsk(){if(sampleC===undefined)sampleC=(window.claude?.use&&await claude.use('sample'))||null;return sampleC}
async function askJSON(prompt,opts){const s=await claudeAsk();if(!s)throw{code:'none'};return s.json(prompt,opts)}
const askErr=e=>e?.code==='none'||e?.code==='not_granted'?'Claude is not available here. Open the game from your Claude account and allow it when asked.':e?.code==='rate_limited'?'Too many requests at once. Wait a minute and try again.':'That did not come through. Try again.';
