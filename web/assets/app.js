
let root=document;const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const PAGE=document.body.dataset.page||'calc';
if(/Electron\//.test(navigator.userAgent)||(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()))document.documentElement.classList.add('native');



/* ---------- sound & header icons ---------- */
const IC={on:'<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',off:'<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9l5 6M22 9l-5 6"/></svg>',th:'<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'};
let snd=true,ac=null;try{snd=localStorage.getItem('snd')!=='0'}catch(e){}
function beep(f,d,v){if(!snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
function drawSnd(){$('#bsnd').innerHTML=snd?IC.on:IC.off;$('#bsnd').style.color=snd?'var(--acc)':'var(--mut)'}
$('#bsnd').onclick=()=>{snd=!snd;try{localStorage.setItem('snd',snd?'1':'0')}catch(e){}drawSnd();beep(660,.08)};
$('#bth').innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><path d="M7.5 11h.01M10 7.5h.01M14 7.5h.01"/></svg>';drawSnd();
const ACC={blue:['Blue','#2f6bff','#5d8dff'],navy:['Navy blue','#1c3f94','#3b66c9'],emerald:['Parrot green','#0fa56b','#3dcf94'],forest:['Forest green','#0b6b3a','#1f9a5a'],violet:['Violet','#7a4dff','#a28bff'],sunset:['Orange','#f26b1d','#ffa24d'],red:['Red','#e0262d','#ff5a4f'],rose:['Pink','#e8386b','#ff7d9d'],black:['Black','#16181d','#3a3f4a']};
const SK={};
let accent='blue',mode='auto',skin='';try{accent=localStorage.getItem('acc')||'blue';mode=localStorage.getItem('mode')||'auto';skin=''}catch(e){}
function applyTheme(){[document,root].forEach(D=>{const r=D.documentElement;r.dataset.accent=has(ACC,accent)?accent:'blue';if(mode==='auto')delete r.dataset.mode;else r.dataset.mode=mode;if(has(SK,skin))r.dataset.skin=skin;else delete r.dataset.skin});
 $$('#sws button').forEach(b=>b.classList.toggle('on',!skin&&b.dataset.a===accent));$$('#sks button').forEach(b=>b.classList.toggle('on',b.dataset.k===skin));$$('#mseg button').forEach(b=>b.classList.toggle('on',!skin&&b.dataset.md===mode));
 try{localStorage.setItem('acc',accent);localStorage.setItem('mode',mode);localStorage.setItem('skin',skin)}catch(e){}}
Object.entries(ACC).forEach(([k,[n,c1,c2]])=>{const b=document.createElement('button');b.dataset.a=k;b.title=n;b.style.setProperty('--c1',c1);b.style.setProperty('--c2',c2);b.onclick=()=>{accent=k;skin='';applyTheme()};$('#sws').append(b)});
$$('#mseg button').forEach(b=>b.onclick=()=>{mode=b.dataset.md;skin='';applyTheme()});
$('#bth').onclick=e=>{e.stopPropagation();$('#pal').classList.toggle('on')};
applyTheme();
const onClick=e=>{const p=$('#pal');if(p&&!e.target.closest('#pal'))p.classList.remove('on');
 const b=e.target.closest('#keys button,#sci button,#pk button');if(!b||b.disabled||!snd)return;const t=b.textContent.trim();
 if(b.classList.contains('e'))beep(880,.1,.08);else if(t==='AC'||t==='⌫')beep(300,.07);else if(/^[0-9A-F]$/.test(t))beep(500+(parseInt(t,16)||0)*14,.05);else beep(430,.05)};
document.addEventListener('click',onClick);
/* ---------- pin / floating window ---------- */
let pipWin=null,pipKids=[],ph=null,pipTimer=null;
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',4200)}
$('#bpin').innerHTML='<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="11" width="6" height="5" rx="1"/></svg>';
async function togglePin(){
 if(window.procalc&&procalc.toggleTop){const on=await procalc.toggleTop();$('#bpin').classList.toggle('on',on);toast(on?'Always on top: ON — the calculator stays above other apps':'Always on top: OFF');return}
 if(pipWin){unpin();return}
 let w=null;
 try{if(window.documentPictureInPicture)w=await documentPictureInPicture.requestWindow({width:360,height:600})}catch(e){}
 if(!w){try{w=window.open('','proCalcWin','popup=yes,width=400,height=760')}catch(e){}}
 if(!w||!w.document||!w.document.body){toast('This browser blocked the floating window. On desktop use Chrome or Edge; on a phone use the system split-screen or floating-window option.');return}
 const d=w.document;d.title='Pro Calculator';
 const mv=d.createElement('meta');mv.name='viewport';mv.content='width=device-width, initial-scale=1';d.head.append(mv);
 document.querySelectorAll('style').forEach(x=>d.head.append(x.cloneNode(true)));
 document.querySelectorAll('link[rel="stylesheet"]').forEach(l=>{const c=d.createElement('link');c.rel='stylesheet';c.href=l.href;d.head.append(c)});
 [...document.documentElement.attributes].forEach(a=>d.documentElement.setAttribute(a.name,a.value));
 pipKids=[...document.body.children].filter(n=>n.tagName!=='SCRIPT'&&!n.classList.contains('seo'));
 ph=document.createElement('div');ph.className='card';ph.style.margin='16px';
 const p1=document.createElement('div');p1.textContent='The calculator is open in a separate small window. Place it beside any other app.';p1.className='mut';
 const bb=document.createElement('button');bb.className='btn alt';bb.style.marginTop='12px';bb.textContent='Bring it back here';bb.onclick=unpin;ph.append(p1,bb);
 pipKids.forEach(n=>d.body.append(n));document.body.insertBefore(ph,document.body.querySelector('.seo,script'));
 root=d;pipWin=w;w.addEventListener('keydown',onKey);d.addEventListener('click',onClick);w.addEventListener('pagehide',unpin);
 pipTimer=setInterval(()=>{if(w.closed)unpin()},700);
 $('#bpin').classList.add('on');applyTheme();
}
function unpin(){if(!pipWin)return;const w=pipWin;pipWin=null;clearInterval(pipTimer);root=document;
 const sc=document.body.querySelector('.seo,script');pipKids.forEach(n=>document.body.insertBefore(n,sc));if(ph){ph.remove();ph=null}
 try{w.close()}catch(e){}$('#bpin').classList.remove('on');applyTheme()}
$('#bpin').onclick=togglePin;
/* ---------- about ---------- */
$('#babt').innerHTML='<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
$('#aclose').innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
$('#amail').innerHTML='<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7.5l8.5 6 8.5-6"/></svg>';
$('#babt').onclick=e=>{e.stopPropagation();$('#pal').classList.remove('on');$('#about').classList.add('on')};
$('#aclose').onclick=()=>$('#about').classList.remove('on');
$('#about').onclick=e=>{if(e.target===$('#about'))$('#about').classList.remove('on')};
$('#acopy').onclick=()=>copyText('support.lifesync@gmail.com',$('#acopy'));
addEventListener('keydown',e=>{if(e.key==='Escape'){$('#about').classList.remove('on');$('#dlsheet').classList.remove('on')}});
/* ---------- download center ---------- */
const SITE='__SITE_URL__',SITE_OK=/^https?:/.test(SITE);
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())||/Electron\//.test(navigator.userAgent);
const UA=navigator.userAgent,PLAT=/android/i.test(UA)?'android':(/iphone|ipad|ipod/i.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))?'ios':/windows/i.test(UA)?'windows':/mac/i.test(UA)?'mac':'other';
const DL={android:{name:'Android',sub:'APK · phones and tablets',file:'downloads/ProCalculator.apk',key:'apk',note:'After downloading, open the file. Android will ask once to allow “Install unknown apps” for your browser.'},
 windows:{name:'Windows',sub:'Installer (.exe) · Windows 10 and 11',file:'downloads/ProCalculator-Setup.exe',key:'exe',note:'If Windows SmartScreen appears, choose “More info” then “Run anyway”.'}};
let dlInfo=null,instPrompt=null;const BASE=NATIVE&&SITE_OK?SITE:'';
const SVG=p=>'<svg class="i" viewBox="0 0 24 24">'+p+'</svg>';
const DLI={android:SVG('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),windows:SVG('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),web:SVG('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>')};
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
const mb=n=>(n/1048576).toFixed(n>1e8?0:1)+' MB';
function dlCard(k,rec){const d=DL[k],c=el('div','dlc'+(rec?' rec':'')),t=el('div','t'),mi=el('div','mi');mi.innerHTML=DLI[k];
 const tx=el('div');tx.append(el('b',null,d.name),el('span','s',d.sub+((dlInfo&&dlInfo[d.key]&&dlInfo[d.key].size)?' · '+mb(dlInfo[d.key].size):'')));t.append(mi,tx);if(rec)t.append(el('span','badge','This device'));c.append(t);
 const ready=!!(dlInfo&&dlInfo[d.key]),url=new URL(BASE+d.file,location.href).href;
 const row=el('div','row'),a=el('a','btn'+(ready?'':' dis'));a.href=BASE+d.file;if(NATIVE){a.target='_blank';a.rel='noopener'}else a.setAttribute('download','');a.textContent=ready?'Download':'Coming soon';
 const cp=el('button','btn alt','Copy link');cp.onclick=()=>copyText(url,cp);row.append(a,cp);c.append(row);
 if(navigator.share&&ready){const sh=el('button','btn alt','Share');sh.style.marginTop='8px';sh.onclick=()=>navigator.share({title:'Pro Calculator for '+d.name,url}).catch(()=>{});c.append(sh)}
 c.append(el('p','dln',d.note));return c}
function drawDl(){const b=$('#dlbody');b.replaceChildren();
 if(dlInfo&&dlInfo.version)$('#dlver').textContent='Version '+dlInfo.version+' · Free';
 const mine=(PLAT==='android'||PLAT==='windows')?PLAT:null;
 b.append(el('p',null,'Pick the version for this device, or download another one to move to a different device (Bluetooth, USB cable, Nearby Share / Quick Share).'));
 b.firstChild.style.cssText='margin:12px 0 4px;font-size:13.5px;color:var(--mut);line-height:1.55';
 if(NATIVE){b.append(el('div','dlh','Download for another device'));Object.keys(DL).forEach(k=>b.append(dlCard(k,false)));return}
 if(mine){b.append(el('div','dlh','Recommended for this device'),dlCard(mine,true))}
 else{const c=el('div','dlc rec'),t=el('div','t'),mi=el('div','mi');mi.innerHTML=DLI.web;const tx=el('div');tx.append(el('b',null,'Install from your browser'),el('span','s',PLAT==='ios'?'iPhone and iPad':'Works on this device'));t.append(mi,tx,el('span','badge','This device'));c.append(t);
  if(instPrompt){const ib=el('button','btn','Install app');ib.onclick=async()=>{instPrompt.prompt();try{await instPrompt.userChoice}catch(e){}instPrompt=null;drawDl()};c.append(ib)}
  c.append(el('p','dln',PLAT==='ios'?'Open this page in Safari, tap Share, then “Add to Home Screen”.':'Use your browser menu and choose “Install app” or “Add to Home screen”.'));b.append(el('div','dlh','Recommended for this device'),c)}
 b.append(el('div','dlh',mine?'Download for another device':'Download for Android or Windows'));
 Object.keys(DL).filter(k=>k!==mine).forEach(k=>b.append(dlCard(k,false)));
 if(mine&&instPrompt){const w=el('div','dlc'),t=el('div','t'),mi=el('div','mi');mi.innerHTML=DLI.web;const tx=el('div');tx.append(el('b',null,'Install from your browser'),el('span','s','No download needed'));t.append(mi,tx);w.append(t);
  const ib=el('button','btn','Install app');ib.style.margin='0';ib.onclick=async()=>{instPrompt.prompt();try{await instPrompt.userChoice}catch(e){}instPrompt=null;drawDl()};w.append(ib);b.append(w)}}
$('#bdl').innerHTML=SVG('<path d="M12 3v12M7 11l5 5 5-5M5 20h14"/>');
$('#dlclose').innerHTML=SVG('<path d="M6 6l12 12M18 6L6 18"/>');
if(NATIVE)$('#bdl').style.display='none';
function loadInfo(){return fetch(BASE+'downloads/info.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{dlInfo=j;drawDl()}).catch(()=>{})}
function openDl(){$('#pal').classList.remove('on');$('#about').classList.remove('on');drawDl();$('#dlsheet').classList.add('on');if(NATIVE&&!dlInfo)loadInfo()}
$('#bdl').onclick=e=>{e.stopPropagation();openDl()};
{$('#alinks').style.display='block';const w=$('#aweb');
 if(NATIVE&&SITE_OK){w.href=SITE;w.innerHTML=SVG('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>')+'<span>Use online (website)</span>'}else w.style.display='none';
 const d=$('#adl');d.innerHTML=SVG('<path d="M12 3v12M7 11l5 5 5-5M5 20h14"/>')+'<span>'+(NATIVE?'Download for other devices':'Download the app')+'</span>';d.onclick=openDl}
$('#dlclose').onclick=()=>$('#dlsheet').classList.remove('on');
$('#dlsheet').onclick=e=>{if(e.target===$('#dlsheet'))$('#dlsheet').classList.remove('on')};
if(!NATIVE&&location.protocol.startsWith('http'))loadInfo();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instPrompt=e;drawDl()});
if('serviceWorker' in navigator&&location.protocol.startsWith('http')&&!NATIVE)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* ---------- portrait / landscape (phones & tablets only) ---------- */
/* One button, two modes. Default = MANUAL. AUTO: tap = lock / unlock the sensor. MANUAL: tap = flip landscape <-> portrait. Press and hold = switch mode. */
const IS_PHONE=!/Electron\//.test(navigator.userAgent)&&matchMedia('(pointer:coarse)').matches;
let orient='auto',rmode='manual';try{orient=localStorage.getItem('ori')||'auto';rmode=localStorage.getItem('rmode')||'manual'}catch(e){}
if(!IS_PHONE){orient='auto';rmode='auto'}
if(rmode==='manual'&&orient==='auto')orient=innerWidth>innerHeight?'landscape':'portrait';
const IROT='<svg class="i" viewBox="0 0 24 24"><path d="M4 4v5h5M20 20v-5h-5M5.5 15a7 7 0 0 0 12 2M18.5 9a7 7 0 0 0-12-2"/></svg>',ILOCK='<svg class="i" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const IPHP='<svg class="i" viewBox="0 0 24 24"><rect x="7.5" y="3.5" width="9" height="17" rx="2"/><path d="M11 17.5h2"/></svg>',IPHL='<svg class="i" viewBox="0 0 24 24"><rect x="3.5" y="7.5" width="17" height="9" rx="2"/><path d="M17.5 11v2"/></svg>';
function nativeLock(o){try{const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.ScreenOrientation;
 if(P){const r=o==='auto'?P.unlock():P.lock({orientation:o});if(r&&r.catch)r.catch(()=>{})}
 else if(screen.orientation){if(o==='auto')screen.orientation.unlock();else screen.orientation.lock(o).catch(()=>{})}}catch(e){}}
function layout(){const R=document.documentElement,B=document.body,W=innerWidth,H=innerHeight,dev=W>H,want=orient==='auto'?dev:orient==='landscape',rot=want!==dev&&!pipWin;
 R.classList.toggle('land',want);R.classList.toggle('rot',rot);
 if(rot){B.style.width=H+'px';B.style.height=W+'px';B.style.left=W+'px'}else{B.style.width='';B.style.height='';B.style.left=''}}
function drawRot(){const b=$('#brot'),st=rmode==='manual'?'manual':(orient==='auto'?'sensor':'locked');
 b.style.display=IS_PHONE?'grid':'none';b.dataset.state=st;
 b.innerHTML=st==='sensor'?IROT:st==='locked'?ILOCK:(orient==='landscape'?IPHL:IPHP);b.classList.toggle('on',st==='sensor');
 b.title=st==='sensor'?'Auto-rotate ON (sensor). Tap to lock. Hold for Manual mode.':st==='locked'?'Auto mode, locked in '+orient+'. Tap to unlock. Hold for Manual mode.':'Manual mode ('+orient+'). Tap to flip. Hold for Auto mode.'}
const curLand=()=>document.documentElement.classList.contains('land');
function setOrient(o,msg){orient=o;try{localStorage.setItem('ori',orient);localStorage.setItem('rmode',rmode)}catch(e){}nativeLock(orient);layout();drawRot();if(msg)toast(msg)}
function tapRot(){
 if(rmode==='manual'){const to=curLand()?'portrait':'landscape';setOrient(to,'Rotated to '+to)}
 else if(orient==='auto'){const to=curLand()?'landscape':'portrait';setOrient(to,'Auto-rotate locked in '+to+'. Tap again to unlock.')}
 else setOrient('auto','Auto-rotate ON: follows your phone sensor')}
function switchMode(){try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}
 if(rmode==='auto'){rmode='manual';setOrient(curLand()?'landscape':'portrait','Manual mode: tap to flip landscape / portrait. Hold to return to Auto.')}
 else{rmode='auto';setOrient('auto','Auto mode: follows the sensor. Tap to lock or unlock. Hold for Manual.')}}
{const br=$('#brot');let ht=null,held=false;
 br.addEventListener('pointerdown',()=>{held=false;clearTimeout(ht);ht=setTimeout(()=>{held=true;switchMode()},550)});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>br.addEventListener(ev,()=>clearTimeout(ht)));
 br.addEventListener('contextmenu',e=>e.preventDefault());
 br.onclick=e=>{e.stopPropagation();if(held){held=false;return}$('#pal').classList.remove('on');tapRot()}}
addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,200));if(orient!=='auto')nativeLock(orient);drawRot();layout();


/* ================= math engine (parser with step trace) ================= */
let deg=true;
const fact=n=>{if(n<0||n%1||n>170)throw'Factorial needs an integer 0–170';let r=1;for(let i=2;i<=n;i++)r*=i;return r};
const R=x=>deg?x*Math.PI/180:x,A=x=>deg?x*180/Math.PI:x;
const F={sin:x=>Math.sin(R(x)),cos:x=>Math.cos(R(x)),tan:x=>Math.tan(R(x)),asin:x=>A(Math.asin(x)),acos:x=>A(Math.acos(x)),atan:x=>A(Math.atan(x)),log:Math.log10,ln:Math.log,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,exp:Math.exp,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,fact,round:Math.round,floor:Math.floor,ceil:Math.ceil};
const fmt=v=>{v=parseFloat(v.toPrecision(12));const a=Math.abs(v);return(a!==0&&(a>=1e15||a<1e-9))?v.toExponential(6):String(v)};
function run(src,tr,vars){
 tr=tr||[];vars=vars||{};
 const T=src.toLowerCase().replace(/×/g,'*').replace(/÷/g,'/').replace(/[−–—]/g,'-').replace(/\*\*/g,'^').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/ℯ/g,'e').match(/\d*\.?\d+(?:e[+-]?\d+)?|[a-z]+|[-+*/^()%!]/g)||[];
 let i=0;const pk=()=>T[i],nx=()=>T[i++],log=s=>tr.push(s);
 const num=/^[\d.]/;
 function E(){let a=Tm();while(pk()==='+'||pk()==='-'){const o=nx(),st=i;let b=Tm();if(i-st===2&&T[i-1]==='%'&&num.test(T[st])){const p=b;b=a*p;log(`${fmt(p*100)}% of ${fmt(a)} = ${fmt(b)}`)}const r=o==='+'?a+b:a-b;log(`${fmt(a)} ${o==='-'?'−':'+'} ${fmt(b)} = ${fmt(r)}`);a=r}return a}
 function Tm(){let a=U();for(;;){const p=pk();
  if(p==='*'||p==='/'){nx();const b=U();if(p==='/'&&b===0)throw'Cannot divide by zero';const r=p==='*'?a*b:a/b;log(`${fmt(a)} ${p==='*'?'×':'÷'} ${fmt(b)} = ${fmt(r)}`);a=r}
  else if(p&&(num.test(p)||p==='('||/^[a-z]/.test(p))){const b=Pw(),r=a*b;log(`${fmt(a)} × ${fmt(b)} = ${fmt(r)}`);a=r}
  else break}return a}
 function U(){if(pk()==='-'){nx();return -U()}if(pk()==='+'){nx();return U()}return Pw()}
 function Pw(){const a=Po();if(pk()==='^'){nx();const b=U(),r=Math.pow(a,b);log(`${fmt(a)} ^ ${fmt(b)} = ${fmt(r)}`);return r}return a}
 function Po(){let a=At();for(;;){if(pk()==='!'){nx();const r=fact(a);log(`${fmt(a)}! = ${fmt(r)}`);a=r}else if(pk()==='%'){nx();const r=a/100;log(`${fmt(a)}% = ${fmt(r)}`);a=r}else break}return a}
 function At(){const t=nx();if(t==null)throw'Incomplete expression';
  if(t==='('){const v=E();if(pk()===')')nx();return v}
  if(num.test(t))return parseFloat(t);
  if(has(vars,t))return vars[t];
  if(t==='pi')return Math.PI;if(t==='e')return Math.E;
  if(has(F,t)){if(pk()!=='(')throw t+' needs brackets, e.g. '+t+'(30)';nx();const v=E();if(pk()===')')nx();const r=F[t](v);log(`${t}(${fmt(v)}) = ${fmt(r)}`);return r}
  throw'Unexpected "'+t+'"'}
 const v=E();if(i<T.length)throw'Unexpected "'+T[i]+'"';
 if(typeof v!=='number'||!isFinite(v))throw'Math error';
 return{v,tr};
}
const ev=s=>run(s).v;

/* ================= calculator ================= */
let expr='',pos=0,mem=0,hist=[];
try{hist=JSON.parse(localStorage.getItem('h')||'[]')}catch(e){}
function setExpr(t){expr=t;pos=t.length;show()}
function show(){
 const ex=$('#ex');ex.replaceChildren();
 for(let i=0;i<=expr.length;i++){if(i===pos){const c=document.createElement('span');c.className='caret';ex.append(c)}if(i<expr.length){const sp=document.createElement('span');sp.textContent=expr[i];sp.dataset.i=i;ex.append(sp)}}
 let r='0';
 if(expr){try{r=fmt(ev(expr))}catch(e){r=$('#rs').dataset.last||'0'}}
 $('#rs').textContent=r;$('#rs').dataset.last=r;$('#rs').style.fontSize=r.length>13?'30px':'';
}
const put=t=>{expr=expr.slice(0,pos)+t+expr.slice(pos);pos+=t.length;show()};
function equals(){if(!expr)return;try{const r=fmt(ev(expr));hist.unshift({e:expr,r,t:Date.now()});hist=hist.slice(0,100);try{localStorage.setItem('h',JSON.stringify(hist))}catch(e){}setExpr(r);drawHist()}catch(e){$('#rs').textContent='Error'}}
$('#ex').onclick=e=>{const t=e.target.closest('span[data-i]');if(t){const r=t.getBoundingClientRect();pos=+t.dataset.i+(e.clientX>r.left+r.width/2?1:0)}else pos=expr.length;show()};
$('#cleft').onclick=()=>{pos=Math.max(0,pos-1);show()};$('#cright').onclick=()=>{pos=Math.min(expr.length,pos+1);show()};
[['AC','o c'],['⌫','o c'],['%','o'],['÷','o'],['7'],['8'],['9'],['×','o'],['4'],['5'],['6'],['−','o'],['1'],['2'],['3'],['+','o'],['±'],['0'],['.'],['=','e']].forEach(([k,c])=>{const b=document.createElement('button');b.textContent=k;b.className=c||'';b.onclick=()=>key(k);$('#keys').append(b)});
[['( )','('],['e','ℯ'],['10ˣ','10^'],['eˣ','exp('],['1/x','1/('],['x²','^2'],['x³','^3'],['xʸ','^'],['n!','!'],['√','√('],['∛','cbrt('],['log','log('],['sin','sin('],['cos','cos('],['tan','tan('],['ln','ln('],['asin','asin('],['acos','acos('],['atan','atan('],['|x|','abs('],['sinh','sinh('],['cosh','cosh('],['tanh','tanh('],['π','π']].forEach(([l,v])=>{const b=document.createElement('button');b.className='s';b.textContent=l;b.onclick=()=>{if(l==='( )'){const Lx=expr.slice(0,pos),o=(Lx.match(/\(/g)||[]).length,c=(Lx.match(/\)/g)||[]).length;put(o>c&&/[\d)πℯ%!]$/.test(Lx)?')':'(')}else put(v)};$('#sci').append(b)});
function key(k){
 if(k==='AC'){expr='';pos=0;show()}
 else if(k==='⌫'){const n=expr.slice(0,pos).replace(/(sinh|cosh|tanh|sin|cos|tan|asin|acos|atan|log|ln|abs|exp|cbrt|√)\($|.$/,'');expr=n+expr.slice(pos);pos=n.length;show()}
 else if(k==='='){equals()}
 else if(k==='±'){setExpr(expr.startsWith('−(')&&expr.endsWith(')')?expr.slice(2,-1):expr?'−('+expr+')':'')}
 else put(k);
}
const onKey=e=>{if(!$('#p-calc').classList.contains('on')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 const m={'*':'×','/':'÷','-':'−'};if(/^[\d.+()%^!]$/.test(e.key))put(e.key);else if(m[e.key])put(m[e.key]);else if(e.key==='Enter'||e.key==='=')equals();else if(e.key==='Backspace')key('⌫');else if(e.key==='Escape')key('AC');else if(e.key==='ArrowLeft'){pos=Math.max(0,pos-1);show()}else if(e.key==='ArrowRight'){pos=Math.min(expr.length,pos+1);show()}else if(e.key==='Delete'){expr=expr.slice(0,pos)+expr.slice(pos+1);show()}};
addEventListener('keydown',onKey);
$('#bsci').onclick=e=>{e.target.classList.toggle('on');$('#sci').classList.toggle('on')};
$('#bang').onclick=e=>{deg=!deg;e.target.textContent=deg?'DEG':'RAD';show()};
$('#bhist').onclick=e=>{e.target.classList.toggle('on');$('#hist').classList.toggle('on');drawHist()};
const TRASH='<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
function drawHist(){const h=$('#hist');h.replaceChildren();if(!hist.length){h.textContent='No history yet';return}
 hist.forEach(x=>{const d=document.createElement('div'),s=document.createElement('small');s.textContent=x.e+' =';d.append(s,x.r);
  if(x.t){const m=document.createElement('div');m.className='tm';m.textContent=new Date(x.t).toLocaleString(undefined,{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});d.append(m)}
  d.onclick=()=>setExpr(x.r);h.append(d)});
 const c=document.createElement('button');c.className='clr';c.innerHTML=TRASH+'<span>Clear history</span>';c.onclick=()=>{hist=[];try{localStorage.removeItem('h')}catch(e){}drawHist()};h.append(c)}
$$('[data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m;let v=0;try{v=expr?ev(expr):0}catch(e){}
 if(m==='MC')mem=0;else if(m==='MR')put(fmt(mem));else if(m==='M+')mem+=v;else if(m==='M-')mem-=v;else if(m==='MS')mem=v;
 $('[data-m=MR]').textContent=mem?'MR•':'MR';$('#memind').textContent=mem?'M = '+fmt(mem):''});

/* ================= programmer ================= */
let bits=64,base=10,cur=0n,acc=null,pop=null,fresh=true;
const mk=n=>BigInt.asUintN(bits,n),sg=n=>BigInt.asIntN(bits,mk(n));
const pdisp=n=>base===10?sg(n).toString():mk(n).toString(base).toUpperCase();
Object.entries({HEX:16,DEC:10,OCT:8,BIN:2}).forEach(([n,b])=>{const x=document.createElement('button');x.textContent=n;if(b===10)x.className='on';x.onclick=()=>{base=b;$$('#bases button').forEach(y=>y.classList.toggle('on',y===x));$$('#pk .dg').forEach(setDg);fresh=true;pdraw()};$('#bases').append(x)});
$('#ws').onchange=()=>{bits=+$('#ws').value;cur=mk(cur);acc=acc===null?null:mk(acc);buildBits();pdraw()};
function buildBits(){const g=$('#bg');g.replaceChildren();for(let i=bits-1;i>=0;i--){const b=document.createElement('button');b.dataset.i=i;b.onclick=()=>{cur=mk(cur^(1n<<BigInt(i)));fresh=true;pdraw()};g.append(b)}g.style.gridTemplateColumns='repeat('+Math.min(16,bits)+',1fr)'}
function pdraw(){
 const u=mk(cur),s=sg(cur);
 $('#prs').textContent=pdisp(cur);$('#prs').style.fontSize=$('#prs').textContent.length>16?'26px':'44px';
 $('#pex').textContent=acc!==null?pdisp(acc)+' '+pop:'';
 $$('#bg button').forEach(b=>{const on=((u>>BigInt(b.dataset.i))&1n)===1n;b.textContent=on?'1':'0';b.classList.toggle('b1',on)});
 let t=`HEX   ${u.toString(16).toUpperCase()}\nDEC   ${s}\nUDEC  ${u}\nOCT   ${u.toString(8)}\nBIN   ${u.toString(2).padStart(bits,'0').replace(/(.{4})(?=.)/g,'$1 ')}`;
 const by=[];for(let i=0;i<bits/8;i++)by.push(((u>>BigInt(8*i))&255n).toString(16).padStart(2,'0'));
 t+=`\nBYTES ${by.join(' ')} (little-endian)`;
 if(u>=32n&&u<127n)t+=`\nASCII '${String.fromCharCode(Number(u))}'`;
 try{const dv=new DataView(new ArrayBuffer(8));if(bits===32){dv.setUint32(0,Number(u));t+=`\nFLOAT32 ${dv.getFloat32(0)}`}else if(bits===64){dv.setBigUint64(0,u);t+=`\nFLOAT64 ${dv.getFloat64(0)}`}}catch(e){}
 $('#pall').textContent=t;
}
const PK=['AC','⌫','NOT','±','AND','OR','XOR','MOD','<<','>>','ROL','ROR','D','E','F','÷','A','B','C','×','7','8','9','−','4','5','6','+','1','2','3','=','0'];
PK.forEach(k=>{const b=document.createElement('button');b.textContent=k;if(/^[0-9A-F]$/.test(k)){b.className='dg';b.dataset.v=k;setDg(b)}else b.className=(k==='='?'e':'o')+(k.length>1?' s':'')+((k==='AC'||k==='⌫')?' c':'');
 if(k==='0')b.style.gridColumn='span 4';b.onclick=()=>pkey(k);$('#pk').append(b)});
function setDg(b){b.disabled=parseInt(b.dataset.v,16)>=base}
function bop(a,o,b){const n=Number(b%BigInt(bits));switch(o){case'+':return a+b;case'−':return a-b;case'×':return a*b;case'÷':return b?a/b:0n;case'MOD':return b?a%b:0n;case'AND':return a&b;case'OR':return a|b;case'XOR':return a^b;case'<<':return b>=BigInt(bits)?0n:a<<b;case'>>':return b>=BigInt(bits)?0n:a>>b;case'ROL':return(a<<BigInt(n))|(a>>BigInt(bits-n));case'ROR':return(a>>BigInt(n))|(a<<BigInt(bits-n))}return b}
function pkey(k){
 if(/^[0-9A-F]$/.test(k)){if(fresh){cur=0n;fresh=false}cur=mk(cur*BigInt(base)+BigInt(parseInt(k,16)))}
 else if(k==='AC'){cur=0n;acc=null;pop=null;fresh=true}
 else if(k==='⌫'){cur=cur/BigInt(base)}
 else if(k==='NOT'){cur=mk(~cur);fresh=true}
 else if(k==='±'){cur=mk(-cur);fresh=true}
 else if(k==='='){if(pop){cur=mk(bop(acc,pop,cur));acc=null;pop=null;fresh=true}}
 else{if(pop&&!fresh)cur=mk(bop(acc,pop,cur));acc=cur;pop=k;fresh=true}
 pdraw();
}
buildBits();pdraw();

/* ================= converter ================= */
const SNAP={USD:1,EUR:.9201,GBP:.7678,PKR:276.3,INR:90,AED:3.6725,SAR:3.751,JPY:160.6,CNY:6.66,CAD:1.426,AUD:1.508,CHF:.845,AFN:65.1,QAR:3.64,KWD:.307,BHD:.376,TRY:42,BDT:122,MYR:4.2,SGD:1.3};
const SNAPDATE='2 Dec 2026';
const AUTH={USD:['Federal Reserve','https://www.federalreserve.gov/releases/h10/'],EUR:['European Central Bank','https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html'],GBP:['Bank of England','https://www.bankofengland.co.uk/boeapps/database/Rates.asp'],PKR:['State Bank of Pakistan','https://www.sbp.org.pk'],INR:['Reserve Bank of India','https://www.rbi.org.in'],AED:['Central Bank of the UAE','https://www.centralbank.ae'],SAR:['Saudi Central Bank (SAMA)','https://www.sama.gov.sa'],JPY:['Bank of Japan','https://www.boj.or.jp/en/'],CNY:['People’s Bank of China','http://www.pbc.gov.cn/en/'],CAD:['Bank of Canada','https://www.bankofcanada.ca/rates/exchange/'],AUD:['Reserve Bank of Australia','https://www.rba.gov.au/statistics/frequency/exchange-rates.html'],CHF:['Swiss National Bank','https://www.snb.ch'],QAR:['Qatar Central Bank','https://www.qcb.gov.qa'],KWD:['Central Bank of Kuwait','https://www.cbk.gov.kw'],BHD:['Central Bank of Bahrain','https://www.cbb.gov.bh'],BDT:['Bangladesh Bank','https://www.bb.org.bd'],TRY:['Central Bank of Türkiye','https://www.tcmb.gov.tr'],MYR:['Bank Negara Malaysia','https://www.bnm.gov.my'],SGD:['Monetary Authority of Singapore','https://www.mas.gov.sg'],AFN:['Da Afghanistan Bank','https://dab.gov.af']};
const PEG={AED:3.6725,SAR:3.75,QAR:3.64,BHD:.376};   /* official fixed rates per 1 USD set by the central banks */
const SBPSET=['USD','EUR','GBP','AED','SAR','JPY','CNY','CAD','AUD','CHF','PKR'];
let live=null,liveT=0,liveSrc='',custom={},autoUp=true,editing=null,rmsg='';
try{const o=JSON.parse(localStorage.getItem('cur')||'{}');live=o.live||null;liveT=o.liveT||0;liveSrc=o.src||'';custom=o.custom||{};autoUp=o.auto!==false}catch(e){}
const saveCur=()=>{try{localStorage.setItem('cur',JSON.stringify({live,liveT,src:liveSrc,custom,auto:autoUp}))}catch(e){}};
const rate=k=>has(custom,k)?custom[k]:(has(PEG,k)?PEG[k]:(live&&has(live,k)?live[k]:SNAP[k]));
/* ---- official central-bank rates (collected daily on GitHub, see scripts/fetch-official-rates.py) ---- */
const RATES_URL='__RATES_URL__';
let official=null;try{official=JSON.parse(localStorage.getItem('off')||'null')}catch(e){}
const OLD=8*864e5,freshSrc=x=>x&&x.date&&(Date.now()-Date.parse(x.date))<OLD;
function officialPair(a,b){const O=official&&official.sources;if(!O)return null;const inv=c=>a===c||b===c;
 if(inv('PKR')&&freshSrc(O.SBP)){const m=O.SBP.pkrPer,pa=a==='PKR'?1:m[a],pb=b==='PKR'?1:m[b];if(pa&&pb)return{r:pa/pb,src:O.SBP}}
 if(inv('EUR')&&freshSrc(O.ECB)){const m=O.ECB.per,ea=a==='EUR'?1:m[a],eb=b==='EUR'?1:m[b];if(ea&&eb)return{r:eb/ea,src:O.ECB}}
 if(inv('CAD')&&freshSrc(O.BOC)){const m=O.BOC.cadPer,ca=a==='CAD'?1:m[a],cb=b==='CAD'?1:m[b];if(ca&&cb)return{r:ca/cb,src:O.BOC}}
 return null}
function pairRate(a,b){const fx=k=>k==='USD'||has(PEG,k);
 if(has(custom,a)||has(custom,b))return{r:rate(b)/rate(a),src:{kind:'custom'}};
 if(a!==b&&fx(a)&&fx(b))return{r:rate(b)/rate(a),src:{kind:'peg'}};
 const o=officialPair(a,b);if(o)return{r:o.r,src:{kind:'official',name:o.src.name,url:o.src.url,date:o.src.date}};
 return{r:rate(b)/rate(a),src:{kind:'market'}}}
async function fetchOfficial(){if(!/^https?:/.test(RATES_URL))return false;
 try{const r=await fetch(RATES_URL,{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();if(!j||!j.sources)throw 0;j.fetched=Date.now();official=j;try{localStorage.setItem('off',JSON.stringify(j))}catch(e){}
  if(typeof conv==='function')conv();if(typeof srcNote==='function')srcNote();return true}catch(e){return false}}
const dt=t=>new Date(t).toLocaleString(undefined,{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const SRCURL={'Currency API':'https://github.com/fawazahmed0/exchange-api','ExchangeRate-API':'https://www.exchangerate-api.com'};
function srcNote(){const el=$('#cnote');if(!el)return;el.replaceChildren();if($('#cat').value!=='Currency')return;
 const f=$('#cf').value,t=$('#ct').value,T=x=>document.createTextNode(x),mk=(h,x)=>{const a=document.createElement('a');a.href=h;a.target='_blank';a.rel='noopener';a.textContent=x;return a};
 const pr=pairRate(f,t),s0=pr.src,l1=document.createElement('div'),pk=f==='PKR'||t==='PKR';
 const fd=d=>{const x=new Date(d);return isNaN(x)?d:x.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
 if(s0.kind==='official')l1.append(T('Official rate from '),mk(s0.url,s0.name),T(', dated '+fd(s0.date)+'.'));
 else if(s0.kind==='peg')l1.append(T('Official fixed rate set by the central bank; it does not move with the market.'));
 else if(s0.kind==='custom')l1.append(T('Your edited rate is being used. Use Reset in the rates list to go back.'));
 else if(liveT)l1.append(T('No official feed for this pair yet, so market data is shown (updated '+dt(liveT)+'). Data: '),mk(SRCURL[liveSrc]||'https://www.exchangerate-api.com',liveSrc==='ExchangeRate-API'?'Rates By Exchange Rate API':'Currency API (fawazahmed0)'),T('.'));
 else l1.append(T(pk&&[f,t].every(k=>SBPSET.indexOf(k)>=0)?'Offline estimate based on rates published by the State Bank of Pakistan ('+SNAPDATE+'). Connect to the internet for live rates.':'Offline built-in estimate, approximate ('+SNAPDATE+'). Connect to the internet for live rates.'));
 el.append(l1);
 if(s0.kind==='market'||s0.kind==='custom'){const l2=document.createElement('div');l2.append(T('Official central banks (for reference): '));
  [f,t].filter((k,i,ar)=>ar.indexOf(k)===i).forEach((k,i)=>{if(i)l2.append(T(' · '));const x=AUTH[k];if(x)l2.append(mk(x[1],x[0]+' ('+k+')'));else l2.append(T(k))});el.append(l2)}
 const pg=[f,t].filter((k,i,ar)=>ar.indexOf(k)===i&&has(PEG,k));
 if(pg.length){const l3=document.createElement('div');l3.append(T(pg.map(k=>k+' is fixed at '+PEG[k]+' per US dollar by its central bank, so that rate does not move.').join(' ')));el.append(l3)}}
const srcLabel=()=>liveT?'Live market rates, updated '+dt(liveT)+(liveSrc?' ('+liveSrc+')':''):'Offline estimate ('+SNAPDATE+'). Connect to the internet for live rates';
const RSRC=[['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json','Currency API'],['https://latest.currency-api.pages.dev/v1/currencies/usd.json','Currency API'],['https://open.er-api.com/v6/latest/USD','ExchangeRate-API']];
async function fetchLive(manual){
 rmsg=manual?'Updating…':'';drawRates();
 for(const [u,name] of RSRC){
  try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),8000);
   const r=await fetch(u,{signal:c.signal,cache:'no-store'});clearTimeout(tm);const j=await r.json();
   const src=j.usd||j.rates;if(!src||(j.result&&j.result!=='success'))throw 0;
   const n={};Object.keys(SNAP).forEach(k=>{const v=src[k.toLowerCase()]!=null?src[k.toLowerCase()]:src[k];if(typeof v==='number'&&v>0)n[k]=v});if(!n.PKR&&!n.EUR)throw 0;n.USD=1;
   live=Object.assign({},live||{},n);liveT=Date.now();liveSrc=name;saveCur();rmsg='';drawRates();conv();return true}catch(e){}}
 rmsg=navigator.onLine===false?'You are offline. Using saved rates; you can edit any rate with the pencil.':'Could not reach the rates service from here (offline or blocked). Using saved rates; you can edit any rate with the pencil.';drawRates();return false}
const U={
 'Currency':null,
 'Length':{m:1,km:1000,cm:.01,mm:.001,'µm':1e-6,nm:1e-9,mile:1609.344,yard:.9144,ft:.3048,inch:.0254,'nautical mile':1852},
 'Weight / Mass':{kg:1,g:.001,mg:1e-6,'µg':1e-9,tonne:1000,lb:.45359237,oz:.028349523,stone:6.35029318,carat:.0002,tola:.0116638,maund:37.3242,seer:.933105},
 'Temperature':{'°C':1,'°F':[f=>(f-32)*5/9,c=>c*9/5+32],K:[k=>k-273.15,c=>c+273.15],'°R':[r=>(r-491.67)*5/9,c=>c*9/5+491.67]},
 'Area':{'m²':1,'km²':1e6,'cm²':1e-4,'ft²':.09290304,'yd²':.83612736,'in²':.00064516,acre:4046.8564,hectare:1e4,marla:25.2929,kanal:505.857},
 'Volume':{L:1,mL:.001,'m³':1000,'cm³':.001,'US gal':3.785411784,'UK gal':4.54609,quart:.946353,pint:.473176,cup:.2365882,'fl oz':.0295735,tbsp:.0147868,tsp:.00492892},
 'Speed':{'m/s':1,'km/h':5/18,mph:.44704,knot:1852/3600,'ft/s':.3048,Mach:340.29},
 'Time':{s:1,ms:.001,min:60,hour:3600,day:86400,week:604800,month:2629800,year:31557600},
 'Data':{bit:.125,B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776,PB:1125899906842624},
 'Pressure':{Pa:1,kPa:1000,bar:1e5,atm:101325,psi:6894.757,mmHg:133.322,torr:133.322},
 'Energy':{J:1,kJ:1000,cal:4.184,kcal:4184,Wh:3600,kWh:3.6e6,BTU:1055.056,eV:1.602e-19},
 'Power':{W:1,kW:1000,MW:1e6,hp:745.7,'BTU/h':.29307},
 'Angle':{deg:1,rad:180/Math.PI,grad:.9,turn:360,arcmin:1/60,arcsec:1/3600},
 'Fuel economy':{'km/L':1,'mpg (US)':.425144,'mpg (UK)':.354006,'L/100km':[x=>100/x,b=>100/b]},
 'Frequency':{Hz:1,kHz:1e3,MHz:1e6,GHz:1e9,rpm:1/60},
 'Force':{N:1,kN:1000,lbf:4.44822,kgf:9.80665,dyne:1e-5}
};
const CN={USD:'US Dollar',EUR:'Euro',GBP:'British Pound',PKR:'Pakistani Rupee',INR:'Indian Rupee',AED:'UAE Dirham',SAR:'Saudi Riyal',JPY:'Japanese Yen',CNY:'Chinese Yuan',CAD:'Canadian Dollar',AUD:'Australian Dollar',CHF:'Swiss Franc',AFN:'Afghan Afghani',QAR:'Qatari Riyal',KWD:'Kuwaiti Dinar',BHD:'Bahraini Dinar',TRY:'Turkish Lira',BDT:'Bangladeshi Taka',MYR:'Malaysian Ringgit',SGD:'Singapore Dollar'};
$('#cat').innerHTML=Object.keys(U).map(k=>`<option>${k}</option>`).join('');
function units(){const c=$('#cat').value;return c==='Currency'?Object.keys(SNAP):Object.keys(U[c])}
function fillU(){const u=units(),cur=$('#cat').value==='Currency';for(const id of['#cf','#ct'])$(id).innerHTML=u.map(k=>`<option value="${k}">${cur?k+' — '+(CN[k]||''):k}</option>`).join('');
 if(cur){$('#cf').value='USD';$('#ct').value='PKR'}else $('#ct').selectedIndex=Math.min(1,u.length-1);
 $('#rates').style.display=cur?'block':'none';srcNote();conv()}
function cvt(c,v,f,t){if(c==='Currency')return v*pairRate(f,t).r;const T=U[c],a=T[f],b=T[t],base=Array.isArray(a)?a[0](v):v*a;return Array.isArray(b)?b[1](base):base/b}
const cfm=(c,x)=>c==='Currency'?String(Math.round(x*1e4)/1e4):String(parseFloat(x.toPrecision(10)));
function conv(){const c=$('#cat').value,v=parseFloat($('#cv').value),f=$('#cf').value,t=$('#ct').value;if(isNaN(v)){$('#cr').value='';if(typeof srcNote==='function')srcNote();return}
 $('#cr').value=cfm(c,cvt(c,v,f,t));if(typeof fillRateWidgets==='function')fillRateWidgets();if(typeof srcNote==='function')srcNote()}
function convRev(){const c=$('#cat').value,r=parseFloat($('#cr').value),f=$('#cf').value,t=$('#ct').value;if(isNaN(r)){$('#cv').value='';return}$('#cv').value=cfm(c,cvt(c,r,t,f))}
$('#cat').onchange=fillU;['#cv','#cf','#ct'].forEach(i=>$(i).oninput=conv);$('#cr').oninput=convRev;
$('#ccopy').onclick=()=>copyText($('#cv').value+' '+$('#cf').value+' = '+$('#cr').value+' '+$('#ct').value,$('#ccopy'));
$('#swap').onclick=()=>{const a=$('#cf').value;$('#cf').value=$('#ct').value;$('#ct').value=a;conv()};
const SV=p=>'<svg class="i" viewBox="0 0 24 24">'+p+'</svg>';
const IPEN=SV('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4"/>'),IOK=SV('<path d="M5 12l5 5L20 7"/>'),IX=SV('<path d="M6 6l12 12M18 6L6 18"/>'),IRS=SV('<path d="M4 4v6h6M4.5 15a8 8 0 1 0 2-8L4 10"/>');
function drawRates(){
 srcNote();
 $('#rstat').textContent=(rmsg||srcLabel())+(Object.keys(custom).length?' • Your edits are kept until you reset them.':'');
 $('#rhint').textContent='Reset brings back '+(liveT?'the rates from your last online update ('+dt(liveT)+').':'the built-in rates ('+SNAPDATE+').');$('#rauto').checked=autoUp;$('#rnow').style.display=autoUp?'none':'';const g=$('#rgrid');g.replaceChildren();
 Object.keys(SNAP).forEach(k=>{const w=document.createElement('div');w.className='rr';
  const b=document.createElement('b');b.textContent=k;const nm=document.createElement('span');nm.className='nm';nm.textContent=CN[k]||'';w.append(b,nm);
  if(editing===k){const i=document.createElement('input');i.type='number';i.inputMode='decimal';i.value=rate(k);const ok=document.createElement('button'),no=document.createElement('button');ok.className=no.className='ib';ok.innerHTML=IOK;no.innerHTML=IX;ok.setAttribute('aria-label','Save');no.setAttribute('aria-label','Cancel');
   ok.onclick=()=>{const n=parseFloat(i.value);if(n>0){custom[k]=n;saveCur()}editing=null;drawRates();conv();srcNote()};no.onclick=()=>{editing=null;drawRates()};w.append(i,ok,no);setTimeout(()=>i.focus(),0)}
  else{if(has(custom,k)){const t=document.createElement('span');t.className='edtag';t.textContent='edited';w.append(t)}
   const v=document.createElement('span');v.className='val';v.textContent=String(parseFloat(rate(k).toPrecision(7)));w.append(v);
   if(k!=='USD'){const pb=document.createElement('button');pb.className='ib';pb.innerHTML=IPEN;pb.setAttribute('aria-label','Edit '+k+' rate');pb.onclick=()=>{editing=k;drawRates()};w.append(pb);
    if(has(custom,k)){const rb=document.createElement('button');rb.className='ib';rb.innerHTML=IRS;rb.setAttribute('aria-label','Reset '+k);rb.onclick=()=>{delete custom[k];saveCur();drawRates();conv()};w.append(rb)}}}
  g.append(w)})}
$('#rauto').onchange=()=>{autoUp=$('#rauto').checked;saveCur();drawRates();if(autoUp)fetchLive(false)};
$('#rnow').onclick=()=>{fetchLive(true);fetchOfficial()};
$('#rreset').onclick=()=>{custom={};editing=null;saveCur();drawRates();conv()};
const STALE=30*60*1000,refreshRates=()=>{if(!autoUp||navigator.onLine===false)return;if(Date.now()-liveT>STALE)fetchLive(false);if(!official||Date.now()-(official.fetched||0)>STALE)fetchOfficial()};
addEventListener('online',()=>{if(autoUp)fetchLive(false)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRates()});
setInterval(refreshRates,5*60*1000);
drawRates();
fillU();
refreshRates();

/* ================= tools ================= */
const g=id=>parseFloat($('#'+id).value),tx=(id,s)=>$('#'+id).textContent=s;
function on(ids,fn){ids.split(' ').forEach(i=>$('#'+i).addEventListener('input',fn));fn()}
const iso=d=>d.toISOString().slice(0,10);
$('#d1').value=$('#d2').value=$('#a1').value=iso(new Date());
function ymd(a,b){let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(m<0){y--;m+=12}return`${y} years, ${m} months, ${d} days`}
on('d1 d2',()=>{let a=new Date($('#d1').value),b=new Date($('#d2').value);if(isNaN(a)||isNaN(b))return tx('dr','');const n=Math.round((b-a)/864e5);if(b<a)[a,b]=[b,a];tx('dr',`${Math.abs(n)} days\n${(Math.abs(n)/7).toFixed(2)} weeks\n${ymd(a,b)}`)});
on('a1 a2',()=>{const a=new Date($('#a1').value),n=g('a2');if(isNaN(a)||isNaN(n))return tx('ar','');const d=new Date(a.getTime()+n*864e5);tx('ar',d.toDateString())});
on('ag',()=>{const a=new Date($('#ag').value);if(isNaN(a))return tx('agr','Pick a birth date');const t=new Date();tx('agr',`${ymd(a,t)}\n${Math.floor((t-a)/864e5)} days lived`)});
on('pa pb',()=>{const a=g('pa'),b=g('pb');if(isNaN(a)||isNaN(b))return tx('pr','');tx('pr',`${fmt(a)}% of ${fmt(b)} = ${fmt(a*b/100)}\n${fmt(a)} is ${fmt(a/b*100)}% of ${fmt(b)}\nChange from ${fmt(a)} to ${fmt(b)} = ${fmt((b-a)/a*100)}%`)});
on('xp xd xt',()=>{const p=g('xp'),d=g('xd')||0,t=g('xt')||0;if(isNaN(p))return tx('xr','');const s=p*(1-d/100),f=s*(1+t/100);tx('xr',`After discount: ${fmt(s)} (saved ${fmt(p-s)})\nTax: ${fmt(s*t/100)}\nFinal price: ${fmt(f)}`)});
on('lp lr ly',()=>{const P=g('lp'),r=g('lr')/1200,n=g('ly')*12;if(!(P>0)||!(n>0)||isNaN(r))return tx('lres','');const m=r?P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1):P/n;tx('lres',`Monthly EMI: ${m.toFixed(2)}\nTotal payment: ${(m*n).toFixed(2)}\nTotal interest: ${(m*n-P).toFixed(2)}`)});
on('bh bw',()=>{const h=g('bh')/100,w=g('bw');if(!(h>0)||!(w>0))return tx('bres','');const b=w/h/h;tx('bres',`BMI ${b.toFixed(1)} — ${b<18.5?'Underweight':b<25?'Normal':b<30?'Overweight':'Obese'}\nHealthy weight range: ${(18.5*h*h).toFixed(1)}–${(24.9*h*h).toFixed(1)} kg`)});
on('tb tp tn',()=>{const b=g('tb'),t=g('tp')||0,n=g('tn')||1;if(isNaN(b))return tx('tres','');const T=b*t/100;tx('tres',`Tip: ${T.toFixed(2)}\nTotal: ${(b+T).toFixed(2)}\nPer person: ${((b+T)/n).toFixed(2)}`)});

/* ================= offline solver ================= */
function stats(n,k){const s=n.reduce((a,b)=>a+b,0),p=n.reduce((a,b)=>a*b,1),mn=Math.min(...n),mx=Math.max(...n);
 const a={sum:s,total:s,average:s/n.length,mean:s/n.length,product:p,minimum:mn,min:mn,maximum:mx,max:mx}[k];
 return{answer:k==='all'?'Sum = '+fmt(s):fmt(a),steps:[`Numbers: ${n.map(fmt).join(', ')} (count ${n.length})`,`Sum = ${fmt(s)}`,`Average = ${fmt(s/n.length)}`,`Product = ${fmt(p)}`,`Min = ${fmt(mn)}, Max = ${fmt(mx)}`]}}
function solveEq(s,v){
 const [L,R]=s.split('=');if(!R||!R.trim())throw'Missing right-hand side';
 const f=x=>run(L,null,{[v]:x}).v-run(R,null,{[v]:x}).v;
 let poly=false,a,b,c;
 try{c=f(0);const p=f(1),q=f(-1);a=(p+q)/2-c;b=(p-q)/2;poly=[2,3,-3,5].every(x=>{const y=f(x);return Math.abs(y-(a*x*x+b*x+c))<1e-7*Math.max(1,Math.abs(y))})}catch(e){}
 if(poly){
  if(Math.abs(a)<1e-9){
   if(Math.abs(b)<1e-9)return{answer:Math.abs(c)<1e-9?'True for every value':'No solution',steps:[]};
   const r=-c/b;return{answer:`${v} = ${fmt(r)}`,steps:[`Move everything to one side: ${fmt(b)}${v} ${c<0?'−':'+'} ${fmt(Math.abs(c))} = 0`,`${fmt(b)}${v} = ${fmt(-c)}`,`${v} = ${fmt(-c)} ÷ ${fmt(b)} = ${fmt(r)}`]}}
  const D=b*b-4*a*c,st=[`Standard form: ${fmt(a)}${v}² ${b<0?'−':'+'} ${fmt(Math.abs(b))}${v} ${c<0?'−':'+'} ${fmt(Math.abs(c))} = 0`,`Discriminant D = b² − 4ac = ${fmt(D)}`];
  if(D>=0){const r1=(-b+Math.sqrt(D))/(2*a),r2=(-b-Math.sqrt(D))/(2*a);st.push(`${v} = (−b ± √D) ÷ 2a`,`${v}₁ = ${fmt(r1)}`,`${v}₂ = ${fmt(r2)}`);
   return{answer:D===0?`${v} = ${fmt(r1)}`:`${v} = ${fmt(r1)} or ${fmt(r2)}`,steps:st}}
  const re=-b/(2*a),im=Math.sqrt(-D)/(2*Math.abs(a));st.push('D < 0, so there are no real roots; the roots are complex.');
  return{answer:`${v} = ${fmt(re)} ± ${fmt(im)}i`,steps:st}}
 const roots=[];let py=null,px=null;
 for(let x=-1000;x<=1000;x+=.25){let y;try{y=f(x)}catch(e){py=null;continue}if(!isFinite(y)){py=null;continue}
  if(y===0)roots.push(x);else if(py!==null&&py*y<0){let lo=px,hi=x,fl=py;for(let k=0;k<70;k++){const m=(lo+hi)/2,fm=f(m);if(fl*fm<=0)hi=m;else{lo=m;fl=fm}}roots.push((lo+hi)/2)}
  py=y;px=x}
 const u=roots.filter((r,i)=>roots.findIndex(q=>Math.abs(q-r)<1e-5)===i).slice(0,6);
 if(!u.length)return{answer:'No real solution found in −1000…1000',steps:[]};
 return{answer:u.map(r=>`${v} ≈ ${fmt(r)}`).join(', '),steps:['Solved numerically (not a simple polynomial).']}}
function solveSys(parts){
 const q=parts.map(p=>{const [L,R]=p.split('=');const f=(x,y)=>run(L,null,{x,y}).v-run(R,null,{x,y}).v,c=f(0,0),a=f(1,0)-c,b=f(0,1)-c;
  if(Math.abs(f(2,3)-(2*a+3*b+c))>1e-7*Math.max(1,Math.abs(c)))throw'Only linear equations in x and y are supported';return{a,b,k:-c}});
 const [p,r]=q,D=p.a*r.b-r.a*p.b;if(Math.abs(D)<1e-12)throw'No unique solution (the lines are parallel or the same)';
 const x=(p.k*r.b-r.k*p.b)/D,y=(p.a*r.k-r.a*p.k)/D,t=e=>`${fmt(e.a)}x ${e.b<0?'−':'+'} ${fmt(Math.abs(e.b))}y = ${fmt(e.k)}`;
 return{answer:`x = ${fmt(x)}, y = ${fmt(y)}`,steps:[`Eq 1: ${t(p)}`,`Eq 2: ${t(r)}`,`Determinant D = ${fmt(D)}`,`x = (${fmt(p.k)}·${fmt(r.b)} − ${fmt(r.k)}·${fmt(p.b)}) ÷ D = ${fmt(x)}`,`y = (${fmt(p.a)}·${fmt(r.k)} − ${fmt(r.a)}·${fmt(p.k)}) ÷ D = ${fmt(y)}`]}}
function solveLine(raw){
 let s=raw.toLowerCase().replace(/\?/g,'').replace(/\s+/g,' ').trim(),m;const N='(-?\\d*\\.?\\d+)';
 if(m=s.match(new RegExp(N+'\\s*(?:%|percent)\\s*of\\s*'+N))){const a=+m[1],b=+m[2],r=a*b/100;return{answer:fmt(r),steps:[`${fmt(a)}% = ${fmt(a)} ÷ 100`,`${fmt(a)} ÷ 100 × ${fmt(b)} = ${fmt(r)}`]}}
 if(m=s.match(/\b(sum|total|average|mean|product|minimum|maximum|min|max)\b(?: of)?\s+(.+)$/)){const n=(m[2].match(/-?\d*\.?\d+/g)||[]).map(Number);if(n.length>1)return stats(n,m[1])}
 if(/^-?\d*\.?\d+([\s,]+-?\d*\.?\d+)+$/.test(s))return stats(s.match(/-?\d*\.?\d+/g).map(Number),'all');
 s=s.replace(/^(?:what is|what's|calculate|compute|find|solve|evaluate|simplify|the value of|value of)\s+/,'')
  .replace(/square root of\s*(\d*\.?\d+)/g,'sqrt($1)').replace(/cube root of\s*(\d*\.?\d+)/g,'cbrt($1)')
  .replace(/(\d*\.?\d+)\s*squared/g,'$1^2').replace(/(\d*\.?\d+)\s*cubed/g,'$1^3')
  .replace(/to the power of|raised to the power of|raised to/g,'^').replace(/multiplied by|\btimes\b/g,'*').replace(/divided by/g,'/').replace(/\bplus\b/g,'+').replace(/\bminus\b/g,'-')
  .replace(/\s*=\s*$/,'').trim();
 if(!s)throw'Nothing to solve';
 s=s.replace(/(?<=\d)\s*x\s*(?=\d)/g,'*');
 if(s.includes('=')){
  const pp=s.split(/[;,]|\band\b/).map(x=>x.trim()).filter(Boolean);if(pp.length===2&&pp.every(x=>x.includes('=')))return solveSys(pp);
  const vs=[...new Set((s.match(/[a-z]+/g)||[]).filter(t=>!has(F,t)&&t!=='pi'&&t!=='e'))];
  if(vs.length===1&&vs[0].length===1)return solveEq(s,vs[0]);
  if(vs.length===0){const P=s.split('=').map(x=>x.trim());if(P.some(x=>!x))throw'Incomplete equation';
   const tL=[],tR=[],v=P.map((p,i)=>run(p,i===0?tL:i===1?tR:[]).v),close=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
   const plain=x=>/^[-+]?\d*\.?\d+$/.test(x);
   if(v.every(x=>close(x,v[0])))return{answer:'True ✓',steps:[...tL,`Left side = ${fmt(v[0])}`,`Right side = ${fmt(v[v.length-1])}`,'Both sides are equal.']};
   if(P.length===2&&plain(P[1]))return{answer:`False ✗ — correct answer: ${fmt(v[0])}`,bad:true,steps:[...tL,`Given answer: ${fmt(v[1])}`,`Correct answer: ${fmt(v[0])}`]};
   if(P.length===2&&plain(P[0]))return{answer:`False ✗ — correct answer: ${fmt(v[1])}`,bad:true,steps:[...tR,`Given answer: ${fmt(v[0])}`,`Correct answer: ${fmt(v[1])}`]};
   return{answer:'False ✗',bad:true,steps:[...tL,`Left side = ${fmt(v[0])}`,`Right side = ${fmt(v[v.length-1])}`,'The two sides are not equal.']}}
  throw'Only one unknown letter (or x and y for two equations) is supported'}
 s=s.replace(/(?<=[\d)])\s*x\s*(?=[\d(])/g,'*');
 const r=run(s);return{answer:fmt(r.v),steps:r.tr.length?r.tr:null,expr:s};
}
function copyText(t,btn){
 const done=()=>{if(!btn)return;const o=btn.dataset.o||btn.textContent;btn.dataset.o=o;btn.textContent='Copied ✓';btn.classList.add('ok');setTimeout(()=>{btn.textContent=o;btn.classList.remove('ok')},1400)};
 const fb=()=>{const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0;top:0;left:0';root.body.append(x);x.focus();x.select();try{root.execCommand('copy');done()}catch(e){}x.remove()};
 try{navigator.clipboard.writeText(t).then(done,fb)}catch(e){fb()}}
function fullText(inp,r){return 'Question: '+inp+'\nAnswer: '+r.answer+((r.steps&&r.steps.length)?'\nSteps:\n'+r.steps.map((x,i)=>(i+1)+'. '+x).join('\n'):'')}
function card(inp,r){const c=document.createElement('div');c.className='card';
 const a=document.createElement('div');a.className='mono';a.textContent=inp;
 const b=document.createElement('div');b.className='big'+(r.bad?' bad':'');b.textContent=r.answer;c.append(a,b);
 if(r.steps&&r.steps.length){const ol=document.createElement('ol');r.steps.forEach(x=>{const li=document.createElement('li');li.textContent=x;ol.append(li)});c.append(ol)}
 if(r.expr){const t=document.createElement('button');t.className='btn alt';t.textContent='Open in calculator';t.onclick=()=>{const v=r.expr.replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−');if(PAGE==='calc')setExpr(v);else{try{sessionStorage.setItem('pc_expr',v)}catch(e){}location.href='index.html'}};c.append(t)}
 const cp=document.createElement('button');cp.className='cpy';cp.textContent='Copy solution';cp.onclick=()=>copyText(fullText(inp,r),cp);c.append(cp);
 $('#out').append(c)}
function solveText(text){
 $('#out').replaceChildren();const L=text.split('\n').map(x=>x.trim()).filter(Boolean);
 if(!L.length){$('#st').textContent='Type or scan a question first.';return}
 const res=[];
 L.forEach(l=>{let r;try{r=solveLine(l)}catch(e){r={answer:'Could not solve',steps:[String(e&&e.message||e),'Offline mode covers arithmetic, equations and simple worded math. Simplify, factor, calculus and long word problems need Smart AI mode, or fix any misread characters above.']}}card(l,r);res.push(fullText(l,r))});
 if(res.length>1){const b=document.createElement('button');b.className='btn';b.textContent='Copy all '+res.length+' solutions';b.onclick=()=>copyText(res.map((t,i)=>'#'+(i+1)+'\n'+t).join('\n\n'),b);$('#out').append(b)}}
$('#solve').onclick=()=>solveText($('#ta').value);
$('#dcopy').onclick=()=>{let r=$('#rs').textContent;copyText(expr?(expr+' = '+r):r,$('#dcopy'))};

/* ================= offline OCR (template matching, no network) ================= */
const GW=8,GH=12,GN=96,CHARS='0123456789+-=()/.x×÷%!√?y^';let TPL=null;
function fvec(on,W,x0,y0,x1,y1){const w=x1-x0+1,h=y1-y0+1,v=new Float32Array(GN),n=new Float32Array(GN);
 for(let y=y0;y<=y1;y++){const gy=Math.min(GH-1,((y-y0)*GH/h)|0);for(let x=x0;x<=x1;x++){const gx=Math.min(GW-1,((x-x0)*GW/w)|0),k=gy*GW+gx;n[k]++;if(on(y*W+x))v[k]++}}
 for(let k=0;k<GN;k++)v[k]=n[k]?v[k]/n[k]:0;return v}
function buildTpl(){
 TPL=[];const fonts=['Arial, Helvetica, sans-serif','bold Arial, Helvetica, sans-serif','Georgia, serif','"Courier New", monospace','Verdana, sans-serif','"Times New Roman", serif','"DejaVu Sans", Roboto, sans-serif'];
 for(const fo of fonts){
  const gl=ch=>{const c=document.createElement('canvas');c.width=c.height=170;const t=c.getContext('2d',{willReadFrequently:true});t.fillStyle='#fff';t.fillRect(0,0,170,170);t.fillStyle='#000';t.font=(/^bold/.test(fo)?'':'')+'90px '+fo.replace(/^bold /,'');if(/^bold/.test(fo))t.font='bold 90px '+fo.replace(/^bold /,'');t.textBaseline='alphabetic';t.fillText(ch,30,120);
   const d=t.getImageData(0,0,170,170).data,B=new Uint8Array(170*170);let x0=170,y0=170,x1=0,y1=0;
   for(let p=0;p<B.length;p++)if(d[4*p]<140){B[p]=1;const x=p%170,y=(p/170)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
   return x1<x0?null:{B,x0,y0,x1,y1}};
  const z=gl('0');if(!z)continue;const Hr=z.y1-z.y0+1,cy0=(z.y0+z.y1)/2;
  for(const ch of CHARS){const o=gl(ch);if(!o)continue;const w=o.x1-o.x0+1,h=o.y1-o.y0+1;
   TPL.push({ch:ch==='×'?'×':ch,v:fvec(p=>o.B[p],170,o.x0,o.y0,o.x1,o.y1),asp:w/h,ratio:h/Hr,off:((o.y0+o.y1)/2-cy0)/Hr})}}
}
function dist(a,b,shapeOnly){let s=0;for(let i=0;i<GN;i++){const d=a.v[i]-b.v[i];s+=d*d}s=s/GN*4;const l=Math.log(a.asp/b.asp);s+=l*l*.6;if(!shapeOnly)s+=(a.ratio-b.ratio)**2*1.2+(a.off-b.off)**2*2.5;return s}
function ocrOne(img){
 if(!TPL)buildTpl();
 const M=1400,sc=Math.min(1,M/Math.max(img.width,img.height)),W=Math.round(img.width*sc),Hh=Math.round(img.height*sc),N=W*Hh;
 const cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0,W,Hh);
 const d=cx.getImageData(0,0,W,Hh).data,gr=new Float32Array(N);let sum=0;
 for(let i=0;i<N;i++){gr[i]=.299*d[4*i]+.587*d[4*i+1]+.114*d[4*i+2];sum+=gr[i]}
 if(sum/N<100)for(let i=0;i<N;i++)gr[i]=255-gr[i];
 const I=new Float64Array((W+1)*(Hh+1));
 for(let y=0;y<Hh;y++){let r=0;for(let x=0;x<W;x++){r+=gr[y*W+x];I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+r}}
 const hw=Math.max(8,Math.round(Math.min(W,Hh)/12)),B=new Uint8Array(N);
 for(let y=0;y<Hh;y++){const y0=Math.max(0,y-hw),y1=Math.min(Hh,y+hw+1);for(let x=0;x<W;x++){const x0=Math.max(0,x-hw),x1=Math.min(W,x+hw+1),a=(x1-x0)*(y1-y0),s=I[y1*(W+1)+x1]-I[y0*(W+1)+x1]-I[y1*(W+1)+x0]+I[y0*(W+1)+x0];B[y*W+x]=gr[y*W+x]<.85*s/a-4?1:0}}
 const Lb=new Int32Array(N),st=new Int32Array(N);let comps=[];
 for(let p=0;p<N;p++){if(!B[p]||Lb[p])continue;const id=comps.length+1;let sp=0,a=0,x0=W,y0=Hh,x1=0,y1=0;st[sp++]=p;Lb[p]=id;
  while(sp){const q=st[--sp],qx=q%W,qy=(q-qx)/W;a++;if(qx<x0)x0=qx;if(qx>x1)x1=qx;if(qy<y0)y0=qy;if(qy>y1)y1=qy;
   for(let dy=-1;dy<=1;dy++){const ny=qy+dy;if(ny<0||ny>=Hh)continue;for(let dx=-1;dx<=1;dx++){const nx2=qx+dx;if(nx2<0||nx2>=W)continue;const r=ny*W+nx2;if(B[r]&&!Lb[r]){Lb[r]=id;st[sp++]=r}}}}
  comps.push({id,x0,y0,x1,y1,area:a,w:x1-x0+1,h:y1-y0+1})}
 comps=comps.filter(c=>c.area>=10);if(!comps.length)return{text:'',score:9,n:0};
 const hs=comps.filter(c=>c.area>=30).map(c=>c.h).sort((a,b)=>a-b);if(!hs.length)return{text:'',score:9,n:0};
 const H=hs[Math.floor(hs.length*.7)];
 comps=comps.filter(c=>c.h<H*3.5&&c.w<W*.8&&c.area>=H*H*.004).slice(0,700);if(!comps.length)return{text:'',score:9,n:0};
 const par=comps.map((_,i)=>i),fd=i=>par[i]===i?i:(par[i]=fd(par[i]));
 for(let i=0;i<comps.length;i++)for(let j=0;j<comps.length;j++){if(i===j)continue;const a=comps[i],b=comps[j];if(a.h>=.5*H)continue;
  const ov=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)+1,mw=Math.min(a.w,b.w),gap=Math.max(a.y0,b.y0)-Math.min(a.y1,b.y1);
  if(ov>=.5*mw&&gap<.5*H&&b.h<1.6*H)par[fd(i)]=fd(j)}
 const grp={};comps.forEach((c,i)=>{const k=fd(i);(grp[k]=grp[k]||{ids:new Set(),x0:1e9,y0:1e9,x1:0,y1:0}),G=grp[k];G.ids.add(c.id);G.x0=Math.min(G.x0,c.x0);G.y0=Math.min(G.y0,c.y0);G.x1=Math.max(G.x1,c.x1);G.y1=Math.max(G.y1,c.y1)});
 var G;const gl=Object.values(grp).map(g=>({...g,w:g.x1-g.x0+1,h:g.y1-g.y0+1,cy:(g.y0+g.y1)/2,cx:(g.x0+g.x1)/2}));
 gl.sort((a,b)=>a.cy-b.cy);const lines=[];
 for(const g of gl){const L=lines.find(l=>Math.abs(l.cy-g.cy)<.6*H);if(L){L.g.push(g);L.cy=L.g.reduce((s,x)=>s+x.cy,0)/L.g.length}else lines.push({cy:g.cy,g:[g]})}
 lines.sort((a,b)=>a.cy-b.cy);const out=[];let sumD=0,cnt=0,unk=0;
 for(const L of lines){
  L.g.sort((a,b)=>a.cx-b.cx);
  const tall=L.g.filter(g=>g.h>=.7*H),ref=tall.length?tall:L.g;
  const Hl=ref.map(g=>g.h).sort((a,b)=>a-b)[ref.length>>1],bot=ref.map(g=>g.y1).sort((a,b)=>a-b)[ref.length>>1],cyR=bot-Hl/2;
  let s='',sup=false,prev=null;
  for(const g of L.g){
   if(prev){const gap=g.x0-prev.x1;if(gap>2.4*Hl){if(sup){s+=')';sup=false}s+='\n'}else if(gap>.85*Hl){if(sup){s+=')';sup=false}s+=' '}}prev=g;
   const f={v:fvec(p=>g.ids.has(Lb[p]),W,g.x0,g.y0,g.x1,g.y1),asp:g.w/g.h,ratio:g.h/Hl,off:(g.cy-cyR)/Hl};
   const sc2=f.ratio<.85&&f.off<-.2;let best=1e9,bc='?';
   for(const t of TPL){if(sc2&&!/[\d^\-+.]/.test(t.ch))continue;const e=dist(f,t,sc2);if(e<best){best=e;bc=t.ch}}
   if(best>2.2)bc='□';sumD+=Math.min(best,3);cnt++;if(best>2.2)unk++;
   if(sc2&&/\d/.test(bc)){if(!sup){s+='^(';sup=true}s+=bc}else{if(sup){s+=')';sup=false}s+=bc}
  }
  if(sup)s+=')';s.split('\n').forEach(t=>{t=t.replace(/□/g,'').replace(/ +/g,' ').trim();if(t)out.push(t)})}

 return{text:out.filter(Boolean).join('\n'),score:cnt?sumD/cnt+3*unk/cnt:9,n:cnt};
}
/* If the text is sideways or upside down (photo turned), try the other directions and keep the best reading. */
function rotImg(img,deg){const w=img.width,h=img.height,c=document.createElement('canvas'),sw=deg%180?h:w,sh=deg%180?w:h;c.width=sw;c.height=sh;const x=c.getContext('2d');x.translate(sw/2,sh/2);x.rotate(deg*Math.PI/180);x.drawImage(img,-w/2,-h/2);return c}
function ocr(img){let best=ocrOne(img);best.deg=0;
 if(!(best.n>=3&&best.score<0.45)){for(const d of [90,270,180]){const r=ocrOne(rotImg(img,d));r.deg=d;if((r.n>=3&&best.n<3)||(r.n>=3&&r.score<best.score-.15))best=r}}
 return best}

/* ================= scan flow ================= */
let sampleApi=null;
try{if(window.claude&&claude.use)claude.use('sample').then(s=>{if(s){sampleApi=s;$('#smartRow').style.display='flex'}}).catch(()=>{})}catch(e){}
$('#fc').onchange=$('#fg').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)scan(f)};
function loadImg(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>ok({i,u});i.onerror=no;i.src=u})}
async function scan(file){
 const st=$('#st');$('#out').replaceChildren();let im;
 try{im=await loadImg(file)}catch(e){st.textContent='Could not open that image.';return}
 $('#pv').src=im.u;$('#pv').style.display='block';$('#dtxt').style.display='none';
 if($('#smart').checked&&sampleApi)return smartScan(im.i);
 st.textContent='⏳ Reading image on your device…';
 setTimeout(()=>{let t='',dg=0;try{const r=ocr(im.i);t=r.text;dg=r.deg||0}catch(e){console.error(e)}
  if(!t){st.textContent='No math found. Try a closer, well-lit, high-contrast photo, or type the question below.';return}
  $('#ta').value=t;st.textContent=(dg?'↻ The photo was turned '+dg+'° to read it. ':'')+'✅ Detected. Check the text below, fix any mistakes, then press Solve.';solveText(t)},60);
}
async function smartScan(img){
 const st=$('#st');st.textContent='⏳ Smart AI is reading and solving…';
 try{
  const c=document.createElement('canvas'),s=Math.min(1,1400/Math.max(img.width,img.height));c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
  const out=await sampleApi(`You are a precise math solver inside a calculator app. Read the image (printed or handwritten). Solve everything completely. Reply with ONLY JSON, no fences: {"detected":"text you read","answer":"final answer","steps":["step 1","step 2"]}`,{images:[blob],modelTier:'complex',cache:false});
  const j=JSON.parse(out.text.replace(/```json|```/g,'').trim().replace(/^[^{]*/,'').replace(/[^}]*$/,''));
  $('#ta').value=j.detected||'';$('#out').replaceChildren();card(j.detected||'',{answer:String(j.answer||''),steps:(j.steps||[]).map(String)});st.textContent='✅ Solved with Smart AI';
 }catch(e){st.textContent='Smart AI failed. Turn it off to use offline mode.'}
}
try{const x=sessionStorage.getItem('pc_expr');if(x&&PAGE==='calc'){sessionStorage.removeItem('pc_expr');setExpr(x)}}catch(e){}
show();

/* ---- landing pages: open the exact tool the visitor searched for ---- */
function applyPreset(P){if(!P)return;try{
 if(P.cat){$('#cat').value=P.cat;fillU();if(P.from)$('#cf').value=P.from;if(P.to)$('#ct').value=P.to;if(P.val!=null)$('#cv').value=P.val;conv()}
 if(P.base){const b=$$('#bases button').find(x=>x.textContent===P.base);if(b)b.click()}
 if(P.fill)Object.entries(P.fill).forEach(([id,v])=>{const e=$('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input'))}})
}catch(e){}}
function fillRateWidgets(){
 document.querySelectorAll('.rate-line').forEach(el=>{try{const a=el.dataset.a,b=el.dataset.b,r=pairRate(a,b).r;el.textContent='1 '+a+' = '+(r>=1?r.toFixed(2):r.toPrecision(4))+' '+b}catch(e){}});
 document.querySelectorAll('table.rtab').forEach(t=>{try{const a=t.dataset.a,b=t.dataset.b,r=pairRate(a,b).r,tb=t.querySelector('tbody');tb.replaceChildren();
  (t.dataset.amts||'1,10,100').split(',').forEach(x=>{const n=+x,tr=document.createElement('tr'),c1=document.createElement('td'),c2=document.createElement('td'),v=n*r;c1.textContent=n.toLocaleString()+' '+a;c2.textContent=v.toLocaleString(undefined,{maximumFractionDigits:v>=100?2:4})+' '+b;tr.append(c1,c2);tb.append(tr)})}catch(e){}})}
try{const ps=document.body.dataset.preset;if(ps)applyPreset(JSON.parse(ps));fillRateWidgets()}catch(e){}
