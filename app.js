{
const D=window.PDATA,QS=D.QUESTIONS,QI=Object.fromEntries(QS.map(q=>[q.id,q])),SG=D.SIGNS;
const root=document.getElementById('root');
const TGW=window.Telegram&&window.Telegram.WebApp,INTG=!!(TGW&&TGW.initData);
const BOT='https://t.me/PravaPro_UzBot';
function applyTheme(){let t='auto';try{t=JSON.parse(localStorage.getItem('pp2_theme')||'"dark"')}catch(e){}
 if(t==='auto'){if(window.Telegram&&Telegram.WebApp&&Telegram.WebApp.initData)document.documentElement.dataset.theme=Telegram.WebApp.colorScheme==='dark'?'dark':'light';else delete document.documentElement.dataset.theme}else document.documentElement.dataset.theme=t}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window._bip=e});
applyTheme();
if(INTG){try{TGW.ready();TGW.expand();applyTheme();const bg=getComputedStyle(document.body).backgroundColor;TGW.setHeaderColor&&TGW.setHeaderColor(bg);TGW.setBackgroundColor&&TGW.setBackgroundColor(bg);TGW.disableVerticalSwipes&&TGW.disableVerticalSwipes()}catch(e){}}
/* v33: qurilmaga moslash — to'liq ekran va o'lcham */
const fitDev=()=>{const R=document.documentElement,w=innerWidth;R.dataset.dev=w<760?'phone':w<1100?'tablet':'desktop';R.style.setProperty('--z',w<760?Math.min(1.14,Math.max(.88,w/390)).toFixed(3):'1');
 if(INTG){const a=TGW.safeAreaInset||{},c=TGW.contentSafeAreaInset||{};R.style.setProperty('--st',((a.top||0)+(c.top||0))+'px');R.style.setProperty('--sb',((a.bottom||0)+(c.bottom||0))+'px')}};
fitDev();addEventListener('resize',fitDev);
if(INTG){try{const mob=/android|ios|tdesktop|macos|unigram/.test(TGW.platform||'');if(mob&&TGW.isVersionAtLeast&&TGW.isVersionAtLeast('8.0')&&TGW.requestFullscreen&&!TGW.isFullscreen)TGW.requestFullscreen();['fullscreenChanged','safeAreaChanged','contentSafeAreaChanged','viewportChanged'].forEach(e=>{try{TGW.onEvent(e,fitDev)}catch(x){}})}catch(e){}}
const API=(window.PRAVA_API||new URLSearchParams(location.search).get('api')||'').replace(/\/$/,'');

/* ---------- saqlash ---------- */
const st={get(k,d){try{const v=localStorage.getItem('pp2_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('pp2_'+k,JSON.stringify(v))}catch(e){}}};
let prof=st.get('prof',null);
if(!prof&&INTG){const u=(TGW.initDataUnsafe&&TGW.initDataUnsafe.user)||{};prof={name:u.first_name||'',phone:'',goal:20,time:'09:00',sms:false,vib:true,pro:false,tg:u.id||null}}
if(prof&&!API)prof.pro=false;        // Pro faqat server tasdiqlagan to'lovdan keyin           // {name,phone,sms,time,goal,vib,pro,token}
let ans=st.get('ans',{});               // id -> 1 | 0
let marks=new Set(st.get('marks',[]));
let streak=st.get('streak',{n:0,last:''});
let days=st.get('days',[]);             // bajarilgan kunlar
let best=st.get('best',null);
let daily=st.get('daily',null);         // {date,ids,i,res:[]}
let bil=st.get('bil',{});              // bilet raqami -> {r,pass}
const saveLocal=()=>{if(prof&&!API)prof.pro=false;st.set('prof',prof);st.set('ans',ans);st.set('marks',[...marks]);st.set('streak',streak);st.set('days',days);st.set('best',best);st.set('daily',daily);st.set('bil',bil)};
const save=()=>{saveLocal();try{pushProg()}catch(e){}};

/* ---------- yordamchilar ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return today(new Date(y,m-1,d+n))};
const hash=s=>{let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0};
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const vib=t=>{if(prof&&prof.vib===false)return;try{if(INTG&&TGW.HapticFeedback){TGW.HapticFeedback.notificationOccurred(t==='no'?'error':'success');return}navigator.vibrate&&navigator.vibrate(t==='no'?[30,40,30]:t==='done'?[20,60,20]:12)}catch(e){}};
const fph=p=>{const d=String(p||'').replace(/\D/g,'');return d.length===12?`+${d.slice(0,3)} ${d.slice(3,5)} ${d.slice(5,8)} ${d.slice(8,10)} ${d.slice(10)}`:p};
const fmt=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const toast=t=>{document.querySelector('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.textContent=window.__trT?window.__trT(t):t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)};
const cleanNm=s=>String(s||'').trim().replace(/[\s.,!?;:…_\-]+$/u,'').replace(/^[\s.,!?;:…_\-]+/u,'');
const solved=()=>Object.values(ans).filter(v=>v===1).length;
const wrongIds=()=>Object.keys(ans).filter(k=>ans[k]===0&&QI[k]);
let PLAN='free',IS_ADMIN=false,PUNTIL=null,PSINCE=null;                       // free | vip | max — faqat server (bot) tasdiqlaydi
const TGAPI=(()=>{const v=new URLSearchParams(location.search).get('tgapi')||'';return /^https:\/\/[\w.-]+(:\d+)?$/.test(v)?v:'https://00001111.pythonanywhere.com'})();
const isPro=()=>PLAN==='vip'||PLAN==='max'||IS_ADMIN||!!(API&&prof&&prof.pro);
const FREE_Q=20,FREE_S=20;
const usage=()=>{const u=st.get('usage',{});return u.date===today()?u:{date:today(),q:0,s:0}};
const remain=()=>{if(isPro())return{q:1e9,s:1e9};const u=usage();return{q:Math.max(0,FREE_Q-u.q),s:Math.max(0,FREE_S-u.s)}};
const countUse=id=>{if(isPro())return;const u=usage();QI[id].t===13?u.s++:u.q++;st.set('usage',u)};
const authH=()=>INTG?{'X-Init-Data':TGW.initData}:(prof&&prof.tok?{Authorization:'Bearer '+prof.tok}:null);
async function pullPlan(){const h=authH();if(!h||!TGAPI)return;try{const r=await fetch(TGAPI+'/api/plan',{headers:h});
 if(r.status===401&&!INTG){acts.logout();toast('Qayta kiring');return}
 if(!r.ok)return;const j=await r.json();
 PLAN=['vip','max'].includes(j.plan)?j.plan:'free';IS_ADMIN=!!j.is_admin;PUNTIL=j.until||null;PSINCE=j.since||null;
 if(prof){if(j.phone)prof.phone=j.phone;if(j.name&&!INTG)prof.name=j.name;saveLocal()}
 if(j.free_left&&PLAN==='free'){const u={date:today(),q:Math.max(usage().q,FREE_Q-j.free_left.q),s:Math.max(usage().s,FREE_S-j.free_left.s)};st.set('usage',u)}
 if(tab!=='quiz')render()}catch(e){}}
/* progress: har qanday qurilmada bir xil */
let syncReady=false,pT=null;
const snap=()=>({ans,marks:[...marks],streak,days,best,daily,bil,usage:st.get('usage',{}),srs,exD,passed});
const applySnap=d=>{ans=d.ans||{};marks=new Set(d.marks||[]);streak=d.streak||{n:0,last:''};days=d.days||[];best=d.best==null?null:d.best;daily=d.daily||null;bil=d.bil||{};if(d.usage)st.set('usage',d.usage);if(d.srs){srs=d.srs;st.set('srs',srs)}if(d.exD!==undefined){exD=d.exD;st.set('exd',exD)}if(d.passed){passed=1;st.set('passed',1)}};
function pushProg(){if(!syncReady||!TGAPI)return;const h=authH();if(!h)return;clearTimeout(pT);pT=setTimeout(()=>{const ts=Date.now();st.set('pts',ts);fetch(TGAPI+'/api/progress',{method:'POST',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify({data:snap(),ts,reset:!!window.__rst})}).then(r=>{if(r.ok)window.__rst=false}).catch(()=>{})},2000)}
async function pullProg(){const h=authH();if(!h||!TGAPI){syncReady=true;return}
 let ok=false;try{const r=await fetch(TGAPI+'/api/progress',{headers:h});if(r.ok){ok=true;const j=await r.json(),lt=st.get('pts',0);
  if(j.data&&j.ts>lt){applySnap(j.data);st.set('pts',j.ts);saveLocal();if(tab!=='quiz')render()}
  else if(lt>(j.ts||0)||(!j.data&&Object.keys(ans).length)){syncReady=true;pushProg()}}}catch(e){}
 if(!ok){pullProg.n=(pullProg.n||0)+1;if(pullProg.n<6)setTimeout(pullProg,4000*pullProg.n)}
 syncReady=true}
let loginErr=null,loginBusy=false,loginV={};
async function doLogin(name,phone){
 if(loginBusy)return;loginBusy=true;loginErr=null;render();
 try{const r=await fetch(TGAPI+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,phone})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){if(r.status===429||j.error==='input'){loginErr={code:j.error||'err',msg:j.message||"Server bilan bog'lanib bo'lmadi"};return}
   guestIn(name,phone);return}
  ans={};marks=new Set();streak={n:0,last:''};days=[];best=null;daily=null;bil={};st.set('pts',0);st.set('usage',{});
  prof={name:j.name||name,phone:j.phone,tok:j.token,goal:20,time:'09:00',sms:false,vib:true,pro:false};
  PLAN=['vip','max'].includes(j.plan)?j.plan:'free';saveLocal();syncReady=false;await pullProg();tab='today';
 }catch(e){guestIn(name,phone)}
 finally{loginBusy=false;render()}
}
/* v69: istalgan ism va raqam bilan kirish — server tanimasa, shu qurilmada hisob ochiladi (natijalar shu yerda saqlanadi) */
function guestIn(name,phone){prof=Object.assign({},prof||{},{name:String(name||'').slice(0,40),phone:phone||null,guest:true,goal:20,time:'09:00',sms:false,vib:true,pro:false});
 if(!prof.gid)prof.gid='W'+Math.floor(100000+Math.random()*900000);PLAN='free';saveLocal();tab='today';loginErr=null}
async function guestUp(){if(!prof||!prof.guest||prof.tok||!TGAPI)return;try{const r=await fetch(TGAPI+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:prof.name,phone:prof.phone})});
 const j=await r.json().catch(()=>({}));if(r.ok&&j.token){prof.tok=j.token;delete prof.guest;PLAN=['vip','max'].includes(j.plan)?j.plan:'free';saveLocal();syncReady=true;pushProg();render()}}catch(e){}}
setTimeout(guestUp,1500);
const ADMIN_TG='Shox_jaxon1';
/* YouTube video darslar: "UZ AvTo Haydovchilar TV" kanali, ketma-ket */
const YTC={ch:'UZ AvTo Haydovchilar TV',chUrl:'https://www.youtube.com/@uzavtohaydovchilartv437',list:'PL-x-5LDuVyNZCo0YiKERL7fIs4VQZx_Mb',items:[]};
function tx(u,r){try{return LANG==='ru'?r:u}catch(e){return u}}
let ytOn=false,ytCur=null;
const buy=k=>{let u;
 if(k==='video')u=BOT+'?start=video';
 else{const _pc=()=>{try{return PROMO&&PROMO.code?PROMO:null}catch(e){return null}},_pp=k=>{const P=_pc();return P&&P.pct?prPromo(k).toLocaleString('ru')+" so'm":null};
  const nm={vip:"PRO ("+(_pp('vip')||"25 000 so'm")+")",max:"VIP ("+(_pp('max')||"79 000 so'm")+")"}[k]||'Pro';
  const tid=INTG&&TGW.initDataUnsafe&&TGW.initDataUnsafe.user?TGW.initDataUnsafe.user.id:'';
  const who=[prof&&prof.name,prof&&prof.phone?fph(prof.phone):'',tid?'ID '+tid:'',(!tid&&prof&&prof.gid&&!prof.tok)?'sayt '+prof.gid:''].filter(Boolean).join(', ');
  u='https://t.me/'+ADMIN_TG+'?text='+encodeURIComponent(`Assalomu alaykum! Prava.Go ${nm} tarifini olaman. Karta raqamini yuboring.${_pc()?'\nPromo kod: '+_pc().code:''}${who?'\n'+who:''}`)}
 try{if(INTG){TGW.openTelegramLink(u);return}}catch(e){}window.open(u,'_blank')||(location.href=u)};
const goal=()=>(prof&&prof.goal)||20;
const IC={
 ticket:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a3 3 0 0 0 0 6v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a3 3 0 0 0 0-6z"/></svg>',
 cap:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 1 9l11 6 9-4.9V17h2V9z"/><path d="M5 13.2V17c0 1.7 3.1 3.5 7 3.5s7-1.8 7-3.5v-3.8l-7 3.8z"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h11a2 2 0 0 1 2 2v13H7.5a1.5 1.5 0 0 0 0 3H19v2H7a3 3 0 0 1-3-3V4a2 2 0 0 1 2-2z"/></svg>',
 warn:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10.3 3.6a2 2 0 0 1 3.4 0l8.4 14.5A2 2 0 0 1 20.4 21H3.6a2 2 0 0 1-1.7-2.9zM11 9v5h2V9zm0 7v2h2v-2z"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-2 6v8l6-4z"/></svg>',
 xc:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-3.3 5.3-1.4 1.4L10.6 12l-3.3 3.3 1.4 1.4 3.3-3.3 3.3 3.3 1.4-1.4-3.3-3.3 3.3-3.3-1.4-1.4-3.3 3.3z"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 receipt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v18l2.5-1.5L10 21l2-1.5 2 1.5 2.5-1.5L19 21V3z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
 target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
 archive:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/></svg>',
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
 theme:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/></svg>',
 reset:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 3-9.5 9.5M21 3l-6.5 18-3-8.5L3 9.5z"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
 car:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16V11l2-5h10l2 5v5M3.5 16h17v3h-17z"/><circle cx="7.5" cy="16" r="1.2" fill="currentColor"/><circle cx="16.5" cy="16" r="1.2" fill="currentColor"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z"/></svg>',
 crown:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="m3 7 4.5 4L12 4l4.5 7L21 7l-1.8 11H4.8z"/><rect x="5" y="19.5" width="14" height="2" rx="1"/></svg>',
 trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8.5 20.5h7M10 17h4"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
 bolt:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6.5L10 22l9-12h-6.5z"/></svg>',
 today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/></svg>',home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9v10.5h13V9"/><path d="M10 19.5v-5h4v5"/></svg>',
 train:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20 10 4M20 20 14 4M12 6v2M12 11v2M12 16v2"/></svg>',
 signs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3 21.5 19.5h-19z"/><path d="M12 10v4" stroke-linecap="round"/></svg>',
 learn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/></svg>',
 me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" stroke-linecap="round"/></svg>',
 x:'<svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 4l12 12M16 4 4 16"/></svg>',
 mark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
 chev:'<svg class="chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m8 5 5 5-5 5"/></svg>',
 ok:'<svg width="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="m3 8.5 3 3 7-7"/></svg>',
 no:'<svg width="14" viewBox="0 0 16 16" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
 lock:'<svg class="lock" viewBox="0 0 20 20" fill="currentColor"><path d="M6 8V6a4 4 0 1 1 8 0v2h1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zm2 0h4V6a2 2 0 1 0-4 0z"/></svg>',
 exam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
 cross:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6"/></svg>',
 redo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/></svg>',
 sms:'<svg width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16v11H9l-5 4z" stroke-linejoin="round"/></svg>'
};

/* ---------- server (ixtiyoriy) ---------- */
async function api(path,opt={}){
 if(!API)throw new Error('offline');
 const r=await fetch(API+path,{method:opt.method||'GET',headers:{'Content-Type':'application/json',...(prof&&prof.token?{Authorization:'Bearer '+prof.token}:{})},body:opt.body?JSON.stringify(opt.body):undefined});
 if(!r.ok)throw new Error((await r.json().catch(()=>({}))).detail||('Xato '+r.status));
 return r.json();
}
let outbox=st.get('outbox',[]);
async function flush(){if(!API||!prof||!prof.token||!outbox.length)return;const batch=outbox.slice(0,200);try{await api('/progress/answers',{method:'POST',body:{answers:batch}});outbox=outbox.slice(batch.length);st.set('outbox',outbox)}catch(e){}}
async function pullMe(){if(!API||!prof||!prof.token)return;try{const m=await api('/me');prof.pro=m.is_pro;prof.sms=m.sms_enabled;prof.time=m.sms_time;prof.goal=m.daily_goal;
 const dl=await api('/daily');const ids=dl.question_ids.filter(i=>QI[i]);if(ids.length&&!(daily&&daily.date===dl.date&&daily.i>0))daily={date:dl.date,ids,i:0,res:[]};save();if(tab!=='quiz')render()}catch(e){}}
const pushSettings=()=>{if(API&&prof&&prof.token)api('/me',{method:'PATCH',body:{name:prof.name,sms_enabled:!!prof.sms,sms_time:prof.time,daily_goal:prof.goal}}).catch(()=>{})};

/* ---------- holat ---------- */
let tab='today',quiz=null,timer=null,sheet=null,signCat='Barchasi',lesson=null,ob=0,obData={},planSel='m3';

/* ---------- savol tanlash ---------- */
const pool=t=>QS.filter(q=>q.t===t);
const oneGroup=arr=>{const seen=new Set();return arr.filter(q=>!q.grp||(seen.has(q.grp)?false:(seen.add(q.grp),true)))};
// Yangi (hali ko'rilmagan) savollar: chorrahaning boshqa burchagi ham ko'rilgan hisoblanadi
const seenGroups=()=>{const g=new Set();for(const k in ans){const q=QI[k];if(q&&q.grp)g.add(q.grp)}return g};
const freshOf=(arr,g=seenGroups())=>arr.filter(q=>!(q.id in ans)&&!(q.grp&&g.has(q.grp)));
function dailyIds(){
 const d=today();
 if(daily&&daily.ids&&daily.ids.some(id=>!QI[id])){daily=null;st.set('daily',null)}
 if(daily&&daily.date===d&&(daily.i>0||API||daily.ids.length===Math.min(goal(),daily.ids.length)))return daily.ids;
 const r=rng(hash(d+(prof&&(prof.tg||prof.phone||prof.name)||''))),g=seenGroups();
 const take=(arr,n)=>oneGroup(shuf(freshOf(arr,g),r)).slice(0,n);
 const nC=Math.round(goal()*.3),nS=0;
 let ids=[...take(pool(12),nC),...take(pool(13),nS)];
 ids=ids.concat(take(QS.filter(q=>q.t!==12&&q.t!==13),goal()-ids.length));
 if(ids.length<goal()){const have=new Set(ids.map(q=>q.id)),hg=new Set(ids.map(q=>q.grp).filter(Boolean));ids=ids.concat(oneGroup(shuf(freshOf(QS,g),r)).filter(q=>!have.has(q.id)&&!(q.grp&&hg.has(q.grp)))).slice(0,goal())}
 ids=shuf(ids.map(q=>q.id),r);
 daily={date:d,ids,i:0,res:[]};save();
 return ids;
}
function examIds(){
 return shuf([...shuf(QS.filter(q=>q.t!==12&&q.t!==13)).slice(0,16),...shuf(pool(12)).slice(0,4)]).map(q=>q.id);
}

// Biletlar: har bir savol bir marta, chorraha holatlaridan bittadan burchak; 20 tadan
const BILETS=(()=>{const r=rng(hash('bilet-v2'));const all=[...shuf(QS.filter(q=>q.t!==12&&q.t!==13),r),...shuf(pool(12),r)],n=Math.ceil(all.length/20),b=Array.from({length:n},()=>[]);
 all.forEach((q,i)=>b[i%n].push(q.id));const th=shuf(QS.filter(q=>q.t!==12&&q.t!==13),r);let j=0;b.forEach(x=>{while(x.length<20){const id=th[j++].id;if(!x.includes(id))x.push(id)}});return b.map(x=>shuf(x,r))})();
const BANK=QS.filter(q=>q.t!==13).sort((a,b)=>(a.n||0)-(b.n||0)),BT=[...D.TOP.map((t,i)=>t?i:null).filter(i=>i!=null)];
const BPOS={};BILETS.forEach((b,k)=>b.forEach((id,j)=>BPOS[id]=[k+1,j+1]));
const LEX='https://lex.uz/uz/docs/-5953883';
const ruleBox=q=>!q.e&&!q.rule?'':`<div class="rule"><b>Qoida</b>${q.rule?`<span>Yo'l harakati qoidalari, ${esc(q.rule)}-band.</span>`:''}${q.e?`<p>${esc(q.e)}</p>`:''}<small>${q.rule?`Manba: <a href="${LEX}" target="_blank" rel="noopener">lex.uz — YHQ (VM 172-son qarori)</a>`:'Prava.Go'}${BPOS[q.id]?` · ${BPOS[q.id][0]}-bilet, ${BPOS[q.id][1]}-savol`:''}</small></div>`;
/* ---------- testni boshlash ---------- */
function start(mode,arg){
 clearInterval(timer);let ids,left=null,title='';
 if(mode==='daily'){ids=dailyIds();title='Bugungi savollar'}
 else if(mode==='exam'){ids=examIds();left=25*60;title='Mashq imtihoni'}
 else if(mode==='topic'){const t=+arg,p=pool(t),f=oneGroup(shuf(freshOf(p)));ids=(f.length?f:oneGroup(shuf(p))).slice(0,20).map(q=>q.id);title=D.TOP[t]}
 else if(mode==='wrong'){ids=shuf(wrongIds()).slice(0,20);if(!ids.length){toast("Xatolar yo'q — zo'r ish!");return}title='Xatolar ustida ishlash'}
 else if(mode==='marks'){ids=shuf([...marks].filter(i=>QI[i])).slice(0,30);if(!ids.length){toast("Hali saqlangan savol yo'q");return}title='Saqlanganlar'}
 else if(mode==='signs'){const f=shuf(freshOf(pool(13)));ids=(f.length?f:shuf(pool(13))).slice(0,20).map(q=>q.id);title='Belgilar testi'}
 else if(mode==='bilet'){ids=BILETS[+arg];title=(+arg+1)+'-bilet';left=25*60}
 else if(mode==='smart'){const w=shuf(wrongIds()),u=shuf(QS.filter(q=>!(q.id in ans))).map(q=>q.id);ids=[...w,...u,...shuf(QS).map(q=>q.id)].filter((v,i,a)=>a.indexOf(v)===i).slice(0,20);title='Aqlli mashq'}
 else if(mode==='srs'){ids=shuf(srsDue()).slice(0,30);if(!ids.length){toast("Bugun takrorlash yo'q — ertaga qayting!");return}title='Takrorlash'}
 else if(mode==='real'){if(!isPro()){openSheet(()=>vLockR('real'));return}ids=examIds();left=25*60;title='Haqiqiy imtihon'}
 else if(mode==='all'){ids=QS.filter(q=>q.t!==12&&q.t!==13).map(q=>q.id);title='Barcha nazariy savollar'}
 else if(mode==='path'){const [t,k]=String(arg).split(':').map(Number),L=BANK.filter(q=>q.t===t);ids=L.slice(k*20,k*20+20).map(q=>q.id);title=D.TOP[t]+' · '+(k+1)+'-dars'}
 else if(mode==='seq'){const t=arg===''||arg==null?null:+arg,L=BANK.filter(q=>t==null||q.t===t),k=L.findIndex(q=>!(q.id in ans));ids=(k<0?L:L.slice(k)).slice(0,20).map(q=>q.id);if(!ids.length){toast("Bu bo'limda savol yo'q");return}title=t==null?'Imtihon savollari':D.TOP[t]}
 ids=ids.filter(id=>QI[id]);if(!ids.length){toast("Bu bo'limda hozircha savol yo'q");return}
 if(!isPro()&&mode!=='daily'){let {q:rq,s:rs}=remain();const full=ids.length;
  ids=ids.filter(id=>QI[id].t===13?(rs-->0):(rq-->0));
  if(!ids.length||((mode==='exam'||mode==='bilet'||mode==='real')&&ids.length<full)){openSheet(vPaywall);return}}
 if(!isPro()&&mode==='daily'&&daily&&daily.i===0){const r=remain();if(r.q+r.s<=0){openSheet(vPaywall);return}}
 const items=ids.map(id=>({id,opts:shuf(QI[id].o)}));
 const from=mode==='daily'&&daily?Math.min(daily.i,items.length-1):0;
 const res=mode==='daily'&&daily?daily.res.slice(0,from):[];
 quiz={mode,title,items,i:from,picked:null,res,left,tl:left,arg,picks:[],v:null};
 if(mode==='daily'&&daily&&daily.i>=items.length){quiz.i=items.length-1;quiz.res=daily.res;return finish()}
 if(left!=null)timer=setInterval(()=>{quiz.left--;const e=document.getElementById('tmr');if(e)e.textContent=fmt(quiz.left);if(quiz.left<=0)finish()},1000);
 tab='quiz';render();scrollTo(0,0);
}
function pick(j){
 if(!quiz||quiz.picked!=null)return;
 const it=quiz.items[quiz.i],q=QI[it.id],ok=it.opts[j]===q.o[0];
 if(!isPro()){const r=remain();if((q.t===13?r.s:r.q)<=0){openSheet(vPaywall);return}countUse(it.id)}
 quiz.picked=j;quiz.picks[quiz.i]=j;quiz.res.push(ok?1:0);ans[it.id]=ok?1:0;srsMark(it.id,ok);
 outbox.push({question_id:it.id,correct:ok,at:new Date().toISOString(),mode:quiz.mode});st.set('outbox',outbox);
 if(quiz.mode==='daily'){daily.i=quiz.i+1;daily.res=quiz.res.slice()}
 if(quiz.mode==='smart'&&!ok&&!it.re)quiz.items.splice(Math.min(quiz.i+4,quiz.items.length),0,{id:it.id,opts:shuf(q.o),re:1});
 save();if(quiz.mode==='real'){vib('ok');render();setTimeout(()=>{if(quiz&&quiz.mode==='real'&&quiz.picked!=null)next()},450);return}vib(ok?'ok':'no');render();
 setTimeout(()=>document.querySelector('.next')?.scrollIntoView({behavior:'smooth',block:'nearest'}),60);
}
const bad=()=>quiz.res.filter(x=>x===0).length;
const timed=()=>quiz.mode==='exam'||quiz.mode==='bilet'||quiz.mode==='real';
function next(){
 const n=quiz.items.length;
 if(quiz.i>=n-1||(timed()&&bad()>2))return finish();
 quiz.i++;quiz.picked=null;quiz.v=null;render();scrollTo(0,0);
}
function finish(){
 clearInterval(timer);
 const right=quiz.res.filter(x=>x===1).length,tot=quiz.res.length;
 let pass=bad()<=2;if(timed())pass=pass&&quiz.left>0&&tot===quiz.items.length;
 if(quiz.mode==='bilet'){const k=+quiz.arg,o=bil[k];if(!o||right>o.r||pass)bil[k]={r:Math.max(right,o?o.r:0),pass:pass||!!(o&&o.pass)}}
 quiz.done={right,tot,pass,time:quiz.tl!=null&&quiz.left!=null?Math.max(1,Math.min(quiz.tl,quiz.tl-quiz.left)):0};
 if((quiz.mode==='exam'||quiz.mode==='real')&&pass&&(best==null||right>best))best=right;
 if(quiz.mode==='daily'&&tot===quiz.items.length){
  const d=today();if(!days.includes(d)){days.push(d);days=days.slice(-60);const fz=streak.last===addDays(d,-2)&&fzOk();streak={n:streak.last===addDays(d,-1)||fz?streak.n+1:(streak.last===d?streak.n:1),last:d,fz:fz?d:streak.fz};if(fz)toast('❄️ Seriya muzlatish bilan saqlandi!');st.set('bstreak',Math.max(st.get('bstreak',0),streak.n));vib('done')}
 }
 save();flush();tab='result';render();scrollTo(0,0);
}

/* ---------- ekranlar ---------- */
function vToday(){
 const ids=dailyIds(),done=daily&&daily.date===today()?daily.i:0,n=ids.length||1,d=today(),allDone=!ids.length;
 const right=daily&&daily.date===d?daily.res.filter(x=>x).length:0,complete=done>=n;
 const wd=['Du','Se','Ch','Pa','Ju','Sh','Ya'],now=new Date(),mon=addDays(d,-((now.getDay()+6)%7));
 const wk=wd.map((w,k)=>{const dd=addDays(mon,k);return `<div class="${days.includes(dd)?'d':''} ${dd===d?'t':''}"><span>${w}</span><b>${Number(dd.slice(8))}</b></div>`}).join('');
 const tot=BANK.length,s=BANK.filter(q=>ans[q.id]===1).length,wr=wrongIds().length,left=BANK.filter(q=>!(q.id in ans)).length,pc=tot?Math.round(s/tot*100):0;
 const nm=prof&&prof.name?esc(cleanNm(prof.name).split(' ')[0]):'',p=exPlan();
 const promo=PLAN==='max'?'':(PLAN==='vip'
  ?{k:'VIP tarif',sub:'Eng to\'liq tarif',pr:'79 000',f:['PRO\'dagi hamma narsa','Shaxsiy maslahat','VIP belgisi']}
  :{k:'PRO tarif',sub:'Cheklovsiz tayyorgarlik',pr:'25 000',f:['1235 ta imtihon savoli','Haqiqiy imtihon rejimi','Imtihon rejasi']});
 return `<div class="wrap hm">
 <div class="head"><div><p class="mut" style="margin:0 0 4px;font-weight:700">${greet()}${nm?', '+nm:''}</p><h1>Bugun yana bir qadam</h1></div>
 <button class="pill acad" data-act="chat"><span class="ai">${IC.trophy}</span>Akademiya</button></div>
 ${promo?`<button class="promo" data-act="pro"><span class="pt"><small>${promo.sub}</small><b>${promo.k}</b><span class="pp">${promo.pr}<em> so'm / 30 kun</em></span></span>
  <span class="pf">${promo.f.map(x=>`<span>${IC.ok.replace('stroke="#fff"','stroke="currentColor"')}${x}</span>`).join('')}</span>
  <span class="pgo">Olish ${IC.chev}</span><span class="gift" aria-hidden="true">${GIFT}</span></button>`:''}
 <div class="hrow">
  <div class="card pgc">
   <h3 class="mut" style="margin:0">Mening progressim</h3>
   <div class="pgt"><div class="pgn">${pc}<span>%</span></div><span class="pgs">${s} / ${tot} savol</span>
    <div class="pgk"><span><b class="g">${IC.ok.replace('stroke="#fff"','stroke="currentColor"')}${s}</b><small>To'g'ri</small></span><span><b class="r">${IC.no.replace('stroke="#fff"','stroke="currentColor"')}${wr}</b><small>Xato</small></span><span><b class="m">– ${left}</b><small>Qoldi</small></span></div></div>
   <div class="prog pgb"><i style="width:${Math.max(2,pc)}%"></i></div>
   <div class="dly"><div><b>Kunlik topshiriq</b><small>${allDone?'Barcha savollar yechildi — xatolar ustida ishlang':done+' / '+n+' savol bugun'+(complete?' · '+right+' to\'g\'ri':'')}</small></div>
    ${allDone?'<button class="btn acc sm" data-act="start" data-v="wrong">Xatolarim</button>':`<button class="btn acc sm" data-act="start" data-v="daily">${complete?'Natija':done?'Davom etish':'Boshlash'}</button>`}</div>
   <div class="exq"><div class="exh"><span class="exi">${IC.cal}</span><div><b>${p?'Imtihongacha '+p.left+' kun':'Imtihoningiz qachon?'}</b><small>${p?(p.per?'Qolgan '+p.rest+' ta savol uchun kuniga '+p.per+' ta'+(!isPro()&&p.per>FREE_Q?' kerak · bepul tarifda kuniga '+FREE_Q+' ta':' yeching'):'Barcha savollar yechildi — xatolarni takrorlang'):'Shunga qarab kunlik rejani hisoblab beramiz'}</small></div></div>
    <div class="exc">${p?`<button class="o" data-act="exset">📅 ${esc(exD.split('-').reverse().join('.'))} · o'zgartirish</button>`:[['7','Shu hafta'],['14','2 haftada'],['30','Bir oyda']].map(x=>`<button data-act="exq" data-v="${x[0]}">${x[1]}</button>`).join('')+'<button class="o" data-act="exset">Aniq sana</button>'}</div></div>
  </div>
  <button class="card duc" data-act="duel"><h2>Bellashuv</h2><p>Do'stlar bilan bilim sinovi — kim tezroq?</p><span class="dlink">Jangga kirish ${IC.chev}</span><span class="medal" aria-hidden="true">${MEDAL}</span></button>
 </div>
 <div class="big3">
  <button class="bt3 k1" data-act="tab" data-v="bilets"><span class="i3">${IC.ticket}</span>${IC.chev}<b>Biletlar</b><small>${BILETS.length} ta bilet</small></button>
  <button class="bt3 k2" data-act="start" data-v="exam"><span class="i3">${IC.cap}</span>${IC.chev}<b>Mashq imtihoni</b><small>20 savol · javoblar bilan</small></button>
  <button class="bt3 k3" data-act="tab" data-v="bank"><span class="i3">${IC.book}</span>${IC.chev}<b>Imtihon savollari</b><small>${BANK.length} ta · ${BT.length} mavzu</small></button>
 </div>
 <div class="sm6">
  <button class="st6 c1" data-act="start" data-v="topic" data-a="12"><span class="i6">${IC.cross}</span><b>Chorrahalar</b></button>
  <button class="st6 c2" data-act="start" data-v="srs"><span class="i6">${IC.redo}</span><b>Takrorlash</b>${srsDue().length?`<i class="nb">${srsDue().length}</i>`:''}</button>
  <button class="st6 c3" data-act="chat"><span class="i6">${IC.trophy}</span><b>Akademiya</b></button>
  <button class="st6 c4" data-act="tab" data-v="signs"><span class="i6">${IC.warn}</span><b>Yo'l belgilari</b></button>
  <button class="st6 c5" data-act="tab" data-v="learn"><span class="i6">${IC.play}</span><b>Video darslar</b></button>
  <button class="st6 c6" data-act="start" data-v="wrong"><span class="i6">${IC.xc}</span><b>Mening xatolarim</b>${wr?`<i class="nb">${wr}</i>`:''}</button>
 </div>
 <div class="hrow2">
  <div class="card"><div class="head" style="margin-bottom:12px"><h3>Seriya</h3><span class="pill">${streak.last===d||streak.last===addDays(d,-1)?streak.n:0} kun ketma-ket</span></div><div class="week">${wk}</div>${vBadges()}</div>
  ${vReady()}
 </div>
 </div>`;
}
const GIFT='<svg viewBox="0 0 120 120"><defs><linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a4e"/><stop offset="1" stop-color="#c41a2a"/></linearGradient></defs><rect x="18" y="52" width="84" height="58" rx="8" fill="url(#gb)"/><rect x="12" y="38" width="96" height="20" rx="6" fill="#ff6b5e"/><rect x="53" y="38" width="14" height="72" fill="#ffd400"/><path d="M60 38c-8-18-30-20-30-8 0 8 16 9 30 8zM60 38c8-18 30-20 30-8 0 8-16 9-30 8z" fill="#ffd400"/></svg>';
const MEDAL='<svg viewBox="0 0 200 200" fill="none" class="mdl"><defs><radialGradient id="mdG" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#ffe7a8"/><stop offset=".45" stop-color="#e8a24f"/><stop offset="1" stop-color="#9c5418"/></radialGradient><linearGradient id="mdR1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f56ff"/><stop offset="1" stop-color="#1b2fb0"/></linearGradient><linearGradient id="mdS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="mdC"><circle cx="100" cy="128" r="31"/></clipPath></defs>'
 +'<g class="mfr"><path d="M70 22h60l48 48v60l-48 48H70l-48-48V70z" stroke="rgba(255,212,0,.32)" stroke-width="2" stroke-dasharray="6 7"/></g>'
 +'<g class="mfr2"><path d="M80 50h40l32 32v40l-32 32H80l-32-32V82z" stroke="#ffd400" stroke-width="2.5"/>'+[[80,50],[120,50],[152,82],[152,122],[120,154],[80,154],[48,122],[48,82]].map(([x,y],i)=>`<circle class="mdot" style="animation-delay:${i*.25}s" cx="${x}" cy="${y}" r="3.2" fill="#ffd400"/>`).join('')+'</g>'
 +'<g class="msw"><path d="M83 30l17 70 17-70z" fill="url(#mdR1)"/><path d="M93 30l7 34 7-34z" fill="#ff4a3d"/><rect x="80" y="26" width="40" height="7" rx="3" fill="#ffd400"/>'
 +'<circle cx="100" cy="128" r="35" fill="#7a3d0e"/><circle cx="100" cy="128" r="31" fill="url(#mdG)"/><circle cx="100" cy="128" r="24" stroke="rgba(122,61,14,.45)" stroke-width="2"/>'
 +'<text x="100" y="140" text-anchor="middle" font-family="Unbounded,Manrope,sans-serif" font-weight="800" font-size="32" fill="#7a3d0e">1</text>'
 +'<g clip-path="url(#mdC)"><rect class="msh" x="40" y="88" width="26" height="90" fill="url(#mdS)" transform="rotate(20 100 128)"/></g></g>'
 +[[40,44,1],[166,58,.8],[160,166,1.1],[34,150,.7]].map(([x,y,k],i)=>`<path class="mspk" style="animation-delay:${i*.7}s" d="M${x} ${y-7*k}l${2*k} ${5*k} ${5*k} ${2*k}-${5*k} ${2*k}-${2*k} ${5*k}-${2*k}-${5*k}-${5*k}-${2*k} ${5*k}-${2*k}z" fill="#fff6c2"/>`).join('')+'</svg>';
let tileQ=(m,ic,t,s,c,v='')=>`<button class="tile" data-act="start" data-v="${m}" data-a="${v}"><span class="ico" style="color:${c}">${ic}</span><span><b>${t}</b><small>${esc(s)}</small></span></button>`;
const greet=()=>{const h=new Date().getHours();return h<5?'Xayrli tun':h<12?'Xayrli tong':h<18?'Xayrli kun':'Xayrli kech'};

function vBilets(){const P=Object.values(bil).filter(b=>b.pass).length,F=Object.values(bil).filter(b=>!b.pass).length,nx=BILETS.findIndex((_,k)=>!bil[k]);
 return `<div class="wrap"><button class="bk" data-act="tab" data-v="today">${IC.chev} Orqaga</button>
 <div class="head"><div><h1>Biletlar</h1><p class="mut" style="margin:6px 0 0">Har bir bilet — 20 savol, 25 daqiqa, 2 tagacha xato mumkin.</p></div></div>
 <div class="bst"><div><b class="g">${P}</b><small>topshirildi</small></div><div><b class="r">${F}</b><small>yiqildi</small></div><div><b>${BILETS.length-P-F}</b><small>yechilmagan</small></div></div>
 ${nx>=0?`<button class="btn acc full" style="margin:0 0 16px" data-act="start" data-v="bilet" data-a="${nx}">${nx+1}-biletni boshlash</button>`:''}
 <div class="bgrid" style="margin-bottom:26px">${BILETS.map((_,k)=>{const b=bil[k];return `<button class="bt ${b?(b.pass?'ok':'no'):''}" data-act="start" data-v="bilet" data-a="${k}"><b>${k+1}</b><small>${b?b.r+'/20':'20 savol'}</small></button>`}).join('')}</div></div>`}
function vBank(){const tot=BANK.length,dn=BANK.filter(q=>q.id in ans).length,ok=BANK.filter(q=>ans[q.id]===1).length,pc=tot?Math.round(dn/tot*100):0;
 const rows=BT.map(i=>{const p=BANK.filter(q=>q.t===i),d=p.filter(q=>q.id in ans).length,r=p.filter(q=>ans[q.id]===1).length;
  return `<button class="row" data-act="start" data-v="seq" data-a="${i}"><span class="dot" style="background:${D.TCOL[i]}">${BT.indexOf(i)+1}</span><span class="tx"><b>${esc(D.TOP[i])}</b><small>${d} / ${p.length} yechildi${d?' · '+Math.round(r/d*100)+'% to\'g\'ri':''}</small><span class="bar"><i style="width:${d/p.length*100}%"></i></span></span>${IC.chev}</button>`}).join('');
 return `<div class="wrap"><button class="bk" data-act="tab" data-v="today">${IC.chev} Bosh sahifa</button>
 <div class="head"><div><h1>Imtihon savollari</h1><p class="mut" style="margin:6px 0 0">YHQ imtihonida tushadigan ${tot} ta savol — ${BT.length} mavzu bo'yicha.</p></div></div>
 <div class="card bkc"><div class="pgt"><div class="pgn">${pc}<span>%</span></div><span class="pgs">${dn} / ${tot} savol</span><div class="pgk"><span><b class="g">${ok}</b><small>To'g'ri</small></span><span><b class="r">${dn-ok}</b><small>Xato</small></span><span><b class="m">${tot-dn}</b><small>Qoldi</small></span></div></div>
 <div class="prog pgb"><i style="width:${Math.max(2,pc)}%"></i></div>
 <button class="btn acc full" data-act="start" data-v="seq" data-a="">${dn?(dn<tot?'Davom etish — '+(BANK.findIndex(q=>!(q.id in ans))+1)+'-savoldan':'Qaytadan ko\'rib chiqish'):'Boshlash — 1-savoldan'}</button>
 <p class="mut" style="margin:0;font-size:13px">Savollar tartib bilan, 20 tadan beriladi. Yechganingiz saqlanadi — keyingi safar qolgan joyingizdan davom etasiz.</p></div>
 <div class="head" style="margin-top:22px"><h2>Mavzular</h2><span class="pill">${BT.length} mavzu</span></div><div class="list tlist">${rows}</div>
 <button class="btn ghost full" style="margin:14px 0 26px" data-act="catt" data-v="0">📖 Savollar va javoblar katalogi</button></div>`}
function vTrain(){
 let tn=0;const rows=D.TOP.map((t,i)=>{if(!t)return '';tn++;const p=pool(i),d=p.filter(q=>ans[q.id]===1).length;
  return `<button class="row" data-act="start" data-v="topic" data-a="${i}"><span class="dot" style="background:${D.TCOL[i]}">${tn}</span><span class="tx"><b>${esc(t)}</b><small>${d} / ${p.length} yechildi</small><span class="bar"><i style="width:${d/p.length*100}%"></i></span></span>${IC.chev}</button>`}).join('');
 return `<div class="wrap"><div class="head"><h1>Mashq</h1><span class="pill">${BANK.length} savol</span></div>
 <div class="grid g2" style="margin-bottom:22px">
  <button class="hero" style="text-align:left" data-act="start" data-v="exam"><div class="road"></div><span class="pill" style="background:rgba(255,255,255,.12);color:inherit">Javoblar ko'rinadi</span><div><h2 style="font-size:26px">Mashq imtihoni</h2><p style="opacity:.7;margin:6px 0 0">20 savol · 25 daqiqa · 2 tagacha xato${best!=null?' · eng yaxshi: '+best+'/20':''}</p></div></button>
  <div class="qa">${tileQ('smart',IC.today,'Aqlli mashq','Xatolar qaytariladi','#5BC0DE')}${tileQ('wrong',IC.redo,'Xatolarim',wrongIds().length+' ta','#12b76a')}${tileQ('marks',IC.mark,'Saqlanganlar',marks.size+' ta','#3A506B')}${tileQ('real',IC.exam,'Haqiqiy imtihon',isPro()?'Izohsiz · 3-xatoda tugaydi':'Pro','#5BC0DE')}${tileQ('signs',IC.signs,'Belgilar testi',SG.length+' ta belgi','#D97706')}<button class="tile" data-act="catt" data-v="12"><span class="ico" style="color:#ff4a3d">${IC.learn}</span><span><b>Savollar katalogi</b><small>Javob, qoida va bilet</small></span></button></div>
 </div>
 <button class="bcard" data-act="tab" data-v="bilets"><span class="bci">${IC.ticket}</span><span class="tx"><b>Biletlar</b><small>${BILETS.length} ta bilet · ${Object.values(bil).filter(b=>b.pass).length} tasi topshirildi</small></span>${IC.chev}</button>
 <button class="bcard bk2" data-act="tab" data-v="bank"><span class="bci">${IC.book}</span><span class="tx"><b>Imtihon savollari</b><small>${BANK.length} ta savol · ${BT.length} mavzu</small></span>${IC.chev}</button>
 <div class="head"><h2>Mavzular</h2></div><div class="list tlist">${rows}</div></div>`;
}
function vSigns(){
 const cats=['Barchasi',...D.CATS],list=signCat==='Barchasi'?SG:SG.filter(s=>s.c===signCat);
 const cnt=c=>c==='Barchasi'?SG.length:SG.filter(s=>s.c===c).length;
 return `<div class="wrap"><div class="sgbar"><div class="sgtop"><h2>Yo'l belgilari <small>${SG.length}</small></h2><button class="btn acc sm" data-act="start" data-v="signs">▶ Test</button></div>
 <label class="srch"><span class="si">${IC.search}</span><input class="in" id="sgq" type="search" placeholder="Nomi yoki raqami: 2.4, to'xtash…" autocomplete="off" enterkeyhint="search"></label>
 <div class="sgch">${cats.map(c=>`<button class="${c===signCat?'on':''}" data-act="cat" data-v="${esc(c)}">${esc(c==='Barchasi'?'Hammasi':c)} <i>${cnt(c)}</i></button>`).join('')}</div></div>
 ${signCat!=='Barchasi'?`<p class="mut sginfo">${esc(D.CATINFO[signCat])}</p>`:''}
 <p class="mut" id="sgnone" hidden style="text-align:center">Hech narsa topilmadi</p><div class="stiles">${list.map(s=>`<button class="sg-tile" data-act="sign" data-v="${s.id}" data-k="${esc((s.n+' '+(s.id||'')+' '+(s.c||'')).toLowerCase())}">${s.svg}<span>${esc(s.n)}</span></button>`).join('')}</div></div>`;
}
function vLearn(){
 if(ytOn)return vYT();
 if(lesson!=null)return vLesson();
 return `<div class="wrap"><div class="head"><div><h1>Darsliklar</h1><p class="mut" style="margin:6px 0 0">Qisqa, aniq va imtihonga yo'naltirilgan darslar.</p></div>${isPro()?`<span class="pill pro">${(PLN[PLAN]||PLN.free)[1]} faol</span>`:'<button class="btn acc" data-act="pro">PRO / VIP</button>'}</div>
 <div class="list"><button class="row" data-act="yt"><span class="dot" style="background:#ff0033;color:#fff">▶</span><span class="tx"><b>YHQ video darslari</b><small>${VC.filter((_,i)=>vcDone(i)).length}/${VC.length} dars · ketma-ket · bepul</small></span>${IC.chev}</button>${D.LESSONS.map((l,i)=>{const lock=!l.free&&!isPro();
  return `<button class="row" data-act="lesson" data-v="${i}"><span class="dot" style="background:${lock?'var(--soft)':'var(--ink)'};color:${lock?'var(--mut)':'var(--acc)'}">${lock?IC.lock:i+1}</span><span class="tx"><b>${esc(l.t)}</b><small>${l.m} daqiqa o'qish${l.free?' · bepul':' · Pro'}</small></span>${IC.chev}</button>`}).join('')}</div></div>`;
}
/* ---------- Video kurs: ketma-ket, har darsdan keyin 3 savol ---------- */
const VC=[
 ['uZAF4paywl8','Umumiy texnik reglament',"5:26",['texnik','nosoz','tormoz','shina']],
 ['sp_x55irQ2Y',"Haydovchi, piyoda va yo'lovchilarning vazifalari","1:22",['haydovchi','piyoda',"yo'lovchi"]],
 ['Do4yAp7N-lw',"Bolalar guruhini tashish","0:35",['bola','guruh']],
 ['JySGvVAohm4',"«Kar haydovchi» belgisi","0:27",['kar ','tanib olish','belgisi']],
 ['6xwuMBi9x0c',"Boshqarishni o'rgatishda transport vositasi","0:28",["o'rgat",'instruktor','tanib olish']],
 ['6sSmIKpxOAQ',"«Tezlik cheklangan» belgisi","0:42",['tezlik']],
 ['FC-o8aSEljk',"«Xavfli yuk» belgisi","0:33",['xavfli yuk','yuk']],
 ['pvWwOiQ9fVY',"«Katta o'lchamli yuk» belgisi","0:24",["o'lcham",'yuk']],
 ['oQqMuZwOzwg',"Uzun o'lchamli transport vositasi","0:52",["uzun",'tirkama',"o'lcham"]],
 ['KNh511yFOms',"«Avtopoyezd» belgisi","0:39",['avtopoyezd','tirkama','shatak']],
 ['6LZ1x3SRv-k',"Tishli (shipli) shinali transport vositasi","0:43",['shina','shipli','tanib olish']],
 ['XXPgQd2Q_cQ',"Velosiped va aravalarning harakatlanishi","0:36",['velosiped','arava','hayvon']],
 ['Ye25Efz6j_Q',"Temir yo'l kesishmalari orqali harakatlanish","8:54",["temir yo'l",'kesishma','shlagbaum']],
 ['vHzhYJM9_Oc',"Navbatni svetofor belgilaydigan chorraha","8:48",['svetofor']],
 ['ngKT_f5BVkU',"Navbatni tartibga soluvchi belgilaydigan chorraha","12:23",['tartibga soluvchi']],
 ['l5AEwpyVk2w',"Asosiy yo'l ikkinchi darajali yo'l bilan kesishgan chorraha","24:02",["asosiy yo'l","ikkinchi darajali"]],
 ['TcmiqTkzSzg',"Teng ahamiyatli yo'llar chorrahasi — 1-qism","18:34",['teng ahamiyat',"o'ngdan"]],
 ['eH-2T8oNp40',"Teng ahamiyatli yo'llar chorrahasi — 2-qism","17:08",['teng ahamiyat','tramvay']],
 ['4TjCk7B0ZCk',"Mexanik transport vositalarini shatakka olish","—",['shatak','tirkama']],
 ['XGG3tNF1svw',"Shatakka olish: mavzu bo'yicha testlar","—",['shatak']],
 ['Z2VayGMcyUc',"Shablon testlar tahlili","13:10",['chorraha','belgi']],
 ['C89GwaFUa4s',"Amaliy imtihon: mashqlar ro'yxati va ketma-ketligi","9:48",['manyovr','burilish','to\'xta']]];
let vcS=(()=>{try{return JSON.parse(localStorage.getItem('pp2_vc')||'{}')}catch(e){return {}}})();
const vcSave=()=>{try{localStorage.setItem('pp2_vc',JSON.stringify(vcS))}catch(e){}};
const vcDone=i=>!!(vcS[i]&&vcS[i].q);
const vcOpen=i=>(i<5||isPro())&&(i===0||vcDone(i-1));
let vcQ=null,vcP=null,vcT=null;
function vcPick(i,round){const kw=VC[i][3],r=rng(hash(VC[i][0]+':'+round));
 const txt=q=>(q.q+' '+(q.e||'')).toLowerCase();
 let pool=QS.filter(q=>kw.some(k=>txt(q).includes(k)));if(pool.length<3)pool=pool.concat(QS.filter(q=>!pool.includes(q)&&q.t!==12&&q.t!==13));
 return shuf(pool,r).slice(0,3).map(q=>({id:q.id,o:shuf(q.o,r),pk:null}))}
function vcQuizHTML(i){const s=vcS[i]||{};
 if(!s.w)return `<div class="vcl">🔒 <span>Savollar video oxirigacha ko'rilgach ochiladi.</span><b id="vcpct">${Math.round((s.p||0)*100)}%</b></div>`;
 if(s.q)return `<div class="vcok">✅ <b>Dars tugatildi!</b>${i+1<VC.length?`<button class="btn acc full" style="margin-top:12px" data-act="ytp" data-v="${i+1}">Keyingi dars → ${esc(VC[i+1][1])}</button>`:'<p class="mut">Barcha video darslarni tugatdingiz! 🎉</p>'}</div>`;
 if(!vcQ||vcQ.i!==i)vcQ={i,round:(s.r||0),qs:vcPick(i,s.r||0),k:0};
 const done=vcQ.qs.every(x=>x.pk!=null);
 if(done){const ok=vcQ.qs.filter(x=>x.pk===QI[x.id].o[0]).length;
  return `<div class="vcres ${ok===3?'g':''}"><b>${ok} / 3 to'g'ri</b>${ok===3?'':`<p class="mut">Keyingi darsga o'tish uchun 3 ta savolning hammasiga to'g'ri javob bering. Videoni qayta ko'ring — keyin yangi savollar ochiladi.</p><button class="btn full" data-act="vcretry">↺ Qayta ko'rish</button>`}</div>`}
 const x=vcQ.qs[vcQ.k],q=QI[x.id];
 return `<div class="vcq"><div class="vch"><span class="pill">${vcQ.k+1} / 3 savol</span><span class="mut" style="font-size:12px">Dars bo'yicha tekshiruv</span></div>
 ${q.img?`<div class="pic ${q.t===13?'sg':''}">${q.img}</div>`:''}<p class="qt">${esc(q.q)}</p>
 <div class="opts">${x.o.map((o,k)=>{let c='';if(x.pk!=null){if(o===q.o[0])c='ok';else if(o===x.pk)c='no'}return `<button class="opt ${c}" data-act="vcans" data-v="${k}" ${x.pk!=null?'disabled':''}><span class="k">${'ABCDE'[k]}</span><span>${esc(o)}</span></button>`}).join('')}</div>
 ${x.pk!=null?`<button class="btn full" style="margin-top:12px" data-act="vcnext">${vcQ.k<2?'Keyingi savol →':'Natijani ko\'rish'}</button>`:''}</div>`}
const vcPaint=()=>{const e=document.getElementById('vcq');if(e&&ytCur!=null)e.innerHTML=vcQuizHTML(ytCur)};
function vcPlayer(i){clearInterval(vcT);vcP=null;const id=VC[i][0];
 const mk=()=>{const el=document.getElementById('ytbox-p');if(!el)return;vcP=new window.YT.Player(el,{videoId:id,host:'https://www.youtube-nocookie.com',playerVars:{rel:0,playsinline:1,modestbranding:1,iv_load_policy:3,disablekb:1},events:{onStateChange:e=>{if(e.data===0){const s=vcS[i]=vcS[i]||{};if((s.p||0)>=.6){s.w=1;s.p=1;vcSave();vcPaint()}}}}});
  let last=null;vcT=setInterval(()=>{try{if(!vcP||!vcP.getPlayerState||ytCur!==i)return;const st2=vcP.getPlayerState(),t=vcP.getCurrentTime(),d=vcP.getDuration();
   if(st2===1&&last!=null&&t>last&&t-last<2.5){const s=vcS[i]=vcS[i]||{};s.sec=(s.sec||0)+(t-last);s.p=d?Math.min(1,s.sec/d):0;if(!s.w&&s.p>=.85){s.w=1;vcSave();vcPaint()}else{const pe=document.getElementById('vcpct');if(pe)pe.textContent=Math.round(s.p*100)+'%'}if(Math.random()<.1)vcSave()}
   last=t}catch(e){}},1000)};
 if(window.YT&&window.YT.Player)mk();else{window.onYouTubeIframeAPIReady=()=>mk();if(!document.getElementById('ytapi')){const s=document.createElement('script');s.id='ytapi';s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}}}
function vYT(){
 if(ytCur==null){const dn=VC.filter((_,i)=>vcDone(i)).length;
  return `<div class="narrow"><div class="qhead"><button class="iconbtn" data-act="ytx" aria-label="Orqaga">${IC.x}</button><span class="mut" style="font-weight:700">Video kurs</span></div>
  <h1 style="margin-bottom:4px">YHQ video darslari</h1><p class="mut" style="margin:0 0 10px;font-size:13px">Muallif: <a href="${YTC.chUrl}" target="_blank" rel="noopener">${esc(YTC.ch)}</a> · YouTube</p>
  <div class="vcbar"><i style="width:${dn/VC.length*100}%"></i></div><p class="mut" style="font-size:13px;margin:6px 0 14px">${dn} / ${VC.length} dars tugatildi · har darsdan keyin 3 ta savol</p>
  <div class="list">${VC.map((v,i)=>{const op=vcOpen(i),dd=vcDone(i);return `<button class="row vcr ${dd?'dn':''} ${op?'':'lk'}" ${op?`data-act="ytp" data-v="${i}"`:(i>=5&&!isPro()?'data-act="pro"':'disabled')}><span class="ytth"><img src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg" alt="" loading="lazy"><b>${i+1}</b>${op?'':'<em>🔒</em>'}</span><span class="tx"><b>${esc(v[1])}</b><small>${dd?'✅ Tugatildi':op?'▶ '+v[2]:(i>=5&&!isPro()?'🔒 PRO tarifida':'🔒 Oldingi darsni tugating')}</small></span></button>`}).join('')}</div></div>`}
 const i=ytCur,v=VC[i];
 return `<div class="narrow"><div class="qhead"><button class="iconbtn" data-act="ytx" aria-label="Orqaga">${IC.x}</button><span class="mut" style="font-weight:700">${i+1}-dars / ${VC.length}</span></div>
 <h1 style="margin-bottom:10px;font-size:22px">${esc(v[1])}</h1>
 <div class="yt" id="ytbox" data-v="${v[0]}"><div id="ytbox-p"></div></div>
 <p class="mut" style="font-size:12px;margin:6px 0 14px">Video oxirigacha ko'rilgach (oldinga o'tkazib yuborilmasdan) savollar ochiladi.</p>
 <div id="vcq">${vcQuizHTML(i)}</div></div>`}
function vLesson(){
 const l=D.LESSONS[lesson],tmap={l1:0,l2:1,l3:12,l4:3,l5:4,l6:5,l7:6,l8:7,l9:8,l10:9,l11:10,l12:11};
 const body=lgalFor(l).map(b=>b[0]==='p'?`<p>${esc(b[1])}</p>`:b[0]==='h'?`<h2>${esc(b[1])}</h2>`:b[0]==='li'?`<ul>${b[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:(b[0]==='g'?lgal(b[1]):`<div class="tip">${esc(b[1])}</div>`)).join('');
 return `<div class="narrow lesson"><div class="qhead"><button class="iconbtn" data-act="lessonx" aria-label="Orqaga">${IC.x}</button><span class="mut" style="font-weight:700">${lesson+1}-dars · ${l.m} daqiqa</span></div>
 <h1>${esc(l.t)}</h1><div class="dash"></div>${body}
 <button class="btn full" style="margin-top:20px" data-act="start" data-v="topic" data-a="${tmap[l.id]}">Shu mavzu bo'yicha test</button></div>`;
}
const myId=()=>{if(INTG){try{return TGW.initDataUnsafe.user.id}catch(e){}}const t=prof&&prof.tok;return t?String(t).split('.')[0]:''};
const maskPh=p=>{const d=String(p||'').replace(/\D/g,'');return d.length===12?`+${d.slice(0,3)} ${d.slice(3,5)} *** ${d.slice(8,10)} ${d.slice(10)}`:fph(p)};
const PLN={free:[IC.car,'Bepul','PRO imkoniyatlarini oching'],vip:[IC.star,'PRO','Cheklovsiz savollar va biletlar'],max:[IC.crown,'VIP','Eng to\'liq tarif']};
const pr=(ic,c,t,v,act,a='',extra='')=>`<button class="pr" data-act="${act}" data-v="${a}"><span class="pi" style="background:${c}">${ic}</span><b>${t}</b>${v?`<em>${v}</em>`:''}${extra}${IC.chev}</button>`;
const THN={auto:'Avtomatik',light:"Yorug'",dark:"Qorong'i"};
function vMe(){
 const tot=BANK.filter(q=>q.id in ans).length,s=BANK.filter(q=>ans[q.id]===1).length,acc=tot?Math.round(s/tot*100):0,p=prof||{},P=PLN[PLAN]||PLN.free,id=myId();
 const ph=p.phone?pr(IC.phone,'#3A506B',esc(maskPh(p.phone)),'','noop','','<span class="ok">✔</span>'):(INTG?pr(IC.phone,'#5BC0DE','Telefon raqamini ulash','Ulash','linkph'):'');
 return `<div class="wrap narrow">
 <div class="ph"><div class="avatar">${tgPhoto()?`<img src="${esc(tgPhoto())}" alt="" referrerpolicy="no-referrer">`:esc((cleanNm(p.name)||'P')[0].toUpperCase())}</div><h2>${esc(cleanNm(p.name)||'Mehmon')}</h2>${id?`<button class="idc" data-act="copyid" data-v="${esc(id)}">ID ${esc(id)} ⧉</button>`:''}</div>
 ${IS_ADMIN?'<button class="btn full" style="margin-bottom:16px" data-act="adminp">📊 Admin panel</button>':''}
 <div class="stats4" style="margin-bottom:18px"><div><b>${s}</b><span>to'g'ri yechilgan</span></div><div><b>${acc}%</b><span>aniqlik</span></div><div><b>${streak.n}</b><span>kunlik seriya</span></div><div><b>${best==null?'—':best+'/20'}</b><span>eng yaxshi imtihon</span></div></div>
 <p class="pg">Sizning tarifingiz</p><div class="pgr">
  <div class="tarif"><span class="tc">${P[0]}</span><div><b>${PLAN==='free'?'Bepul tarif':P[1]+' tarif'}</b><small>${PLAN!=='free'&&PUNTIL?subTxt():P[2]}</small></div>${PLAN==='max'?'':`<button class="btn acc sm" data-act="pro"><span class="ai">${IC.bolt}</span>${PLAN==='vip'?'VIP olish':'Yaxshilash'}</button>`}</div>
  ${ph}${pr(IC.receipt,'#1C2541',"To'lovlar tarixi",'','payhist')}</div>
 <p class="pg">Umumiy</p><div class="pgr">
  ${pr(IC.target,'#D97706','Kunlik maqsad',goal()+' ta savol'+(!isPro()?' · bepul '+FREE_Q+' ta':''),'goalc')}
  ${pr(IC.cal,'#3A506B','Imtihon sanasi',exD?esc(exD.split('-').reverse().join('.')):(isPro()?'Belgilash':'🔒 Pro'),'exset')}
  ${pr(IC.archive,'#5BC0DE','Natijalar arxivi',Object.keys(bil).length+' ta bilet','hist')}
  ${pr(IC.bell,'#1C2541','Eslatma vaqti','Botda','openbot')}
  <button class="pr" data-act="tog" data-v="vib"><span class="pi" style="background:#ff4a9d">📳</span><b>Tebranish</b><span class="sw ${p.vib!==false?'on':''}"></span></button>
  ${pr(IC.theme,'#D97706','Mavzu',THN[st.get('theme','dark')],'thm')}
  ${pr(IC.reset,'#3A506B','Progressni qaytadan boshlash','','reset')}</div>
 <p class="pg">Yordam</p><div class="pgr">
  ${pr('🎧','#12b76a',"Biz bilan bog'lanish",'@'+ADMIN_TG,'contact')}
  ${pr(IC.send,'#5BC0DE','Telegram bot','@PravaPro_UzBot','openbot')}
  ${pr(IC.share,'#1C2541','Ulashish',"Do'stlarga yuborish",'share')}
  ${pr('📲','#5BC0DE',"Ilovani o'rnatish","Bosh ekranga qo'shish",'install')}
  ${pr('📖','#D97706',"Qo'llanmani qayta ko'rish",'','guide')}</div>
 <p class="pg">Seriya nishonlari</p><div class="card">${vBadges()}</div>
 ${passed?'<div class="card psd">🎓 <b>Siz imtihondan o\'tgansiz — tabriklaymiz!</b></div>':'<button class="btn acc full" style="margin-top:18px" data-act="passed">🎓 Men imtihondan o\'tdim!</button>'}
 ${INTG?'':'<button class="btn ghost full" style="margin-top:18px;color:var(--no)" data-act="logout">⎋ Chiqish</button>'}
 <p class="note" style="margin-top:18px;text-align:center">PRAVA.GO · ${BANK.length} savol · versiya ${(([...document.scripts].find(x=>/(^|\/)app\.js\?v=/.test(x.getAttribute('src')||''))||{}).getAttribute?.('src')||'v=2').split('v=')[1]}${IS_ADMIN?' · admin PRO':''}</p></div>`;
}
function vQuiz(){
 const fk=quiz.i+':'+(quiz.v??'')+':'+(quiz.picked!=null);const fresh=vQuiz._k!==fk&&quiz.picked==null&&quiz.v==null;vQuiz._k=fk;
 const rv=quiz.v!=null&&quiz.v<quiz.i,vi=rv?quiz.v:quiz.i,pk=rv?quiz.picks[vi]:quiz.picked;
 const it=quiz.items[vi],q=QI[it.id],n=quiz.items.length,ansd=pk!=null;
 const ok=ansd&&it.opts[pk]===q.o[0],last=quiz.i===n-1,fail=timed()&&bad()>2;
 const prog=n<=30?`<div class="segs">${quiz.items.map((_,k)=>`<i class="${k<quiz.res.length?(quiz.mode==='real'?'dn':(quiz.res[k]?'ok':'no')):k===quiz.i?'cur':''}"></i>`).join('')}</div>`:`<div class="lbar"><i style="width:${(quiz.i+1)/n*100}%"></i></div>`;
 const isSign=q.t===13||q.id[0]==='l';
 return `<div class="${q.img?'':'narrow'}" style="${q.img?'max-width:1080px;margin:0 auto':''}">
 <div class="qhead"><button class="iconbtn" data-act="quit" aria-label="Chiqish">${IC.x}</button>${prog}<span class="cnt">${vi+1}/${n}</span>${quiz.left!=null?`<span class="tmr" id="tmr">${fmt(quiz.left)}</span>`:''}<button class="iconbtn ${marks.has(it.id)?'on':''}" data-act="markq" aria-label="Saqlash">${IC.mark}</button></div>
 <div class="qbody ${q.img?'img':''}">
  ${q.img?`<div class="pic ${isSign?'sg':''}">${q.img}</div>`:''}
  <div><span class="tag">${esc(q.t===13?(sgOf(q)?sgOf(q).c+' belgilar':"Yo'l belgilari"):D.TOP[q.t])}${BPOS[q.id]?` · ${BPOS[q.id][0]}-bilet, ${BPOS[q.id][1]}-savol`:''}</span><p class="qt">${esc(q.q)}</p>
  <div class="opts ${fresh?'fresh':''}">${it.opts.map((o,j)=>{let c='';if(quiz.mode==='real'&&!rv){if(j===pk)c='sel'}else if(ansd){if(o===q.o[0])c='ok';else if(j===pk)c='no'}return `<button class="opt ${c}" data-act="pick" data-v="${j}" ${ansd?'disabled':''}><span class="k">F${j+1}</span><span>${esc(o)}</span></button>`}).join('')}</div>
  ${ansd&&quiz.mode!=='real'?`<div class="fb ${ok?'ok':'no'}"><span class="ic">${ok?IC.ok:IC.no}</span><div><b>${ok?'To\'g\'ri javob':'Noto\'g\'ri. To\'g\'ri javob: F'+(it.opts.indexOf(q.o[0])+1)}</b>${fail&&!rv?'3-xato — topshirilmadi':''}</div></div>${ruleBox(q)}`:''}
  <div class="next nav2">${quiz.mode==='real'&&!rv?'<p class="mut" style="text-align:center;font-size:12px;margin:4px 0 0">Haqiqiy imtihon: javob ko\'rsatilmaydi, 3-xatoda imtihon tugaydi.</p>':(vi>0?`<button class="btn ghost" data-act="qprev">← Oldingi</button>`:'')+(rv?`<button class="btn full" data-act="qfwd">Keyingi →</button>`:ansd?`<button class="btn full acc" data-act="next">${last||fail?'Natijani ko\'rish':'Keyingi savol →'}</button>`:'')}</div>
  </div></div></div>`;
}
function vResult(){
 const r=quiz.done,N=quiz.items.length,stop=r.tot<N,bk=[];quiz.items.slice(0,quiz.res.length).forEach((it,k)=>{if(quiz.res[k]===0)bk.push([it,k])});
 let title,col='go';
 if(timed()){title=r.pass?'Topshirildi — 18+ to\'g\'ri':(stop&&bad()>2?'3 ta xato — imtihon '+r.tot+'-savolda tugadi':stop&&quiz.left<=0?'Vaqt tugadi — '+r.tot+'-savolda to\'xtadi':'Topshirilmadi — kamida 18 ta to\'g\'ri kerak');col=r.pass?'go':'no'}
 else if(quiz.mode==='daily'){if(stop){title=(!isPro()&&r.tot<goal()?'Bepul limit tugadi — ':'')+r.tot+' / '+N+' savol yechildi';col='warn'}else if(r.pass){title='Bugungi reja bajarildi ✓'}else{title='Reja bajarildi — '+bk.length+' ta xatoni ko\'rib chiqing';col='warn'}}
 else{title=stop?r.tot+'-savolda to\'xtadi':(r.pass?'Ajoyib natija':'Yana biroz mashq');col=stop||!r.pass?'warn':'go'}
 const C={go:['var(--go-bg)','var(--go)'],no:['var(--no-bg)','var(--no)'],warn:['rgba(255,170,0,.16)','#D97706']}[col];
 return `<div class="narrow"><div style="padding:20px 0 10px"><span class="mut" style="font-weight:700">${esc(quiz.title)}</span>
 <div class="score stamp" data-count="${r.right}">${r.right}<span>/${N}</span></div>
 <p class="mut" style="margin:-4px 0 10px;font-weight:700">${r.right} ta to'g'ri · ${r.tot-r.right} ta xato${stop?' · '+(N-r.tot)+' ta yechilmadi':''}</p>
 <span class="verdict stamp2" style="background:${C[0]};color:${C[1]}">${title}</span>
 ${r.time?`<p class="mut" style="margin:8px 0 0">Sarflangan vaqt: ${fmt(r.time)}</p>`:''}
 ${quiz.mode==='daily'?`<p class="mut" style="margin:4px 0 0">Seriya: ${streak.n} kun. Ertangi ${goal()} ta savol ${prof&&prof.sms?esc(prof.time||'09:00')+' da SMS bilan keladi':'tayyor bo\'ladi'}.</p>`:''}</div>
 <div class="dash"></div>
 <div style="display:flex;gap:10px;flex-wrap:wrap">${bk.length?`<button class="btn acc" data-act="retryw">Xatolarni qayta yechish (${bk.length})</button>`:''}${quiz.mode==='daily'?'':`<button class="btn" data-act="start" data-v="${quiz.mode}" data-a="${quiz.arg??''}">Qaytadan</button>`}<button class="btn ghost" data-act="tab" data-v="today">Bosh sahifa</button></div>
 ${bk.length?`<h2 style="margin:28px 0 12px">Xatolar tahlili</h2><div class="list">${bk.map(([it,k])=>{const q=QI[it.id],mine=quiz.picks[k]!=null?it.opts[quiz.picks[k]]:null;return `<div class="row xr" style="align-items:flex-start">${q.img?`<span class="xri">${q.img.replace('<svg ','<svg width="64" height="64" ')}</span>`:''}<span class="tx"><b style="font-weight:700">${esc(q.q)}</b>${mine!=null?`<small class="xmine">✗ Sizning javobingiz: ${esc(mine)}</small>`:''}<small class="xok">✓ To'g'ri javob: ${esc(q.o[0])}</small></span></div>`}).join('')}</div>`:''}</div>`;
}
function vLogin(){
 const e=loginErr,d=loginV;
 return `<div class="ob"><div>
 <div class="hero" style="min-height:150px;margin-bottom:22px"><div class="road"></div><span class="pill" style="background:rgba(255,255,255,.12);color:inherit">PRAVA.GO</span><div><div class="big" style="font-size:30px">Shaxsiy panel</div><p style="opacity:.7;margin:6px 0 0">Natijalar va tarif har qanday qurilmada</p></div></div>
 <h1>Kirish</h1><p class="mut" style="margin:6px 0 4px">Telegram botdagi ismingiz va botga ulangan telefon raqamingizni kiriting.</p>
 <form data-form="login"><label class="f" for="ln">Ism</label><input class="in" id="ln" name="name" autocomplete="given-name" required maxlength="40" value="${esc(d.name||'')}" placeholder="Masalan, Nodir">
 <label class="f" for="lp">Telefon raqami</label><input class="in" id="lp" name="phone" inputmode="tel" autocomplete="tel" required value="${esc(d.phone||'+998 ')}" placeholder="+998 90 123 45 67">
 ${e?`<p role="alert" style="color:var(--no);font-weight:700;margin:12px 0 0">${esc(e.msg)}</p>`:''}
 <button class="btn full" style="margin-top:18px" ${loginBusy?'disabled':''}>${loginBusy?'Tekshirilmoqda…':'Kirish'}</button></form>
 ${e&&e.code==='no_user'?`<a class="btn acc full" style="margin-top:10px" href="${BOT}?start=phone" target="_blank" rel="noopener">Telegram botda raqamni ulash</a>`:''}
 <p class="note" style="margin-top:16px">Hisobingiz yo'qmi? <a href="${BOT}?start=phone" target="_blank" rel="noopener">@PravaPro_UzBot</a> ni oching va raqamingizni yuboring — so'ng shu yerda kiring.</p>
 </div></div>`;
}
let gd=0;
const GUIDE=[
 ['📅','Har kuni 20 ta yangi savol',"Bot har kuni eslatadi. 15 daqiqada yechasiz, yechilgan savol qayta tushmaydi.",['Kunlik topshiriq','Seriya','Eslatma']],
 ['🎫','Biletlar va imtihon',"Haqiqiy imtihon kabi: 20 savol, 25 daqiqa, 2 tagacha xato. Har bir biletni alohida topshiring.",[BILETS.length+' ta bilet','25 daqiqa','Natija']],
 ['🚦','Chorrahalar, belgilar, xatolar',"Haqiqiy rasmli chorrahalar, yo'l belgilari va xatolaringiz ustida aqlli mashq.",['Rasmli chorraha','Belgilar','Xatolarim']]];
function vGuide(){const g=GUIDE[gd],last=gd===GUIDE.length-1;
 return `<div class="gd"><div class="gd-top"><span class="gd-n">${gd+1} / ${GUIDE.length}</span>${last?'':'<button class="gd-skip" data-act="gdone">O\'tkazib yuborish</button>'}</div>
 <div class="gd-art"><div class="road"></div><span class="gd-ic">${g[0]}</span></div>
 <h1>${esc(g[1])}</h1><p class="mut">${esc(g[2])}</p><div class="gd-ch">${g[3].map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div>
 <div class="gd-bot"><div class="gd-dots">${GUIDE.map((_,k)=>`<i class="${k===gd?'on':''}"></i>`).join('')}</div>
 <button class="btn full" data-act="${last?'gdone':'gnext'}">${last?'Boshlash 🚀':'Davom etish →'}</button></div></div>`}
function vOnboard(){
 const st3=[0,1,2].map(k=>`<i class="${k<=ob?'on':''}"></i>`).join('');
 let b='';
 if(ob===0)b=`<div class="hero" style="min-height:200px;margin-bottom:20px"><div class="road"></div><span class="pill" style="background:rgba(255,255,255,.12);color:inherit">PRAVA.GO</span><div><div class="big" style="font-size:44px">Kuniga<br>20 savol.</div><p style="opacity:.7;margin:10px 0 0">Imtihonga qadar xotirjam tayyorgarlik.</p></div></div>
  <ul class="mut" style="padding-left:18px;margin:0 0 24px;line-height:1.9"><li>400+ YHQ savoli, 116 ta chorraha holati</li><li>Har kuni Telegram'da eslatma</li><li>Mashq va haqiqiy imtihon rejimlari</li></ul>
  <button class="btn full" data-act="ob" data-v="1">Boshlash</button>`;
 if(ob===1)b=`<h1>Tanishib olaylik</h1><p class="mut">Kunlik savollar shu raqamga SMS bilan yuboriladi.</p>
  <form data-form="ob1"><label class="f" for="nm">Ismingiz</label><input class="in" id="nm" name="name" autocomplete="given-name" required value="${esc(obData.name||'')}" placeholder="Masalan, Aziz">
  <label class="f" for="ph">Telefon raqami</label><input class="in" id="ph" name="phone" inputmode="tel" autocomplete="tel" value="${esc(obData.phone||'+998 ')}" placeholder="+998 90 123 45 67">
  ${obData.otp?`<label class="f" for="cd">SMS kod</label><input class="in" id="cd" name="code" inputmode="numeric" maxlength="6" placeholder="6 xonali kod">`:''}
  <button class="btn full" style="margin-top:22px">${obData.otp?'Tasdiqlash':'Davom etish'}</button></form>
  <button class="btn ghost full" style="margin-top:10px" data-act="ob" data-v="2">Raqamsiz davom etish</button>`;
 if(ob===2)b=`<h1>Kunlik reja</h1><p class="mut">Qachon va nechta savol yechmoqchisiz?</p>
  <label class="f">Kunlik maqsad</label><div class="seg">${[10,20,30].map(g=>`<button class="${g===(obData.goal||20)?'on':''}" data-act="obgoal" data-v="${g}">${g} savol</button>`).join('')}</div>
  <label class="f" for="tm">SMS vaqti</label><select class="in" id="tm" data-ch="obtime">${['07:00','08:00','09:00','12:00','18:00','20:00','21:00'].map(t=>`<option ${t===(obData.time||'09:00')?'selected':''}>${t}</option>`).join('')}</select>
  <div class="set" style="margin-top:8px"><div><b>SMS eslatma</b><small>${obData.phone&&obData.phone.replace(/\D/g,'').length>=12?esc(obData.phone):'Telefon kiritilmagan'}</small></div><button class="sw ${obData.sms!==false&&obData.phone?'on':''}" data-act="obsms"></button></div>
  <button class="btn full" style="margin-top:22px" data-act="obdone">Tayyor</button>`;
 return `<div class="ob"><div><div class="steps">${st3}</div>${b}</div></div>`;
}
const prOn=()=>{try{return !!(PROMO&&PROMO.pct)}catch(e){return false}};
const PLANS_UI=[
 {k:'vip',name:'PRO',pr:'25 000',ic:IC.star,f:['Cheksiz testlar — 1235 ta imtihon savoli','Barcha '+BILETS.length+' ta bilet','Cheksiz «Haqiqiy imtihon» simulyatori','Xatolar tarixi va aqlli takrorlash','Cheksiz saqlangan savollar','Barcha '+VC.length+' ta video dars','Imtihon sanasi bo\'yicha o\'qish taqvimi','Imtihonga tayyorlik tahlili']},
 {k:'max',name:'VIP',pr:'79 000',ic:IC.crown,top:1,f:['PRO\'dagi hamma narsa','3D avtodrom: amaliy imtihonni haydab mashq qilish','AI shaxsiy ustoz (chat, ovozli savol)','Hamma savolga ovozli maslahat','AI rasm tahlili: belgini suratga oling','Shaxsiy reja va xatolar mashg\'uloti (AI)','Har dushanba haftalik AI hisobot','Imtihondan o\'tish ehtimoli','👑 VIP belgisi va ustuvor yordam']}];
const CMP=[['Kunlik savollar',FREE_Q+' ta','Cheksiz','Cheksiz'],['Biletlar','—','✓','✓'],['Haqiqiy imtihon','—','✓','✓'],['Video darslar','5 ta','✓','✓'],['Saqlangan savollar','20 ta','✓','✓'],['Tayyorlik tahlili','—','✓','✓'],['AI ustoz va ovozli izoh','—','—','✓'],['Haftalik AI hisobot','—','—','✓'],['O\'tish ehtimoli','—','—','✓']];
function subTxt(){if(PLAN==='free'||!PUNTIL)return '';const u=new Date(PUNTIL),d=Math.max(0,Math.ceil((u-Date.now())/864e5)),f=x=>x.toISOString().slice(0,10).split('-').reverse().join('.');return (PSINCE?f(new Date(PSINCE))+' — ':'')+f(u)+' gacha · '+d+' kun qoldi'}
function plansHTML(){return `${PLAN!=='free'?`<div class="subnow ${PLAN}"><span>${(PLN[PLAN]||PLN.free)[0]}</span><div><b>Faol tarif: ${(PLN[PLAN]||PLN.free)[1]}</b><small>${esc(subTxt())}</small></div></div>`:''}<div class="pln pln2">${PLANS_UI.map(p=>`<div class="pc ${p.k==='max'?'pvip':'ppro'} ${PLAN===p.k?'cur':''}">${p.top?'<span class="pbd">Eng to\'liq</span>':''}
 <div class="ph"><span class="pi">${p.ic}</span><b>${p.name}</b></div><div class="pp">${prOn()?`<s style="opacity:.55;font-size:.55em;margin-right:6px">${p.pr}</s><span>${prPromo(p.k).toLocaleString('ru')}</span>`:`<span>${p.pr}</span>`} so'm <small>/ 30 kun</small></div>
 <ul>${p.f.map(x=>`<li>${IC.ok.replace('stroke="#fff"','stroke="currentColor"')}<span>${x}</span></li>`).join('')}</ul>
 ${PLAN===p.k?'<button class="btn full pbtn" data-act="buy" data-v="'+p.k+'">✓ Faol · uzaytirish</button>':(PLAN==='max'&&p.k==='vip'?'<span class="btn full ghost" style="pointer-events:none">VIP\'ga kiritilgan</span>':`<button class="btn full pbtn" data-act="buy" data-v="${p.k}">${p.name} olish</button>`)}</div>`).join('')}</div>
 <details class="cmpd"><summary>Tariflarni solishtirish</summary><table class="cmp"><thead><tr><th></th><th>Bepul</th><th class="cp">PRO</th><th class="cv">VIP</th></tr></thead><tbody>${CMP.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></details>
 <p class="note" style="margin:12px 0 0">${tx(`Qanday olinadi: 1) tugmani bosing — admin (@${ADMIN_TG}) bilan yozishma tayyor xabar bilan ochiladi; 2) admin karta raqamini yuboradi; 3) to'lov chekini yuborasiz — admin tarifni darhol ochadi.`,`Как купить: 1) нажмите кнопку — откроется чат с админом (@${ADMIN_TG}) с готовым сообщением; 2) админ пришлёт номер карты; 3) отправьте чек об оплате — админ сразу откроет тариф.`)} ${tx('Muddat tugagach tarif avtomatik bepulga qaytadi.','По окончании срока тариф автоматически вернётся к бесплатному.')}</p>`}
function vPro(){
 return `<div class="grab"></div><h2 style="margin:0 0 6px;font-size:24px">Imtihonni birinchi urinishda topshiring</h2>
 <p class="mut" style="margin:0 0 14px">Bepul: kuniga ${FREE_Q} ta savol va ${FREE_S} ta belgi.${PLAN!=='free'?` Hozirgi tarif: <b>${(PLN[PLAN]||PLN.free)[1]}</b>.`:''}</p>${plansHTML()}`;
}
function vPaywall(){
 return `<div class="grab"></div><h2 style="margin:0 0 8px;font-size:24px">Bugungi bepul limit tugadi</h2>
 <p class="mut" style="margin:0 0 14px">Bepul tarifda kuniga ${FREE_Q} ta savol va ${FREE_S} ta belgi. Ertaga yana davom etasiz — yoki PRO bilan cheklovsiz yeching.</p>${plansHTML()}
 <button class="btn ghost full" style="margin-top:10px" data-act="close">Ertaga davom etaman</button>`;
}

function vSign(id){const s=SG[id];return `<div class="grab"></div><div class="pic sg" style="margin-bottom:16px">${s.svg}</div><span class="tag">${esc(s.c)}</span><h2 style="font-size:24px;margin:6px 0 8px">${esc(s.n)}</h2><p style="font-size:17px;margin:0 0 8px">${esc(s.m)}</p><p class="mut" style="margin:0 0 18px">${esc(D.signInfo?D.signInfo(s):D.CATINFO[s.c])}</p><button class="btn full" data-act="close">Yopish</button>`}
function vPayHist(){const P=PLN[PLAN]||PLN.free;return `<div class="grab"></div><h2>To'lovlar tarixi</h2>
 <div class="tarif" style="margin:6px 0 14px"><span class="tc">${P[0]}</span><div><b>Hozirgi tarif: ${P[1]}</b><small>${PLAN!=='free'&&PUNTIL?esc(PUNTIL.slice(0,10))+' gacha faol':'Bepul tarif'}</small></div></div>
 <p class="mut" style="font-size:14px;line-height:1.55">To'lovlar karta orqali qabul qilinadi. Chekni <b>@${ADMIN_TG}</b> ga yuborasiz, admin tekshirib tarifni ochadi. Har bir to'lov bo'yicha savol bo'lsa, ID raqamingiz bilan yozing.</p>
 <div style="display:grid;gap:10px;margin-top:10px"><button class="btn full" data-act="contact">✍️ @${ADMIN_TG} ga yozish</button>${PLAN==='max'?'':'<button class="btn ghost full" data-act="pro">Tariflarni ko\'rish</button>'}</div>`}
function vHist(){const ks=Object.keys(bil).map(Number).sort((a,b)=>a-b);
 return `<div class="grab"></div><h2>Natijalar arxivi</h2>
 <div class="stats4" style="margin:8px 0 14px"><div><b>${ks.filter(k=>bil[k].pass).length}</b><span>topshirilgan bilet</span></div><div><b>${ks.filter(k=>!bil[k].pass).length}</b><span>yiqilgan bilet</span></div><div><b>${best==null?'—':best+'/20'}</b><span>eng yaxshi imtihon</span></div><div><b>${wrongIds().length}</b><span>xato savol</span></div></div>
 ${ks.length?`<div class="list">${ks.map(k=>`<button class="row" data-act="start" data-v="bilet" data-a="${k}"><span class="dot" style="background:${bil[k].pass?'var(--go)':'var(--no)'};color:#fff">${k+1}</span><span class="tx"><b>${k+1}-bilet</b><small>${bil[k].r}/20 · ${bil[k].pass?'topshirildi ✓':'topshirilmadi'}</small></span>${IC.chev}</button>`).join('')}</div>`:'<p class="mut">Hali bilet yechilmagan. Bosh sahifadagi biletlardan boshlang.</p>'}`}
/* ---------- Jang 1×1 ---------- */
let du={ph:'lobby',me:null,id:null,s:null,off:0,t0:0,q:0,pk:null,ok:null,right:null,busy:false},duT=null,duT2=null;
const dapi=async(p,b)=>{const h=authH();if(!h||!TGAPI)throw new Error('auth');const r=await fetch(TGAPI+'/api/duel/'+p,{method:b?'POST':'GET',headers:{...h,...(b?{'Content-Type':'application/json'}:{})},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));if(!r.ok&&r.status!==409)throw Object.assign(new Error('http'),{status:r.status,j});return j};
const sNow=()=>Date.now()/1000+du.off;
const duStop=()=>{clearInterval(duT);clearInterval(duT2);duT=duT2=null};
const duAv=(n,c)=>`<span class="dav" style="${c?'background:'+c:''}">${esc((n||'?')[0].toUpperCase())}</span>`;
async function duJoin(code){try{const r=await fetch(TGAPI+'/api/duel2/join',{method:'POST',headers:{...authH(),'Content-Type':'application/json'},body:JSON.stringify({code})});const j=await r.json();
 if(j.status==='match'){tab='duel';du.ph='vs';duStart(j.id);return}toast(j.error==='self'?"Bu o'zingizning taklifingiz":j.error==='taken'?'Bu jang allaqachon boshlangan':'Taklif muddati tugagan')}catch(e){}}
async function duLobby(){du={ph:'lobby',me:du.me,id:null,s:null,off:0,t0:0,q:0,pk:null,ok:null,right:null,busy:false};duStop();tab='duel';render();
 try{du.me=await dapi('me');if(tab==='duel'&&du.ph==='lobby')render()}catch(e){if(tab==='duel')render()}}
async function duFind(bot){try{const r=await dapi('find',bot?{bot:1}:{});if(r.status==='match'){duStart(r.id);return}du.queue=r.queue||0}catch(e){toast("Server bilan bog'lanib bo'lmadi");duLobby()}}
function duSearch(){if(du.ph==='search')return;du.ph='search';du.t0=Date.now();render();duFind();duStop();duT=setInterval(()=>{if(du.ph!=='search')return;duFind()},2200);duT2=setInterval(()=>{if(du.ph==='search'){const e=document.getElementById('dsec');if(e)e.textContent=Math.round((Date.now()-du.t0)/1000)+' s';const b=document.getElementById('dbot'),nn=document.getElementById('dnone');if(Date.now()-du.t0>12000){if(b)b.hidden=false;if(nn)nn.hidden=false}}},1000)}
async function duPoll(){if(!du.id)return;try{const s=await dapi('state?id='+du.id);if(s.error)return;du.off=s.now-Date.now()/1000;du.s=s;
  if(s.status==='done'){du.ph='end';duStop();vib('done');render();return}
  const left=s.start-sNow();
  if(left>0){du.ph='vs'}else if(s.me.i>=s.n){du.ph='wait'}else{if(du.ph!=='play'){du.ph='play';du.q=s.me.i;du.qs=sNow()}}
  if(!du.busy)render()}catch(e){}}
function duStart(id){du.id=id;du.ph='vs';duStop();duPoll();duT=setInterval(duPoll,1500);duT2=setInterval(duTick,250)}
function duTick(){if(!du.s)return;
 if(du.ph==='vs'){const e=document.getElementById('dcd'),l=Math.ceil(du.s.start-sNow());if(l<=0){du.ph='play';du.q=du.s.me.i;du.qs=sNow();render();return}if(e&&e.textContent!==String(l)){e.textContent=l;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}
 if(du.ph==='play'&&!du.busy){const el=sNow()-du.qs,e=document.getElementById('dtm');if(e)e.textContent=Math.max(0,Math.ceil(du.s.qt-el));if(el>=du.s.qt)duPick(-1)}}
const duQ=()=>QI[du.s.qids[du.q]];
const duOpts=()=>{const q=duQ();return q?shuf(q.o,rng(hash(du.id+':'+du.q))):[]};
async function duPick(k){if(du.busy||!du.s)return;const q=duQ(),o=duOpts();du.busy=true;du.pk=k;const txt=k>=0?o[k]:'';
 du.ok=null;du.right=q?q.o[0]:null;render();
 try{const r=await dapi('answer',{id:du.id,i:du.q,a:txt});if(r.error==='order'&&r.i!=null){du.q=r.i}else{du.ok=!!r.ok;if(r.right)du.right=r.right;du.s.me.i=du.q+1;if(r.ok)du.s.me.score++}}catch(e){du.ok=false}
 vib(du.ok?'ok':'no');render();
 setTimeout(()=>{du.busy=false;du.pk=null;du.ok=null;if(du.q+1>=du.s.n){du.ph='wait';render();duPoll()}else{du.q++;du.qs=sNow();render()}},du.ok?700:1300)}
function duBar(){const s=du.s,n=s.n;return `<div class="dtop"><div class="dpl">${duAv(s.me.name,'var(--go)')}<span><b>${esc(s.me.name)}</b><small>${s.me.rank.ic} ${esc(s.me.rank.name)}</small></span></div>
 <div class="dsc"><b>${s.me.score}</b><span>⚔</span><b>${s.op.score}</b></div>
 <div class="dpl r"><span><b>${esc(s.op.name)}</b><small>${s.op.rank.ic} ${esc(s.op.rank.name)}</small></span>${duAv(s.op.name,'var(--no)')}</div></div>
 <div class="dprog"><i style="width:${s.me.i/n*50}%"></i><em style="width:${s.op.i/n*50}%"></em></div>`}
function vDuel(){
 const m=du.me,ph=du.ph;
 if(ph==='lobby'||ph==='search'||ph==='invite'){
  const rk=m?m.rank:{ic:'🥉',name:'Bronza'};
  return `<div class="wrap narrow duel"><div class="dhd"><button class="iconbtn" data-act="duquit" aria-label="Orqaga">${IC.x}</button></div>
  <div class="dlogo">⚔️</div><h1 class="dtl">JANG 1×1</h1><p class="dsub">Jonli raqib bilan bellashuv</p>
  <div class="dst"><div><b>${rk.ic}</b><small>${esc(rk.name)}</small></div><div><b>${m?m.pts:0}</b><small>ochko</small></div><div><b>${m?m.w+m.l+m.d:0}</b><small>jang</small></div><div><b>${m?m.w:0}</b><small>g'alaba</small></div></div>
  <div class="card dinfo"><b>Bir xil 10 savol — kim ko'proq to'g'ri topsa, o'sha g'olib.</b><p class="mut">Har savolga 20 soniya. Ochko teng bo'lsa, tezroq tugatgan yutadi. G'alaba +25, mag'lubiyat −10 ochko. Raqib topilmasa, bot bilan o'ynashingiz mumkin.</p></div>
  ${m?`<p class="pg">Unvonlar</p><div class="dranks">${m.ranks.map(r=>`<div class="${r.name===rk.name?'on':''}"><b>${r.ic}</b><span>${esc(r.name)}</span><small>${r.pts}+</small></div>`).join('')}</div>
  <p class="pg">Reyting${m.pos?` · siz ${m.pos}-o'rindasiz`:''}</p><div class="pgr">${m.top.length?m.top.map((t,i)=>`<div class="drow ${t.me?'me':''}"><span class="rk">${i+1}</span>${duAv(t.name)}<b>${esc(t.name)}</b><small>${t.rank.ic} ${t.w} g'alaba</small><em>${t.pts}</em></div>`).join(''):'<p class="mut" style="padding:14px;margin:0">Hali jang bo\'lmagan. Birinchi bo\'ling!</p>'}</div>`:'<p class="mut" style="text-align:center">Yuklanmoqda…</p>'}
  <div class="dcta"><div class="dct2"><button class="btn ghost" data-act="duinv">👥 Do'st bilan</button><button class="btn acc" data-act="dufind">⚔ Raqib qidirish</button></div></div></div>
  ${ph==='invite'?`<div class="sheet ${du.sa==='invite'?'na':''}"><div role="dialog" aria-modal="true" class="dsrch"><div class="grab"></div><h2>Do'stingizni chaqiring</h2><p class="mut">Havolani do'stingizga yuboring. U bosishi bilan jang boshlanadi.</p>
   <div class="icode" id="icode">${esc(du.code||'······')}</div><p class="mut" style="font-size:12px;margin:-4px 0 14px">Kod 15 daqiqa amal qiladi · <span id="dinv">kutilmoqda…</span></p>
   <button class="btn acc full" data-act="dushare">📤 Telegram orqali yuborish</button><button class="btn ghost full" style="margin-top:10px" data-act="ducopy">⧉ Havolani nusxalash</button>
   <button class="btn ghost full" style="margin-top:10px" data-act="ducancel">✕ Bekor qilish</button></div></div>`:''}
  ${ph==='search'?`<div class="sheet ${du.sa==='search'?'na':''}"><div role="dialog" aria-modal="true" class="dsrch"><div class="grab"></div><h2>Raqib qidirilmoqda…</h2><p class="mut">Iltimos, kuting · <span id="dsec">${Math.round((Date.now()-du.t0)/1000)} s</span></p>
   <div class="radar"><i class="sw"></i><i class="r1"></i><i class="r2"></i><span class="blip b1"></span><span class="blip b2"></span><span class="ctr">${duAv(prof&&prof.name||'S','var(--go)')}</span></div>
   <div class="dnone" id="dnone" ${Date.now()-du.t0>12000?'':'hidden'}><b>😔 Hozircha onlayn raqib yo'q</b><span>Qidiruv davom etyapti. Kutmasdan bot bilan o'ynab turishingiz mumkin.</span></div>
   <button class="btn acc full" id="dbot" ${Date.now()-du.t0>12000?'':'hidden'} data-act="dubot">🤖 Bot bilan o'ynash</button>
   <button class="btn ghost full" style="margin-top:10px" data-act="ducancel">✕ Bekor qilish</button></div></div>`:''}`}
 const s=du.s;if(!s)return `<div class="wrap narrow duel"><p class="mut" style="text-align:center;margin-top:30vh">Yuklanmoqda…</p></div>`;
 if(ph==='vs')return `<div class="wrap narrow duel dvs"><div class="vsrow"><div>${duAv(s.me.name,'var(--go)')}<b>${esc(s.me.name)}</b><small>${s.me.rank.ic} ${esc(s.me.rank.name)}</small></div><span class="vs">VS</span><div>${duAv(s.op.name,'var(--no)')}<b>${esc(s.op.name)}</b><small>${s.op.rank.ic} ${esc(s.op.rank.name)}</small></div></div>
  <div class="dcd pop" id="dcd">${Math.max(1,Math.ceil(s.start-sNow()))}</div><p class="mut" style="text-align:center">10 savol · har biriga 20 soniya</p></div>`;
 if(ph==='play'){const q=duQ();if(!q)return '';const o=duOpts(),isSign=q.t===13;const el=Math.max(0,sNow()-du.qs);
  return `<div class="duel dplay">${duBar()}<div class="${q.img?'':'narrow'}" style="${q.img?'max-width:1080px;margin:0 auto':''}">
  <div class="dqh"><span class="pill">${du.q+1} / ${s.n}</span><span class="dtmr"><i style="animation-duration:${s.qt}s;animation-delay:-${el.toFixed(2)}s"></i><b id="dtm">${Math.max(0,Math.ceil(s.qt-el))}</b></span></div>
  <div class="qbody ${q.img?'img':''}">${q.img?`<div class="pic ${isSign?'sg':''}">${q.img}</div>`:''}
  <div><p class="qt">${esc(q.q)}</p><div class="opts">${o.map((x,k)=>{let c='';if(du.busy&&du.ok!==null){if(x===du.right)c='ok';else if(k===du.pk)c='no'}else if(k===du.pk)c='sel';
   return `<button class="opt ${c}" data-act="dupick" data-v="${k}" ${du.busy?'disabled':''}><span class="k">F${k+1}</span><span>${esc(x)}</span></button>`}).join('')}</div></div></div></div></div>`}
 if(ph==='wait')return `<div class="duel">${duBar()}<div class="wrap narrow dwait"><div class="spin">⚔️</div><h2>Raqib hali javob bermoqda</h2><p class="mut">Siz ${s.me.score}/${s.n} topdingiz. Raqib: ${s.op.i}/${s.n} savol.</p>
  <div class="dnote">⏱ Raqib ${s.leave} soniya javob bermasa, jang avtomatik tugaydi.</div>
  <div class="dcta"><p class="mut" style="font-size:13px;text-align:center;margin:0 0 8px">Do'stlaringizni ham jangga chaqiring!</p><button class="btn acc full" data-act="share">📤 Do'stlarga ulashish</button></div></div></div>`;
 if(ph==='end'){const R=s.result||{},w=R.r==='win',d=R.r==='draw';
  return `<div class="wrap narrow duel dend"><div class="dres ${w?'win':d?'draw':'lose'}">${w?'🏆':d?'🤝':'💪'}</div><h1>${w?"G'ALABA!":d?'DURRANG':"MAG'LUBIYAT"}</h1>
  <div class="dfin"><div>${duAv(s.me.name,'var(--go)')}<b>${esc(s.me.name)}</b><em>${s.me.score}</em></div><span>:</span><div>${duAv(s.op.name,'var(--no)')}<b>${esc(s.op.name)}</b><em>${s.op.score}</em></div></div>
  <div class="ddel ${R.delta>=0?'p':'m'}">${R.delta>=0?'+':''}${R.delta||0} ochko</div>
  ${R.stats?`<p class="mut" style="text-align:center">${R.rank.ic} ${esc(R.rank.name)} · jami ${R.stats.pts} ochko · ${R.stats.w} g'alaba</p>`:''}
  ${w?'':`<p class="mut" style="text-align:center;font-size:13px">Mashq qiling va qayta urinib ko'ring — har bir jang sizni kuchliroq qiladi!</p>`}
  <div style="display:grid;gap:10px;margin-top:22px"><button class="btn acc full" data-act="dufind">⚔ Yana jang</button><button class="btn ghost full" data-act="share">📤 Ulashish</button><button class="btn ghost full" data-act="duquit">Bosh sahifa</button></div></div>`}
 return '';
}
/* ---------- Akademiya chati ---------- */
const ask=t=>new Promise(res=>{try{if(INTG&&TGW.showConfirm){TGW.showConfirm(t,res);return}}catch(e){}res(confirm(t))});
let ch={msgs:[],last:0,adm:false,muted:0,online:0,rules:!st.get('chatrules',0),busy:false},chT=null;
const capi=async(p,b)=>{const h=authH();if(!h||!TGAPI)throw new Error('auth');const r=await fetch(TGAPI+'/api/chat'+p,{method:b?'POST':'GET',headers:{...h,...(b?{'Content-Type':'application/json'}:{})},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));return {s:r.status,j}};
const hm=t=>{const d=new Date(t*1000);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const CERR={link:"Havola, @username va sayt manzillarini yuborib bo'lmaydi",fast:"Juda tez yozyapsiz — biroz kuting",dup:"Bir xil xabarni qayta yubormang",long:"Xabar 500 belgidan oshmasin",empty:"Xabar bo'sh",muted:"Siz vaqtincha yozishdan cheklangansiz"};
function chMsgs(){let prev=null;return ch.msgs.map(m=>{const head=prev!==m.uid;prev=m.uid;
 const badge=m.adm?'<span class="cb a">admin</span>':m.pro==='max'?'<span class="cb">👑 VIP</span>':m.pro==='vip'?'<span class="cb">⭐ PRO</span>':'';
 return `<div class="cm ${m.me?'me':''} ${head?'hd':''}" data-id="${m.id}">${!m.me&&head?`<span class="dav" style="background:hsl(${m.uid*47%360} 55% 45%)">${esc(m.name[0].toUpperCase())}</span>`:'<span class="csp"></span>'}
 <div class="cbub">${head&&!m.me?`<b>${esc(m.name)}${badge}</b>`:''}<p>${esc(m.text)}</p><small>${hm(m.ts)}${ch.adm&&!m.me?` · <button class="cx" data-act="chdel" data-v="${m.id}">o'chirish</button> · <button class="cx" data-act="chmute" data-v="${m.uid}">bloklash</button>`:''}</small></div></div>`}).join('')||'<p class="mut cempty">Hali xabar yo\'q. Birinchi bo\'lib salom bering! 👋</p>'}
function chPaint(force){const L=document.getElementById('chl');if(!L)return;const near=force||L.scrollHeight-L.scrollTop-L.clientHeight<120;L.innerHTML=chMsgs();if(near)L.scrollTop=L.scrollHeight;
 const o=document.getElementById('chon');if(o)o.textContent=ch.online?ch.online+' kishi onlayn':'umumiy chat';
 const mu=document.getElementById('chmu');if(mu)mu.hidden=!ch.muted}
async function chPull(first){try{const {s,j}=await capi('?after='+(first?0:ch.last));if(s!==200)return;ch.adm=!!j.admin;ch.muted=j.muted;ch.online=j.online;
 if(first)ch.msgs=[];const gone=new Set(j.gone||[]);if(gone.size)ch.msgs=ch.msgs.filter(m=>!gone.has(m.id));
 const have=new Set(ch.msgs.map(m=>m.id));j.msgs.forEach(m=>{if(!have.has(m.id))ch.msgs.push(m)});ch.msgs=ch.msgs.slice(-200);
 if(ch.msgs.length)ch.last=Math.max(ch.last,ch.msgs[ch.msgs.length-1].id);if(tab==='chat')chPaint(first)}catch(e){}}
function chOpen(){tab='chat';ch.last=0;render();chPull(true);clearInterval(chT);chT=setInterval(()=>{if(tab!=='chat'){clearInterval(chT);return}if(!document.hidden)chPull()},3000)}
async function chSend(){const i=document.getElementById('chin');if(!i||ch.busy)return;const t=i.value.trim();if(!t)return;ch.busy=true;
 const {s,j}=await capi('',{text:t}).catch(()=>({s:0,j:{}}));ch.busy=false;
 if(s===200){i.value='';chCount();await chPull();chPaint(true)}else toast(CERR[j.error]||"Yuborilmadi, internetni tekshiring")}
const chCount=()=>{const i=document.getElementById('chin'),c=document.getElementById('chc');if(i&&c){c.textContent=i.value.length>400?(500-i.value.length):'';i.style.height='auto';i.style.height=Math.min(i.scrollHeight,120)+'px'}};
function vChat(){return `<div class="chat"><div class="chh"><button class="iconbtn" data-act="chquit" aria-label="Orqaga">${IC.x}</button><div><b>🏆 Akademiya</b><small id="chon">umumiy chat</small></div></div>
 ${ch.rules?`<div class="chr">📌 <span>Faqat matn yoziladi. Rasm, video, havola va reklama taqiqlangan. Bir-biringizni hurmat qiling — qoidabuzarlar bloklanadi.</span><button data-act="chrules" aria-label="Yopish">✕</button></div>`:''}
 <div class="chl" id="chl"><p class="mut cempty">Yuklanmoqda…</p></div>
 <div class="chmu" id="chmu" hidden>🔇 Siz vaqtincha yozishdan cheklangansiz.</div>
 <form class="chf" data-form="chat"><textarea id="chin" rows="1" maxlength="500" placeholder="Xabar yozing…" autocomplete="off"></textarea><span id="chc"></span><button class="chs" aria-label="Yuborish">➤</button></form></div>`}
/* ---------- Tayyorlik, takrorlash, imtihon sanasi, nishonlar ---------- */
let srs=st.get('srs',{}),exD=st.get('exd',null),passed=st.get('passed',0);
const SRS_GAP=[1,3,7];
function srsMark(id,ok){if(!ok){srs[id]={s:0,d:today()}}else if(srs[id]){const s=srs[id].s+1;if(s>=SRS_GAP.length)delete srs[id];else srs[id]={s,d:addDays(today(),SRS_GAP[s])}}st.set('srs',srs)}
const srsDue=()=>Object.keys(srs).filter(k=>QI[k]&&srs[k].d<=today());
function readiness(){
 const ids=Object.keys(ans).filter(k=>QI[k]),n=ids.length,tot=QS.length;
 const acc=n?ids.filter(k=>ans[k]===1).length/n:0,cov=Math.min(1,n/tot),conf=Math.min(1,n/40);
 const bp=BILETS.length?Object.values(bil).filter(b=>b.pass).length/BILETS.length:0;
 const score=Math.round(100*(0.35*cov+0.45*acc*conf+0.2*bp));
 const tops=[...new Set(QS.map(q=>q.t))].map(t=>{const p=QS.filter(q=>q.t===t),a=p.filter(q=>q.id in ans),ok=a.filter(q=>ans[q.id]===1).length;return {t,n:a.length,tot:p.length,acc:a.length?ok/a.length:null}});
 const weak=tops.filter(x=>x.n>=3&&x.acc<0.8).sort((a,b)=>a.acc-b.acc)[0]||tops.filter(x=>x.n<x.tot).sort((a,b)=>a.n/a.tot-b.n/b.tot)[0];
 return {score:Math.max(0,Math.min(100,score)),weak,n}}
const exLeft=()=>exD?Math.round((new Date(exD+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5):null;
function exPlan(){const l=exLeft();if(l==null||l<0)return null;const rest=BANK.filter(q=>!(q.id in ans)).length;return {left:l,rest,per:rest?Math.max(1,Math.ceil(rest/Math.max(1,l))):0}}
const BADGES=[[3,'🔥','3 kun'],[7,'⭐','7 kun'],[30,'🏅','30 kun'],[100,'🏆','100 kun']];
const fzOk=()=>!streak.fz||streak.fz<=addDays(today(),-7);
function vReady(){const R=readiness(),deg=R.score*3.6,col=R.score>=80?'var(--go)':R.score>=50?'var(--acc)':'var(--no)',p=exPlan();
 return `<div class="card rdy"><div class="ring" style="--p:${deg}deg;--c:${col}"><b>${R.score}%</b><small>tayyor</small></div>
 <div class="rdt"><h3>Imtihonga tayyorlik</h3><p class="mut">${R.n<20?'Aniq baho uchun kamida 20 ta savol yeching.':R.score>=85?'Zo\'r! Imtihonga tayyor ko\'rinasiz.':R.score>=60?'Yaxshi yo\'ldasiz — zaif mavzuni mustahkamlang.':'Hali mashq kerak — kuniga 20 savoldan.'}</p>
 ${R.weak?`<button class="wk" data-act="start" data-v="topic" data-a="${R.weak.t}">🎯 ${R.weak.acc!=null&&R.weak.n>=3?'Zaif':'Yangi'} mavzu: <b>${esc(D.TOP[R.weak.t]||'Mavzu')}</b>${R.weak.acc!=null&&R.weak.n>=3?` · ${Math.round(R.weak.acc*100)}%`:''} →</button>`:''}
 ${p?`<button class="wk ex" data-act="exset">📅 Imtihongacha <b>${p.left}</b> kun · kuniga <b>${p.per}</b> savol</button>`:`<button class="wk ex" data-act="exset">📅 Imtihon sanasini belgilang${isPro()?'':' · 🔒 Pro'}</button>`}</div></div>`}
function vExSet(){return `<div class="grab"></div><h2>Imtihon sanasi</h2><p class="mut" style="margin:0 0 14px">Sanani belgilang — ilova kuniga nechta savol yechish kerakligini hisoblaydi, bot har kuni qolgan kunlarni eslatadi.</p>
 <label class="f" for="exd">Imtihon kuni</label><input class="in" type="date" id="exd" min="${today()}" max="${addDays(today(),365)}" value="${exD||''}">
 <div style="display:grid;gap:10px;margin-top:16px"><button class="btn acc full" data-act="exsave">Saqlash</button>${exD?'<button class="btn ghost full" data-act="exclear">Sanani o\'chirish</button>':''}</div>`}
function vProLock(){return `<div class="grab"></div><div class="lkic">${IC.lock||'🔒'}</div><h2 style="text-align:center">Bu imkoniyat PRO tarifida</h2>
 <p class="mut" style="text-align:center;margin:6px 0 16px">Imtihon sanasi bo'yicha shaxsiy reja va «Haqiqiy imtihon» rejimi PRO va VIP tariflarida ochiladi.</p>${plansHTML()}
 <button class="btn ghost full" style="margin-top:10px" data-act="close">Keyinroq</button>`}
function vBadges(){const n=streak.n||0,best=Math.max(n,st.get('bstreak',0));
 return `<div class="bdg">${BADGES.map(b=>`<div class="${best>=b[0]?'on':''}"><b>${b[1]}</b><small>${b[2]}</small></div>`).join('')}<div class="${fzOk()?'on fz':'fz'}"><b>❄️</b><small>${fzOk()?'Muzlatish bor':'Haftada 1 ta'}</small></div></div>`}
function vConfirm(){return `<div class="grab"></div><h2>Natijalar o'chirilsinmi?</h2><p class="mut">Yechilgan savollar, seriya va saqlanganlar o'chadi. Buni qaytarib bo'lmaydi.</p><div style="display:grid;gap:10px"><button class="btn full" style="background:var(--no);color:#fff" data-act="resetok">Ha, o'chirish</button><button class="btn ghost full" data-act="close">Bekor qilish</button></div>`}
function vEdit(){const p=prof||{};return `<div class="grab"></div><h2>Profil</h2><form data-form="edit"><label class="f" for="en">Ism</label><input class="in" id="en" name="name" value="${esc(p.name||'')}" required><label class="f" for="ep">Telefon</label><input class="in" id="ep" name="phone" inputmode="tel" value="${esc(p.phone||'+998 ')}"><button class="btn full" style="margin-top:18px">Saqlash</button></form>`}

let catT=12,catN=30,qp=null,qpPick=null;
function vCat(){
 const list=QS.filter(q=>q.t===catT);
 return `<div class="wrap"><div class="crumbs"><button data-act="tab" data-v="train">Mashq</button> › <span>Savollar</span></div>
 <div class="head"><h1>Savollar</h1><span class="pill">${list.length} ta</span></div>
 <div class="chips">${D.TOP.map((t,i)=>!t?'':`<button class="${i===catT?'on':''}" data-act="catt" data-v="${i}">${esc(t)}</button>`).join('')}</div>
 <div class="list">${list.slice(0,catN).map((q,k)=>qRow(q,k+1)).join('')}</div>
 ${list.length>catN?`<button class="btn ghost full" style="margin-top:14px" data-act="catmore">Yana ko'rsatish (${list.length-catN})</button>`:''}</div>`;
}
const qRow=(q,n)=>`<button class="row" data-act="qopen" data-v="${q.id}">${q.img?`<span class="th">${q.img}</span>`:`<span class="dot" style="background:${D.TCOL[q.t]}">${n}</span>`}<span class="tx"><b class="clamp">${esc(q.q)}</b><small>${q.o.length} ta javob${BPOS[q.id]?` · ${BPOS[q.id][0]}-bilet`:''}${ans[q.id]===1?' · ✓ yechilgan':ans[q.id]===0?' · ✗ xato':''}</small></span>${IC.chev}</button>`;
function vQPage(){
 const q=QI[qp],opts=qpOpts,ansd=qpPick!=null,ok=ansd&&opts[qpPick]===q.o[0];
 const sib=QS.filter(x=>x.t===q.t),k=sib.findIndex(x=>x.id===q.id);
 const prev=sib[k-1],next=sib[k+1],rel=sib.filter(x=>x.id!==q.id).slice(Math.max(0,k-3),Math.max(0,k-3)+8);
 return `<div class="${q.img?'':'narrow'}" style="${q.img?'max-width:1080px;margin:0 auto':''}">
 <div class="crumbs"><button data-act="tab" data-v="train">Mashq</button> › <button data-act="catt" data-v="${q.t}">${esc(D.TOP[q.t])}</button> › <span>${k+1}-savol</span></div>
 <div class="qbody ${q.img?'img':''}">${q.img?`<div class="pic ${q.t===13||q.id[0]==='l'?'sg':''}">${q.img}</div>`:''}
 <div><h1 style="font-size:clamp(21px,2.6vw,27px);margin-bottom:16px">${esc(q.q)}</h1>
 <div class="opts">${opts.map((o,j)=>{let c='';if(ansd){if(o===q.o[0])c='ok';else if(j===qpPick)c='no'}return `<button class="opt ${c}" data-act="qpick" data-v="${j}" ${ansd?'disabled':''}><span class="k">F${j+1}</span><span>${esc(o)}</span></button>`}).join('')}</div>
 ${ansd?`<div class="fb ${ok?'ok':'no'}"><span class="ic">${ok?IC.ok:IC.no}</span><div><b>${ok?'To\'g\'ri javob':'Noto\'g\'ri. To\'g\'ri javob: F'+(opts.indexOf(q.o[0])+1)}</b></div></div>${ruleBox(q)}`:`<p class="note" style="margin-top:12px">Javobni tanlang — to'g'ri javob va qoida ko'rsatiladi.</p>`}
 <div class="pn">${prev?`<button class="row" data-act="qopen" data-v="${prev.id}"><span class="tx"><small>← Oldingi savol</small><b style="font-weight:700">${esc(prev.q)}</b></span></button>`:'<span></span>'}${next?`<button class="row" data-act="qopen" data-v="${next.id}"><span class="tx"><small>Keyingi savol →</small><b style="font-weight:700">${esc(next.q)}</b></span></button>`:''}</div>
 </div></div>
 <h2 style="margin:30px 0 12px">Shu mavzudagi savollar</h2><div class="list">${rel.map((x,i)=>qRow(x,i+1)).join('')}</div>
 <button class="btn ghost full" style="margin-top:14px" data-act="catt" data-v="${q.t}">Mavzudagi barcha savollar</button></div>`;
}
let qpOpts=[];
/* ---------- render ---------- */
const NAV=[['today','Bugun','home'],['train','Mashq','train'],['signs','Belgilar','signs'],['learn','Darslar','learn'],['me','Profil','me']];
function render(){
 if(INTG&&TGW.BackButton){try{const back=!!sheet||tab==='chat'||tab==='duel'||tab==='quiz'||tab==='result'||tab==='cat'||tab==='qpage'||['cheat','centers','instr','faq','bilets','bank','ai','ach','lb','ref'].includes(tab)||(tab==='signs'&&signCat!=='Barchasi')||(tab==='learn'&&(lesson!=null||ytOn));back?TGW.BackButton.show():TGW.BackButton.hide()}catch(e){}}
 if(!st.get('guide',0)){root.innerHTML=vGuide();return}
 if(!INTG&&!(prof&&(prof.tok||prof.guest))){root.innerHTML=vLogin();return}
 if(!prof){root.innerHTML=vOnboard();return}
 const inQ=tab==='quiz'||tab==='result'||tab==='duel'||tab==='chat';
 const v=({reels:vReels,path:vPath,bilets:vBilets,bank:vBank,today:vToday,train:vTrain,signs:vSigns,learn:vLearn,me:vMe,quiz:vQuiz,result:vResult,cat:vCat,qpage:vQPage,duel:vDuel,chat:vChat,cheat:vCheat,centers:vCenters,instr:vInstr,faq:vFaq,ai:vAI,ach:vAch,lb:vLB,ref:vRef}[tab]||vToday)();
 if(tab==='learn'&&ytOn&&ytCur!=null&&!sheet){const yb=document.getElementById('ytbox');if(yb&&yb.dataset.v===VC[ytCur][0])return}
 root.innerHTML=`<div class="shell" ${inQ?'style="display:block"':''}>${inQ?'':`<nav class="tabs" aria-label="Bo'limlar"><div class="brand"><span class="mk"><img src="img/logo-mk.png" alt="" style="width:100%;height:100%;border-radius:inherit;display:block"></span><span>Prava.Go</span></div>${NAV.map(n=>`<button class="${tab===n[0]||(n[0]==='train'&&(tab==='cat'||tab==='qpage'))?'on':''}" data-act="tab" data-v="${n[0]}"><span class="ic">${IC[n[2]]}</span>${n[1]}</button>`).join('')}</nav>`}<main class="${tab!==render._t?'anim':''}" ${inQ?'style="padding-bottom:40px"':''}>${v}</main></div>`;
 if(tab==='result'&&quiz&&quiz.done&&render._rs!==quiz.done){render._rs=quiz.done;const sc=root.querySelector('.score[data-count]');if(sc&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const to=+sc.dataset.count,sp=sc.querySelector('span').outerHTML,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/700),e=1-Math.pow(1-k,3);sc.innerHTML=Math.round(to*e)+sp;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}
 render._t=tab;if(tab==='duel')du.sa=(du.ph==='search'||du.ph==='invite')?du.ph:null;
 if(sheet)root.insertAdjacentHTML('beforeend',`<div class="sheet" data-act="closebg"><div role="dialog" aria-modal="true">${sheet()}</div></div>`);
}
const openSheet=f=>{sheet=f;render()};
async function saveEx(v){try{const h=authH();const r=await fetch(TGAPI+'/api/examdate',{method:'POST',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify({date:v})});if(r.status===403){sheet=vProLock;render();return}if(!r.ok)throw 0}catch(e){toast("Saqlab bo'lmadi, internetni tekshiring");return}
 exD=v;st.set('exd',v);save();sheet=null;render();toast('Reja tuzildi!')}

/* ---------- hodisalar ---------- */
const acts={
 exset:()=>{if(!isPro())return openSheet(vProLock);openSheet(vExSet)},
 exq:dv=>{if(!isPro())return openSheet(vProLock);saveEx(addDays(today(),+dv))},
 exsave:async()=>{const v=(document.getElementById('exd')||{}).value;if(!v||v<today()){toast('Kelajakdagi sanani tanlang');return}saveEx(v)},
 exsaveOld:async()=>{const v=(document.getElementById('exd')||{}).value;
  try{const h=authH();const r=await fetch(TGAPI+'/api/examdate',{method:'POST',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify({date:v})});if(r.status===403){sheet=vProLock;render();return}if(!r.ok)throw 0}catch(e){toast("Saqlab bo'lmadi, internetni tekshiring");return}
  exD=v;st.set('exd',v);save();sheet=null;render();toast('📅 Reja tuzildi!')},
 exclear:async()=>{try{const h=authH();await fetch(TGAPI+'/api/examdate',{method:'POST',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify({date:''})})}catch(e){}exD=null;st.set('exd',null);save();sheet=null;render()},
 passed:async()=>{if(!await ask("Prava imtihonidan o'tdingizmi? Bu xabar Akademiya chatida e'lon qilinadi."))return;
  try{const h=authH();const r=await fetch(TGAPI+'/api/passed',{method:'POST',headers:{...h,'Content-Type':'application/json'},body:'{}'});if(!r.ok)throw 0}catch(e){toast("Yuborib bo'lmadi");return}
  passed=1;st.set('passed',1);save();render();toast('🎉 Tabriklaymiz! Akademiyada e\'lon qilindi');vib('done')},
 chat:()=>chOpen(),
 chquit:()=>{clearInterval(chT);tab='today';render()},
 chrules:()=>{ch.rules=false;st.set('chatrules',1);document.querySelector('.chr')?.remove()},
 chdel:async v=>{if(!await ask("Xabar o'chirilsinmi?"))return;await capi('/del',{id:+v});ch.msgs=ch.msgs.filter(m=>m.id!==+v);chPaint()},
 chmute:async v=>{if(!await ask("Bu foydalanuvchi 24 soatga bloklansinmi? Oxirgi 1 soatdagi xabarlari ham o'chadi."))return;const r=await capi('/mute',{uid:+v,hours:24});toast(r.s===200?'Bloklandi':'Xato');chPull(true)},
 duel:()=>duLobby(),
 dufind:()=>duSearch(),
 dubot:()=>{if(du.botting)return;du.botting=1;duStop();du.ph='vs';render();duFind(true).finally(()=>{du.botting=0})},
 ducancel:()=>{duStop();dapi('cancel',{}).catch(()=>{});du.ph='lobby';render()},
 duquit:async()=>{if(du.ph==='play'||du.ph==='vs'){if(!await ask("Jangdan chiqasizmi? Javob berilmagan savollar xato hisoblanadi."))return}if(du.ph==='search')dapi('cancel',{}).catch(()=>{});duStop();du.ph='lobby';tab='today';render()},
 dupick:v=>duPick(+v),
 duinv:async()=>{if(du.ph==='invite')return;duStop();du.ph='invite';du.code=null;render();
  try{const r=await fetch(TGAPI+'/api/duel2/invite',{method:'POST',headers:{...authH(),'Content-Type':'application/json'},body:'{}'}).then(r=>r.json());du.code=r.code;const ic=document.getElementById('icode');if(ic)ic.textContent=r.code;else render()}catch(e){toast("Server bilan bog'lanib bo'lmadi");du.ph='lobby';render();return}
  duT=setInterval(async()=>{if(du.ph!=='invite'){duStop();return}try{const r=await fetch(TGAPI+'/api/duel2/inv?code='+du.code,{headers:authH()}).then(r=>r.json());if(r.status==='match')duStart(r.id);else if(r.status==='expired'){duStop();toast('Kod muddati tugadi');du.ph='lobby';render()}}catch(e){}},2000)},
 dushare:()=>{const link=BOT+'?start=duel_'+du.code,u='https://t.me/share/url?url='+encodeURIComponent(link)+'&text='+encodeURIComponent("⚔️ Seni Prava.Go'da 1×1 jangga chaqiraman! Kim ko'proq to'g'ri topadi?");try{if(INTG){TGW.openTelegramLink(u);return}}catch(e){}window.open(u,'_blank')},
 ducopy:()=>{const link=BOT+'?start=duel_'+du.code;try{navigator.clipboard.writeText(link);toast('Havola nusxalandi')}catch(e){toast(link)}},
 noop:()=>{},
 copyid:v=>{const fb=()=>{try{const t=document.createElement('textarea');t.value=v;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();toast(ok?'ID nusxalandi':'ID: '+v)}catch(e){toast('ID: '+v)}};try{navigator.clipboard.writeText(v).then(()=>toast('ID nusxalandi'),fb)}catch(e){fb()}},
 payhist:()=>openSheet(vPayHist),
 hist:()=>openSheet(vHist),
 goalc:()=>{const g=[10,20,30],i=(g.indexOf(goal())+1)%3;acts.goal(g[i])},
 thm:()=>{const o=['auto','light','dark'],t=o[(o.indexOf(st.get('theme','dark'))+1)%3];st.set('theme',t);applyTheme();render()},
 contact:()=>{const u='https://t.me/'+ADMIN_TG;try{if(INTG){TGW.openTelegramLink(u);return}}catch(e){}window.open(u,'_blank')},
 share:()=>{const u='https://t.me/share/url?url='+encodeURIComponent(BOT)+'&text='+encodeURIComponent("Prava imtihoniga Prava.Go bilan tayyorlanyapman — har kuni 20 savol, biletlar va chorrahalar. Sen ham qo'shil!");try{if(INTG){TGW.openTelegramLink(u);return}}catch(e){}if(navigator.share){navigator.share({title:'Prava.Go',url:location.origin+'/app.html'}).catch(()=>{});return}window.open(u,'_blank')},
 install:()=>{try{if(INTG&&TGW.addToHomeScreen){TGW.addToHomeScreen();return}}catch(e){}if(window._bip){window._bip.prompt();window._bip=null;return}toast("Brauzer menyusidan «Bosh ekranga qo'shish»ni tanlang")},
 guide:()=>{st.set('guide',0);gd=0;render()},
 gnext:()=>{gd=Math.min(gd+1,GUIDE.length-1);render()},
 gdone:()=>{st.set('guide',1);csSet('guide',1);gd=0;render()},
 openbot:()=>{try{if(INTG){TGW.openTelegramLink(BOT);return}}catch(e){}window.open(BOT,'_blank','noopener')},
 tab:v=>{clearInterval(timer);sheet=null;lesson=null;if(tab===v){scrollTo({top:0,behavior:'smooth'});return}tab=v;scrollTo(0,0);render()},
 start:(v,el)=>start(v,el.dataset.a),pick:v=>pick(+v),next,
 quit:()=>{clearInterval(timer);tab=quiz&&['daily','exam'].includes(quiz.mode)?'today':'train';render()},
 qprev:()=>{quiz.v=(quiz.v!=null?quiz.v:quiz.i)-1;render();scrollTo(0,0)},
 qfwd:()=>{quiz.v=quiz.v+1;if(quiz.v>=quiz.i)quiz.v=null;render();scrollTo(0,0)},
 markq:()=>{const id=quiz.items[quiz.v!=null&&quiz.v<quiz.i?quiz.v:quiz.i].id;if(!isPro()&&!marks.has(id)&&marks.size>=20){openSheet(()=>vLockF('vip',"Saqlangan savollar","Bepul tarifda 20 tagacha savol saqlanadi. PRO va VIP'da — cheklovsiz."));return}marks.has(id)?marks.delete(id):marks.add(id);save();render();toast(marks.has(id)?'Saqlandi':'Olib tashlandi')},
 cat:v=>{signCat=v;render()},
 catt:v=>{catT=+v;catN=30;tab='cat';render();scrollTo(0,0)},
 catmore:()=>{catN+=30;render()},
 qopen:v=>{qp=v;qpPick=null;qpOpts=shuf(QI[v].o);tab='qpage';render();scrollTo(0,0)},
 qpick:v=>{if(qpPick!=null)return;if(!isPro()){const r=remain();if((QI[qp].t===13?r.s:r.q)<=0)return openSheet(vPaywall);countUse(qp)}qpPick=+v;const q=QI[qp],ok=qpOpts[qpPick]===q.o[0];ans[qp]=ok?1:0;srsMark(qp,ok);save();vib(ok?'ok':'no');render()},
 sign:v=>openSheet(()=>vSign(+v)),
 close:()=>{sheet=null;render()},
 closebg:(v,el,e)=>{if(e.target===el){sheet=null;render()}},
 lesson:v=>{const l=D.LESSONS[+v];if(!l.free&&!isPro())return openSheet(vPro);lesson=+v;render();scrollTo(0,0)},
 lessonx:()=>{lesson=null;render()},
 pro:()=>openSheet(vPro),
 buy:v=>buy(v),
 tog:v=>{prof[v]=v==='vib'?prof.vib===false:!prof.sms;if(v==='sms'&&prof.sms&&!(prof.phone||'').replace(/\D/g,'').slice(3))toast('Avval telefon raqamini kiriting');save();pushSettings();render()},
 goal:v=>{prof.goal=+v;if(daily&&daily.date===today()&&daily.i===0)daily=null;save();pushSettings();render()},
 edit:()=>openSheet(vEdit),
 reset:()=>openSheet(vConfirm),
 resetok:()=>{window.__rst=true;ans={};marks=new Set();streak={n:0,last:''};days=[];best=null;daily=null;save();sheet=null;render();toast('Natijalar tozalandi')},
 logout:()=>{prof=null;ob=0;obData={};loginErr=null;ans={};marks=new Set();streak={n:0,last:''};days=[];best=null;daily=null;bil={};st.set('pts',0);st.set('usage',{});syncReady=false;saveLocal();render()},
 yt:()=>{ytOn=true;ytCur=null;render();scrollTo(0,0)},
 ytx:()=>{clearInterval(vcT);try{vcP&&vcP.destroy&&vcP.destroy()}catch(e){}vcP=null;if(ytCur!=null){ytCur=null}else ytOn=false;render()},
 ytp:v=>{if(!vcOpen(+v)){toast("Avval oldingi darsni tugating");return}clearInterval(vcT);try{vcP&&vcP.destroy&&vcP.destroy()}catch(e){}vcP=null;ytCur=+v;vcQ=null;render();scrollTo(0,0);vcPlayer(ytCur)},
 vcans:v=>{const x=vcQ.qs[vcQ.k];if(x.pk!=null)return;x.pk=x.o[+v];vib(x.pk===QI[x.id].o[0]?'ok':'no');if(vcQ.qs.every(y=>y.pk!=null)&&vcQ.qs.every(y=>y.pk===QI[y.id].o[0])){vcS[vcQ.i].q=1;vcSave()}vcPaint()},
 vcnext:()=>{if(vcQ.k<2)vcQ.k++;else if(vcQ.qs.every(y=>y.pk===QI[y.id].o[0])){vcS[vcQ.i].q=1;vcSave()}else vcQ.k=3;vcPaint()},
 vcretry:()=>{const s=vcS[vcQ.i];s.r=(s.r||0)+1;s.w=0;s.sec=0;s.p=0;vcSave();vcQ=null;vcPaint();try{vcP&&vcP.seekTo&&vcP.seekTo(0,true)}catch(e){}scrollTo({top:0,behavior:'smooth'});toast("Videoni qayta ko'ring")},
 adminp:()=>{location.href='admin.html'+location.search},
 linkph:()=>{try{TGW.requestContact(ok=>{if(ok){toast('Raqam ulandi');setTimeout(pullPlan,1500)}})}catch(e){location.href=BOT+'?start=phone'}},
 ob:v=>{ob=+v;render()},
 obgoal:v=>{obData.goal=+v;render()},
 obsms:()=>{obData.sms=obData.sms===false;render()},
 obdone:()=>{prof={name:obData.name||'',phone:obData.phone||'',token:obData.token||null,goal:obData.goal||20,time:obData.time||'09:00',sms:obData.sms!==false&&!!obData.phone,vib:true,pro:false};daily=null;save();pushSettings();tab='today';render();scrollTo(0,0)}
};
root.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const a=acts[el.dataset.act];if(a)a(el.dataset.v,el,e)});
root.addEventListener('change',e=>{const k=e.target.dataset.ch;if(k==='time'){prof.time=e.target.value;save();pushSettings();render()}if(k==='obtime')obData.time=e.target.value});
root.addEventListener('input',e=>{if(e.target.id==='chin')chCount();
 if(e.target.id==='sgq'){const v=e.target.value.trim().toLowerCase().replace(/[’`ʻʼ]/g,"'");let n=0;document.querySelectorAll('.sg-tile').forEach(t=>{const kk=(t.dataset.k||'').replace(/[’`ʻʼ]/g,"'"),ok=!v||(/^\d[\d.]*$/.test(v)?kk.split(' ').some(w=>w.startsWith(v)):kk.includes(v));t.hidden=!ok;if(ok)n++});const z=document.getElementById('sgnone');if(z)z.hidden=n>0}});
root.addEventListener('keydown',e=>{if(e.target.id==='chin'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();chSend()}});
root.addEventListener('submit',async e=>{
 e.preventDefault();if(e.target.dataset.form==='chat'){chSend();return}const f=new FormData(e.target),form=e.target.dataset.form;
 const name=String(f.get('name')||'').trim(),phone=String(f.get('phone')||'').trim(),digits=phone.replace(/\D/g,'');
 if(form!=='login'&&phone&&digits.length>3&&digits.length!==12){toast("Raqam +998 XX XXX XX XX ko'rinishida bo'lsin");return}
 const ph=digits.length===12?'+'+digits:'';
 if(form==='login'){loginV={name,phone};if(digits.length!==12||!digits.startsWith('998')){loginErr={code:'input',msg:"Raqamni +998 XX XXX XX XX ko'rinishida kiriting",v:{name,phone}};render();return}doLogin(name,'+'+digits);return}
 if(form==='edit'){prof.name=name;prof.phone=ph;save();pushSettings();sheet=null;render();toast('Saqlandi');return}
 obData.name=name;obData.phone=ph;
 if(API&&ph){
  try{if(!obData.otp){await api('/auth/otp/request',{method:'POST',body:{phone:ph}});obData.otp=1;render();toast('SMS kod yuborildi');return}
   const r=await api('/auth/otp/verify',{method:'POST',body:{phone:ph,code:String(f.get('code')||''),name}});obData.token=r.access_token}
  catch(err){toast(err.message);return}
 }
 ob=2;render();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&sheet){sheet=null;render();return}
 if(tab!=='quiz'||!quiz)return;
 const fk=/^F[1-4]$/.test(e.key)?+e.key[1]:/^[1-4]$/.test(e.key)?+e.key:0;
 if(fk&&quiz.v==null&&quiz.picked==null&&fk<=quiz.items[quiz.i].opts.length){e.preventDefault();pick(fk-1)}
 else if(quiz.picked!=null&&(e.key==='Enter'||e.key==='ArrowRight'))next();
});
// SMS havolasi: #daily — kunlik testni darhol ochadi
if(INTG&&TGW.BackButton){TGW.BackButton.onClick(()=>{if(tab==='chat'){acts.chquit();return}if(tab==='duel'){acts.duquit();return}if(sheet){sheet=null;render()}else if(tab==='quiz')acts.quit();else if(tab==='result')acts.tab('today');else if(tab==='qpage')acts.catt(QI[qp]?QI[qp].t:12);else if(tab==='cat')acts.tab('train');else if(tab==='learn'&&ytOn)acts.ytx();else if(tab==='learn'&&lesson!=null)acts.lessonx();else if(['cheat','centers','instr','faq','bilets','bank','ai','ach','lb','ref'].includes(tab))acts.tab('today');else if(tab==='signs'&&signCat!=='Barchasi')acts.cat('Barchasi')})}
{const m0=marks.size;marks=new Set([...marks].filter(id=>QI[id]));if(marks.size!==m0)st.set('marks',[...marks]);for(const k of Object.keys(srs))if(!QI[k])delete srs[k]}
/* ===== v44: yangi bo'limlar, belgilar katalogi, yuqori panel, kirill ===== */
Object.assign(IC,{
 globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 idc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.5 1.7-2.2 3-2.2s2.4.7 3 2.2M14.5 10l1.5 1.5 3-3"/></svg>',
 bell2:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
 bookO:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2.5 5.5C5 4 8 4 12 6c4-2 7-2 9.5-.5V19c-2.5-1.5-5.5-1.5-9.5.5-4-2-7-2-9.5-.5z"/><path d="M12 6v13.5"/></svg>',
 tick:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 8V6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5V8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V16a2 2 0 0 0 0-4 2 2 0 0 0 0-4z"/><path d="M12 9v1M12 14v1"/></svg>',
 list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6h11M10 12h11M10 18h11"/><path d="M4 5l1.5-1v5M3.5 13.5a1.4 1.4 0 0 1 2.6.6c0 1-2.6 2-2.6 3.4h2.8" stroke-width="1.6"/></svg>',
 clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/></svg>',
 alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.1"/></svg>',
 bmark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
 tri:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5 22 20H2z"/><path d="M12 10v4.5M12 17v.1" stroke-linecap="round"/></svg>',
 hash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 3 7 21M17 3l-2 18M4 8.5h17M3 15.5h17"/></svg>',
 zap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
 scroll:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h10a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3h3"/><path d="M8 21a2 2 0 0 1-2-2v-1h10v1a2 2 0 0 0 2 2M10 8h6M10 12h6"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
 wheel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v-4l2-5h12l2 5v4z"/><path d="M4 16v3h3v-3M17 16v3h3v-3M4 12h16"/><circle cx="7.5" cy="14" r=".6"/><circle cx="16.5" cy="14" r=".6"/></svg>',
 qa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3.6-7.2A9 9 0 0 1 21 12c0 1.7-.5 3.3-1.3 4.7L21 21l-4.3-1.3"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.3 2.4c-.5.2-.8.6-.8 1.1v.5M12 16.5v.1"/></svg>'
});
const SGF={};SG.forEach(s=>SGF[s.f]=s);
const CCOL=D.CCOL||{};
const sgOf=q=>q&&q.t===13?SGF[q.id.slice(2)]:null;
/* --- til: lotin / kirill --- */
let LANG=(()=>{const q=new URLSearchParams(location.search).get('lang');if(q==='ru'||q==='uz'){st.set('lang',q==='ru'?'ru':'lat')}let v=st.get('lang',null);if(!v){let lc='';try{lc=TGW.initDataUnsafe.user.language_code||''}catch(e){}v=lc==='ru'?'ru':'lat'}return v})();
const L2C=(()=>{const m=[["sh","ш"],["Sh","Ш"],["SH","Ш"],["ch","ч"],["Ch","Ч"],["CH","Ч"],["o'","ў"],["O'","Ў"],["g'","ғ"],["G'","Ғ"],["yo","ё"],["Yo","Ё"],["YO","Ё"],["yu","ю"],["Yu","Ю"],["YU","Ю"],["ya","я"],["Ya","Я"],["YA","Я"],["ye","е"],["Ye","Е"],["YE","Е"],["ts","ц"]];
 const one={a:'а',b:'б',d:'д',e:'е',f:'ф',g:'г',h:'ҳ',i:'и',j:'ж',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',q:'қ',r:'р',s:'с',t:'т',u:'у',v:'в',x:'х',y:'й',z:'з',c:'с',w:'в'};
 return s=>{s=s.replace(/[ʻ‘’`ʼ]/g,"'");let o='',i=0;
  while(i<s.length){let hit=null;
   if(i+1<s.length){const two=s.slice(i,i+2);for(const p of m)if(p[0]===two){hit=p;break}}
   if(hit&&hit[0].toLowerCase()==='ts'&&!/[a-z]/i.test(s[i-1]||'')){hit=null}
   if(hit){o+=hit[1];i+=2;continue}
   const ch=s[i],lo=ch.toLowerCase();
   if(lo==='e'&&!/[a-zA-Zа-яА-ЯўғқҳЎҒҚҲ]/.test(s[i-1]||'')){o+=ch===lo?'э':'Э';i++;continue}
   if(ch==="'"&&/[a-zA-Z]/.test(s[i-1]||'')&&/[a-zA-Z]/.test(s[i+1]||'')){o+='ъ';i++;continue}
   if(one[lo]){o+=ch===lo?one[lo]:one[lo].toUpperCase();i++;continue}
   o+=ch;i++}
  return o}})();
const KEEP=/(https?:\/\/\S+|@\w+|\b(?:PRO|VIP|YHQ|ID|PRAVA\.GO|Prava\.Go|Telegram|Click|Payme|STOP|my\.gov\.uz|yim\.uz|lex\.uz|F[1-4])\b)/;
function toCyr(el){if(LANG!=='cyr'||!el)return;document.documentElement.lang='uz-Cyrl';
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|CODE)$/.test(p.nodeName)||(p.closest&&p.closest('[data-nocyr],svg')))return NodeFilter.FILTER_REJECT;return /[a-z]/i.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
 const L=[];while(w.nextNode())L.push(w.currentNode);
 for(const n of L)n.nodeValue=n.nodeValue.split(KEEP).map((p,i)=>i%2?p:L2C(p)).join('');
 el.querySelectorAll('[placeholder]').forEach(x=>{x.placeholder=L2C(x.placeholder)});
 el.querySelectorAll('[aria-label]').forEach(x=>{x.setAttribute('aria-label',L2C(x.getAttribute('aria-label')))})}
/* --- yuqori panel --- */
const tgPhoto=()=>{try{return (INTG&&TGW.initDataUnsafe.user&&TGW.initDataUnsafe.user.photo_url)||''}catch(e){return ''}};
function notifs(){const o=[],d=today();
 const ids=dailyIds(),dn=daily&&daily.date===d?daily.i:0;
 if(ids.length&&dn<ids.length)o.push(['today',"Kunlik topshiriq",dn?`${dn}/${ids.length} savol bajarildi — davom eting`:`Bugun ${ids.length} ta savol kutmoqda`,'start','daily']);
 const sd=srsDue().length;if(sd)o.push(['redo','Takrorlash vaqti',`${sd} ta savolni qayta ko'rish kerak`,'start','srs']);
 const wr=wrongIds().length;if(wr)o.push(['xc','Xatolar ustida ishlang',`${wr} ta xato savol bor`,'start','wrong']);
 const p=exPlan();if(p)o.push(['cal','Imtihongacha '+p.left+' kun',`Kuniga ${p.per} ta savol yeching`,'tab','bank']);
 if(PUNTIL&&isPro()){const left=Math.ceil((new Date(PUNTIL)-new Date())/864e5);if(left<=5&&left>=0)o.push(['crown','Tarif muddati tugayapti',`${(PLN[PLAN]||PLN.free)[1]} tarifi ${left} kundan keyin tugaydi`,'pro',''])}
 o.push(['signs',"Yangi: 293 ta yo'l belgisi","Barcha turkumlar — haqiqiy belgilar bilan",'tab','signs']);
 o.push(['list',"Yangi: 50/100 talik test","Katta testlar va «Chalg'ituvchi savollar»",'n5x','']);
 return o}
let NT=null;
async function ntPull(){try{const r=await fetch(TGAPI+'/api/notify',{headers:authH()});if(r.ok){NT=await r.json();if(sheet===vNotif)render()}}catch(e){}}
async function ntPush(body){try{const r=await fetch(TGAPI+'/api/notify',{method:'POST',headers:{...authH(),'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw 0;NT=await r.json();if(body.test)toast(NT.sent?'✅ Xabar Telegramga yuborildi':(NT.blocked?'Botni blokdan chiqaring':"Yuborib bo'lmadi, birozdan so'ng urinib ko'ring"));else toast(NT.on?'🔔 Eslatma: har kuni '+String(NT.hour).padStart(2,'0')+':00 da':'🔕 Eslatmalar o\'chirildi');render()}catch(e){toast("Saqlab bo'lmadi, internetni tekshiring")}}
const ntBox=()=>{if(!prof||(!prof.tok&&!INTG))return `<div class="ntb"><b>📱 Telefoningizga eslatma</b><p class="mut">Eslatmalar Telegram bot orqali keladi. Ilovani botdan oching.</p><button class="btn acc sm" data-act="url" data-v="https://t.me/PravaPro_UzBot">Botni ochish</button></div>`;
 if(!NT)return `<div class="ntb"><b>📱 Telefoningizga eslatma</b><p class="mut">Yuklanmoqda…</p></div>`;
 return `<div class="ntb ${NT.on?'on':''}"><div class="nth"><div><b>📱 Telegramga eslatma</b><p class="mut">${NT.on?'Har kuni <b>'+String(NT.hour).padStart(2,'0')+':00</b> da bot sizga yangi savollar haqida yozadi.':'Eslatmalar o\'chiq — kunlik rejani unutib qo\'yishingiz mumkin.'}</p></div><button class="sw ${NT.on?'on':''}" data-act="nton" aria-label="Eslatmani yoqish"><i></i></button></div>
 ${NT.on?`<div class="nthr">${[7,8,9,12,18,20,21].map(h=>`<button class="${NT.hour===h?'on':''}" data-act="nthr" data-v="${h}">${String(h).padStart(2,'0')}:00</button>`).join('')}</div><button class="btn ghost sm" data-act="nttest">Sinov xabarini yuborish</button>`:''}${NT.blocked?'<p class="mut" style="color:#ff6b6b">Bot bloklangan — Telegramda botni oching va «Start» bosing.</p>':''}</div>`};
function vNotif(){const N=notifs();return `<div class="grab"></div><h2>Bildirishnomalar</h2>${ntBox()}<h3 style="margin:18px 0 0;font-size:15px">Ilovada</h3><div class="list" style="margin:10px 0 16px">${N.map(n=>`<button class="row" data-act="${n[3]}" data-v="${n[4]}"><span class="dot" style="background:var(--soft);color:var(--acc)">${IC[n[0]]||''}</span><span class="tx"><b>${esc(n[1])}</b><small>${esc(n[2])}</small></span>${IC.chev}</button>`).join('')}</div><button class="btn full" data-act="close">Yopish</button>`}
function topBar(){const ph=tgPhoto(),nm=(prof&&prof.name)||'',dark=document.documentElement.dataset.theme==='dark'||(document.documentElement.dataset.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
 const nn=notifs().filter(n=>n[3]!=='tab'||n[4]!=='signs').length;
 return `<div class="tbar"><button class="tbrand" data-act="tab" data-v="today" aria-label="Bosh sahifa"><span class="mk"><img src="img/logo-mk.png" alt="" style="width:100%;height:100%;border-radius:inherit;display:block"></span><b data-nocyr>PRAVA.GO</b></button><div class="tnav">${NAV.filter(n=>n[0]!=='me').map(n=>`<button class="${tab===n[0]||(n[0]==='train'&&(tab==='cat'||tab==='qpage'))?'on':''}" data-act="tab" data-v="${n[0]}">${IC[n[2]]}<span>${n[1]}</span></button>`).join('')}</div><button class="tbb lang" data-act="lang" aria-label="Til">${IC.globe}<b data-nocyr>${LANG==='cyr'?'ЎЗ':LANG==='ru'?'RU':'UZ'}</b></button><button class="tbb" data-act="thm2" aria-label="Mavzu">${dark?IC.moon:IC.sun}</button><button class="tbb" data-act="pro" aria-label="Tarif">${IC.idc}</button><button class="tbb" data-act="notif" aria-label="Bildirishnomalar">${IC.bell2}${nn?`<i class="tdot"></i>`:''}</button><button class="tav" data-act="tab" data-v="me" aria-label="Profil">${ph?`<img src="${esc(ph)}" alt="" referrerpolicy="no-referrer">`:`<span data-nocyr>${esc((nm[0]||'P').toUpperCase())}</span>`}</button></div>`}
/* --- bo'limlar setkasi --- */
const SECS=[['wheel','3D avtodrom','#D97706','drive',''],['bookO','Mavzular','#3A506B','tab','train'],['tick','Biletlar','#D97706','tab','bilets'],['list','50/100 talik','#3A506B','n5x',''],['clip','Haqiqiy imtihon','#3A506B','start','real'],['alert',"Chalg'ituvchi",'#ff4d4d','start','hard'],['bmark','Saqlanganlar','#D97706','start','marks'],['tri',"Yo'l belgilari",'#5BC0DE','tab','signs'],['hash','Raqamli savollar','#3A506B','start','num'],['zap','Shpargalkalar','#D97706','tab','cheat'],['scroll','Qoidalar','#3A506B','tab','learn'],['pin','Imtihon markazlari','#D97706','tab','centers'],['wheel','Instruktorlar','#5BC0DE','tab','instr'],['qa','Savol-javob','#5BC0DE','tab','faq']];
const secHTML=()=>`<div class="head" style="margin:26px 0 12px"><h2>Barcha bo'limlar</h2><span class="pill">${SECS.length} ta</span></div><div class="sec13">${SECS.map(s=>`<button class="s13" data-act="${s[3]}" data-v="${s[4]}" style="--c:${s[2]}"><span class="i13">${IC[s[0]]}</span><b>${s[1]}</b></button>`).join('')}</div>`;
/* --- maxsus testlar --- */
let HARD=st.get('hard',null);
const hardPool=()=>{const own=BANK.filter(q=>ans[q.id]===0).map(q=>q.id);
 const srv=(HARD||[]).filter(id=>QI[id]);
 const heur=BANK.filter(q=>/noto.g.ri|mumkin emas|taqiqlan|qaysi biri|qaysi holatda|majbur emas|shart emas/i.test(q.q)).map(q=>q.id);
 return [...new Set([...srv,...own,...heur])]};
const numPool=()=>BANK.filter(q=>/\d/.test(q.o[0])&&q.o.filter(x=>/\d/.test(x)).length>=2).map(q=>q.id);
async function pullHard(){if(!TGAPI)return;try{const r=await fetch(TGAPI+'/api/hardq');if(!r.ok)return;const j=await r.json();if(Array.isArray(j.ids)&&j.ids.length){HARD=j.ids;st.set('hard',HARD)}}catch(e){}}
const _start=start;
start=function(mode,arg){
 if(mode==='n50'||mode==='n100'){const n=mode==='n50'?50:100,u=shuf(BANK.filter(q=>!(q.id in ans))),r=shuf(BANK);const ids=[...new Set([...u,...r].map(q=>q.id))].slice(0,n);return runIds(mode,ids,n+' talik test',n===50?60*60:120*60)}
 if(mode==='hard'){const p=hardPool();const f=p.filter(id=>ans[id]!==1);const ids=shuf(f.length>=20?f:p).slice(0,20);if(!ids.length){toast("Hali savol yo'q");return}return runIds(mode,ids,"Chalg'ituvchi savollar",null)}
 if(mode==='num'){const p=numPool(),f=p.filter(id=>ans[id]!==1);const ids=shuf(f.length>=20?f:p).slice(0,20);return runIds(mode,ids,'Raqamli savollar',null)}
 if(mode==='signs'&&arg){const p=pool(13).filter(q=>{const s=sgOf(q);return s&&s.c===arg});const f=shuf(freshOf(p));const ids=(f.length>=10?f:shuf(p)).slice(0,20).map(q=>q.id);return runIds(mode,ids,arg+' belgilar',null,arg)}
 return _start(mode,arg)};
function runIds(mode,ids,title,left,arg){clearInterval(timer);
 if(!isPro()){let {q:rq,s:rs}=remain();const full=ids.length;ids=ids.filter(id=>QI[id].t===13?(rs-->0):(rq-->0));if(!ids.length||((mode==='n50'||mode==='n100')&&ids.length<full)){openSheet(vPaywall);return}}
 const items=ids.map(id=>({id,opts:shuf(QI[id].o)}));
 quiz={mode,title,items,i:0,picked:null,res:[],left,tl:left,arg,picks:[],v:null};
 if(left!=null)timer=setInterval(()=>{quiz.left--;const e=document.getElementById('tmr');if(e)e.textContent=fmt(quiz.left);if(quiz.left<=0)finish()},1000);
 tab='quiz';render();scrollTo(0,0)}
function vN5x(){return `<div class="grab"></div><h2>Katta test</h2><p class="mut" style="margin:0 0 16px">Imtihon savollari bankidan tasodifiy savollar. Avval yechilmaganlari beriladi.</p>
 <div class="n5x"><button data-act="start" data-v="n50"><b>50</b><span>savol</span><small>60 daqiqa</small></button><button data-act="start" data-v="n100"><b>100</b><span>savol</span><small>120 daqiqa</small></button></div>
 ${isPro()?'':'<p class="mut" style="font-size:13px;margin:12px 0 0">Bepul tarifda kunlik savol limiti hisoblanadi. To\'liq 50/100 talik test — PRO va VIP tariflarda.</p>'}<button class="btn full" style="margin-top:14px" data-act="close">Yopish</button>`}
/* --- belgilar katalogi --- */
const CREP={'Ogohlantiruvchi':'1.1','Imtiyoz':'2.1','Taqiqlovchi':'3.1','Buyuruvchi':'4.1.1','Axborot-ishora':'5.1','Servis':'6.1',"Qo'shimcha axborot":'7.1.1','Taniqlik belgilari':'T.2'};
const sgTile=s=>`<button class="sg-tile" style="--g:${s.col}" data-act="sign" data-v="${s.id}" data-k="${esc((s.code+' '+s.n+' '+s.c).toLowerCase())}"><span class="sgw">${s.svg}</span><em>${esc(s.c==='Taniqlik belgilari'?'':s.code)}</em><span>${esc(s.n)}</span></button>`;
vSigns=function(){
 const inCat=signCat&&signCat!=='Barchasi',list=inCat?SG.filter(s=>s.c===signCat):SG,cnt=c=>SG.filter(s=>s.c===c).length;
 const head=`<div class="sgbar"><div class="sgtop">${inCat?`<button class="iconbtn" data-act="cat" data-v="Barchasi" aria-label="Orqaga">${IC.chev}</button>`:''}<h2>${inCat?esc(signCat):"Yo'l belgilari"} <small>${list.length}</small></h2><button class="btn acc sm" data-act="start" data-v="signs" data-a="${inCat?esc(signCat):''}">▶ Test</button></div>
 <label class="srch"><span class="si">${IC.search}</span><input class="in" id="sgq" type="search" placeholder="Nomi yoki raqami: 2.4, to'xtash…" autocomplete="off" enterkeyhint="search"></label></div>`;
 const cats=inCat?'':`<div class="scats" id="scats">${D.CATS.map(c=>{const r=SG.find(s=>s.f===CREP[c])||SG.find(s=>s.c===c);return `<button class="scat" style="--g:${CCOL[c]||'#888'}" data-act="cat" data-v="${esc(c)}"><span class="sgw">${r.svg}</span><b>${esc(c==='Axborot-ishora'?'Axborot ishora belgilari':c==='Taniqlik belgilari'?'Transport vositalarining taniqlik belgilari':c+(['Imtiyoz','Servis',"Qo'shimcha axborot"].includes(c)?' belgilari':' belgilar'))}</b><span class="cn"><i>${cnt(c)}</i> ta</span></button>`}).join('')}</div>`;
 return `<div class="wrap">${head}${cats}${inCat?`<p class="mut sginfo">${esc(D.CATINFO[signCat])}</p>`:''}<p class="mut" id="sgnone" hidden style="text-align:center">Hech narsa topilmadi</p><div class="stiles" id="stl" ${inCat?'':'hidden'}>${list.map(sgTile).join('')}</div></div>`};
vSign=function(id){const s=SG[id],sib=SG.filter(x=>x.c===s.c),k=sib.indexOf(s),pv=sib[k-1],nx=sib[k+1];
 return `<div class="grab"></div><div class="sgbig" style="--g:${s.col}">${s.svg}</div><span class="tag">${esc(s.c)}${s.c==='Taniqlik belgilari'?'':' · '+esc(s.code)}</span><h2 style="font-size:23px;margin:8px 0 8px">${esc(s.n)}</h2>${s.m&&(LANG==='ru'||!SGT[s.f])?`<p style="font-size:17px;margin:0 0 8px">${esc(s.m)}</p>`:''}<p class="mut" style="margin:0 0 18px">${esc(D.signInfo?D.signInfo(s):D.CATINFO[s.c])}</p>
 <div class="sgnav">${pv?`<button class="btn ghost" data-act="sign" data-v="${pv.id}">← Oldingi</button>`:'<span></span>'}${nx?`<button class="btn ghost" data-act="sign" data-v="${nx.id}">Keyingi →</button>`:'<span></span>'}</div><button class="btn full" data-act="close">Yopish</button>`};
/* --- ma'lumot sahifalari --- */
const back=`<button class="bk" data-act="tab" data-v="today">${IC.chev} Bosh sahifa</button>`;
const CHEAT=[
 ['Tezlik chegaralari','#5BC0DE',[["Aholi punktlarida","70 km/soat"],["Gavjum ko'chalarda (belgi bilan)","60 km/soat"],["Aholi punktidan tashqarida, yengil avtomobil","100 km/soat"],["Tirkamali TV va mototsikl","80 km/soat"],["Maktab va bog'chalar yaqinida (300 m)","30 km/soat"],["Hovlilarda","20 km/soat"],["Shatakka olishda","50 km/soat"]]],
 ["To'xtash taqiqlangan masofalar",'#ff4d4d',[["Piyodalar o'tish joyidan oldin","10 m dan kam"],["Chorrahada, kesishuvchi qatnov qismi chetidan","30 m dan kam"],["Bekat belgisidan","15 m dan yaqin"],["Temir yo'l kesishmasi, tunnel","taqiqlangan"]]],
 ["Turish taqiqlangan",'#D97706',[["Temir yo'l kesishmasidan","50 m dan yaqin"],["«Turish taqiqlangan» belgisi hududida","taqiqlangan"]]],
 ["Avariya to'xtash belgisi",'#D97706',[["Aholi punktida","kamida 15 m"],["Aholi punktidan tashqarida","kamida 30 m"]]],
 ["Temir yo'l kesishmasi",'#3A506B',[["To'siq oldida to'xtash","kamida 5 m"],["To'siq bo'lmasa, birinchi relsgacha","kamida 10 m"],["Kesishmada quvib o'tish, qayrilish, orqaga yurish","taqiqlangan"]]],
 ["Chiroqlar",'#3A506B',[["Uzoq chiroqni yaqinga almashtirish","qarshidagi TVgacha 150 m"],["Tunnelda","yaqin chiroq"]]],
 ["Shatakka olish va texnik holat",'#5BC0DE',[["Egiluvchan shatak uzunligi","4–6 m"],["Qattiq shatak uzunligi","4 m gacha"],["Protektor qoldig'i (yengil avtomobil)","kamida 1,6 mm"],["Majburiy jihozlar","aptechka, o't o'chirgich, avariya belgisi, nimcha"]]],
 ["Favqulodda raqamlar",'#D97706',[["Yong'in xizmati","101"],["Ichki ishlar (politsiya)","102"],["Tez yordam","103"]]],
 ["Tormoz va masofa",'#5BC0DE',[["Tezlik 2 baravar oshsa, tormoz yo'li","~4 baravar uzayadi"],["Oldingi mashinagacha masofa (quruq yo'l)","kamida 2 soniya"],["Ho'l yo'lda","kamida 4 soniya"]]]];
function vCheat(){return `<div class="wrap">${back}<div class="head"><div><h1>Shpargalkalar</h1><p class="mut" style="margin:6px 0 0">Imtihonda eng ko'p so'raladigan raqamlar — bir joyda.</p></div></div>
 <div class="chg">${CHEAT.map(c=>`<div class="card chc" style="--c:${c[1]}"><h3>${esc(c[0])}</h3>${c[2].map(r=>`<div class="chr2"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}</div>`).join('')}</div>
 <p class="mut" style="font-size:13px;margin:16px 0 26px">Batafsil qoidalar — «Qoidalar» bo'limida va <a href="${LEX}" target="_blank" rel="noopener">YHQ rasmiy matnida (lex.uz)</a>.</p></div>`}
const REG=["Toshkent shahri","Toshkent viloyati","Andijon","Farg'ona","Namangan","Samarqand","Buxoro","Navoiy","Qashqadaryo","Surxondaryo","Jizzax","Sirdaryo","Xorazm","Qoraqalpog'iston"];
const ymap=q=>'https://yandex.uz/maps/?text='+encodeURIComponent(q);
function openUrl(u){try{if(INTG&&TGW.openLink){TGW.openLink(u);return}}catch(e){}window.open(u,'_blank','noopener')}
function vCenters(){return `<div class="wrap">${back}<div class="head"><div><h1>Imtihon markazlari</h1><p class="mut" style="margin:6px 0 0">Viloyatingizni tanlang — xaritada yaqin markazlar ochiladi.</p></div></div>
 <div class="card inf"><b>Bilish foydali</b><ul><li>Imtihonga Yagona imtihon markazi orqali onlayn yoki markazning o'zida yoziladi.</li><li>Yashash joyingizga bog'lanmaysiz — istalgan viloyatdagi markazda topshirish mumkin.</li><li>Imtihon kuni 15 daqiqa oldin, hujjatlarning asl nusxasi bilan boring.</li><li>Sertifikat guvohnomani rasmiylashtirish uchun 1 yil amal qiladi.</li></ul>
 <div class="ibtn"><button class="btn acc sm" data-act="url" data-v="https://yim.uz">yim.uz</button><button class="btn ghost sm" data-act="url" data-v="https://my.gov.uz">my.gov.uz</button></div></div>
 <div class="list" style="margin:16px 0 26px">${REG.map((r,i)=>`<button class="row" data-act="url" data-v="${esc(ymap('haydovchilik imtihon markazi '+r))}"><span class="dot" style="background:#ff3d6e;color:#fff">${i+1}</span><span class="tx"><b>${esc(r)}</b><small>Xaritada ko'rish</small></span>${IC.chev}</button>`).join('')}</div></div>`}
function vInstr(){return `<div class="wrap">${back}<div class="head"><div><h1>Instruktorlar</h1><p class="mut" style="margin:6px 0 0">Amaliy haydashni o'rganish uchun avtomaktab yoki instruktor toping.</p></div></div>
 <div class="list" style="margin-bottom:16px"><button class="row" data-act="url" data-v="${esc(ymap('avtomaktab'))}"><span class="dot" style="background:#d24dff;color:#fff">${IC.pin}</span><span class="tx"><b>Yaqin avtomaktablar</b><small>Xaritada qidirish</small></span>${IC.chev}</button>
 <button class="row" data-act="url" data-v="${esc(ymap('avto instruktor'))}"><span class="dot" style="background:#2fa8ff;color:#fff">${IC.wheel}</span><span class="tx"><b>Avto instruktorlar</b><small>Xaritada qidirish</small></span>${IC.chev}</button></div>
 <div class="card inf"><b>Instruktormisiz?</b><p class="mut" style="margin:6px 0 12px">Prava.Go o'quvchilariga o'zingizni tanishtiring — ro'yxatga qo'shilish uchun bizga yozing.</p><button class="btn acc sm" data-act="url" data-v="https://t.me/Shox_jaxon1">Ro'yxatga qo'shilish</button></div>
 <div class="card inf" style="margin:12px 0 26px"><b>Instruktor tanlashda</b><ul><li>Avtomaktab litsenziyasi va o'quv dasturini so'rang.</li><li>Mashg'ulot soati narxi va mashina holatini oldindan kelishing.</li><li>Birinchi darsni sinov sifatida o'tib ko'ring.</li></ul></div></div>`}
const FAQ=[["Biletlar qanday ishlaydi?","Har bir bilet — 20 savol, 25 daqiqa. 2 tagacha xato qilsangiz bilet topshirilgan hisoblanadi. Jami 62 ta bilet bor."],
 ["Imtihon savollari qayerdan olingan?","1235 ta savol imtihonda tushadigan mavzular bo'yicha 12 bo'limga ajratilgan. «Imtihon savollari» bo'limida ketma-ket yechasiz."],
 ["Bepul va PRO farqi nimada?","Bepul tarifda har kuni cheklangan miqdorda savol yechasiz. PRO (25 000 so'm/30 kun) va VIP (79 000 so'm/30 kun) — cheklovsiz savollar, haqiqiy imtihon rejimi va imtihon rejasi."],
 ["To'lov qanday qilinadi?","Ilovadagi «PRO olish» tugmasini bosasiz — admin bilan yozishma ochiladi. Karta raqamiga to'lab, chekni yuborasiz, admin tarifni darhol ochadi."],
 ["Natijalarim saqlanadimi?","Ha. Javoblaringiz Telegram hisobingizga bog'lanib serverda saqlanadi — boshqa qurilmada ham davom etasiz."],
 ["Bellashuv nima?","Boshqa foydalanuvchi bilan 1×1 jang: bir xil savollarga kim tezroq va to'g'riroq javob bersa, o'sha yutadi. Do'stingizni havola orqali chaqirishingiz mumkin."],
 ["Imtihonga qanday yoziladi?","Yagona imtihon markaziga onlayn yoki markazning o'zida ariza topshiriladi. Istalgan viloyatdagi markazni tanlash mumkin. Batafsil — «Imtihon markazlari» bo'limida."],
 ["Sertifikat qancha amal qiladi?","Imtihonlardan o'tgach beriladigan sertifikat haydovchilik guvohnomasini rasmiylashtirish uchun 1 yil davomida asos bo'ladi."],
 ["Savolda xato topdim, nima qilaman?","Bizga Telegram orqali yozing — tekshirib tuzatamiz."]];
function vFaq(){return `<div class="wrap">${back}<div class="head"><div><h1>Savol-javob</h1><p class="mut" style="margin:6px 0 0">Ko'p beriladigan savollar.</p></div></div>
 <div class="faq">${FAQ.map(f=>`<details class="card"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>
 <button class="btn acc full" style="margin:16px 0 26px" data-act="url" data-v="https://t.me/Shox_jaxon1">Savolingiz bormi? Yozing</button></div>`}
Object.assign(acts,{
 lang:()=>{LANG=LANG==='cyr'?'lat':'cyr';st.set('lang',LANG);render();toast(LANG==='cyr'?'Кирилл ёзуви':'Lotin yozuvi')},
 thm2:()=>{const dark=document.documentElement.dataset.theme==='dark'||(document.documentElement.dataset.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);st.set('theme',dark?'light':'dark');applyTheme();try{if(INTG){const bg=getComputedStyle(document.body).backgroundColor;TGW.setHeaderColor&&TGW.setHeaderColor(bg);TGW.setBackgroundColor&&TGW.setBackgroundColor(bg)}}catch(e){}render()},
 notif:()=>{openSheet(vNotif);ntPull()},
 nton:()=>ntPush({on:!(NT&&NT.on)}),
 nthr:v=>ntPush({hour:+v}),
 nttest:()=>ntPush({test:1}),
 exq:(v,el)=>{if(!isPro())return openSheet(vProLock);if(el){el.classList.add('pick');el.parentNode.querySelectorAll('button').forEach(b=>b!==el&&b.classList.remove('on'))}saveEx(addDays(today(),+v))},
 n5x:()=>openSheet(vN5x),
 url:v=>openUrl(v)
});
{const _sg=acts.sign;acts.sign=v=>{sheet=null;_sg(v)}}
{const _st=acts.start;acts.start=(v,el)=>{sheet=null;_st(v,el)}}
{const _tb=acts.tab;acts.tab=v=>{sheet=null;_tb(v)}}
pullHard();

/* --- darsliklarga rasmlar --- */
const LGAL={"l1": ["Asosiy yo'l", "Yo'l bering", "To'xtamasdan harakatlanish taqiqlangan (STOP)", "Piyodalar o'tish joyi (ogohlantiruvchi)"], "l2": ["@svetofor", "Svetofor bilan tartibga solinadigan chorraha", "Qizil chiroqda o'ngga burilish"], "l3": ["Teng ahamiyatli yo'llar chorrahasi", "Asosiy yo'l", "Ikkinchi darajali yo'l bilan kesishish", "Aylanma harakat"], "l4": ["Quvib o'tish taqiqlangan", "Quvib o'tish taqiqlangan hududning oxiri", "Yo'lning ikki tomondan torayishi", "Ikki tomonlama harakat"], "l5": ["Maksimal tezlik cheklovi", "Maksimal tezlik cheklangan hududning oxiri", "Aholi punktining boshlanishi", "Eng kam tezlik cheklovi"], "l6": ["To'xtash taqiqlangan", "Turish taqiqlangan", "Oyning toq kunlarida turish taqiqlangan", "Avariya to'xtash belgisi"], "l7": ["@farlar", "Ovozli signal berish taqiqlangan", "Avariya to'xtash belgisi"], "l8": ["To'siqli temir yo'l kesishmasi", "To'siqsiz temir yo'l kesishmasi", "Bir izli temir yo'l", "Temir yo'l kesishmasiga yaqinlashish (150–300 m, o'ngda)"], "l9": ["Piyodalar o'tish joyi (ogohlantiruvchi)", "Bolalar", "Piyodalar o'tish joyi (o'ngda)", "Bolalarni tashish"], "l10": ["Birinchi tibbiy yordam punkti", "Shifoxona", "Avariya to'xtash belgisi"], "l11": ["Avariya to'xtash belgisi", "Tirkama bilan harakatlanish taqiqlangan", "Texnik xizmat ko'rsatish"], "l12": ["Sirpanchiq yo'l", "Xavfli burilish (o'ngga)", "Yon shamol", "Tosh qulashi"]};
const SVET='<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="6" width="60" height="176" rx="14" fill="#1d1f24" stroke="#444" stroke-width="3"/><rect x="56" y="182" width="8" height="16" fill="#444"/><circle cx="60" cy="38" r="20" fill="#ff3b30"/><circle cx="60" cy="94" r="20" fill="#ffcc00" opacity=".25"/><circle cx="60" cy="150" r="20" fill="#34c759" opacity=".25"/><circle cx="60" cy="38" r="26" fill="#ff3b30" opacity=".25"/></svg>';
const FARS='<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg"><path d="M30 80q10-40 50-44h40q40 4 50 44v18H30z" fill="#2b2f36"/><circle cx="62" cy="98" r="14" fill="#111"/><circle cx="140" cy="98" r="14" fill="#111"/><circle cx="168" cy="74" r="7" fill="#ffd400"/><path d="M175 66l22-14M177 74h22M175 82l22 14" stroke="#ffd400" stroke-width="4" stroke-linecap="round"/></svg>';
const SGBYN={};SG.forEach(s=>{if(!SGBYN[s.n])SGBYN[s.n]=s});
function lgalFor(l){const g=LGAL[l.id];if(!g||l.b.some(b=>b[0]==='g'))return l.b;const i=l.b.findIndex(b=>b[0]==='p');const b=l.b.slice();b.splice(i<0?0:i+1,0,['g',g]);return b}
function lgal(list){return `<div class="lgal">${list.map(n=>{if(n==='@svetofor')return `<div class="lg"><span class="sgw">${SVET}</span><small>Svetofor: qizil — to'xtash, sariq — tayyorlanish, yashil — harakat</small></div>`;
 if(n==='@farlar')return `<div class="lg"><span class="sgw">${FARS}</span><small>Qorong'ida va tunnelda yaqin chiroq yoqiladi</small></div>`;
 const s=SGBYN[n];if(!s)return '';return `<button class="lg" style="--g:${s.col}" data-act="sign" data-v="${s.id}"><span class="sgw">${s.svg}</span><small>${esc(s.n)}</small></button>`}).join('')}</div>`}

/* --- mavzularga rasmlar --- */
const RAZM='<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="4" width="84" height="92" rx="10" fill="#3a3f47"/><path d="M50 10v80" stroke="#fff" stroke-width="5" stroke-dasharray="12 9"/><path d="M18 10v80M82 10v80" stroke="#fff" stroke-width="4"/><path d="M28 70h44" stroke="#fff" stroke-width="6"/><path d="M34 44l-6-10 6 0v-12h8v12h6z" fill="#ffd400"/></svg>';
const TIMG={0:"Yo'l bering",1:"To'xtash taqiqlangan",2:"To'g'riga yoki o'ngga harakatlanish",3:'@razm',4:"Tirkama bilan harakatlanish taqiqlangan",5:'@svet',6:'@far',7:"Avariya to'xtash belgisi",8:"Maksimal tezlik cheklovi",9:"Quvib o'tish taqiqlangan",10:"Piyodalar o'tish joyi (ogohlantiruvchi)",12:"Teng ahamiyatli yo'llar chorrahasi",11:"Birinchi tibbiy yordam punkti",14:"To'siqli temir yo'l kesishmasi",15:"Yo'l patrul xizmati"};
const timg=i=>{const n=TIMG[i];if(n==='@razm')return RAZM;if(n==='@svet')return SVET;if(n==='@far')return FARS;const s=SGBYN[n];return s?s.svg:''};
const tcol=i=>{const s=SGBYN[TIMG[i]];return s?s.col:'#F4D6B0'};
const topicPics=h=>h.replace(/data-act="start" data-v="(topic|seq)" data-a="(\d+)"><span class="dot" style="background:([^"]+)">(\d+)<\/span>/g,(m,v,i,c,n)=>`data-act="start" data-v="${v}" data-a="${i}"><span class="tim" style="--g:${tcol(+i)}"><span class="sgw">${timg(+i)}</span><i>${n}</i></span>`);
{const _vt=vTrain;vTrain=function(){return topicPics(_vt())}}
{const _vb=vBank;vBank=function(){return topicPics(_vb())}}
/* --- yangilanishni avtomatik tekshirish --- */
(async()=>{try{const cur=(document.querySelector('script[src*="app.js?v="]')||{}).src||'';const mv=(cur.match(/v=(\d+)/)||[])[1];const r=await fetch('app.html?nc='+Date.now(),{cache:'no-store'});if(!r.ok)return;const h=await r.text();const nv=(h.match(/app\.js\?v=(\d+)/)||[])[1];if(mv&&nv&&nv!==mv&&!sessionStorage.getItem('upd'+nv)){sessionStorage.setItem('upd'+nv,'1');location.replace(location.pathname+'?v='+nv+(location.search.replace(/^\?/,'&').replace(/&?v=\d+/,'')))}}catch(e){}})();

/* ===== v48: AI yordamchi, yutuqlar, reyting, referral, promo, Yangi yil ===== */
Object.assign(IC,{
 ai:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM5 16l.6 1.4 1.4.6-1.4.6L5 20l-.6-1.4L3 18l1.4-.6z"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 12 20 4l-4 16-4-6z"/><path d="m12 14 8-10"/></svg>',
 spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
 medal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 3h8l-2 6h-4z"/><circle cx="12" cy="15" r="6"/><path d="m12 12 1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 14.3l2-.3z"/></svg>',
 gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3 8 4s0 4 4 4zm0 0s1.5-5 4-4-0 4-4 4z"/></svg>',
 tag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',
 cup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8.5 20.5h7M10 17h4"/></svg>'
});
const aiPost=async body=>{const H={...authH(),'Content-Type':'application/json'};
 const r=await fetch(TGAPI+'/api/ai',{method:'POST',headers:H,body:JSON.stringify({...body,_img:undefined,async:1})});let j={};try{j=await r.json()}catch(e){}
 if(!r.ok)throw new Error(j.error||("Xato: "+r.status));if(!j.job)return j;
 for(let i=0;i<70;i++){await new Promise(z=>setTimeout(z,i<4?900:1800));let q,k={};try{q=await fetch(TGAPI+'/api/ai/job?id='+j.job,{headers:authH()});k=await q.json()}catch(e){continue}
  if(k.pending)continue;if(!q.ok)throw new Error(k.error||("Xato: "+q.status));return k}
 throw new Error("AI juda uzoq o'yladi. Qaytadan urinib ko'ring.")};
const mdx=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm,'<b>$1</b>').replace(/^\s*[-*•]\s+/gm,'• ').replace(/\n/g,'<br>');
const AIWARN='<small class="aiw">🤖 AI izohi. Huquqiy band va raqamlarni YHQ rasmiy matni bilan tekshiring.</small>';
let AIH=[],aiBusy=false,REC=null;
const statsNow=()=>{const tot=BANK.length,dn=BANK.filter(q=>q.id in ans).length,ok=Object.values(ans).filter(v=>v===1).length,all=Object.keys(ans).length;
 const byT={};for(const id in ans){const q=QI[id];if(!q)continue;const k=q.t;byT[k]=byT[k]||[0,0];byT[k][0]++;if(ans[id]===1)byT[k][1]++}
 return {jami:all,togri:ok,xato:all-ok,aniqlik:all?Math.round(ok/all*100):0,ozlashtirish:tot?Math.round(dn/tot*100):0,seriya:streak.n||0,biletlar:Object.values(bil).filter(b=>b.pass).length,imtihon_sanasi:exD||null,
  mavzular:Object.entries(byT).map(([t,v])=>({mavzu:t==13?"Yo'l belgilari (rasm)":D.TOP[t]||t,yechilgan:v[0],togri_foiz:Math.round(v[1]/v[0]*100)}))}};
function aiAdd(role,text,extra){AIH.push({r:role,t:text,x:extra||''});if(AIH.length>30)AIH=AIH.slice(-30)}
async function aiRun(body,label){if(aiBusy)return;if(!prof||(!prof.tok&&!INTG)){toast('Avval tizimga kiring');return}
 aiBusy=true;if(label)aiAdd('u',label,body._img||'');render();aiScroll();
 try{const j=await aiPost(body);aiAdd('a',j.text);if(j.left!=null&&j.left<=3)toast('Bugun yana '+j.left+' ta AI so\'rov qoldi')}catch(e){aiAdd('e',e.message||"AI bilan bog'lanib bo'lmadi")}
 aiBusy=false;render();aiScroll()}
const aiScroll=()=>setTimeout(()=>{const b=document.getElementById('aich');if(b)b.scrollTop=b.scrollHeight;const l=document.querySelector('.aimsg:last-child');if(l&&tab==='ai')l.scrollIntoView({block:'end',behavior:'smooth'})},60);
function pickImg(kind){const i=document.createElement('input');i.type='file';i.accept='image/*';i.setAttribute('capture','environment');i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;try{const d=await shrinkImg(f,1100);aiRun({mode:'image',kind,img:d,_img:d},kind==='sign'?'📷 Belgini aniqlab ber':'🚦 Chorrahani tahlil qil')}catch(e){toast("Rasmni o'qib bo'lmadi")}};i.click()}
function shrinkImg(file,mx){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,mx/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.85))};im.onerror=rej;im.src=fr.result};fr.onerror=rej;fr.readAsDataURL(file)})}
async function recStart(){try{const s=await navigator.mediaDevices.getUserMedia({audio:true});const ac=new (window.AudioContext||window.webkitAudioContext)();const src=ac.createMediaStreamSource(s);const pr=ac.createScriptProcessor(4096,1,1);const buf=[];pr.onaudioprocess=e=>buf.push(new Float32Array(e.inputBuffer.getChannelData(0)));src.connect(pr);pr.connect(ac.destination);
 REC={s,ac,pr,src,buf,t0:Date.now(),tm:setTimeout(()=>recStop(),30000)};render()}catch(e){toast("Mikrofonga ruxsat berilmadi")}}
function recStop(send=true){if(!REC)return;const R=REC;REC=null;clearTimeout(R.tm);try{R.pr.disconnect();R.src.disconnect();R.s.getTracks().forEach(t=>t.stop())}catch(e){}
 const rate=R.ac.sampleRate;try{R.ac.close()}catch(e){}if(!send||Date.now()-R.t0<700){render();return}
 let len=0;R.buf.forEach(b=>len+=b.length);const all=new Float32Array(len);let o=0;R.buf.forEach(b=>{all.set(b,o);o+=b.length});
 const tr=16000,ratio=rate/tr,n=Math.floor(all.length/ratio),pcm=new Int16Array(n);for(let i=0;i<n;i++){const v=Math.max(-1,Math.min(1,all[Math.floor(i*ratio)]));pcm[i]=v<0?v*0x8000:v*0x7fff}
 const wav=new DataView(new ArrayBuffer(44+pcm.length*2));const W=(p,s)=>{for(let i=0;i<s.length;i++)wav.setUint8(p+i,s.charCodeAt(i))};W(0,'RIFF');wav.setUint32(4,36+pcm.length*2,true);W(8,'WAVEfmt ');wav.setUint32(16,16,true);wav.setUint16(20,1,true);wav.setUint16(22,1,true);wav.setUint32(24,tr,true);wav.setUint32(28,tr*2,true);wav.setUint16(32,2,true);wav.setUint16(34,16,true);W(36,'data');wav.setUint32(40,pcm.length*2,true);for(let i=0;i<pcm.length;i++)wav.setInt16(44+i*2,pcm[i],true);
 const bl=new Blob([wav],{type:'audio/wav'}),fr=new FileReader();fr.onload=()=>aiRun({mode:'voice',audio:fr.result},'🎤 Ovozli savol');fr.readAsDataURL(bl)}
let ttsA=null;async function tts(i){const m=AIH[i];if(!m)return;try{toast('Ovoz tayyorlanmoqda…');const j=await aiPost({mode:'tts',text:m.t.replace(/[*#_`]/g,'')});if(ttsA)ttsA.pause();ttsA=new Audio(j.audio);ttsA.play()}catch(e){toast(e.message||'Ovoz ishlamadi')}}
function vAI(){const empty=!AIH.length;
 return `<div class="wrap aiw2">${back}<div class="head"><div><h1>AI yordamchi</h1><p class="mut" style="margin:6px 0 0">YHQ bo'yicha savol bering, belgi yoki chorraha rasmini yuboring.</p></div><span class="pill">${isPro()?'60 ta/kun':'5 ta/kun'}</span></div>
 <div class="aitools">
  <button data-act="aiimg" data-v="sign" style="--c:#2fa8ff"><span>${IC.cam}</span><b>Belgi skaneri</b><small>Kamera orqali aniqlash</small></button>
  <button data-act="aiimg" data-v="cross" style="--c:#ff4d4d"><span>${IC.signs}</span><b>Chorraha tahlili</b><small>Kim birinchi yuradi?</small></button>
  <button data-act="aiplan" style="--c:#44c95c"><span>${IC.cal}</span><b>Shaxsiy reja</b><small>Imtihongacha kunlik reja</small></button>
  <button data-act="aimist" style="--c:#ffc21a"><span>${IC.xc}</span><b>Xatolar tahlili</b><small>Zaif mavzularingiz</small></button>
 </div>
 <div class="aich" id="aich">${empty?`<div class="aiempty"><span>${IC.ai}</span><b>Salom! Men PRAVA.GO AI yordamchisiman</b><p class="mut">Masalan: «Asosiy yo'lda chorrahada kim birinchi o'tadi?» yoki «Quvib o'tish qayerda taqiqlanadi?»</p>
   <div class="aisug">${["Teng chorrahada kim birinchi o'tadi?","Sariq chiroq miltillasa nima qilish kerak?","Avtomagistralda qanday tezlik ruxsat etilgan?"].map(s=>`<button data-act="aisug" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`:
  AIH.map((m,i)=>`<div class="aimsg ${m.r}">${m.x?`<img src="${esc(m.x)}" alt="">`:''}<div>${m.r==='a'?mdx(m.t)+AIWARN+`<button class="aitts" data-act="aitts" data-v="${i}">${IC.spk} Tinglash</button>`:esc(m.t)}</div></div>`).join('')}
  ${aiBusy?'<div class="aimsg a"><div class="aidots"><i></i><i></i><i></i></div></div>':''}</div>
 <div class="aibar">${REC?`<button class="aimic on" data-act="aistop">${IC.mic}<span>Yozilmoqda… to'xtatish</span></button>`:`<button class="aimic" data-act="airec" aria-label="Ovoz bilan so'rash">${IC.mic}</button><input class="in" id="aiq" placeholder="Savolingizni yozing…" autocomplete="off" enterkeyhint="send"><button class="btn acc aisnd" data-act="aisend" aria-label="Yuborish">${IC.send}</button>`}</div></div>`}
/* --- yutuqlar --- */
const ACH=()=>{const s=statsNow(),bp=s.biletlar;return [
 ['🚀','Birinchi qadam','Birinchi savolni yeching',s.jami>=1,Math.min(1,s.jami)],
 ['📚','100 ta savol','100 ta savolga javob bering',s.jami>=100,s.jami/100],
 ['🧠','500 ta savol','500 ta savolga javob bering',s.jami>=500,s.jami/500],
 ['🏆','1000 ta savol','1000 ta savolga javob bering',s.jami>=1000,s.jami/1000],
 ['🎫','Birinchi bilet','1 ta biletni topshiring',bp>=1,bp],
 ['🎟','10 ta bilet','10 ta biletni topshiring',bp>=10,bp/10],
 ['👑','Hamma biletlar','62 ta biletni topshiring',bp>=62,bp/62],
 ['🔥','3 kun ketma-ket','3 kun uzluksiz o\'qing',s.seriya>=3,s.seriya/3],
 ['⚡','7 kun ketma-ket','7 kun uzluksiz o\'qing',s.seriya>=7,s.seriya/7],
 ['💎','30 kun ketma-ket','30 kun uzluksiz o\'qing',s.seriya>=30,s.seriya/30],
 ['🎯','Aniq nishon','Kamida 100 javobda 85% aniqlik',s.jami>=100&&s.aniqlik>=85,s.jami>=100?s.aniqlik/85:s.jami/100],
 ['🚦','Belgilar ustasi','50 ta belgi savolini to\'g\'ri yeching',SG.length&&Object.keys(ans).filter(k=>QI[k]&&QI[k].t===13&&ans[k]===1).length>=50,Object.keys(ans).filter(k=>QI[k]&&QI[k].t===13&&ans[k]===1).length/50],
 ['📝','Imtihon 20/20','Imtihonda 20/20',best===20,(best||0)/20],
 ['🎓','O\'zlashtirish 50%','Imtihon savollarining yarmini yeching',s.ozlashtirish>=50,s.ozlashtirish/50]]};
const statCard=()=>{const s=statsNow();return `<div class="card scard"><h3>Sizning natijalaringiz</h3><div class="sgrid">${[['Jami testlar',s.jami,''],["To'g'ri javoblar",s.aniqlik+'%','g'],['Xatolar',s.xato,'r'],["O'zlashtirish",s.ozlashtirish+'%',''],["Ketma-ket o'qish",s.seriya+' kun','o']].map(x=>`<div><b class="${x[2]}">${x[1]}</b><small>${x[0]}</small></div>`).join('')}</div></div>`};
function vAch(){const A=ACH(),got=A.filter(a=>a[3]).length;return `<div class="wrap">${back}<div class="head"><div><h1>Yutuqlar</h1><p class="mut" style="margin:6px 0 0">${got} / ${A.length} ta medal olindi</p></div></div>${statCard()}
 <div class="achg">${A.map(a=>`<div class="ach ${a[3]?'on':''}"><span>${a[0]}</span><b>${esc(a[1])}</b><small>${esc(a[2])}</small>${a[3]?'<em>✓ Olindi</em>':`<i class="pb2"><i style="width:${Math.round(Math.min(1,a[4]||0)*100)}%"></i></i>`}</div>`).join('')}</div></div>`}
/* --- reyting --- */
let LB=null;async function lbPull(){try{const r=await fetch(TGAPI+'/api/leaderboard',{headers:authH()});if(r.ok){LB=await r.json();if(tab==='lb')render()}}catch(e){}}
function vLB(){if(!LB){lbPull();return `<div class="wrap">${back}<div class="head"><h1>Reyting</h1></div><div class="card"><p class="mut">Yuklanmoqda…</p></div></div>`}
 const T=LB.top||[],pod=T.slice(0,3);return `<div class="wrap">${back}<div class="head"><div><h1>Reyting</h1><p class="mut" style="margin:6px 0 0">To'g'ri javoblar soni bo'yicha · ${LB.total} ishtirokchi</p></div></div>
 ${LB.me?`<div class="card lbme"><span>Sizning o'rningiz</span><b>${LB.me.rank}-o'rin</b><small>${LB.me.score} ta to'g'ri javob</small></div>`:''}
 <div class="pod">${[1,0,2].map(k=>pod[k]?`<div class="pd${k+1}"><span class="pav">${esc((pod[k].name[0]||'?').toUpperCase())}</span><b>${esc(pod[k].name)}</b><small>${pod[k].score}</small><div class="pst">${['🥇','🥈','🥉'][k]}</div></div>`:'').join('')}</div>
 <div class="list lbl">${T.slice(3).map(u=>`<div class="row ${u.me?'me':''}"><span class="lbr">${u.rank}</span><span class="tx"><b>${esc(u.name)}${u.me?' (siz)':''}</b></span><b class="lbs">${u.score}</b></div>`).join('')}</div></div>`}
/* --- referral --- */
let REF=null;async function refPull(){try{const r=await fetch(TGAPI+'/api/ref',{headers:authH()});if(r.ok){REF=await r.json();if(tab==='ref')render()}}catch(e){}}
function vRef(){if(!REF)refPull();const R=REF||{};return `<div class="wrap">${back}<div class="head"><div><h1>Do'stlarni taklif qiling</h1><p class="mut" style="margin:6px 0 0">Do'stingiz havolangiz orqali kirib PRO yoki VIP sotib olsa — sizga <b>+7 kun PRO</b> sovg'a.</p></div></div>
 <div class="card refc"><span class="rfi">${IC.gift}</span><div class="rfs"><div><b>${R.invited??'…'}</b><small>Taklif qilingan</small></div><div><b>${R.paid??'…'}</b><small>Sotib olgan</small></div><div><b>${R.days??'…'}</b><small>Bonus kun</small></div></div>
 <div class="rfl" data-nocyr>${esc(R.link||'…')}</div><div class="ibtn"><button class="btn acc" data-act="refsh">Telegramda ulashish</button><button class="btn ghost" data-act="refcp">Nusxa olish</button></div></div>
 <div class="card inf" style="margin:12px 0 26px"><b>Qanday ishlaydi?</b><ul><li>Havolangizni do'stlaringizga yuboring.</li><li>Do'stingiz botga shu havola orqali birinchi marta kiradi.</li><li>U birinchi marta PRO/VIP sotib olganda, sizga avtomatik +7 kun PRO qo'shiladi va bot xabar beradi.</li></ul></div></div>`}
/* --- promo kod --- */
let PROMO=st.get('promo',null);
const PRBASE={vip:25000,max:79000};const prPromo=k=>{const b=PRBASE[k]||0,p=PROMO&&PROMO.pct||0;return p?Math.round(b*(100-p)/100):b};
const promoBox=()=>`<div class="prm">${PROMO&&!PROMO.pct?`<div class="prmok">🏷 <b>${esc(PROMO.code)}</b> ${tx('— admin bilan yozishmada yuboriladi','— будет отправлен админу в переписке')}<button class="lnk" data-act="prmx">bekor qilish</button></div>`:PROMO&&PROMO.pct?`<div class="prmok">🎉 <b>${esc(PROMO.code)}</b> — ${PROMO.pct}% chegirma qo'llandi${` · PRO <b>${prPromo('vip').toLocaleString('ru')} so'm</b> · VIP ${prPromo('max').toLocaleString('ru')} so'm`}<button class="lnk" data-act="prmx">bekor qilish</button></div>`:`<input class="in" id="prmi" placeholder="${tx('Promo kodingiz bormi? Shu yerga yozing','Есть промокод? Введите здесь')}" autocomplete="off" data-nocyr><button class="btn ghost sm" data-act="prmok">Qo'llash</button>`}</div>`;
{const _p=plansHTML;plansHTML=function(){return _p()+promoBox()}}
const PROMOS={PRAVA19:24,YANGIYIL:24};
async function promoApply(code){code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,24);
 if(!code){PROMO=null;st.set('promo',null);toast(tx('Promo kod bekor qilindi','Промокод отменён'));render();try{fetch(TGAPI+'/api/promo',{method:'POST',headers:{...authH(),'Content-Type':'application/json'},body:JSON.stringify({code:''})})}catch(e){}return}
 let pct=0;try{const r=await fetch(TGAPI+'/api/promo',{method:'POST',headers:{...authH(),'Content-Type':'application/json'},body:JSON.stringify({code})});const j=await r.json();if(r.ok&&j.pct)pct=+j.pct}catch(e){}
 if(!pct)pct=PROMOS[code]||0;PROMO={code,pct};st.set('promo',PROMO);
 toast(pct?`✅ ${code} — PRO ${prPromo('vip').toLocaleString('ru')} so'm`:tx(`Promo kod adminga yuboriladi — admin tekshiradi`,`Промокод будет отправлен админу — он проверит`));render()}
/* --- Yangi yil --- */
const NY=(()=>{const n=new Date(),m=n.getMonth(),d=n.getDate();return (m===11&&d>=1)||(m===0&&d<=14)})();
const nyLeft=()=>{const n=new Date(),t=new Date(n.getFullYear()+(n.getMonth()===11?1:0),0,1);return Math.max(0,Math.ceil((t-n)/864e5))};
const nyBanner=()=>NY?`<div class="nyb"><div class="nyg">${Array.from({length:14},(_,i)=>`<i style="--d:${i*.18}s;--c:${['#ff4d4d','#F4D6B0','#3A506B','#5BC0DE'][i%4]}"></i>`).join('')}</div><span class="nyt">🎄</span><div><b>${nyLeft()?`Yangi yilga ${nyLeft()} kun qoldi!`:'Yangi yil muborak! 🎉'}</b><small>2027-yilni haydovchilik guvohnomasi bilan kutib oling — har kuni oz-ozdan tayyorlaning.</small></div></div>`:'';
function snowOn(){if(!NY||document.getElementById('snow')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('canvas');c.id='snow';document.body.appendChild(c);const x=c.getContext('2d');let W,H;const fit=()=>{W=c.width=innerWidth;H=c.height=innerHeight};fit();addEventListener('resize',fit);
 const F=Array.from({length:Math.min(28,Math.round(innerWidth/28))},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.6,v:.35+Math.random()*.9,w:Math.random()*6}));
 let fr=0,clr=false;(function f(){fr++;if(!document.hidden&&tab==='today'&&!sheet){clr=false;if(fr%2){requestAnimationFrame(f);return}x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.85)';for(const p of F){p.y+=p.v*2;p.w+=.04;p.x+=Math.sin(p.w)*.8;if(p.y>H){p.y=-5;p.x=Math.random()*W}x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()}}else if(!clr){x.clearRect(0,0,W,H);clr=true}if(document.hidden||tab!=='today'){setTimeout(()=>requestAnimationFrame(f),400);return}requestAnimationFrame(f)})()}
snowOn();
/* --- bo'limlar, sahifalar va tugmalar --- */
SECS.splice(1,0,['ai','AI yordamchi','#3A506B','tab','ai']);SECS.splice(2,0,['play','Reels','#D97706','tab','reels']);
SECS.push(['cup','Reyting','#D97706','tab','lb'],['medal','Yutuqlar','#D97706','tab','ach'],['gift',"Do'st taklif",'#3A506B','tab','ref']);
{const _t=vToday;vToday=function(){return nyBanner()+_t()}}
{const _m=vMe;vMe=function(){let h=_m();h=h.replace('<p class="pg">Sizning tarifingiz</p>',statCard()+'<p class="pg">Sizning tarifingiz</p>');
 const row=(ic,c,l,v,a)=>pr(IC[ic],c,l,v,'tab',a);
 return h.replace('<p class="pg">Umumiy</p>',`<p class="pg">Imkoniyatlar</p><div class="pgr pgx">${row('ai','#1C2541','AI yordamchi','','ai')}${row('medal','#3A506B','Yutuqlar',ACH().filter(a=>a[3]).length+' ta','ach')}${row('cup','#5BC0DE','Reyting','','lb')}${row('gift','#D97706',"Do'stlarni taklif",'+7 kun','ref')}</div><p class="pg">Umumiy</p>`)}}
/* v57: AI tushuntirsin tugmasi olib tashlandi — faqat audio */
function vAIq(){return `<div class="grab"></div><h2 style="display:flex;gap:8px;align-items:center"><span style="color:var(--acc)">${IC.ai}</span> AI izohi</h2><div class="aiq">${AIQ.busy?'<div class="aidots"><i></i><i></i><i></i></div>':AIQ.err?`<p style="color:#ff6b6b">${esc(AIQ.err)}</p>`:mdx(AIQ.text)+AIWARN}</div><button class="btn full" data-act="close">Yopish</button>`}
let AIQ={};
Object.assign(acts,{
 aiimg:v=>pickImg(v),
 aiplan:()=>aiRun({mode:'plan',stats:statsNow()},'🗓 Menga shaxsiy reja tuzib ber'),
 aimist:()=>{const w=Object.keys(ans).filter(k=>ans[k]===0&&QI[k]).slice(-15).map(k=>({q:QI[k].q,ok:QI[k].o[0],t:QI[k].t===13?"Belgilar":D.TOP[QI[k].t]}));if(!w.length){toast("Hali xatolar yo'q — avval test yeching");return}aiRun({mode:'mistakes',items:w},'📊 Xatolarimni tahlil qil')},
 aisug:v=>aiRun({mode:'chat',text:v,hist:AIH.map(h=>({r:h.r,t:h.t}))},v),
 aisend:()=>{const i=document.getElementById('aiq');const v=i&&i.value.trim();if(!v)return;i.value='';const hist=AIH.filter(h=>h.r==='u'||h.r==='a').slice(-8).map(h=>({r:h.r,t:h.t}));aiRun({mode:'chat',text:v+aiCtx(v),hist},v)},
 airec:()=>recStart(),aistop:()=>recStop(true),aitts:v=>tts(+v),
 aiq:async()=>{const it=quiz.items[quiz.v??quiz.i]||quiz.items[quiz.i],q=QI[it.id];const pick=quiz.picks&&quiz.picks[quiz.v??quiz.i]!=null?it.opts[quiz.picks[quiz.v??quiz.i]]:(quiz.picked!=null?it.opts[quiz.picked]:'');AIQ={busy:1};openSheet(vAIq);
  let img=null;try{const m=(q.img||'').match(/src="([^"]+)"/);if(m&&!/\.svg/.test(m[1])){const r=await fetch(m[1]);const b=await r.blob();img=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(b)})}}catch(e){}
  try{const j=await aiPost({mode:'explain',q:{q:q.q,o:it.opts,ok:q.o[0],pick},img});AIQ={text:j.text}}catch(e){AIQ={err:e.message}}if(sheet===vAIq)render()},
 refsh:()=>{if(!REF)return;const u='https://t.me/share/url?url='+encodeURIComponent(REF.link)+'&text='+encodeURIComponent("Prava imtihoniga birga tayyorlanamiz! 1235 ta savol, biletlar va AI yordamchi — PRAVA.GO 🚗");try{if(INTG&&TGW.openTelegramLink){TGW.openTelegramLink(u);return}}catch(e){}window.open(u,'_blank')},
 refcp:async()=>{if(!REF)return;try{await navigator.clipboard.writeText(REF.link);toast('Havola nusxalandi')}catch(e){toast(REF.link)}},
 prmok:()=>{const i=document.getElementById('prmi');const v=i&&i.value.trim();if(v)promoApply(v)},
 prmx:()=>promoApply('')
});
root.addEventListener('keydown',e=>{if(e.target.id==='aiq'&&e.key==='Enter'){e.preventDefault();acts.aisend()}});
{const _r=render;render=function(){const keep=document.getElementById('aiq'),val=keep?keep.value:'';_r();const n=document.getElementById('aiq');if(n&&val)n.value=val}}

/* ===== v49: ovozli AI izoh pleyeri (chorraha savollari + yo'l belgilari) ===== */
const isCross=q=>!!q&&q.t!==13&&(q.t===12||/chorraha|tartibda o.t|birinchi bo.lib|kim birinchi|qaysi biri birinchi|navbat bilan|o.tish navbati/i.test(q.q));
const AV={};let AVa=null,AVk=null;
const IPLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',IPAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const fmtT=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function aplayer(key,req,label){AV[key]=AV[key]||{req};AV[key].req=req;const a=AV[key],r=rng(hash(key));
 const bars=Array.from({length:34},(_,i)=>`<i style="height:${Math.round(25+r()*75)}%"></i>`).join('');
 const st=a.loading?'<span class="apsp"></span>':(AVk===key&&AVa&&!AVa.paused?IPAUSE:IPLAY);
 return `<div class="aplay ${a.loading?'ld':''}" data-k="${key}"><button class="apb" data-act="apl" data-v="${key}" aria-label="AI ovozli izoh">${st}</button><div class="apw" data-k="${key}">${bars}</div><span class="apt" data-k="${key}">${a.loading?tx('Ovoz tayyorlanmoqda…','Готовлю озвучку…'):a.dur?fmtT(a.dur):label||'AI izoh'}</span><button class="apx" data-act="aptx" data-v="${key}" aria-label="Matnini ko'rish">?</button></div>${a.open&&a.text?`<div class="aptxt">${mdx(a.text)}${AIWARN}</div>`:a.open&&a.err?`<div class="aptxt err">${esc(a.err)}</div>`:''}`}
function apSync(){const k=AVk;if(!k||!AVa)return;const p=AVa.duration?AVa.currentTime/AVa.duration:0;document.querySelectorAll(`.apw[data-k="${k}"]`).forEach(w=>{const b=w.children,n=Math.round(p*b.length);for(let i=0;i<b.length;i++)b[i].classList.toggle('on',i<n)});
 document.querySelectorAll(`.apt[data-k="${k}"]`).forEach(t=>t.textContent=fmtT(AVa.currentTime)+' / '+fmtT(AVa.duration))}
/* bitta Audio element: telefonda birinchi bosish paytida ochiladi, ovoz keyinroq tayyor bo'lsa ham ijro etadi */
const APE=new Audio();const SIL='data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQQAAAAAAAAA';
APE.addEventListener('timeupdate',()=>AVk&&apSync());APE.addEventListener('loadedmetadata',()=>{if(AVk&&AV[AVk]){AV[AVk].dur=APE.duration;apSync()}});const apBtn=()=>document.querySelectorAll('.aplay[data-k] .apb').forEach(b=>{const k=b.dataset.v;if(b.dataset.act!=='apl'||(AV[k]&&AV[k].loading))return;b.innerHTML=k===AVk&&!APE.paused?IPAUSE:IPLAY});
['ended','pause','play'].forEach(e=>APE.addEventListener(e,()=>{if(AVk)apBtn()}));
const APR=1.12;APE.defaultPlaybackRate=APR;let APU='';
const apSet=u=>{if(APU!==u||APE.src!==u){APU=u;APE.preload='auto';APE.src=u}APE.playbackRate=APR};
/* ovoz fayli nomi serverdagidek hisoblanadi va savol ochilishi bilan yuklab qo'yiladi */
async function apPre(key){const a=AV[key];if(!a||a.pre||a.audio||!window.crypto||!crypto.subtle)return;a.pre=1;const q=a.req,id=String(q.id).replace(/[^\w.-]/g,'').slice(0,40),k=q.kind==='sign'?'sign_'+id:'q_'+id+'_x2';
 try{const h=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(k+'|yigit1'));a.cand='img/ai/'+[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,16)+'.mp3';
  if(APE.paused&&!Object.values(AV).some(x=>x.loading)&&document.querySelector(`.aplay[data-k="${key}"]`)){AVk=null;AVa=null;apSet(TGAPI+'/w/'+a.cand)}}catch(e){}}
async function apStart(key){const a=AV[key];AVa=APE;AVk=key;apSet(TGAPI+'/w/'+a.audio);if(APE.ended)APE.currentTime=0;try{await APE.play()}catch(e){if(a.fast){const er=APE.error;if(er||e.name==='NotSupportedError'){a.fast=0;a.cand='';a.audio='';AVk=null;APU='';return apPlay(key)}}render();toast(tx("Ovoz tayyor — ▶ ni bosing","Готово — нажмите ▶"))}}
async function apPlay(key){const a=AV[key];if(!a||a.loading)return;
 if(AVk===key&&AVa&&a.audio){if(AVa.paused){AVa.play().catch(()=>{})}else{AVa.pause()}apBtn();return}
 AVk=null;APE.pause();
 if(!a.audio&&a.cand){a.audio=a.cand;a.fast=1}
 if(a.audio)return apStart(key);
 try{APU='';APE.src=SIL;APE.play().catch(()=>{})}catch(e){}
 a.loading=1;render();const H={...authH(),'Content-Type':'application/json'};
 try{const r=await fetch(TGAPI+'/api/ai/voice',{method:'POST',headers:H,body:JSON.stringify({...a.req,live:1,async:1})});let j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Xato '+r.status);
  if(j.job){const id=j.job;j=null;for(let i=0;i<90&&!j;i++){await new Promise(z=>setTimeout(z,1300));let q,k;try{q=await fetch(TGAPI+'/api/ai/job?id='+id,{headers:authH()});k=await q.json()}catch(e){continue}if(k.pending&&!k.error)continue;if(!q.ok||k.error)throw new Error(k.error||'Xato '+q.status);j=k}if(!j)throw new Error(tx("Ovoz tayyorlash cho'zilib ketdi. Qayta bosing.","Озвучка затянулась. Нажмите ещё раз."))}
  a.text=j.text;a.audio=j.audio;a.err=''}catch(e){a.err=e.message;a.open=1;toast(e.message||"AI bilan bog'lanib bo'lmadi")}
 a.loading=0;render();
 if(a.audio){if(document.querySelector(`.aplay[data-k="${key}"]`))apStart(key);return}
 if(a.text){a.open=1;render();toast(tx("Bugungi ovoz limiti tugadi — matnini o'qing","Лимит озвучки на сегодня исчерпан — читайте текст"))}}
async function apText(key){const a=AV[key];if(a.req.kind==='sign'&&SGT[a.req.id]){a.text=SGT[a.req.id];render();return}
 try{const r=await fetch(TGAPI+'/api/ai/voice',{method:'POST',headers:{...authH(),'Content-Type':'application/json'},body:JSON.stringify(a.req)});const j=await r.json();if(!r.ok)throw new Error(j.error||'Xato '+r.status);a.text=j.text;a.err=''}catch(e){a.err=e.message}render()}
const qImgPath=q=>{const m=(q.img||'').match(/src="(img\/(?:q|cq)\/[^"]+)"/);return m?m[1]:''};
/* serverda matnlar tayyor bo'lsa (settext.py ready.png qo'yadi), maslahat hamma savolda chiqadi */
let HALL=0;{const im=new Image();im.onload=()=>{HALL=1;if(typeof quiz!=='undefined'&&quiz)render()};im.src=TGAPI+'/w/img/ai/ready.png?d='+Math.floor(Date.now()/6e5)}
const hasHint=q=>!!q&&q.t!==13&&(isCross(q)||(HALL&&/^y\d+$/.test(q.id)));
const qPlayer=q=>aplayer('q_'+q.id,{kind:'q',id:q.id,q:q.q,o:q.o,ok:q.o[0],img:qImgPath(q),cross:1},tx('Maslahat','Подсказка'));
const sPlayer=s=>aplayer('s_'+s.f,{kind:'sign',id:s.f,name:s.n,code:s.code,cat:s.c,m:s.m||''},'Belgi izohi');
{const _q=vQuiz;vQuiz=function(){let h=_q();if(!quiz||quiz.mode==='real'||quiz.mode==='exam')return h;const it=quiz.items[quiz.v??quiz.i];const q=it&&QI[it.id];if(!q)return h;
 const ans2=quiz.v!=null||quiz.picked!=null;if(!ans2&&!hasHint(q))return h;
 const ix=quiz.v??quiz.i,pk=quiz.picks[ix],wr=pk!=null&&it.opts[pk]!==q.o[0],cr=hasHint(q);if(q.t!==13&&cr){const pl=`<div class="apwrap"><div class="aph">${IC.ai} Qanday topiladi — ovozli maslahat</div>${qPlayer(q)}</div>`;
  h=h.includes('class="pic')?h.replace(/(<div class="pic[^"]*">[\s\S]*?)(<\/div>)/,'$1'+pl+'$2'):h.replace('<div class="next nav2">',pl+'<div class="next nav2">')}
 else{const s=sgOf(q);if(s)h=h.replace(/(<div class="pic[^"]*">[\s\S]*?)(<\/div>)/,'$1'+`<div class="apwrap">${sPlayer(s)}</div>`+'$2')}
 return h}}
{const _s=vSign;vSign=function(id){const s=SG[id];return _s(id).replace(/(<div class="sgbig"[^>]*>[\s\S]*?<\/div>)/,'$1'+`<div class="apwrap" style="margin:-4px 0 14px">${sPlayer(s)}</div>`)}}
Object.assign(acts,{apl:v=>apPlay(v),aptx:v=>{const a=AV[v];if(!a)return;if(!a.text&&!a.err){a.open=1;apText(v);return}a.open=!a.open;render()}});
{const _r=render;render=function(){_r();apSync()}}


/* ===== v50: xatolarni qayta yechish, mavzular, belgi izohlari ===== */
if(location.hostname==='localhost'){window.__pv=()=>({quiz,ans,daily,QI,BANK,RGS,RGCHK});window.__run=ids=>runIds('ids',ids,'Test',null)}
if(new URLSearchParams(location.search).get('go')==='video')setTimeout(()=>{if(prof){ytOn=true;ytCur=null;render()}},400);
acts.retryw=()=>{if(!quiz)return;const ids=[...new Set(quiz.items.slice(0,quiz.res.length).filter((_,k)=>quiz.res[k]===0).map(it=>it.id))];if(!ids.length)return;runIds('retry',ids,'Xatolarni qayta yechish',null)};

/* ===== v52: PRO / VIP obuna tizimi ===== */
const isVip=()=>PLAN==='max';
function vLockF(need,title,txt){return `<div class="grab"></div><div class="lkic ${need==='max'?'lkv':'lkp'}">${need==='max'?IC.crown:IC.star}</div><h2 style="text-align:center">${esc(title)} — ${need==='max'?'VIP':'PRO'} tarifida</h2><p class="mut" style="text-align:center;margin:6px 0 16px">${esc(txt)}</p>${plansHTML()}<button class="btn ghost full" style="margin-top:10px" data-act="close">Keyinroq</button>`}
const vipLock=(t,x)=>openSheet(()=>vLockF('max',t,x));
const vAI0=vAI;
{const _a=vAI;vAI=function(){if(isVip())return _a();return `<div class="narrow"><div class="qhead"><button class="iconbtn" data-act="tab" data-v="today" aria-label="Orqaga">${IC.x}</button><span class="mut" style="font-weight:700">AI yordamchi</span></div><div class="vipw"><span class="vipb">👑 VIP</span><h1>AI shaxsiy ustoz</h1><p class="mut">Savolingizni yozing yoki ovoz bilan ayting, belgini suratga oling, chorrahani ovozli tahlil qildiring — AI tushuntirib beradi. Har dushanba Telegramga haftalik hisobot keladi.</p><ul class="vipl"><li>💬 Chat va ovozli savol-javob</li><li>🚦 Chorraha savollarida ovozli izoh</li><li>📷 Rasm orqali belgi va vaziyatni aniqlash</li><li>🗓 Shaxsiy reja va xatolar bo'yicha mashg'ulot</li><li>📊 Haftalik AI hisobot</li></ul><button class="btn full vipbtn" data-act="buy" data-v="max">VIP olish — 79 000 so'm / 30 kun</button></div></div>`}}
{const _q=acts.aiq;acts.aiq=(...a)=>{if(!isVip())return vipLock('AI izohi','Savolni AI batafsil tushuntirib beradi: nega aynan shu javob to\'g\'ri va qaysi qoida asosida.');return _q(...a)}}
{const _ap=aplayer;aplayer=function(key,req,label){if(isVip()){const h=_ap(key,req,label);if(!AV[key].pre)setTimeout(()=>apPre(key),60);return h}return `<div class="aplay lk" data-k="${key}"><button class="apb" data-act="viplock" aria-label="VIP">${IC.lock||'🔒'}</button><div class="apw">${Array.from({length:34},(_,i)=>`<i style="height:${30+((i*37)%60)}%"></i>`).join('')}</div><span class="apt">👑 VIP · ${esc(label||'AI izoh')}</span></div>`}}
acts.viplock=()=>vipLock('AI ovozli izoh','AI savolni o\'qib beradi va kim birinchi o\'tishini, qaysi qoida asosida ekanini ovozda tushuntiradi.');
function readiness2(){const tot=BANK.length,an=BANK.filter(q=>q.id in ans),ok=an.filter(q=>ans[q.id]===1).length,cov=tot?an.length/tot:0,acc=an.length?ok/an.length:0;
 const T={};for(const q of an){const x=T[q.t]||(T[q.t]=[0,0]);x[1]++;if(ans[q.id]===1)x[0]++}
 const weak=Object.entries(T).filter(([t,x])=>x[1]>=5).map(([t,x])=>[+t,x[0]/x[1],x[1]]).sort((a,b)=>a[1]-b[1]).slice(0,3);
 // ko'rilmagan savollarda 50% deb taxmin qilinadi
 const p=Math.min(.99,cov*acc+(1-cov)*.5);let pp=0;const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};for(let k=18;k<=20;k++)pp+=C(20,k)*Math.pow(p,k)*Math.pow(1-p,20-k);
 return {cov,acc,ready:Math.round(100*(.45*cov+.55*acc*Math.min(1,an.length/60))),weak,prob:Math.round(pp*100),n:an.length}}
function readyCard(){const r=readiness2();
 if(!isPro())return `<button class="rdc lk" data-act="pro"><div><b>Imtihonga tayyorlik tahlili</b><small>Qaysi mavzular zaif va imtihonga qanchalik tayyorsiz — PRO</small></div><span class="tag">🔒 PRO</span></button>`;
 return `<div class="rdc"><div class="rdh"><b>Imtihonga tayyorlik</b><span>${r.ready}%</span></div><div class="vcbar"><i style="width:${r.ready}%"></i></div>
 <small class="mut">${r.n} / ${BANK.length} savol yechilgan · aniqlik ${Math.round(r.acc*100)}%</small>
 ${r.weak.length?`<div class="rdw">${r.weak.map(w=>`<button class="row" data-act="start" data-v="topic" data-a="${w[0]}"><span class="tx"><b>${esc(D.TOP[w[0]])}</b><small>${Math.round(w[1]*100)}% to'g'ri · ${w[2]} ta</small></span>${IC.chev}</button>`).join('')}</div>`:'<small class="mut" style="display:block;margin-top:6px">Zaif mavzularni aniqlash uchun har mavzudan kamida 5 ta savol yeching.</small>'}
 ${isVip()?`<div class="rdp"><span>👑 Imtihondan o'tish ehtimoli</span><b>${r.n<40?'—':r.prob+'%'}</b></div><small class="mut">${r.n<40?'Hisoblash uchun kamida 40 ta savol yeching.':'Taxminiy: javoblaringiz aniqligidan, ko\'rilmagan savollarda 50% deb olinadi. 20 tadan 18 ta to\'g\'ri kerak.'}</small>`:`<button class="rdp lk" data-act="viplock2"><span>👑 Imtihondan o'tish ehtimoli</span><b>VIP</b></button>`}</div>`}
acts.viplock2=()=>vipLock("O'tish ehtimoli","Javoblaringiz asosida haqiqiy imtihondan o'tish ehtimolini hisoblab beradi.");
{const _m=vMe;vMe=function(){return _m().replace('<p class="pg">Sizning tarifingiz</p>','<p class="pg">Tahlil</p>'+readyCard()+'<p class="pg">Sizning tarifingiz</p>')}}

/* ===== v56: ixcham bosh sahifa (telefon), barcha bo'limlar oynasi ===== */
function vAllSec(){return `<div class="grab"></div><h2 style="margin:0 0 14px">Barcha bo'limlar</h2><div class="sec13">${SECS.map(s=>`<button class="s13" data-act="${s[3]}" data-v="${s[4]}" style="--c:${s[2]}"><span class="i13">${IC[s[0]]||IC.star}</span><b>${s[1]}</b></button>`).join('')}</div>`}
acts.allsec=()=>openSheet(vAllSec);
vToday=function(){
 const ids=dailyIds(),done=daily&&daily.date===today()?daily.i:0,n=ids.length||1,d=today(),allDone=!ids.length;
 const right=daily&&daily.date===d?daily.res.filter(x=>x).length:0,complete=done>=n;
 const tot=BANK.length,s=BANK.filter(q=>ans[q.id]===1).length,wr=wrongIds().length,left=BANK.filter(q=>!(q.id in ans)).length,pc=tot?Math.round(s/tot*100):0;
 const nm=prof&&prof.name?esc(cleanNm(prof.name).split(' ')[0]):'',p=exPlan(),sn=streak.last===d||streak.last===addDays(d,-1)?streak.n:0,sd=srsDue().length;
 const T=(act,v,a,ic,b,sm,cls,nb)=>`<button class="qt6 ${cls}" data-act="${act}" ${v!=null?`data-v="${v}"`:''} ${a!=null?`data-a="${a}"`:''}><span class="qi">${ic}</span><b>${b}</b><small>${sm}</small>${nb?`<i class="nb">${nb}</i>`:''}</button>`;
 return `${nyBanner()}<div class="wrap hm hm2">
 <div class="hhd"><div><p class="mut">${greet()}${nm?', '+nm:''}</p><h1>Bugun yana bir qadam</h1></div>${sn?`<span class="stk" title="Ketma-ket kunlar">🔥 ${sn}</span>`:''}</div>
 <div class="card pg2">
  <div class="pring" style="--p:${pc*3.6}deg"><b>${pc}%</b></div>
  <div class="pgi"><b>${s} / ${tot} savol</b><div class="pgk2"><span class="g">✓ ${s}</span><span class="r">✗ ${wr}</span><span class="m">${left} qoldi</span></div></div>
 </div>
 <div class="card dl2"><div><b>Kunlik topshiriq</b><small>${allDone?'Hammasi yechildi — xatolar ustida ishlang':done+' / '+n+' savol bugun'+(complete?' · '+right+' to\'g\'ri':'')}</small><div class="prog"><i style="width:${Math.min(100,done/n*100)}%"></i></div></div>
  ${allDone?'<button class="btn acc sm" data-act="start" data-v="wrong">Xatolarim</button>':`<button class="btn acc sm" data-act="start" data-v="daily">${complete?'Natija':done?'Davom etish':'Boshlash'}</button>`}</div>
 <button class="card ex2" data-act="exset"><span class="exi">${IC.cal}</span><span class="tx"><b>${p?'Imtihongacha '+p.left+' kun':'Imtihon sanasini belgilang'}</b><small>${p?(p.per?'Kuniga '+p.per+' ta savol'+(!isPro()&&p.per>FREE_Q?' · bepulda '+FREE_Q+' ta':''):'Barcha savollar yechildi'):'Kunlik reja shunga qarab hisoblanadi'}</small></span>${IC.chev}</button>
 <div class="qg6">
  ${T('tab','bilets',null,IC.ticket,'Biletlar',BILETS.length+' ta','k1')}
  ${T('start','exam',null,IC.cap,'Imtihon','20 savol','k2')}
  ${T('start','topic','12',IC.cross,'Chorrahalar','AI ovoz bilan','k3')}
  ${T('start','srs',null,IC.redo,'Takrorlash',sd?sd+' ta bugun':'Aqlli','k4',sd)}
  ${T('start','wrong',null,IC.xc,'Xatolarim',wr+' ta','k5',wr)}
  ${T('tab','signs',null,IC.warn,'Belgilar',SG.length+' ta','k6')}
 </div>
 <button class="card all2" data-act="allsec"><span class="tx"><b>Barcha bo'limlar</b><small>AI ustoz, video darslar, bellashuv, reyting, qoidalar va yana ${Math.max(0,SECS.length-6)} ta</small></span>${IC.chev}</button>
 ${PLAN==='free'?`<button class="card pr2" data-act="pro"><span class="tx"><b>PRO bilan cheklovsiz</b><small>1235 savol · 62 bilet · haqiqiy imtihon — 25 000 so'm / 30 kun</small></span><span class="btn acc sm" style="pointer-events:none">Olish</span></button>`:''}
 ${vReady()}
 </div>`};
/* --- admin qo'shgan savollar --- */
function addCQ(list){if(!Array.isArray(list))return;let n=0;for(const c of list){const id='c'+c.id;if(QI[id]||!c.q||!Array.isArray(c.o)||c.o.length<2)continue;
 const q={id,t:+c.t||0,q:c.q,o:c.o,n:100000+c.id,e:c.e||'',rule:null,img:c.im?`<img src="${esc(/^https?:/.test(c.im)?c.im:TGAPI+'/w/'+String(c.im).replace(/^\/?(w\/)?/,''))}" alt="Savol rasmi" loading="lazy" decoding="async">`:''};QS.push(q);QI[id]=q;BANK.push(q);n++}
 return n}
addCQ(st.get('cq',[]));
(async()=>{if(!TGAPI)return;try{const r=await fetch(TGAPI+'/api/cq');if(!r.ok)return;const j=await r.json();st.set('cq',j.items||[]);if(addCQ(j.items||[]))render()}catch(e){}})();

{const _r=render;render=function(){_r();
 const inQ=tab==='quiz'||tab==='result'||tab==='duel'||tab==='chat';const m=root.querySelector('main');
 if(m&&!inQ&&st.get('guide',0)&&prof)m.insertAdjacentHTML('afterbegin',topBar());
 if(LANG==='cyr')toCyr(root);else document.documentElement.lang='uz'}}
{const _t=vToday;vToday=function(){return _t().replace('<div class="hrow2">',secHTML()+'<div class="hrow2">')}}
root.addEventListener('input',e=>{if(e.target.id!=='sgq')return;const v=e.target.value.trim(),sc=document.getElementById('scats'),tl=document.getElementById('stl');if(!sc||!tl)return;sc.hidden=!!v;tl.hidden=!v;if(!v){const z=document.getElementById('sgnone');if(z)z.hidden=true}});

saveLocal();
render();
{const sp=new URLSearchParams(location.search).get('duel')||((INTG&&TGW.initDataUnsafe&&/^duel_/.test(TGW.initDataUnsafe.start_param||''))?TGW.initDataUnsafe.start_param.slice(5):'');if(sp&&/^[A-Za-z0-9]{4,10}$/.test(sp)&&prof&&st.get('guide',0))setTimeout(()=>duJoin(sp.toUpperCase()),600)}
if(prof&&(location.hash==='#daily'||(INTG&&TGW.initDataUnsafe&&TGW.initDataUnsafe.start_param==='daily')))start('daily');
pullMe();flush();pullPlan();pullProg();
/* faollik: admin panel uchun */
const ML={daily:'Kunlik 20 savol',exam:'Imtihon',bilet:'Bilet',topic:'Mavzu testi',smart:'Aqlli mashq',wrong:'Xatolar',signs:'Belgilar testi',dsign:'Kunlik belgilar',marked:'Saqlanganlar',n50:'50 talik test',n100:'100 talik test',hard:"Chalg'ituvchi savollar",num:'Raqamli savollar'};
const TL={bilets:'Biletlar',bank:'Imtihon savollari',today:'Bosh sahifa',train:'Mashq',signs:'Belgilar',learn:'Darslar',me:'Profil',result:'Natija',cat:'Katalog',qpage:'Katalog',cheat:'Shpargalkalar',centers:'Imtihon markazlari',instr:'Instruktorlar',faq:'Savol-javob',ai:'AI yordamchi',ach:'Yutuqlar',lb:'Reyting',ref:"Do'stlarni taklif"};
const actNow=()=>{if(tab==='quiz'&&quiz)return ((quiz.mode==='topic'||!ML[quiz.mode])?(quiz.title||'Test'):ML[quiz.mode])+(quiz.mode==='bilet'&&quiz.arg!=null?' · '+(+quiz.arg+1)+'-bilet':'')+' · '+(quiz.i+1)+'/'+quiz.items.length;return TL[tab]||tab};
let lastAct='';
const ping=(force)=>{const h=authH();if(!h||!TGAPI||document.hidden)return;const a=actNow();if(!force&&a===lastAct)return;lastAct=a;
 fetch(TGAPI+'/api/ping',{method:'POST',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify({act:a})}).catch(()=>{})};
setInterval(()=>ping(true),45000);setInterval(()=>ping(false),5000);setTimeout(()=>ping(true),1500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ping(true)});

/* ===== v58: ro'yxatdan o'tish, kirish, xush kelibsiz, animatsiyalar ===== */
const REGIONS=[['toshkent_sh','Toshkent shahri',41.31,69.28],['toshkent_v','Toshkent viloyati',41.10,69.75],['andijon','Andijon',40.78,72.34],['fargona',"Farg'ona",40.39,71.78],['namangan','Namangan',41.00,71.67],['samarqand','Samarqand',39.65,66.96],['buxoro','Buxoro',39.77,64.42],['navoiy','Navoiy',40.10,65.38],['qashqadaryo','Qashqadaryo',38.86,65.79],['surxondaryo','Surxondaryo',37.94,67.57],['jizzax','Jizzax',40.12,67.84],['sirdaryo','Sirdaryo',40.49,68.78],['xorazm','Xorazm',41.55,60.63],['qoraqalpogiston',"Qoraqalpog'iston",42.46,59.60]];
const ICR={user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 tel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
 map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 loc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/></svg>',
 ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 arr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5" stroke-linecap="round"/></svg>',
 err:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>'};
let RGS=st.get('reg',null),RGCHK=RGS?'done':'idle',WELC=null;
const regFmt=v=>{let d=String(v||'').replace(/\D/g,'');if(d.startsWith('998'))d=d.slice(3);d=d.slice(0,9);return [d.slice(0,2),d.slice(2,5),d.slice(5,7),d.slice(7,9)].filter(Boolean).join(' ')};
const tgFirst=()=>{try{return (INTG&&TGW.initDataUnsafe.user&&TGW.initDataUnsafe.user.first_name)||''}catch(e){return ''}};
function regNeeded(){return !!(authH()&&TGAPI)&&!RGS}
const CS=(()=>{try{return INTG&&TGW.CloudStorage&&TGW.isVersionAtLeast&&TGW.isVersionAtLeast('6.9')?TGW.CloudStorage:null}catch(e){return null}})();
function csSet(k,v){try{CS&&CS.setItem(k,String(v),()=>{})}catch(e){}}
let RGASK=false;
async function regCheck(){if(RGCHK!=='idle')return;RGCHK='pending';
 const fin=()=>{if(RGCHK==='pending'){RGCHK='done';render()}};
 const to=setTimeout(fin,6000);
 if(CS){try{CS.getItem('reg',(e,v)=>{if(!e&&v&&!RGS){RGS={region:'',name:''};st.set('reg',RGS);clearTimeout(to);fin()}})}catch(e){}}
 for(let i=0;i<3&&!RGS;i++){try{const r=await fetch(TGAPI+'/api/profile',{headers:authH()});const j=await r.json();
  if(r.ok&&j.registered){RGS={region:j.region,name:j.name};st.set('reg',RGS);csSet('reg',1);break}
  if(r.ok){regPre={name:j.name||'',phone:j.phone||''};RGASK=true;break}
  if(r.status===401)break}catch(e){}
  await new Promise(z=>setTimeout(z,1500))}
 clearTimeout(to);fin()}
let regPre={},regLoc=null;
function vReg(){const nm=regPre.name||(prof&&prof.name)||tgFirst()||'',ph=regFmt(regPre.phone||(prof&&prof.phone)||'');
 return `<div class="auth" data-reg="1">
 <div class="ahd">Ro'yxatdan o'ting,<br><em>osongina.</em></div>
 <div class="steps"><span class="on"><b>1</b> Ma'lumot</span><i style="--s:0" id="rgs"></i><span id="rgs2"><b>2</b> Tayyor</span></div>
 <form class="acard" data-form="reg" novalidate autocomplete="on">
  <div class="alogo">${ICR.shield}</div><h2>Hisob yaratish</h2><p>Bir daqiqa ham ketmaydi — natijalaringiz saqlanadi</p>
  <div class="fl ${nm.length>=2?'ok':''}" data-f="n">${ICR.user}<input id="rn" name="rname" placeholder=" " maxlength="40" autocomplete="given-name" value="${esc(nm)}"><label for="rn">Ismingiz</label>${nm.length>=2?`<span class="ck">${ICR.ok}</span>`:''}</div>
  <div class="fl ${ph.replace(/\D/g,'').length===9?'ok':''}" data-f="p">${ICR.tel}<span style="font:600 16px Inter,sans-serif;padding-top:14px;color:#9DB0C9">+998</span><input id="rp" name="rtel" placeholder=" " inputmode="tel" autocomplete="tel-national" value="${esc(ph)}" style="padding-left:2px"><label for="rp" style="left:96px">Telefon raqami</label>${ph.replace(/\D/g,'').length===9?`<span class="ck">${ICR.ok}</span>`:''}</div>
  <div class="fl" data-f="r">${ICR.map}<select id="rr" name="rreg" required><option value="" disabled selected hidden></option>${REGIONS.map(r=>`<option value="${r[0]}">${esc(r[1])}</option>`).join('')}</select><label for="rr">Viloyatingiz</label></div>
  <button type="button" class="locb" data-r="loc">${ICR.loc}<span>Joylashuvni avtomatik aniqlash</span></button>
  <div class="agree" data-r="agree" role="checkbox" aria-checked="false" tabindex="0"><span class="cb">${ICR.ok}</span><span>Ma'lumotlarim xizmat uchun saqlanishiga roziman</span></div>
  <button class="abtn" type="submit"><span>Ro'yxatdan o'tish</span>${ICR.arr}</button>
 </form>
 <p class="anote">Joylashuv faqat viloyatni aniqlash uchun, taxminan (≈10 km) saqlanadi.</p></div>`}
function vWelc(){const n=(WELC&&WELC.name)||(RGS&&RGS.name)||(prof&&prof.name)||tgFirst()||'',ph=tgPhoto();
 return `<div class="welc"><div><div class="av">${ph?`<img src="${esc(ph)}" alt="">`:esc((n[0]||'P').toUpperCase())}<i>${ICR.ok}</i></div><h1>Xush kelibsiz, ${esc(n.split(' ')[0]||'haydovchi')}!</h1><p>${WELC&&WELC.fresh?'Hisobingiz tayyor — boshlaymiz':'Bugungi mashg\'ulot tayyorlanmoqda…'}</p><div class="wl"><i></i></div></div></div>`}
function regErr(f,msg){const c=root.querySelector('.acard');if(!c)return;c.querySelectorAll('.ferr').forEach(x=>x.remove());
 const el=f==='a'?c.querySelector('.agree'):c.querySelector(`.fl[data-f="${f}"]`);if(el){el.classList.remove('bad','ok');void el.offsetWidth;el.classList.add('bad');el.insertAdjacentHTML('afterend',`<div class="ferr">${ICR.err}${esc(msg)}</div>`)}
 c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake');try{TGW&&TGW.HapticFeedback&&TGW.HapticFeedback.notificationOccurred('error')}catch(e){}}
function regMark(fl,ok){if(!fl)return;fl.classList.remove('bad');fl.classList.toggle('ok',ok);const ck=fl.querySelector('.ck');if(ok&&!ck)fl.insertAdjacentHTML('beforeend',`<span class="ck">${ICR.ok}</span>`);if(!ok&&ck)ck.remove();const n=fl.nextElementSibling;if(n&&n.classList.contains('ferr'))n.remove()}
function nearReg(la,lo){if(Math.hypot(la-41.31,lo-69.28)<.18)return 'toshkent_sh';let b=null,bd=1e9;for(const r of REGIONS){if(r[0]==='toshkent_sh')continue;const d=Math.hypot(la-r[2],(lo-r[3])*Math.cos(la*Math.PI/180));if(d<bd){bd=d;b=r[0]}}return b}
function regLocate(btn){if(!navigator.geolocation){toast("Qurilma joylashuvni aniqlay olmaydi — viloyatni tanlang");return}
 btn.innerHTML=`<span class="sp"></span><span>Aniqlanmoqda…</span>`;
 navigator.geolocation.getCurrentPosition(p=>{const la=p.coords.latitude,lo=p.coords.longitude;
  if(la<37||la>45.7||lo<55.9||lo>73.2){btn.innerHTML=`${ICR.loc}<span>O'zbekistondan tashqarida — viloyatni tanlang</span>`;return}
  regLoc={lat:la,lng:lo};const k=nearReg(la,lo),s=root.querySelector('#rr');if(s){s.value=k;const fl=s.closest('.fl');fl.classList.add('has');regMark(fl,true)}
  btn.classList.add('ok');btn.innerHTML=`${ICR.ok}<span>${esc((REGIONS.find(r=>r[0]===k)||[,''])[1])} — aniqlandi</span>`},
 ()=>{btn.innerHTML=`${ICR.loc}<span>Ruxsat berilmadi — viloyatni qo'lda tanlang</span>`},{enableHighAccuracy:false,timeout:12000,maximumAge:600000})}
async function regSubmit(form){const btn=form.querySelector('.abtn');if(btn.classList.contains('busy')||btn.classList.contains('done'))return;
 const name=form.rname.value.trim().replace(/\s+/g,' '),tel=form.rtel.value.replace(/\D/g,''),region=form.rreg.value,agree=form.querySelector('.agree').classList.contains('on');
 if(name.length<2)return regErr('n','Ismingizni kiriting (kamida 2 harf)');
 if(tel.length!==9)return regErr('p',"Raqam 9 ta bo'lsin: 90 123 45 67");
 if(!region)return regErr('r','Viloyatingizni tanlang');
 if(!agree)return regErr('a','Davom etish uchun rozilik belgisini qo\'ying');
 btn.classList.add('busy');btn.innerHTML='';
 try{const r=await fetch(TGAPI+'/api/profile',{method:'POST',headers:{...authH(),'Content-Type':'application/json'},body:JSON.stringify({name,phone:'+998'+tel,region,...(regLoc||{})})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){btn.classList.remove('busy');btn.innerHTML=`<span>Qayta urinish</span>${ICR.arr}`;const m={name:'n',phone:'p',region:'r'}[j.error];return m?regErr(m,j.message||'Xato'):toast(j.message||"Server javob bermadi, qayta urinib ko'ring")}
  btn.classList.remove('busy');btn.classList.add('done');btn.innerHTML=ICR.ok;const s=root.querySelector('#rgs');if(s)s.style.setProperty('--s',1);root.querySelector('#rgs2')?.classList.add('on');
  try{TGW&&TGW.HapticFeedback&&TGW.HapticFeedback.notificationOccurred('success')}catch(e){}
  RGS={region,name};st.set('reg',RGS);csSet('reg',1);if(prof){prof.name=name;if(!prof.phone)prof.phone='+998'+tel;saveLocal()}
  setTimeout(()=>{WELC={name,fresh:1,t:Date.now()};render();setTimeout(()=>{WELC=null;render()},1700)},650);
 }catch(e){btn.classList.remove('busy');btn.innerHTML=`<span>Qayta urinish</span>${ICR.arr}`;toast("Internet aloqasini tekshiring")}}
root.addEventListener('submit',e=>{if(e.target.dataset.form==='reg'){e.preventDefault();regSubmit(e.target)}});
root.addEventListener('input',e=>{const t=e.target;if(!t.closest||!t.closest('.auth'))return;
 if(t.id==='rp'){const p=t.selectionStart===t.value.length;t.value=regFmt(t.value);regMark(t.closest('.fl'),t.value.replace(/\D/g,'').length===9)}
 if(t.id==='rn')regMark(t.closest('.fl'),t.value.trim().length>=2)});
root.addEventListener('change',e=>{if(e.target.id==='rr'){const fl=e.target.closest('.fl');fl.classList.add('has');regMark(fl,!!e.target.value)}});
root.addEventListener('click',e=>{const r=e.target.closest('[data-r]');if(!r)return;
 if(r.dataset.r==='agree'){r.classList.toggle('on');r.classList.remove('bad');r.setAttribute('aria-checked',r.classList.contains('on'));const n=r.nextElementSibling;if(n&&n.classList.contains('ferr'))n.remove()}
 if(r.dataset.r==='loc')regLocate(r)});
root.addEventListener('keydown',e=>{if(e.target.dataset&&e.target.dataset.r==='agree'&&(e.key===' '||e.key==='Enter')){e.preventDefault();e.target.click()}});
/* kirish (Telegram tashqarisida) — yangi ko'rinish */
vLogin=function(){const e=loginErr,d=loginV;const ph=regFmt(d.phone||'');
 return `<div class="auth"><div class="ahd">Kirish,<br><em>bir zumda.</em></div>
 <div class="steps"><span><b>1</b> Telegram</span><i style="--s:1"></i><span class="on"><b>2</b> Kirish</span></div>
 <form class="acard ${e?'shake':''}" data-form="login" novalidate>
 <div class="alogo">${ICR.shield}</div><h2>Xush kelibsiz</h2><p>${tx('Ismingiz va telefon raqamingizni kiriting','Введите имя и номер телефона')}</p>
 <div class="fl ${e&&e.code==='bad_name'?'bad':''}">${ICR.user}<input id="ln" name="name" placeholder=" " autocomplete="given-name" maxlength="40" value="${esc(d.name||'')}"><label for="ln">Ism</label></div>
 <div class="fl ${e&&e.code!=='bad_name'?'bad':''}">${ICR.tel}<input id="lp" name="phone" placeholder=" " inputmode="tel" autocomplete="tel" value="${esc(d.phone||'+998 ')}"><label for="lp">Telefon raqami</label></div>
 ${e?`<div class="ferr">${ICR.err}${esc(e.msg)}</div>`:''}
 <button class="abtn ${loginBusy?'busy':''}" type="submit">${loginBusy?'':`<span>${e?'Qayta urinish':'Kirish'}</span>${ICR.arr}`}</button></form>
 ${e&&e.code==='no_user'?`<a class="btn full" href="${BOT}?start=phone" target="_blank" rel="noopener">Telegram botda raqamni ulash</a>`:''}
 <p class="anote">${tx("Hisobingiz yo'qmi? Ism va raqamingizni yozib «Kirish»ni bosing — hisob avtomatik ochiladi.","Нет аккаунта? Введите имя и номер и нажмите «Войти» — аккаунт создастся автоматически.")}</p></div>`};
/* render: darvoza + pastki menyu pufagi */
{const _r=render;let navX=null;render=function(){
 if(WELC){if(!root.querySelector('.welc'))root.innerHTML=vWelc();return}
 if(st.get('guide',0)&&(INTG||(prof&&prof.tok))&&regNeeded()){
  if(RGCHK==='idle')regCheck();
  if(RGCHK==='pending'){if(!root.querySelector('.welc'))root.innerHTML=`<div class="welc"><div><div class="av" style="animation:none">${esc((tgFirst()||'P')[0].toUpperCase())}</div><p>Yuklanmoqda…</p></div></div>`;return}
  if(!RGS&&RGASK){if(!root.querySelector('.auth[data-reg]'))root.innerHTML=vReg();return}}
 _r();
 const nav=root.querySelector('nav.tabs');if(nav){const btns=[...nav.querySelectorAll('button')],i=btns.findIndex(b=>b.classList.contains('on'));
  const b=document.createElement('i');b.className='bub';b.style.setProperty('--x',navX==null||i<0?Math.max(i,0):navX);nav.insertBefore(b,nav.firstChild);if(i<0)b.style.opacity=0;
  if(i>=0&&navX!==i){requestAnimationFrame(()=>requestAnimationFrame(()=>b.style.setProperty('--x',i)))}if(i>=0)navX=i}}}
/* xush kelibsiz — sessiyada bir marta */
try{if(RGS&&!sessionStorage.getItem('pv_w')&&st.get('welc_d','')!==today()&&st.get('guide',0)){sessionStorage.setItem('pv_w','1');st.set('welc_d',today());WELC={name:RGS.name,t:Date.now()};setTimeout(()=>{WELC=null;render()},1100)}}catch(e){}
/* to'lqin (ripple) effekti */
root.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn,.abtn,.qt6,.opt,.pr,.ex2,.all2,.pr2,.tbb,.chip,.row');if(!b||b.disabled)return;
 const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,sp=document.createElement('span');sp.className='rip';
 sp.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;
 if(getComputedStyle(b).position==='static')b.style.position='relative';b.style.overflow='hidden';b.appendChild(sp);setTimeout(()=>sp.remove(),650)},{passive:true});
/* to'g'ri javobda konfetti */
{const _p=pick;pick=function(j){const was=quiz&&quiz.picked;_p(j);try{if(quiz&&was==null&&quiz.picked===j){const it=quiz.items[quiz.i],ok=it.opts[j]===QI[it.id].o[0];
 const o=root.querySelectorAll('.opt')[j];if(ok&&o&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const r=o.getBoundingClientRect(),bx=document.createElement('div');bx.className='burst';bx.style.left=(r.left+30)+'px';bx.style.top=(r.top+r.height/2)+'px';
  const C=['#5BC0DE','#F4D6B0','#D97706','#34D399'];for(let k=0;k<14;k++){const a=k/14*Math.PI*2,d=36+Math.random()*30,i=document.createElement('i');i.style.cssText=`background:${C[k%4]};--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;bx.appendChild(i)}
  document.body.appendChild(bx);setTimeout(()=>bx.remove(),800)}}}catch(e){}}}


/* ===== v63: PRO imkoniyatlari faqat PRO/VIP'da ===== */
const FREE_BILETS=3;
/* v65: PRO'ga o'tishga undash — faqat foydalanuvchining haqiqiy natijalari asosida (soxta taymer, soxta chegirma yo'q) */
const cvStats=()=>{const tot=BANK.length,seen=BANK.filter(q=>q.id in ans).length,rest=tot-seen,wr=wrongIds().length,R=readiness(),l=exLeft();
 const need=Math.ceil(rest/Math.max(1,FREE_Q));return {tot,seen,rest,wr,score:R.score,n:R.n,l,need,late:l!=null&&l>=0&&need>l}};
const cvVisit=()=>{let v=st.get('vdays',[]);if(!Array.isArray(v))v=[];if(v[v.length-1]!==today()){v.push(today());v=v.slice(-60);st.set('vdays',v)}return v.length};
function cvFacts(s){const f=[];
 if(s.late)f.push(['⏳',tx(`Imtihongacha <b>${s.l} kun</b> qoldi. Bepul tarifda qolgan ${s.rest} ta savolni ko'rib chiqishga <b>${s.need} kun</b> kerak bo'ladi.`,`До экзамена осталось <b>${s.l} дн.</b> На бесплатном тарифе, чтобы пройти оставшиеся ${s.rest} вопросов, понадобится <b>${s.need} дн.</b>`)]);
 else f.push(['📚',tx(`${s.tot} ta savoldan <b>${s.seen} tasini</b> ko'rdingiz. Bepul tarifda qolganiga yana <b>${s.need} kun</b> kerak. PRO bilan — bugunoq.`,`Из ${s.tot} вопросов вы прошли <b>${s.seen}</b>. На бесплатном тарифе на остальные нужно ещё <b>${s.need} дн.</b> С PRO — уже сегодня.`)]);
 if(s.wr)f.push(['❌',tx(`<b>${s.wr} ta xato</b> savolingiz saqlangan. Imtihonda aynan shular qayta tushadi — PRO'da ularni qayta yechib yopasiz.`,`Сохранено <b>${s.wr} ваших ошибок</b>. На экзамене попадаются именно такие вопросы — в PRO вы прорешаете их заново.`)]);
 if(s.n>=20)f.push(['🎯',tx(`Imtihonga tayyorligingiz hozir <b>${s.score}%</b>. Biletlar va haqiqiy imtihon simulyatori bilan buni tezroq oshirasiz.`,`Ваша готовность к экзамену сейчас <b>${s.score}%</b>. С билетами и симулятором настоящего экзамена вы поднимете её быстрее.`)]);
 f.push(['🔓',tx(`Hozir yopiq: <b>${BILETS.length-FREE_BILETS} ta bilet</b>, haqiqiy imtihon, xatolar ustida ishlash.`,`Сейчас закрыто: <b>${BILETS.length-FREE_BILETS} билетов</b>, настоящий экзамен, работа над ошибками.`)]);
 return f.map(x=>`<div class="cvf" data-nocyr-ru><span>${x[0]}</span><p>${x[1]}</p></div>`).join('')}
function vNudge(){const s=cvStats(),nm=esc((prof&&prof.name?cleanNm(prof.name).split(' ')[0]:'')||tgFirst()||tx('Haydovchi','Водитель'));
 return `<div class="grab"></div><h2 style="margin:0 0 6px;font-size:23px">${tx(nm+', natijangiz tayyor',nm+', ваш результат готов')}</h2>
 <p class="mut" style="margin:0 0 12px">${tx("Shu paytgacha yechganlaringiz asosida hisobladik:","Рассчитали по вашим ответам:")}</p>${cvFacts(s)}
 <div class="cvq">${tx("PRO — kuniga ~830 so'm, bir choydan arzon. «Birinchi urinishda topshirish» esa qayta imtihonning puli, vaqti va asabidan ancha arzon.","PRO — ~830 сум в день, дешевле чашки чая. А «сдать с первой попытки» гораздо дешевле, чем деньги, время и нервы на пересдачу.")}</div>${plansHTML()}
 <button class="btn ghost full" style="margin-top:10px" data-act="close">${tx("Hozircha bepulda davom etaman","Пока продолжу бесплатно")}</button>`}
vPaywall=function(){const s=cvStats();return `<div class="grab"></div><h2 style="margin:0 0 6px;font-size:23px">${tx(`Bugungi ${FREE_Q} ta bepul savol tugadi`,`${FREE_Q} бесплатных вопросов на сегодня закончились`)}</h2>
 <p class="mut" style="margin:0 0 12px">${tx(`Ertaga yana ${FREE_Q} ta ochiladi. Lekin natijalaringizga qarang:`,`Завтра откроются ещё ${FREE_Q}. Но посмотрите на свои результаты:`)}</p>${cvFacts(s)}${plansHTML()}
 <button class="btn ghost full" style="margin-top:10px" data-act="close">${tx("Ertaga davom etaman","Продолжу завтра")}</button>`};
{const _vt=vToday;vToday=function(){const h=_vt();if(isPro())return h;const s=cvStats();
 const pct=Math.round(s.seen/Math.max(1,s.tot)*100);
 const t1=s.late?tx('⏳ Imtihongacha ulgurmaysiz','⏳ Не успеваете к экзамену'):tx('📚 Bepul tarifda: ','📚 На бесплатном: ')+s.seen+' / '+s.tot;
 const t2=(s.late?tx(`Imtihongacha ${s.l} kun, bepul tarifda hammasiga ${s.need} kun kerak`,`До экзамена ${s.l} дн., на бесплатном на всё нужно ${s.need} дн.`):tx(`Qolgan ${s.rest} ta savolga bepulda ${s.need} kun · PRO bilan cheklovsiz`,`На оставшиеся ${s.rest} вопросов бесплатно — ${s.need} дн. · с PRO без ограничений`))+(s.wr?tx(` · ${s.wr} ta xato kutmoqda`,` · ${s.wr} ошибок ждут`):'');
 const b=`<button class="card cvb" data-act="nudge"><div class="cvbt"><b>${t1}</b><span>PRO →</span></div>
 <div class="cvbar"><i style="width:${Math.max(2,pct)}%"></i></div><small>${t2}</small></button>`;
 const W='<div class="wrap hm hm2">',i=h.indexOf(W);return i>=0?h.slice(0,i+W.length)+b+h.slice(i+W.length):b+h}}
acts.nudge=()=>openSheet(vNudge);
/* ===== v87: tekshirilgan belgi izohlari ===== */
const SGT={"1.1":"Bu belgi oldinda shlagbaumi bor temir yo'l kesishmasi borligini bildiradi. Tezlikni kamaytiring. Shlagbaum yopilayotgan yoki svetofor qizil yonayotgan bo'lsa, kutib turing, shoshilmang.","1.2":"Bu belgi oldinda shlagbaumi yo'q temir yo'l kesishmasi borligini bildiradi. Sekinlang, ikki tomonga qarang va poyezd kelmayotganiga ishonch hosil qilgandan keyingina o'ting.","1.3.1":"Bu belgi shlagbaumsiz, bitta izli temir yo'l kesishmasi oldiga qo'yiladi. Sekinlang, ikki tomonga qarang va poyezd yo'qligiga ishonch hosil qilgandan keyin o'ting.","1.3.2":"Bu belgi shlagbaumsiz, ikki yoki undan ko'p izli temir yo'l oldiga qo'yiladi. Bitta poyezd o'tib ketgach shoshilmang, ikkinchi izdan boshqa poyezd kelayotgan bo'lishi mumkin.","1.4.1":"Uchta qiya chiziq temir yo'l kesishmasigacha hali ancha borligini bildiradi, taxminan bir yuz elliktadan uch yuz metrgacha. Bu birinchi eslatma. Sekin-asta tezlikni kamaytirishni boshlang. Bu belgi yo'lning o'ng tomoniga qo'yiladi.","1.4.2":"Ikkita qiya chiziq temir yo'l kesishmasi yaqinlashganini bildiradi. Chiziqlar kamaygani sari kesishma yaqinlashadi. Tezlikni kamaytiring va hushyor bo'ling. Bu belgi yo'lning o'ng tomoniga qo'yiladi.","1.4.3":"Bitta qiya chiziq qoldimi, demak temir yo'l kesishmasi juda yaqin, ellik yuz metrcha qolgan. To'xtashga tayyor turing. Yodingizda bo'lsin, kesishmaga yuz metrdan kam qolganda quvib o'tish taqiqlanadi.","1.4.4":"Uchta qiya chiziq temir yo'l kesishmasi oldinda ekanini bildiradi, taxminan bir yuz elliktadan uch yuz metrgacha masofa bor. Bu belgi yo'lning chap tomoniga qo'yiladi. Tezlikni kamaytirishni boshlang.","1.4.5":"Ikkita qiya chiziq temir yo'l kesishmasi yaqinlashganini bildiradi. Bu belgi yo'lning chap tomoniga qo'yiladi. Chiziqlar soni kamaygani sari kesishma yaqin. Sekinlang va hushyor bo'ling.","1.4.6":"Bitta qiya chiziq temir yo'l kesishmasi juda yaqin qolganini bildiradi. Bu belgi yo'lning chap tomoniga qo'yiladi. Tezlikni kamaytiring, to'xtashga tayyor turing va quvib o'tmang.","1.5":"Bu belgi oldinda tramvay yo'li bilan kesishish borligini bildiradi. Tramvay og'ir va tez to'xtay olmaydi. Shuning uchun sekinlang, ikki tomonga qarang va xotirjam o'ting.","1.6":"Bu belgi oldinda teng ahamiyatli yo'llar chorrahasi borligini bildiradi. Bu yerda asosiy yo'l yo'q. Qoida oddiy, o'ng tomondan kelayotgan transportga yo'l bering.","1.7":"Bu belgi oldinda aylanma harakatli chorraha borligini bildiradi. Tezlikni kamaytiring va yaqinlashganda qaysi yo'l asosiy ekanini ko'rsatuvchi belgilarga qarang.","1.8":"Bu belgi oldinda svetofor bilan tartibga solinadigan joy borligini bildiradi. Sekinlang va qizil chiroq yonib qolsa, bemalol to'xtay oladigan tezlikda boring.","1.9":"Bu belgi oldinda ko'tariladigan ko'prik yoki sol kechuvi borligini bildiradi. Ko'prik ochiq bo'lishi mumkin, shuning uchun sekinlang va to'xtashga tayyor turing.","1.10":"Bu belgi yo'l sohilga, ya'ni daryo yoki ko'l bo'yiga chiqishini bildiradi. Mashina suvga tushib ketmasligi uchun tezlikni oldindan kamaytiring.","1.11.1":"Bu belgi oldinda o'ng tomonga xavfli burilish borligini bildiradi. Burilishdan oldin sekinlang, burilish ichida esa keskin tormoz bermang.","1.11.2":"Bu belgi oldinda chap tomonga xavfli burilish borligini bildiradi. Tezlikni burilishga kirmasdan oldin kamaytiring va o'z bo'lagingizda qoling.","1.12.1":"Bu belgi ketma-ket xavfli burilishlar borligini bildiradi, birinchisi o'ngga. Bitta burilishdan o'tib, darrov tezlashmang, chunki orqasidan yana burilish keladi.","1.12.2":"Bu belgi ketma-ket xavfli burilishlar borligini bildiradi, birinchisi chapga. Butun qism davomida past va bir tekis tezlikda boring.","1.13":"Bu belgi oldinda tik pastlik borligini bildiradi. Past uzatmaga o'ting va dvigatel bilan sekinlang. Shunda tormozlar qizib ketmaydi.","1.14":"Bu belgi oldinda tik balandlik borligini bildiradi. Uzatmani oldindan pasaytirib oling. Tepada qarshidan kelayotgan mashina ko'rinmasligi mumkin, shuning uchun o'z bo'lagingizda qoling.","1.15":"Bu belgi yo'lning o'ta sirpanchiq qismi boshlanishini bildiradi. Sekin yuring, rulni keskin burmang va tormozni yumshoq bosing. Oraliq masofani ham kattaroq qiling.","1.16":"Bu belgi oldinda notekis yo'l, chuqurlar va do'ngliklar borligini bildiradi. Sekinlang, shunda mashinangiz ham, yo'lovchilaringiz ham bezovta bo'lmaydi.","1.17":"Bu belgi g'ildirak ostidan shag'al otilib chiqishi mumkinligini bildiradi. Sekinlang va oldingi mashinadan uzoqroq yuring, shunda oynangizga tosh tegmaydi.","1.18.1":"Bu belgi oldinda yo'l ikki tomondan torayishini bildiradi. Tezlikni kamaytiring va qarshidan kelayotgan transport bilan oraliqqa e'tibor bering.","1.18.2":"Bu belgi oldinda yo'l o'ng tomondan torayishini bildiradi. Sekinlang va chap tomonga xavfsiz siljishga oldindan tayyorlaning.","1.18.3":"Bu belgi oldinda yo'l chap tomondan torayishini bildiradi. Sekinlang va o'ng tomonga yaqinroq yuring.","1.19.1":"Bu belgi oldinda ikki tomonlama harakat boshlanishini bildiradi. Endi qarshingizdan mashinalar keladi, shuning uchun yo'lning o'ng tomonida yuring.","1.20":"Bu belgi oldinda tartibga solinmagan piyodalar o'tish joyi borligini bildiradi. Sekinlang va o'tayotgan piyodalarga yo'l bering.","1.21":"Bu belgi maktab yoki bog'cha yaqinida, bolalar yo'lga chiqib qolishi mumkin bo'lgan joyga qo'yiladi. Juda sekin yuring va istalgan payt to'xtashga tayyor turing.","1.22":"Bu belgi oldinda yo'l velosiped yo'lkasi bilan kesishishini bildiradi. Sekinlang va velosipedchi chiqib kelmayotganiga qarang.","1.23":"Bu belgi oldinda yo'l ishlari ketayotganini bildiradi. Sekinlang, ishchilarga va vaqtinchalik belgilarga e'tibor bering.","1.24":"Bu belgi yo'ldan mol haydab o'tilishi mumkinligini bildiradi. Sekinlang, kerak bo'lsa to'xtab kutib turing. Hayvonlarni cho'chitmaslik uchun signal chalmang.","1.25.1":"Bu belgi yo'lga yovvoyi hayvonlar chiqib qolishi mumkinligini bildiradi. Ayniqsa kechasi va tongda sekinroq yuring.","1.25.2":"Bu belgi qushlar past uchib o'tadigan joyni bildiradi. Sekinlang va oldingizga qushlar chiqib qolsa, rulni keskin burmang.","1.25.3":"Bu belgi yo'lga kemiruvchilar yoki sudralib yuruvchilar chiqib qolishi mumkinligini bildiradi. Tezlikni kamaytirib, yo'l yuzasini kuzatib boring.","1.26":"Bu belgi yo'lga tosh qulashi yoki ko'chki tushishi mumkinligini bildiradi. Ehtiyot bo'lib o'ting va bu joyda keraksiz to'xtamang.","1.27":"Bu belgi kuchli yon shamol esadigan joyni bildiradi. Sekinlang va rulni ikki qo'llab mahkam ushlang, ayniqsa katta mashinani quvib o'tayotganda.","1.28":"Bu belgi samolyot yoki vertolyotlar pastlab uchadigan joyni bildiradi. To'satdan chiqqan kuchli shovqindan cho'chimang va xotirjam haydang.","1.29":"Bu belgi avariya ko'p bo'ladigan hududni bildiradi. Bu yerda ayniqsa diqqatli bo'ling, tezlikni kamaytiring va masofa saqlang.","1.30":"Bu belgi boshqa ogohlantiruvchi belgilarda ko'rsatilmagan xavf borligini bildiradi. Nima ekani aniq aytilmaydi, shuning uchun sekinlang va yo'lni diqqat bilan kuzating.","1.31":"Bu belgi oldinda sun'iy notekislik, ya'ni tezlikni kamaytirish uchun qilingan do'nglik borligini bildiradi. Undan oldin sekinlang.","1.31.1":"Qizil va oq o'qlar yo'l o'ngga keskin burilishini ko'rsatadi. Bu belgi ko'rinishi yomon, kichik radiusli burilishlarga qo'yiladi. Oldindan sekinlang.","1.31.2":"Qizil va oq o'qlar yo'l chapga keskin burilishini ko'rsatadi. Burilishga kirmasdan oldin tezlikni kamaytiring.","1.31.3":"Bu belgi ayri yo'l yoki T shaklidagi chorrahada harakat ikki tomonga bo'linishini ko'rsatadi. To'g'riga yo'l yo'q, oldindan sekinlab, tomoningizni tanlang.","1.34":"Bu belgi oldingi temir yo'l kesishmasida yo'ldan ko'tariladigan to'suvchi qurilma borligini bildiradi. Svetofor qizil yonsa, kesishmaga kirmang.","1.35":"Bu belgi yo'lda yoki yo'l chetida piyodalar yurishi mumkinligini bildiradi. Sekinlang va ularning yonidan kengroq oraliq qoldirib o'ting.","2.1":"Sariq romb asosiy yo'lni bildiradi. Tartibga solinmagan chorrahalarda birinchi bo'lib siz o'tasiz. Shunday bo'lsa ham, boshqalar yo'l berayotganiga qarab qo'ying.","2.2":"Usti chizilgan sariq romb asosiy yo'l tugaganini bildiradi. Endi keyingi chorrahada ustunligingiz yo'q, belgilarga va o'ng tomonga qarang.","2.3.1":"Bu belgi siz asosiy yo'ldasiz va oldinda ikkinchi darajali yo'l kesib o'tadi, degani. Chorrahada ustunlik sizniki, lekin baribir hushyor bo'ling.","2.3.2":"Bu belgi asosiy yo'lingizga o'ng tomondan ikkinchi darajali yo'l tutashishini bildiradi. Ustunlik sizniki, u tomondan chiqayotganlar sizga yo'l beradi.","2.3.3":"Bu belgi asosiy yo'lingizga chap tomondan ikkinchi darajali yo'l tutashishini bildiradi. Ustunlik sizniki, lekin chiqib kelayotganlarni kuzatib boring.","2.3.4":"Bu belgi asosiy yo'lga o'ngdan, burchak ostida ikkinchi darajali yo'l qo'shilishini bildiradi. Siz birinchi o'tasiz, qo'shilayotganlar esa yo'l beradi.","2.3.5":"Bu belgi asosiy yo'lga chapdan, burchak ostida ikkinchi darajali yo'l qo'shilishini bildiradi. Siz birinchi o'tasiz, qo'shilayotganlar esa yo'l beradi.","2.3.6":"Bu belgi asosiy yo'lga o'ngdan, qiya holatda ikkinchi darajali yo'l tutashishini bildiradi. Ustunlik sizda. Baribir o'ng tomonga qarab qo'ying.","2.3.7":"Bu belgi asosiy yo'lga chapdan, qiya holatda ikkinchi darajali yo'l tutashishini bildiradi. Ustunlik sizda. Baribir chap tomonga qarab qo'ying.","2.4":"Uchi pastga qaragan uchburchak yo'l bering degani. Kesib o'tilayotgan yo'ldagi transportga yo'l bering. Hech kim bo'lmasa, to'xtamasdan ham o'tish mumkin.","2.5":"Sakkiz burchakli qizil STOP belgisi oldida albatta to'liq to'xtash kerak, yo'l bo'sh bo'lsa ham. To'xtash chizig'i oldida to'xtang, yo'l bering, keyin yuring.","2.6":"Bu belgi tor joyda qarshidan kelayotganlar birinchi o'tishini bildiradi. Ularga xalaqit beradigan bo'lsangiz, kirmang, kutib turing.","2.7":"Bu ko'k belgi tor joyda birinchi bo'lib siz o'tishingizni bildiradi. Qarshidan kelayotganlar sizga yo'l beradi. Oldingi belgidan farqi, u dumaloq, bunisi esa ko'k to'rtburchak.","3.1":"Oq chiziqli qizil doira kirish taqiqlanganini bildiradi. Bu tomondan kirib bo'lmaydi. Ko'pincha bir tomonlama yo'lning teskari tomoniga qo'yiladi.","3.2":"Ichi bo'sh, qizil hoshiyali doira shu yo'lda barcha transport vositalarining harakati taqiqlanganini bildiradi. Shu hududdagi korxonalarga xizmat qiladigan transport bundan mustasno.","3.3":"Bu belgi mexanik transport vositalari, ya'ni dvigatel bilan yuradigan transport kirishini taqiqlaydi. Yengil mashina ham shunga kiradi.","3.4":"Bu belgi yuk avtomobillari kirishini taqiqlaydi. Belgida vazn yozilmagan bo'lsa, gap to'la vazni uch yarim tonnadan og'ir yuk mashinalari haqida. Yengil mashinaga tegishli emas.","3.5":"Bu belgi mototsikllar harakatini taqiqlaydi. Yengil mashinada bo'lsangiz, bemalol yuraverasiz.","3.6":"Bu belgi traktorlar va o'ziyurar mashinalar harakatini taqiqlaydi. Boshqa transport vositalari yurishi mumkin.","3.7":"Bu belgi yuk avtomobillari va traktorlarga har qanday tirkama bilan yurishni taqiqlaydi. Mexanik transportni shatakka olib yurish ham mumkin emas.","3.8":"Bu belgi ot-aravalar, minib yuriladigan hayvonlar va mol haydab o'tishni taqiqlaydi. Avtomobillarga tegishli emas.","3.9":"Bu belgi velosiped harakatini taqiqlaydi. Avtomobillar yurishi mumkin.","3.10":"Bu belgi piyodalar yurishini taqiqlaydi. U faqat piyodalarga tegishli, haydovchilar harakatni davom ettiradi.","3.11":"Bu belgi haqiqiy vazni ko'rsatilgandan og'ir bo'lgan transportga kirishni taqiqlaydi. Odatda kuchsiz ko'prik oldiga qo'yiladi. Vaznga yuk va yo'lovchilar ham kiradi.","3.12":"Bu belgi istalgan o'qiga tushadigan og'irlik ko'rsatilgandan ko'p bo'lgan transportga kirishni taqiqlaydi. Umumiy vazn emas, aynan bitta o'qqa tushadigan og'irlik hisobga olinadi.","3.13":"Bu belgi balandligi, yuki bilan birga, ko'rsatilgandan baland transportga kirishni taqiqlaydi. Tunnel yoki ko'prik ostida uchraydi. Raqam metrda yoziladi.","3.14":"Bu belgi kengligi, yuki bilan birga, ko'rsatilgandan keng transportga kirishni taqiqlaydi. O'qlar ikki yondan ichkariga qaragan, demak gap kenglik haqida.","3.15":"Bu belgi uzunligi, yuki bilan birga, ko'rsatilgandan uzun transportga kirishni taqiqlaydi. Tirkama bo'lsa, umumiy uzunlik hisoblanadi.","3.16":"Bu belgi oldingi mashinagacha bo'lgan eng kam masofani ko'rsatadi. Undan yaqinroq yurish mumkin emas, uzoqroq yurish esa mumkin.","3.17.1":"Bu belgi bojxona oldida to'xtamasdan o'tishni taqiqlaydi. Nazorat punktida to'xtang va xodim ruxsatidan keyin yuring.","3.17.2":"Xavf yozuvi bor bu belgi barcha transportga harakatni davom ettirishni taqiqlaydi. Oldinda avariya, yong'in yoki boshqa xavf bor. Boshqa yo'ldan yuring.","3.17.3":"Bu belgi nazorat punktidan to'xtamasdan o'tishni taqiqlaydi. Punkt oldida to'xtang va ruxsat berilgandan keyin yuring.","3.18.1":"Bu belgi o'ngga burilishni taqiqlaydi. To'g'riga va chapga yurish mumkin. Uning kuchi faqat oldida turgan chorrahaga tegishli.","3.18.2":"Bu belgi chapga burilishni taqiqlaydi. Diqqat, qayrilib olish bu belgi bilan taqiqlanmaydi. To'g'riga va o'ngga yurish ham mumkin.","3.19":"Bu belgi qayrilib olishni taqiqlaydi. Diqqat, chapga burilish bu belgi bilan taqiqlanmaydi. Bu imtihonda ko'p so'raladi.","3.20":"Bu belgi quvib o'tishni taqiqlaydi. Istisno bor, juda sekin yurayotgan transport, masalan traktor yoki ot-aravani quvib o'tish mumkin.","3.21":"Kulrang, usti chizilgan bu belgi quvib o'tish taqiqlangan hudud tugaganini bildiradi. Endi qoidalarga amal qilib, xavfsiz bo'lsa, quvib o'tish mumkin.","3.22":"Bu belgi to'la vazni uch yarim tonnadan ortiq yuk avtomobillariga quvib o'tishni taqiqlaydi. Yengil mashina haydovchisiga tegishli emas.","3.23":"Bu belgi yuk avtomobillariga quvib o'tish taqiqlangan hudud tugaganini bildiradi. Endi ular ham qoidaga amal qilib quvib o'tishi mumkin.","3.24":"Bu belgi ko'rsatilgan raqamdan tez yurishni taqiqlaydi. Uning kuchi odatda keyingi chorrahagacha davom etadi.","3.25":"Bu belgi oldingi tezlik cheklovi tugaganini bildiradi. Lekin umumiy qoida qoladi, shu yo'l uchun ruxsat etilgan tezlikdan oshirmang.","3.26":"Bu belgi ovozli signal berishni taqiqlaydi. Faqat avariyaning oldini olish kerak bo'lsa, signal berish mumkin.","3.27":"Ikki chiziq kesishgan ko'k doira to'xtashni ham, to'xtab turishni ham taqiqlaydi. Yo'lovchi tushirish uchun bir daqiqaga ham to'xtab bo'lmaydi.","3.28":"Bitta qiya chiziqli ko'k doira to'xtab turishni taqiqlaydi. Lekin yo'lovchi tushirish yoki yuk ortish uchun to'xtash mumkin. Bitta chiziq, bitta taqiq, deb eslab qoling.","3.29":"Bitta tik chiziqli bu belgi oyning toq kunlarida to'xtab turishni taqiqlaydi. Bitta chiziq, bir, uch, besh kabi toq sanalar, deb eslab qoling.","3.30":"Ikkita tik chiziqli bu belgi oyning juft kunlarida to'xtab turishni taqiqlaydi. Ikkita chiziq, ikki, to'rt, olti kabi juft sanalar, deb eslab qoling.","3.31":"Bu belgi bir nechta cheklov birdaniga tugaganini bildiradi, masalan tezlik, quvib o'tish va to'xtash taqiqlari. Endi umumiy qoidalar bo'yicha yurasiz.","3.32":"Bu belgi xavfli yuk belgisi o'rnatilgan transport vositalariga kirishni taqiqlaydi. Oddiy avtomobillarga tegishli emas.","3.33":"Bu belgi portlovchi va tez yonuvchi yuk tashiyotgan transport vositalariga kirishni taqiqlaydi. Oddiy avtomobillarga tegishli emas.","4.1.1":"Oq o'qli ko'k doira faqat to'g'riga yurishni buyuradi. Bu chorrahada o'ngga, chapga burilish va qayrilib olish mumkin emas.","4.1.2":"Bu belgi faqat o'ngga yurishni buyuradi. To'g'riga va chapga yurib bo'lmaydi. Oldindan o'ng qatorga o'tib oling.","4.1.3":"Bu belgi faqat chapga yurishni buyuradi. Chapga ruxsat bergan belgi qayrilib olishga ham ruxsat beradi. To'g'riga va o'ngga yurib bo'lmaydi.","4.1.4":"Bu belgi to'g'riga yoki o'ngga yurishga ruxsat beradi. Chapga burilish va qayrilib olish mumkin emas.","4.1.5":"Bu belgi to'g'riga yoki chapga yurishga ruxsat beradi. Chapga mumkin bo'lgani uchun qayrilib olish ham mumkin. O'ngga burilish esa mumkin emas.","4.1.6":"Bu belgi o'ngga yoki chapga yurishga ruxsat beradi. Qayrilib olish ham mumkin. To'g'riga yurish esa mumkin emas.","4.2.1":"Bu belgi to'siqni faqat o'ng tomondan aylanib o'tishni buyuradi. O'q qaysi tomonga qarab tursa, o'sha tomondan o'ting.","4.2.2":"Bu belgi to'siqni faqat chap tomondan aylanib o'tishni buyuradi. O'q qaysi tomonga qarab tursa, o'sha tomondan o'ting.","4.2.3":"Bu belgi to'siqni o'ngdan ham, chapdan ham aylanib o'tish mumkinligini bildiradi. Sizga qulay va xavfsiz tomonni tanlang.","4.3":"Bu belgi aylanma harakatni bildiradi. O'qlar ko'rsatgan tomonga, ya'ni soat miliga teskari yo'nalishda aylanib yuriladi. Kim birinchi o'tishini imtiyoz belgilari ko'rsatadi.","4.4":"Bu belgi yo'l yengil avtomobillar uchun ekanini bildiradi. Bu yerda yengil avtomobillar, avtobuslar va mototsikllar yurishi mumkin.","4.5":"Bu belgi velosiped yo'lkasini bildiradi. Avtomobilda bu yo'lkaga kirib bo'lmaydi.","4.6":"Bu belgi piyodalar yo'lkasini bildiradi. Bu yerda faqat piyodalar yuradi, mashinada kirib bo'lmaydi.","4.6.1":"Bu belgi piyodalar va velosipedchilar birga yuradigan umumiy yo'lkani bildiradi. Avtomobilda kirib bo'lmaydi.","4.6.2":"Bu belgi piyoda va velosipedchilarning umumiy yo'lkasi shu yerda tugaganini bildiradi.","4.6.3":"Bu belgi velosipedchilar va piyodalar uchun ikkiga ajratilgan yo'lkani bildiradi. Chiziqning chap tomonida velosiped, o'ng tomonida piyodalar yuradi.","4.6.4":"Bu belgi velosiped va piyodalar uchun ajratilgan yo'lka shu yerda tugaganini bildiradi.","4.6.5":"Bu belgi ham ikkiga ajratilgan yo'lkani bildiradi. Bu safar piyodalar chap tomonda, velosipedchilar o'ng tomonda yuradi.","4.6.6":"Bu belgi piyodalari chap tomonda yuradigan ajratilgan yo'lka shu yerda tugaganini bildiradi.","4.7":"Ko'k doiradagi raqam eng kam tezlikni bildiradi. Shu tezlikda yoki undan tezroq yuriladi, lekin ruxsat etilgan eng katta tezlikdan oshirmang.","4.8":"Usti chizilgan bu belgi eng kam tezlik talabi tugaganini bildiradi. Endi undan sekinroq yurish ham mumkin.","4.9.1":"Bu belgi xavfli yuk tashiyotgan transportga faqat to'g'riga yurishni buyuradi. Boshqa avtomobillarga tegishli emas.","4.9.2":"Bu belgi xavfli yuk tashiyotgan transportga faqat o'ngga yurishni buyuradi. Boshqa avtomobillarga tegishli emas.","4.9.3":"Bu belgi xavfli yuk tashiyotgan transportga faqat chapga yurishni buyuradi. Boshqa avtomobillarga tegishli emas.","5.1":"Bu belgi avtomagistral boshlanganini bildiradi. Bu yerda piyoda va velosipedchi yurmaydi, orqaga yurish, qayrilib olish va maxsus maydonchadan tashqarida to'xtash taqiqlanadi.","5.2":"Bu belgi avtomagistral tugaganini bildiradi. Endi oddiy yo'l qoidalari ishlaydi, tezlikni shunga moslang.","5.3":"Bu belgi faqat avtomobillar, avtobuslar va mototsikllar yuradigan yo'lni bildiradi. Piyodalar va velosipedchilar bu yo'lda yurmaydi.","5.4":"Bu belgi avtomobillar uchun mo'ljallangan yo'l tugaganini bildiradi. Endi yo'lda piyoda va velosipedchilar ham uchrashi mumkin.","5.5":"Oq o'qli ko'k to'rtburchak bir tomonlama yo'lni bildiradi. Hamma bir tomonga yuradi. Qayrilib olib, teskari yurish mumkin emas.","5.6":"Bu belgi bir tomonlama yo'l tugaganini bildiradi. Endi qarshingizdan mashinalar keladi, o'ng tomonda yuring.","5.7.1":"Bu belgi siz chiqayotgan yo'l bir tomonlama ekanini bildiradi, u yerda harakat o'ng tomonga. Shuning uchun u yo'lda chapga yurib bo'lmaydi.","5.7.2":"Bu belgi siz chiqayotgan yo'l bir tomonlama ekanini bildiradi, u yerda harakat chap tomonga. Shuning uchun u yo'lda o'ngga yurib bo'lmaydi.","5.8.1":"Bu belgi chorrahada har bir bo'lakdan qaysi tomonga yurish mumkinligini ko'rsatadi. Kerakli bo'lakka oldindan o'tib oling.","5.8.2":"Bu belgi aynan bitta bo'lakdan qaysi tomonga yurish mumkinligini ko'rsatadi. O'q qayoqqa qarasa, shu bo'lakdan o'sha tomonga yuriladi.","5.8.3":"Bu belgi o'ng tomonda qo'shimcha bo'lak boshlanishini bildiradi. Sekinroq yurayotgan bo'lsangiz yoki burilmoqchi bo'lsangiz, shu bo'lakka o'ting.","5.8.4":"Bu belgi chap tomonda qo'shimcha bo'lak boshlanishini bildiradi. Bo'lakka o'tishdan oldin ko'zguga qarang va burilish chirog'ini yoqing.","5.8.5":"Bu belgi o'ng tomondagi bo'lak tugashini bildiradi. Chapdagi bo'lakka o'ting, lekin unda ketayotganlarga yo'l bering.","5.8.6":"Bu belgi chap tomondagi bo'lak tugashini bildiradi. O'ngdagi bo'lakka o'ting, lekin unda ketayotganlarga yo'l bering.","5.8.7":"Bu belgi uch bo'lakli yo'lda bo'laklar qaysi yo'nalishga ajratilganini ko'rsatadi. O'qi sizga qarab turgan bo'laklarga chiqmang, ular qarshi harakat uchun.","5.8.8":"Bu belgi yo'l bo'laklarining yo'nalishini va ulardagi cheklovni ko'rsatadi. Bo'lak ustida belgi chizilgan bo'lsa, uning talabi faqat shu bo'lakka tegishli.","5.9":"Bu belgi avtobus kabi yo'nalishli transport uchun ajratilgan bo'lakni bildiradi. Oddiy avtomobilda bu bo'lakda yurilmaydi.","5.10.1":"Bu belgi yo'nalishli transport uchun alohida bo'lagi bor yo'lni bildiradi. Avtobuslar u bo'lakda umumiy oqimga qarshi yuradi. Oddiy avtomobil u bo'lakka kirmaydi.","5.10.2":"Bu belgi yo'nalishli transport uchun alohida bo'lagi bor yo'l tugaganini bildiradi. Endi yo'l odatdagi tartibda.","5.10.3":"Bu belgi yo'nalishli transport uchun alohida bo'lagi bor yo'lga chiqayotganingizni bildiradi. Avtobus kutilmagan tomondan kelishi mumkin, ikki tomonga qarang.","5.11.1":"Bu belgi qayrilib olish joyini bildiradi. Bu yerda chapga burilish mumkin emas, faqat qayrilib olinadi. Qarshidan kelayotganlarga yo'l bering.","5.11.2":"Bu belgi qayrilib olish hududini va uning uzunligini ko'rsatadi. Bu yerda ham chapga burilish mumkin emas, faqat qayrilib olinadi.","5.12":"Bu belgi avtobus yoki trolleybus bekatini bildiradi. Yo'lovchilar yo'lga chiqib qolishi mumkin, shuning uchun sekinlang.","5.13":"Bu belgi tramvay bekatini bildiradi. Yo'lovchilar yo'lning o'rtasiga chiqishi mumkin. Tramvayga chiqayotgan va undan tushayotganlarga yo'l bering.","5.14":"Bu belgi taksilar turadigan joyni bildiradi. O'z mashinangizni bu yerga qo'yib ketmang.","5.15":"P harfli ko'k belgi turargoh joyini bildiradi. Bu yerga mashinani qo'yish mumkin. Ostidagi jadvalcha qanday qo'yishni ko'rsatadi.","5.15.1":"Bu belgi pullik turargohni bildiradi. Mashinani qo'yish mumkin, lekin haq to'lanadi.","5.15.2":"Bu belgi yer ustidagi turargohni bildiradi. Bu yerga mashinangizni qo'yishingiz mumkin.","5.15.3":"Bu belgi yer ostidagi turargohni bildiradi. Kirishdan oldin balandlik cheklovi belgisiga ham qarang.","5.15.4":"Bu belgi elektromobillar uchun ajratilgan turargohni bildiradi. Oddiy mashina bu joyni band qilmaydi.","5.16.1":"Bu belgi piyodalar o'tish joyini bildiradi. U o'tish joyining o'ng tomoniga qo'yiladi. O'tayotgan piyodaga yo'l bering.","5.16.2":"Bu belgi piyodalar o'tish joyini bildiradi. U o'tish joyining chap tomoniga qo'yiladi. O'tayotgan piyodaga yo'l bering.","5.17.1":"Bu belgi piyodalar uchun yer osti o'tish joyini ko'rsatadi. Piyodalar yo'lni shu yerdan xavfsiz kesib o'tadi.","5.17.2":"Bu belgi ham piyodalar uchun yer osti o'tish joyini ko'rsatadi, faqat boshqa tomonga qaragan. Pastga tushadigan zina, demak yer osti.","5.17.3":"Bu belgi piyodalar uchun yer usti o'tish joyini, ya'ni yo'l ustidagi ko'prikni ko'rsatadi. Tepaga chiqadigan zina, demak yer usti.","5.17.4":"Bu belgi ham piyodalar uchun yer usti o'tish joyini ko'rsatadi, faqat boshqa tomonga qaragan. Piyodalar yo'lni ko'prikdan o'tadi.","5.18":"Ko'k to'rtburchakdagi raqam tavsiya etiladigan tezlikni bildiradi. Bu taqiq emas, maslahat. Shu tezlikda yurish qulay va xavfsiz.","5.19.1":"Bu belgi oldinda berk ko'cha, ya'ni chiqish yo'q yo'l borligini bildiradi. Kirish taqiqlanmagan, faqat orqaga qaytishga to'g'ri keladi.","5.19.2":"Bu belgi o'ng tomondagi yo'l berk ekanini bildiradi. U yoqqa burilish mumkin, lekin oxirida chiqish yo'q.","5.19.3":"Bu belgi chap tomondagi yo'l berk ekanini bildiradi. U yoqqa burilish mumkin, lekin oxirida chiqish yo'q.","5.19.4":"Bu belgi oldindagi yo'l berk ekanini bildiradi. To'g'riga boshi berk, yon yo'llardan esa ketish mumkin.","5.20.1":"Bu katta belgi oldindagi yo'nalishlar, aholi punktlari va cheklovlarni oldindan ko'rsatadi. Uni o'qib, kerakli bo'lakni erta tanlang.","5.20.2":"Bu belgi oldindagi yo'nalishni va undagi cheklovni oldindan ko'rsatadi. Yozuvga qarab, qayerda burilishingizni rejalab oling.","5.20.3":"Bu belgi murakkab chorrahada qanday yurishni chizma bilan ko'rsatadi, masalan chapga burilish taqiqlangan joyda qanday aylanib borishni. Qora chiziq bo'ylab yuring.","5.20.4":"Bu belgi keng ajratuvchi mintaqasi bor yo'lda burilish yoki qayrilib olish qanday bajarilishini chizma bilan ko'rsatadi.","5.21.1":"Bu belgi yozilgan joyga qaysi tomonga yurish kerakligini ko'rsatadi. Yonidagi raqam u yergacha necha kilometr ekanini bildiradi.","5.21.2":"Bu belgi bir nechta yo'nalishni va ulargacha bo'lgan masofani ko'rsatadi. O'q qaysi tomonga qarasa, o'sha joy shu tomonda.","5.22":"Oq fondagi joy nomi aholi punkti boshlanganini bildiradi. Shu yerdan boshlab aholi punkti qoidalari va tezlik chegarasi ishlaydi. Shaharda soatiga oltmish, boshqa aholi punktlarida yetmish kilometrdan oshirmang, agar belgi boshqacha demasa.","5.23":"Usti qizil chiziq bilan chizilgan oq belgi aholi punkti tugaganini bildiradi. Endi shahar tashqarisidagi qoidalar ishlaydi.","5.24":"Ko'k fondagi joy nomi shu joydan o'tayotganingizni bildiradi. Oq belgidan farqi, bu yo'lda aholi punkti uchun belgilangan harakat tartibi amal qilmaydi.","5.25":"Usti chizilgan ko'k belgi shu nomdagi joy tugaganini bildiradi. U faqat ma'lumot beradi.","5.26":"Bu belgi daryo, ko'l yoki dovon kabi obyekt nomini bildiradi. U faqat ma'lumot beradi.","5.26b":"Bu belgi ko'cha nomini bildiradi. U qayerda ekaningizni bilishga yordam beradi.","5.27":"Bu belgi yo'ldagi shahar va joylargacha necha kilometr qolganini ko'rsatadi. Safarni va dam olishni rejalashga qulay.","5.28":"Bu belgi yo'lning nechanchi kilometrida ekaningizni ko'rsatadi. Yordam chaqirganda shu raqamni aytsangiz, sizni tez topishadi.","5.29.1":"Bu belgi yo'lga berilgan raqamni bildiradi. Xarita yoki navigatorda yo'lni shu raqamdan topasiz.","5.29.2":"Bu belgi yo'l raqamini va u qaysi tomonga ketishini ko'rsatadi. O'q yo'nalishiga qarab yuring.","5.30.1":"Bu belgi yuk avtomobillari va traktorlarga to'g'riga yurishni tavsiya qiladi. U boshqa yo'nalishda ularning yurishi taqiqlangan chorrahaga qo'yiladi.","5.30.2":"Bu belgi yuk avtomobillari va traktorlarga o'ngga yurishni tavsiya qiladi. U boshqa yo'nalishda ularning yurishi taqiqlangan chorrahaga qo'yiladi.","5.30.3":"Bu belgi yuk avtomobillari va traktorlarga chapga yurishni tavsiya qiladi. U boshqa yo'nalishda ularning yurishi taqiqlangan chorrahaga qo'yiladi.","5.31":"Sariq fondagi bu chizma yo'lning vaqtincha yopilgan qismini qanday aylanib o'tishni ko'rsatadi. Sariq rang vaqtinchalik degani.","5.32.1":"Bu belgi yopilgan qismni aylanib o'tish uchun to'g'riga yurishni ko'rsatadi. Shunday belgilar ketma-ket sizni asosiy yo'lga qaytarib chiqaradi.","5.32.2":"Bu belgi yopilgan qismni aylanib o'tish uchun o'ngga burilishni ko'rsatadi. Keyingi shunday belgilarni kuzatib boring.","5.32.3":"Bu belgi yopilgan qismni aylanib o'tish uchun chapga burilishni ko'rsatadi. Keyingi shunday belgilarni kuzatib boring.","5.33":"Bu belgi svetofor yoki tartibga soluvchi to'xtatganda qayerda to'xtash kerakligini ko'rsatadi. Belgidan o'tib ketmasdan to'xtang.","5.34.1":"Bu belgi yo'lning yopilgan qismini chetlab, boshqa qatnov qismiga o'tishni ko'rsatadi. Sekinlang va chizmadagi o'q bo'ylab yuring.","5.34.2":"Bu belgi boshqa qatnov qismidan yana o'z qatnov qismingizga qaytishni ko'rsatadi. Sekinlang va chizmadagi o'q bo'ylab yuring.","5.35":"Ikki tomonga qaragan tik o'q reversiv harakatni bildiradi, ya'ni bo'lakdagi yo'nalish o'zgarib turadi. Bo'lak ustidagi svetoforga qarang, qizil iks yonsa, u bo'lakka kirmang.","5.36":"Bu belgi reversiv harakat tugaganini bildiradi. Endi bo'laklarning yo'nalishi o'zgarmaydi, o'ng tomonda yuring.","5.37":"Yotiq ikki tomonlama o'q reversiv harakatli yo'lga chiqayotganingizni bildiradi. U yo'lga chiqqanda avval eng o'ng bo'lakni egallang.","5.38":"Bu belgi turar joy dahasini bildiradi. Bu yerda piyodalar qatnov qismida ham yuradi va ustunlik ularda. Tezlik soatiga yigirma kilometrdan oshmasin.","5.39":"Bu belgi turar joy dahasi tugaganini bildiradi. Yo'lga chiqishda boshqa harakat qatnashchilariga yo'l bering.","5.40":"Bu belgi avariya holatida to'xtash joyini bildiradi. Mashina buzilib qolsa, shu yerga xavfsiz chiqib to'xtaysiz.","5.41":"Bu belgi qoidabuzarliklar foto va video kameraga olinishini bildiradi. Xotirjam bo'ling, qoidaga amal qilsangiz, tashvishga o'rin yo'q.","5.42":"Qora fondagi yashil o'q qizil chiroqda ham o'ngga burilish mumkinligini bildiradi. Avval piyodalarga va boshqa tomondan kelayotganlarga yo'l bering.","5.43":"Bu belgi yo'lda tezlik radar bilan o'lchanishini bildiradi. Ruxsat etilgan tezlikda bir tekis yuring, keskin tormoz bermang.","5.46":"Sariq romb ichidagi bolalar rasmi yo'lga bolalar chiqib qolishi mumkinligini bildiradi. Tezlikni kamaytiring va to'xtashga tayyor turing.","5.47":"Jigarrang bu belgi diqqatga sazovor joylar qaysi tomonda ekanini ko'rsatadi. O'q qaragan tomonga yurasiz.","5.47.1":"Jigarrang belgilar yaqinda diqqatga sazovor joylar borligini bildiradi, masalan masjid, muzey yoki yodgorlik. Ular faqat ma'lumot beradi.","5.47.2":"I harfi bor jigarrang belgi turistik axborot markazini bildiradi. U yerda sayohatchilar kerakli ma'lumotni oladi.","6.1":"Bu belgi yaqinda birinchi tibbiy yordam punkti borligini bildiradi. O'zingizni yomon his qilsangiz, shu yerda yordam olasiz.","6.2":"Bu belgi yaqinda shifoxona borligini bildiradi. Ehtiyot bo'lib yuring va keraksiz signal chalmang.","6.3.1":"Bu belgi yoqilg'i quyish shoxobchasini bildiradi. Uzoq yo'lga chiqqan bo'lsangiz, bakingizga qarab qo'ying.","6.3.2":"Bu belgi gaz quyish shoxobchasini bildiradi. Bu yerda faqat gaz quyiladi. Yoqilg'i quyishdan oldin yo'lovchilarni mashinadan tushiring.","6.3.3":"Bu belgi elektromobillarni quvvatlash joyini bildiradi. Elektromobilingiz bo'lsa, shu yerda quvvat olasiz.","6.4":"Kalit rasmi avtomobilga texnik xizmat ko'rsatish joyini bildiradi. Mashinada nosozlik sezsangiz, shu yerga kiring.","6.5":"Bu belgi avtomobil yuvish joyini bildiradi. Mashinangizni shu yerda yuvdirishingiz mumkin.","6.6":"Bu belgi yaqinda telefon borligini bildiradi. U yerdan qo'ng'iroq qilish mumkin.","6.7":"Bu belgi ovqatlanish joyini bildiradi, oshxona, choyxona yoki kafe. Uzoq yo'lda to'xtab, tamaddi qilib oling.","6.8":"Bu belgi ichimlik suvi bor joyni bildiradi. Suv zaxirangizni shu yerda to'ldirib oling.","6.9":"Bu belgi mehmonxona yoki motelni bildiradi. Charchagan bo'lsangiz, shu yerda tunab, ertaga davom eting.","6.10":"Chodir rasmi kempingni bildiradi. Bu yerda chodir tikib, tabiatda dam olish mumkin.","6.11":"Bu belgi dam olish joyini bildiradi. Uyqu kelsa yoki charchasangiz, shu yerda to'xtab, biroz dam oling.","6.12":"Bu belgi yo'l patrul xizmati postini bildiradi. Xodim to'xtatmasa, to'xtash shart emas. Yordam kerak bo'lsa, murojaat qilishingiz mumkin.","6.13":"Bu belgi xalqaro avtomobil tashuvlarini nazorat qilish punktini bildiradi. U xalqaro yuk va yo'lovchi tashuvchilarga tegishli.","6.14":"Bu belgi hojatxona borligini bildiradi.","6.15":"Bu belgi chiqindi yig'ish joyini bildiradi. Chiqindini yo'lga tashlamang, shu yerga tashlang.","6.16":"Bu belgi suzish havzasi yoki plyajni bildiradi. Yaqinda piyodalar va bolalar ko'p bo'ladi, sekinroq yuring.","6.17":"Bu belgi ichki ishlar bo'limi borligini bildiradi. Yordam kerak bo'lsa, shu yerga murojaat qilasiz.","6.18":"Bu belgi yo'l haqida ma'lumot beradigan radio to'lqinini ko'rsatadi. Radioni yozilgan chastotaga sozlab, yo'l ahvolini bilib olasiz.","6.19":"Bu belgi yaqinda masjid borligini bildiradi. Atrofda piyodalar ko'p bo'lishi mumkin, sekinroq yuring.","6.20":"Bu belgi yaqinda cherkov borligini bildiradi. Atrofda piyodalar ko'p bo'lishi mumkin, sekinroq yuring.","6.21":"Bu belgi yaqinda ibodatxona borligini bildiradi. Ostidagi raqam u yergacha bo'lgan masofani ko'rsatadi.","6.22":"Bu belgi yaqinda temir yo'l vokzali borligini bildiradi. Vokzal atrofida odam va mashina ko'p, shoshilmang.","6.23":"Bu belgi aeroport borligini bildiradi. Parvozga ketayotgan bo'lsangiz, shu belgilarga qarab yurasiz.","6.24":"Bu belgi yaqinda bozor borligini bildiradi. Odam gavjum bo'ladi, sekinroq va ehtiyot bo'lib yuring.","6.25":"Bu belgi sayyohlar uchun axborot markazini bildiradi. U yerda shahar va diqqatga sazovor joylar haqida ma'lumot beriladi.","6.26":"Bu belgi qo'riqxona borligini bildiradi. Tabiatni asrang, olov yoqmang va yo'lga hayvon chiqib qolishini unutmang.","6.27":"Bu belgi manzarali, chiroyli joyni bildiradi. Tomosha qilmoqchi bo'lsangiz, faqat ruxsat etilgan joyda to'xtang.","6.28":"Bu belgi me'moriy yodgorlik borligini bildiradi. Tarixiy joyni ko'rmoqchi bo'lsangiz, shu tomonga yurasiz.","7.1.1":"Bu jadvalcha belgidan xavfli joy yoki obyektgacha qancha masofa qolganini ko'rsatadi. Masalan, uch yuz metr.","7.1.2":"Bu jadvalcha yo'l bering belgisi bilan qo'yiladi va oldindagi STOP belgisigacha qancha qolganini ko'rsatadi. To'xtashga oldindan tayyorlaning.","7.1.3":"Bu jadvalcha obyekt yo'ldan chetda, o'ng tomonda ekanini va ungacha bo'lgan masofani ko'rsatadi.","7.1.4":"Bu jadvalcha obyekt yo'ldan chetda, chap tomonda ekanini va ungacha bo'lgan masofani ko'rsatadi.","7.2.1":"Ikki chetida o'qi bor bu jadvalcha xavfli qism yoki cheklov qancha masofaga cho'zilishini ko'rsatadi. Bu belgigacha emas, belgidan keyingi uzunlik.","7.2.2":"Tepaga qaragan o'qli bu jadvalcha to'xtash yoki to'xtab turish taqig'i belgidan keyin necha metr davom etishini ko'rsatadi.","7.2.3":"Pastga qaragan o'q to'xtash yoki to'xtab turish taqig'i shu belgigacha ekanini, ya'ni taqiq shu yerda tugashini bildiradi.","7.2.4":"Tepaga ham, pastga ham qaragan o'q siz taqiq hududining ichida ekaningizni bildiradi. Taqiq belgidan oldin ham, keyin ham amal qiladi.","7.2.5":"O'ngga qaragan o'q taqiq belgidan o'ng tomonga, ko'rsatilgan masofada amal qilishini bildiradi. U ko'pincha maydon yoki bino oldiga qo'yiladi.","7.2.6":"Chapga qaragan o'q taqiq belgidan chap tomonga, ko'rsatilgan masofada amal qilishini bildiradi. U ko'pincha maydon yoki bino oldiga qo'yiladi.","7.3.1":"Bu jadvalcha asosiy belgi o'q ko'rsatgan yo'nalishda amal qilishini bildiradi. Siz o'sha tomonga burilsangiz, belgi sizga tegishli.","7.3.2":"Bu jadvalcha asosiy belgining kuchi o'ng tomondagi yo'lga tegishli ekanini bildiradi. O'ngga burilsangiz, shu belgiga amal qiling.","7.3.3":"Bu jadvalcha asosiy belgining kuchi chap tomondagi yo'lga tegishli ekanini bildiradi. Chapga burilsangiz, shu belgiga amal qiling.","7.4.1":"Bu jadvalcha ustidagi belgi faqat yuk avtomobillariga tegishli ekanini bildiradi, to'la vazni uch yarim tonnadan og'ir bo'lganlariga.","7.4.2":"Bu jadvalcha ustidagi belgi faqat tirkamali transportga tegishli ekanini bildiradi. Tirkamangiz bo'lmasa, belgi sizga tegishli emas.","7.4.3":"Bu jadvalcha ustidagi belgi yengil avtomobillarga va to'la vazni uch yarim tonnagacha bo'lgan yuk avtomobillariga tegishli ekanini bildiradi.","7.4.4":"Bu jadvalcha ustidagi belgi faqat avtobuslarga tegishli ekanini bildiradi.","7.4.5":"Bu jadvalcha ustidagi belgi faqat traktorlar va o'ziyurar mashinalarga tegishli ekanini bildiradi.","7.4.6":"Bu jadvalcha ustidagi belgi faqat mototsikllarga tegishli ekanini bildiradi.","7.4.7":"Bu jadvalcha ustidagi belgi faqat velosipedlarga tegishli ekanini bildiradi.","7.4.8":"Bu jadvalcha ustidagi belgi faqat xavfli yuk tashiyotgan transportga tegishli ekanini bildiradi.","7.5.1":"Bu jadvalcha ustidagi belgi faqat shanba, yakshanba va bayram kunlari amal qilishini bildiradi. Ish kunlari u ishlamaydi.","7.5.2":"Bolg'achalar rasmi ustidagi belgi faqat ish kunlari amal qilishini bildiradi. Dam olish va bayram kunlari u ishlamaydi.","7.5.3":"Bu jadvalcha ustidagi belgi haftaning yozilgan kunlarida amal qilishini bildiradi. Boshqa kunlari u ishlamaydi.","7.5.4":"Bu jadvalcha ustidagi belgi kunning qaysi soatlarida amal qilishini ko'rsatadi. Yozilgan vaqtdan tashqarida belgi ishlamaydi.","7.5.5":"Bu jadvalcha ustidagi belgi faqat dam olish va bayram kunlari, yozilgan soatlarda amal qilishini bildiradi.","7.5.6":"Bolg'achalar va soat yozilgan bu jadvalcha ustidagi belgi faqat ish kunlari, yozilgan soatlarda amal qilishini bildiradi.","7.5.7":"Bu jadvalcha ustidagi belgi haftaning yozilgan kunida va yozilgan soatlarda amal qilishini bildiradi. Kun ham, soat ham to'g'ri kelishi kerak.","7.6.1":"Bu jadvalcha mashinani qatnov qismida, trotuar yoniga, yo'l bo'ylab qo'yishni ko'rsatadi. Rasmda mashina qanday tursa, siz ham shunday qo'ying.","7.6.2":"Bu jadvalcha mashinani bir tomonini trotuarga chiqarib qo'yishni ko'rsatadi. Bu yengil avtomobil va mototsikllarga tegishli.","7.6.3":"Bu jadvalcha mashinani to'liq trotuar ustiga qo'yishni ko'rsatadi. Bu yengil avtomobil va mototsikllarga tegishli. Piyodalarga joy qoldiring.","7.6.4":"Bu jadvalcha mashinani rasmdagidek, trotuarga ko'ndalang qo'yishni ko'rsatadi. G'ildiraklar rasmda qayerda tursa, siz ham shunday to'xtang.","7.6.5":"Bu jadvalcha ham mashinani ko'ndalang qo'yishni ko'rsatadi. Rasmga diqqat qiling, mashinaning qaysi tomoni trotuarga qaraganini ko'rib, xuddi shunday qo'ying.","7.7":"Bu jadvalcha bu yerda mashina dvigateli o'chirilgan holda turishi kerakligini bildiradi. To'xtadingizmi, dvigatelni o'chiring.","7.8":"Tangalar rasmi xizmat pullik ekanini bildiradi. Masalan, turargoh belgisi bilan birga bo'lsa, turish uchun haq to'lanadi.","7.9":"Bu jadvalcha mashina eng ko'pi bilan qancha vaqt turishi mumkinligini ko'rsatadi. Masalan, o'ttiz daqiqa. Vaqt tugaguncha qaytib keling.","7.10":"Bu jadvalcha turargohda avtomobilni ko'zdan kechirish uchun estakada yoki chuqurcha borligini bildiradi. Mashina ostini shu yerda ko'rish qulay.","7.11":"Bu jadvalcha ustidagi belgi to'la vazni ko'rsatilgandan og'ir bo'lgan transportga tegishli ekanini bildiradi.","7.12":"Bu jadvalcha yo'l yoqasi xavfli ekanini bildiradi, u yerda ta'mirlash ketayotgan bo'lishi mumkin. Yo'l yoqasiga chiqmang.","7.13":"Bu jadvalchadagi qalin chiziq asosiy yo'l qayoqqa ketishini ko'rsatadi, ingichka chiziqlar esa ikkinchi darajali yo'llar. Avval qalin chiziqni toping, keyin o'zingiz qaysi chiziqda ekaningizga qarang.","7.14":"Pastga qaragan o'q ustidagi belgi faqat shu bo'lakka tegishli ekanini bildiradi. Qo'shni bo'lakka bu belgi ta'sir qilmaydi.","7.15":"Ko'zoynak rasmi bu yerdan ko'zi ojiz piyodalar o'tishini bildiradi. Ayniqsa sabrli bo'ling, to'xtab, bemalol o'tkazib yuboring.","7.16":"Bu jadvalcha ustidagi belgi faqat yo'l ho'l bo'lganda amal qilishini bildiradi. Yo'l quruq bo'lsa, belgi ishlamaydi.","7.17":"Bu jadvalcha turargoh joyi Nogiron taniqlik belgisi bor transport uchun ekanini bildiradi. Bu joyni band qilmang.","7.18":"Usti chizilgan bu jadvalcha asosiy belgi Nogiron taniqlik belgisi bor transportga tegishli emasligini bildiradi. Qolgan hamma amal qiladi.","7.19":"Bu jadvalcha ustidagi belgi hududida foto va video nazorat borligini bildiradi. Belgi talabiga amal qiling, shunda xotirjam yurasiz.","7.20":"Bu jadvalcha ustidagi belgi qaysi sinfdagi xavfli yuklarga tegishli ekanini ko'rsatadi.","7.23":"Bu jadvalcha torayish joyida ikki qator navbatma-navbat qo'shilishini bildiradi. Bitta bu qatordan, bitta u qatordan, shoshilmasdan o'tiladi.","T.1":"Kabina ustidagi uchta sariq chiroq avtopoyezdni, ya'ni tirkamali yuk avtomobilini bildiradi. Uzun ekanini hisobga oling va masofa saqlang.","T.2":"Bu belgi transportda bir guruh bolalar tashilayotganini bildiradi. To'xtaganda bolalar yo'lga chiqib qolishi mumkin, sekinlang va ularni o'tkazib yuboring.","T.3":"Uchta qora nuqtali sariq doira mashinani kar yoki kar-soqov haydovchi boshqarayotganini bildiradi. U signalingizni eshitmasligi mumkin, ehtiyot bo'ling.","T.4":"Mashina orqasidagi raqamli bu belgi shu transportga ko'rsatilgan tezlikdan oshirish taqiqlanganini bildiradi. Bu tavsiya emas, haydovchi uchun majburiy.","T.5":"Bu belgi transportda xavfli yuk borligini bildiradi. Undan uzoqroq masofa saqlang va yonida to'xtab turmang.","T.6":"Qiya chiziqli bu belgi yuk mashinaning o'lchamidan chiqib turganini bildiradi. Yonidan o'tayotganda kengroq oraliq qoldiring.","T.7":"Uzun yozuvli bu belgi uzunligi yigirma metrdan ortiq bo'lgan transportga qo'yiladi. Quvib o'tishga ko'proq vaqt va masofa kerak bo'lishini unutmang.","T.8":"Bu uchburchak sekin yuradigan transportga qo'yiladi, masalan traktorga. Unga tez yaqinlashib qolasiz, shuning uchun oldindan sekinlang.","T.9":"Bu belgi mashina shinalarida shiplar borligini bildiradi. Bunday mashina muzda tezroq to'xtaydi, shuning uchun orqasidan uzoqroq yuring.","T.10":"Bu belgi o'quv mashinasini bildiradi. Rulda endi o'rganayotgan odam bor. Hammamiz shunday boshlaganmiz, sabrli bo'ling va shoshiltirmang.","T.11":"Bu belgi mashinani nogironligi bor haydovchi boshqarayotganini bildiradi. Unga nisbatan e'tiborli va sabrli bo'ling.","T.12":"Qizil xochli bu belgi mashina shifokor haydovchiga tegishli ekanini bildiradi. Avariya bo'lgan joyda undan tibbiy yordam so'rash mumkin.","T.13":"Bu qizil uchburchak avariya holatida to'xtaganda qo'yiladi. Avval avariya chirog'ini yoqing, keyin uchburchakni qo'ying, shunda boshqalar sizni uzoqdan ko'radi.","T.14":"Undov belgisi mashinani staji ikki yildan kam bo'lgan yangi haydovchi boshqarayotganini bildiradi. Bunday mashinaga joy bering va shoshiltirmang."};
{const _i=D.signInfo;D.signInfo=s=>LANG!=='ru'&&SGT[s.f]?SGT[s.f]:/^1\.(4|3|31)\./.test(s.code)?'':_i?_i(s):D.CATINFO[s.c]}

/* v84: AI javobi rasmiy savollar bazasiga tayansin — savolga eng yaqin 5 ta imtihon savoli va to'g'ri javobi kontekst bo'lib boradi */
const AISTOP=new Set(['qanday','kerak','qilish','uchun','qaysi','nima','necha','qancha','mumkin','transport','haydovchi','harakat','ruxsat','etiladi','bilan','qachon','holda','belgi','birinchi']);
const aiW=t=>[...new Set(aiNorm(t).split(/[^a-zа-я0-9']+/).filter(w=>w.length>=4&&!AISTOP.has(w)).map(w=>w.slice(0,6)))];
let AIIX=null;
function aiCtx(v){try{AIIX=AIIX||BANK.map(q=>({q,w:new Set(aiW(q.q+' '+q.o[0]))}));const w=aiW(v),df={};w.forEach(x=>{df[x]=AIIX.reduce((n,e)=>n+(e.w.has(x)?1:0),0)});
 const top=AIIX.map(e=>[w.reduce((n,x)=>n+(e.w.has(x)?Math.log(1300/(df[x]+1)):0),0),e.q]).filter(x=>x[0]>4&&!x[1].img).sort((a,b)=>b[0]-a[0]).slice(0,5);
 let c='\n\n[ILOVA MALUMOTI, foydalanuvchiga bu haqda aytma. Tezlik: shaharlarda 60 km/soat (2023-yil apreldan), boshqa aholi punktlarida 70, maktab va bogcha atrofida 30, turar joy dahasida 20.';
 if(top.length)c+=' Rasmiy imtihon savollari, javobing ularga zid bolmasin: '+top.map(x=>'S: '+x[1].q.slice(0,170)+' J: '+String(x[1].o[0]).slice(0,120)).join(' | ');
 return (c+' Aniq bilmasang, bilmasligingni ayt; band raqamini oylab topma.]').slice(0,1800)}catch(e){return ''}}




{const _vl2=vLearn;vLearn=function(){const h=_vl2();const c=`<button class="card rlcard" data-act="tab" data-v="reels"><span class="rli">▶</span><span class="tx"><b>Reels</b><small>${tx("Qisqa foydali postlar — varaqlab ko'ring","Короткие полезные посты — листайте")}</small></span>${IC.chev}</button>`;
 const k=h.indexOf('</div>',h.indexOf('<div class="head"'));if(k<0)return h;const k2=h.indexOf('</div>',k+6);return h.slice(0,k2+6)+c+h.slice(k2+6)}}
/* v80: Reels — kanaldagi foydali postlar vertikal lenta ko'rinishida (/api/news) */
let RL=null;async function rlPull(){try{const r=await fetch(TGAPI+'/api/news?limit=30');const j=await r.json();RL=(j&&j.items)||[]}catch(e){RL=[]}if(tab==='reels')render()}
const rlTxt=h=>{const d=document.createElement('div');d.innerHTML=String(h||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|blockquote)>/gi,'\n');return (d.textContent||'').replace(/\n{3,}/g,'\n\n').trim()};
function vReels(){if(RL===null){rlPull();return `<div class="wrap">${back}<div class="head"><h1>Reels</h1></div><div class="card"><p class="mut">${tx('Yuklanmoqda…','Загрузка…')}</p></div></div>`}
 if(!RL.length)return `<div class="wrap">${back}<div class="head"><h1>Reels</h1></div><div class="card"><p class="mut">${tx("Hozircha post yo'q. Tez orada shu yerda paydo bo'ladi.","Пока нет постов. Скоро появятся.")}</p></div></div>`;
 return `<div class="rlw"><button class="rlx" data-act="tab" data-v="learn" aria-label="${tx('Yopish','Закрыть')}">${IC.x}</button><div class="rls">${RL.map((it,i)=>{const t=rlTxt(it.html),ln=t.split('\n'),ttl=ln[0]||'',body=ln.slice(1).join('\n').trim();
  return `<article class="rl"><div class="rlbg" style="background-image:url('${TGAPI}${it.img}')"></div><div class="rlsh"></div><div class="rlc"><span class="rln">${i+1}/${RL.length}</span><h2>${esc(ttl)}</h2><p>${esc(body.slice(0,420))}${body.length>420?'…':''}</p>
  <div class="rlb"><button class="btn acc" data-act="start" data-v="smart">${tx('Mashq qilish','Тренироваться')}</button><a class="btn ghost" href="${esc(it.link)}" target="_blank" rel="noopener">${tx('Kanalda','В канале')}</a></div></div></article>`}).join('')}</div></div>`}

/* v79: Yo'l xaritasi — mavzular bo'limlarga, bo'limlar 20 savollik darslarga bo'lingan; ✓ tugagan, BOSHLASH — navbatdagi, 🔒 — keyingilar */
function pathData(){const U=[];let cur=null,gi=0;
 BT.forEach((t,ui)=>{const L=BANK.filter(q=>q.t===t),n=Math.ceil(L.length/20),les=[];
  for(let k=0;k<n;k++){const ch=L.slice(k*20,k*20+20),a=ch.filter(q=>q.id in ans).length,c=ch.filter(q=>ans[q.id]===1).length,done=a===ch.length&&c>=Math.ceil(ch.length*.8);
   const o={t,k,n:ch.length,a,c,done,g:gi++};if(!done&&!cur)cur=o;les.push(o)}
  U.push({t,ui,les,dn:les.filter(x=>x.done).length})});
 return {U,cur}}
function vPath(){const {U,cur}=pathData();const tot=U.reduce((s,u)=>s+u.les.length,0),dn=U.reduce((s,u)=>s+u.dn,0);
 const cu=cur?U.find(u=>u.t===cur.t):null;
 const node=(l,i)=>{const st=l.done?'ok':(cur&&l.g===cur.g?'cur':(cur&&l.g>cur.g?'lk':'pt'));const off=[0,38,58,38,0,-38,-58,-38][i%8];
  return `<div class="pn" style="--x:${off}px">${st==='cur'?`<span class="pbub">${tx('BOSHLASH','НАЧАТЬ')}</span>`:''}<button class="pnb ${st}" data-act="pathgo" data-v="${l.t}:${l.k}" aria-label="${l.k+1}-dars">${st==='ok'?'✓':st==='lk'?'🔒':st==='cur'?'★':l.k+1}</button><small>${l.a}/${l.n}</small></div>`};
 return `<div class="wrap pathw"><button class="bk" data-act="tab" data-v="train">${IC.chev} ${tx('Mashq','Тренировка')}</button>
 <div class="head"><div><h1>${tx("Yo'l xaritasi","Дорожная карта")}</h1><p class="mut" style="margin:6px 0 0">${tx(`${tot} ta darsdan ${dn} tasi tugagan. Har dars — 20 savol, 80% to'g'ri bo'lsa ✓.`,`Пройдено ${dn} из ${tot} уроков. Урок — 20 вопросов, 80% верных — ✓.`)}</p></div></div>
 ${U.map(u=>`<section class="pu" id="pu${u.t}"><div class="puh" style="--c:${D.TCOL[u.t]||'#3A506B'}"><small>${u.ui+1}-${tx("BO'LIM","РАЗДЕЛ")} · ${u.dn}/${u.les.length}</small><b>${esc(D.TOP[u.t])}</b><span class="bar"><i style="width:${u.dn/u.les.length*100}%"></i></span></div>
  <div class="pth">${u.les.map(node).join('')}</div></section>`).join('')}
 <div style="height:30px"></div></div>`}
acts.pathgo=v=>{const [t,k]=String(v).split(':').map(Number);const {cur}=pathData();const all=pathData().U.flatMap(u=>u.les),l=all.find(x=>x.t===t&&x.k===k);
 if(cur&&l&&l.g>cur.g){toast(tx("Avval navbatdagi darsni tugating 🔒","Сначала пройдите текущий урок 🔒"));return}start('path',t+':'+k)};
acts.pathopen=()=>{tab='path';render();setTimeout(()=>{const {cur}=pathData();const e=cur&&document.querySelector('.pnb.cur');if(e)e.scrollIntoView({block:'center',behavior:'smooth'})},120)};
{const _vt2=vTrain;vTrain=function(){const h=_vt2();const {U,cur}=pathData();const cu=cur?U.find(u=>u.t===cur.t):null;
 const card=`<button class="card pathc" data-act="pathopen"><span class="pci">🗺</span><span class="tx"><b>${tx("Yo'l xaritasi","Дорожная карта")}</b><small>${cu?`${cu.ui+1}-${tx("bo'lim","раздел")} · ${esc(D.TOP[cu.t])} · ${cur.k+1}-${tx('dars','урок')}`:tx('Hammasi tugagan! 🎉','Всё пройдено! 🎉')}</small></span><span class="pcb">${tx('Davom etish','Продолжить')} →</span></button>`;
 const i=h.indexOf('<div class="grid g2"');return i>0?h.slice(0,i)+card+h.slice(i):h}}

/* v78: maskot «Konus usta» — javobga qarab yuz ifodasi, gap va fon rangi o'zgaradi */
const KONUS=(f)=>{const eyes={idle:'<circle cx="38" cy="60" r="4"/><circle cx="62" cy="60" r="4"/>',happy:'<path d="M32 60q6-7 12 0M56 60q6-7 12 0" stroke="#0B132B" stroke-width="4" fill="none" stroke-linecap="round"/>',
 angry:'<path d="M30 52l14 6M70 52l-14 6" stroke="#0B132B" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="62" r="4"/><circle cx="62" cy="62" r="4"/>',
 shock:'<circle cx="38" cy="60" r="5.5"/><circle cx="62" cy="60" r="5.5"/>',smug:'<path d="M31 59h13M56 59h13" stroke="#0B132B" stroke-width="4" stroke-linecap="round"/>'}[f==='talk'?'idle':f]||'';
 const mouth={idle:'<path d="M42 74q8 5 16 0" stroke="#0B132B" stroke-width="3.5" fill="none" stroke-linecap="round"/>',happy:'<path d="M38 70q12 14 24 0z" fill="#0B132B"/>',
 talk:'<ellipse class="kmo" cx="50" cy="75" rx="9" ry="3" fill="#0B132B"/>',angry:'<path d="M40 79q10-8 20 0" stroke="#0B132B" stroke-width="4" fill="none" stroke-linecap="round"/>',shock:'<ellipse cx="50" cy="77" rx="6" ry="7" fill="#0B132B"/>',smug:'<path d="M42 75q10 4 17-3" stroke="#0B132B" stroke-width="3.5" fill="none" stroke-linecap="round"/>'}[f]||'';
 return `<svg class="kn kn-${f}" viewBox="0 0 100 110" aria-hidden="true"><defs><linearGradient id="kng" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#E5531A"/></linearGradient></defs>
 <path d="M44 6h12l30 84H14z" fill="url(#kng)"/><path d="M36 30h28l5 14H31z" fill="#F7F1E8"/><path d="M26 62h48l4 11H22z" fill="#F7F1E8" opacity=".0"/>
 <rect x="6" y="88" width="88" height="14" rx="5" fill="#C9410F"/><g fill="#0B132B">${eyes}</g>${mouth}</svg>`};
/* v76: AI yordamchi — yuqori paneldagi ixcham tugma */
{const _rr=render;render=function(){_rr();try{const tb=document.querySelector('.tbar');if(!tb||tb.querySelector('#aitop'))return;
 const ref=[...tb.querySelectorAll('button,a')].find(b=>b.querySelector('svg')&&b.getBoundingClientRect().left>innerWidth*0.4&&!b.classList.contains('tbrand'));
 const b=document.createElement('button');b.id='aitop';b.type='button';b.className='aitop'+(tab==='ai'?' on':'');b.setAttribute('aria-label',tx('AI yordamchi','AI-помощник'));
 b.innerHTML=`${KONUS('happy')}<span>AI</span>`;b.onclick=()=>{tab='ai';render()};
 if(ref)ref.parentNode.insertBefore(b,ref);else tb.appendChild(b)}catch(e){}}}

/* v75: AI yordamchi — buyruqlarni bajaradi: bo'limlarni ochadi, test tuzib beradi; erkin savollarga AI (VIP) javob beradi */
const aiNorm=t=>String(t||'').toLowerCase().replace(/[ʻʼ‘’`´]/g,"'").replace(/ё/g,'е');
const AIGO=(say,fn)=>({say,fn});
function aiCmd(raw,force){const t=aiNorm(raw),has=(...w)=>w.some(x=>t.includes(x));
 const verb=has('och','boshla','test','tuz','yech','ishla','tayyorla',"ko'rsat",'ber ','открой','начни','тест','покажи','собери','реши','разобр','подготов');
 const ask=/\?\s*$/.test(t)||/(^|\s)(kim|nima|nega|qanday|qachon|qayerda|qaysi|necha|mumkinmi|kerakmi|кто|что|как|почему|когда|где|какой|можно ли|нужно ли)(\s|$)/.test(t);
 if(!force&&!AICMDS().includes(raw)&&!verb&&(ask||isVip()))return null;
 let m=t.match(/(\d{1,2})\s*[-–]?\s*(bilet|билет)|(bilet|билет)\D{0,3}(\d{1,2})/);
 if(m){const n=+(m[1]||m[4]);if(n>=1&&n<=BILETS.length)return AIGO(tx(`🎫 ${n}-biletni ochyapman — 20 savol, 25 daqiqa. Omad!`,`🎫 Открываю билет ${n} — 20 вопросов, 25 минут. Удачи!`),()=>start('bilet',n-1))}
 if(has('xato','ошиб'))return AIGO(tx('❌ Xatolaringizdan test tuzyapman — har birini qayta yechib, yopib qo\'yamiz.','❌ Собираю тест из ваших ошибок — прорешаем и закроем каждую.'),()=>start('wrong'));
 if(has('tayyorla','imtihonga tayyor','reja','подготов','план'))return AIGO(tx('🧠 Siz uchun eng kerakli 20 ta savolni tanladim: avval xatolaringiz, keyin hali ko\'rmagan savollaringiz. Boshladik!','🧠 Подобрал 20 самых нужных вопросов: сначала ваши ошибки, потом новые. Начинаем!'),()=>start('smart'));
 if(has('aqlli','takror','повтор','умн'))return AIGO(tx('🧠 Aqlli mashqni boshlayapman.','🧠 Запускаю умную тренировку.'),()=>start('smart'));
 if(has('haqiqiy imtihon','simulyator','real imtihon','настоящ','симулят'))return AIGO(tx('⏱ Haqiqiy imtihon: 20 savol, 25 daqiqa, 3-xatoda tugaydi. Tayyormisiz?','⏱ Настоящий экзамен: 20 вопросов, 25 минут, 3-я ошибка — конец.'),()=>start('real'));
 if(has('imtihon','экзамен','тест экзамен'))return AIGO(tx('📝 Mashq imtihonini ochyapman — 20 savol, 25 daqiqa.','📝 Открываю пробный экзамен — 20 вопросов, 25 минут.'),()=>start('exam'));
 if(has('chorraha','перекрест'))return AIGO(tx('🚦 Chorraha savollaridan 20 tasini tayyorladim.','🚦 Подготовил 20 вопросов по перекрёсткам.'),()=>start('topic',12));
 if(has('belgi','знак')&&has('test','yech','savol','тест','вопрос'))return AIGO(tx('⚠️ Yo\'l belgilari testini boshlayapman — 20 ta belgi.','⚠️ Начинаю тест по дорожным знакам — 20 знаков.'),()=>start('signs'));
 if(has('belgi','знак'))return AIGO(tx('⚠️ Yo\'l belgilari bo\'limini ochyapman.','⚠️ Открываю раздел дорожных знаков.'),()=>{tab='signs';render()});
 if(has('kunlik','bugungi','ежеднев','сегодня'))return AIGO(tx('📅 Bugungi savollarni boshlayapman.','📅 Начинаю вопросы на сегодня.'),()=>start('daily'));
 if(has('saqlang','сохран'))return AIGO(tx('🔖 Saqlangan savollaringizni ochyapman.','🔖 Открываю сохранённые вопросы.'),()=>start('marks'));
 if(has('qiyin','chalg\'it','сложн'))return AIGO(tx('🎯 Eng chalg\'ituvchi savollarni tanladim.','🎯 Подобрал самые каверзные вопросы.'),()=>start('hard'));
 if(has('video'))return AIGO(tx('🎬 Video darslarni ochyapman.','🎬 Открываю видеоуроки.'),()=>{tab='learn';render()});
 if(has('dars','qoida','урок','правил'))return AIGO(tx('📖 Darslar bo\'limini ochyapman.','📖 Открываю уроки.'),()=>{tab='learn';render()});
 if(has('shpargal','шпарг'))return AIGO(tx('📋 Shpargalkalarni ochyapman.','📋 Открываю шпаргалки.'),()=>{tab='cheat';render()});
 if(has('markaz','центр'))return AIGO(tx('📍 Imtihon markazlarini ochyapman.','📍 Открываю экзаменационные центры.'),()=>{tab='centers';render()});
 if(has('instruktor','инструкт'))return AIGO(tx('🚘 Instruktorlar ro\'yxatini ochyapman.','🚘 Открываю инструкторов.'),()=>{tab='instr';render()});
 if(has('natija','statist','profil','результ','профил'))return AIGO(tx('📊 Natijalaringizni ochyapman.','📊 Открываю ваши результаты.'),()=>{tab='me';render()});
 if(has('pro ','pro olish','tarif','narx','sotib','тариф','цена','купить'))return AIGO(tx('💎 Tariflarni ko\'rsatyapman.','💎 Показываю тарифы.'),()=>acts.pro&&acts.pro());
 if(has('bilet','билет'))return AIGO(tx('🎫 Biletlar ro\'yxatini ochyapman.','🎫 Открываю список билетов.'),()=>{tab='bilets';render()});
 if(has('mashq','тренир'))return AIGO(tx('🏋️ Mashq bo\'limini ochyapman.','🏋️ Открываю тренировку.'),()=>{tab='train';render()});
 /* mavzu nomi bo'yicha */
 for(const k in D.TOP){const nm=aiNorm(D.TOP[k]),ws=nm.split(/[^a-zа-я'0-9]+/).filter(w=>w.length>=5&&!['harakat','qoidalari'].includes(w));
  if(ws.some(w=>t.includes(w.slice(0,Math.max(5,w.length-2)))))return AIGO(tx(`📚 «${D.TOP[k]}» mavzusidan 20 ta savol tayyorladim.`,`📚 Подготовил 20 вопросов по теме «${D.TOP[k]}».`),()=>start('topic',+k))}
 if(has('test','savol','yech','тест','вопрос','решат'))return AIGO(tx('📝 Siz uchun 20 ta savol tayyorladim.','📝 Подготовил для вас 20 вопросов.'),()=>start('smart'));
 return null}
const AICMDS=()=>[tx("Xatolarimni ishlab chiqay","Разобрать мои ошибки"),tx("Imtihonga tayyorla","Подготовь к экзамену"),tx("Chorraha savollaridan test","Тест по перекрёсткам"),tx("5-biletni och","Открой билет 5"),tx("Belgilar testini boshla","Начни тест по знакам"),tx("Tezlik mavzusidan savollar","Вопросы по скорости")];
{const _s=acts.aisend;acts.aisend=()=>{const i=document.getElementById('aiq');const v=i&&i.value.trim();if(!v)return;const c=aiCmd(v);
 if(c){aiAdd('u',v);aiAdd('ac',c.say);if(i)i.value='';render();aiScroll();setTimeout(()=>{try{c.fn()}catch(e){}},900);return}
 if(isVip())return _s();
 aiAdd('u',v);aiAdd('ac',tx("Bu savolga batafsil javobni AI ustoz beradi — u VIP tarifida. Men esa hozir bo'limlarni ochib, test tuzib bera olaman. Masalan: «Xatolarimni ishlab chiqay», «Chorraha savollaridan test», «5-biletni och».","Подробный ответ на этот вопрос даёт AI-учитель в тарифе VIP. А я могу открыть разделы и собрать тест. Например: «Разобрать мои ошибки», «Тест по перекрёсткам», «Открой билет 5»."));
 if(i)i.value='';render();aiScroll()}}
{const _sg=acts.aisug;acts.aisug=(v,...r)=>{const c=aiCmd(v);if(c){aiAdd('u',v);aiAdd('ac',c.say);render();aiScroll();setTimeout(()=>{try{c.fn()}catch(e){}},900);return}return _sg?_sg(v,...r):null}}
vAI=function(){let h=vAI0();
 h=h.replace(`<p class="mut" style="margin:6px 0 0">YHQ bo'yicha savol bering, belgi yoki chorraha rasmini yuboring.</p>`,`<p class="mut" style="margin:6px 0 0">${tx("Buyruq bering — bo'limni ochaman, test tuzib beraman. Savollarga ham javob beraman.","Дайте команду — открою раздел, соберу тест. Отвечаю и на вопросы.")}</p>`)
  .replace(`<b>Salom! Men PRAVA.GO AI yordamchisiman</b>`,`<b>${tx("Salom! Men PRAVA.GO AI yordamchisiman","Привет! Я AI-помощник PRAVA.GO")}</b>`)
  .replace(`<p class="mut">Masalan: «Asosiy yo'lda chorrahada kim birinchi o'tadi?» yoki «Quvib o'tish qayerda taqiqlanadi?»</p>`,`<p class="mut">${tx("Nima qilay? Masalan:","Что сделать? Например:")}</p>`)
  .replace(/<div class="aisug">[\s\S]*?<\/div><\/div>/,`<div class="aisug">${AICMDS().map(x=>`<button data-act="aisug" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`)
  .replace(`<span class="pill">${isPro()?'60 ta/kun':'5 ta/kun'}</span>`,'');
 if(!isVip())h=h.replace(/<div class="aitools">[\s\S]*?<\/div>\s*<div class="aich"/,'<div class="aich"');
 return h};

/* ===== v91: Konus usta — asosiy AI yordamchi, jonli ovozli suhbat (Gemini Live, bir martalik kalit) ===== */
let KC=null;
IC.hang='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 9c-3.7 0-7 1-9.3 2.9-.8.7-.9 1.9-.3 2.8l1.2 1.6c.5.7 1.5.9 2.3.5l2.4-1.2c.7-.3 1.1-1 1-1.8l-.1-1c1.8-.5 3.8-.5 5.6 0l-.1 1c-.1.8.3 1.5 1 1.8l2.4 1.2c.8.4 1.8.2 2.3-.5l1.2-1.6c.6-.9.5-2.1-.3-2.8C19 10 15.700 9 12 9z"/></svg>';
IC.micoff='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 9V6a3 3 0 0 1 6 0v5M5 11a7 7 0 0 0 11 5.700M19 11a7 7 0 0 1-.6 2.800M12 18v3M4 4l16 16"/></svg>';
const kb64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const KST={conn:['Ulanyapman…','Соединяю…'],listen:['Gapiring, eshityapman','Говорите, слушаю'],talk:['Konus usta gapiryapti','Говорит Конус-мастер'],mute:["Mikrofon o'chiq",'Микрофон выключен'],err:['Ulanib bo\'lmadi','Не удалось соединиться']};
function kSt(s,msg){if(!KC)return;KC.st=s;const e=KC.el;e.dataset.st=s;e.querySelector('.kc-st').textContent=msg||tx(...KST[s]);const f=e.querySelector('.kc-face');const w=s==='talk'?'talk':s==='err'?'shock':s==='listen'?'happy':'idle';if(f.dataset.f!==w){f.dataset.f=w;f.innerHTML=KONUS(w)}
 e.querySelector('.kc-re').hidden=s!=='err'}
function kCap(){const c=KC&&KC.el.querySelector('.kc-cap');if(!c)return;const l=KC.log.slice(-3);c.innerHTML=l.length?l.map(x=>`<p class="${x.r}">${esc(x.t)}</p>`).join(''):`<p class="h">${tx("Istalgan mavzuda gaplashing: imtihon, mashina, futbol, hayot. «Xatolarimdan test och» desangiz, o'zi ochib beradi.","Говорите о чём угодно: экзамен, машины, футбол, жизнь. Скажите «открой тест по ошибкам» — он откроет.")}</p>`;c.scrollTop=c.scrollHeight}
function kLog(r,t){if(!KC||!t)return;const l=KC.log[KC.log.length-1];if(l&&l.r===r&&!l.end)l.t+=t;else{if(l)l.end=1;KC.log.push({r,t})}kCap()}
function kStopPlay(){if(!KC)return;KC.src.forEach(s=>{try{s.stop()}catch(e){}});KC.src.clear();KC.nt=0}
function kPlay(b64){const C=KC,bin=atob(b64),n=bin.length>>1;if(!n)return;const bf=C.ac.createBuffer(1,n,24000),ch=bf.getChannelData(0);for(let i=0;i<n;i++){let v=bin.charCodeAt(i*2)|bin.charCodeAt(i*2+1)<<8;if(v>32767)v-=65536;ch[i]=v/32768}
 const s=C.ac.createBufferSource();s.buffer=bf;s.connect(C.an);const t=Math.max(C.ac.currentTime+.06,C.nt||0);s.start(t);C.nt=t+bf.duration;C.src.add(s);if(C.st!=='talk')kSt('talk');
 s.onended=()=>{C.src.delete(s);if(KC!==C)return;if(!C.src.size&&C.turn){if(C.go){const g=C.go;kEnd();setTimeout(()=>{try{g()}catch(e){}},150)}else kSt(C.mute?'mute':'listen')}}}
async function kMic(C){C.ms=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
 if(KC!==C){C.ms.getTracks().forEach(t=>t.stop());return}
 const src=C.ac.createMediaStreamSource(C.ms),rate=C.ac.sampleRate,k=rate/16000;let acc=[],pos=0;
 const feed=f=>{if(KC!==C||!C.ready||C.mute||!C.ws||C.ws.readyState!==1)return;let mx=0;for(let i=0;i<f.length;i++){acc.push(f[i]);const a=Math.abs(f[i]);if(a>mx)mx=a}C.lv=mx;
  const n=Math.floor((acc.length-pos)/k);if(n<1024)return;const o=new Int16Array(n);for(let i=0;i<n;i++){const a=Math.floor(pos+i*k),b=Math.max(a+1,Math.floor(pos+(i+1)*k));let s=0;for(let q=a;q<b;q++)s+=acc[q]||0;s=Math.max(-1,Math.min(1,s/(b-a)));o[i]=s<0?s*32768:s*32767}
  const us=pos+n*k,fl=Math.floor(us);acc=acc.slice(fl);pos=us-fl;C.ws.send(JSON.stringify({realtimeInput:{audio:{mimeType:'audio/pcm;rate=16000',data:kb64(o.buffer)}}}))};
 const z=C.ac.createGain();z.gain.value=0;z.connect(C.ac.destination);
 try{const u=URL.createObjectURL(new Blob(["registerProcessor('kmic',class extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}})"],{type:'text/javascript'}));await C.ac.audioWorklet.addModule(u);URL.revokeObjectURL(u);C.nd=new AudioWorkletNode(C.ac,'kmic');C.nd.port.onmessage=e=>feed(e.data)}
 catch(e){C.nd=C.ac.createScriptProcessor(4096,1,1);C.nd.onaudioprocess=e=>feed(new Float32Array(e.inputBuffer.getChannelData(0)))}
 src.connect(C.nd);C.nd.connect(z);C.srcN=src}
async function kConn(C,n){let j;const r=await fetch(TGAPI+'/api/ai/live',{method:'POST',headers:{...authH(),'Content-Type':'application/json'},body:JSON.stringify({try:n,lang:LANG})});j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'Xato '+r.status),{fin:1});
 if(KC!==C)return;C.max=j.max||300;
 await new Promise((ok,no)=>{const ws=C.ws=new WebSocket(j.url+'?access_token='+encodeURIComponent(j.token));ws.binaryType='arraybuffer';const to=setTimeout(()=>{no(new Error('vaqt'));ws.close()},12000);
  ws.onopen=()=>ws.send(JSON.stringify({setup:{model:'models/'+j.model}}));ws.onerror=()=>{};
  ws.onclose=e=>{clearTimeout(to);no(new Error(/location|region/i.test(e.reason||'')?'joy':'yopildi'));if(KC===C&&C.ready&&C.ws===ws){C.ready=0;kSt('err',tx("Suhbat uzildi. Qayta ulaning.","Связь прервалась. Подключитесь снова."))}};
  ws.onmessage=e=>{if(KC!==C)return;let m;try{m=JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data))}catch(x){return}
   if(m.setupComplete){clearTimeout(to);C.ready=1;ok();return}
   if(m.toolCall)for(const f of m.toolCall.functionCalls||[]){const c=aiCmd((f.args&&f.args.buyruq)||'',1);if(c)C.go=c.fn;ws.send(JSON.stringify({toolResponse:{functionResponses:[{id:f.id,name:f.name,response:{natija:c?c.say+' (qisqa xabar ber, hozir ochiladi)':"Bunday bo'lim topilmadi, boshqacha aytishini so'ra"}}]}}))}
   const s=m.serverContent;if(!s)return;if(s.interrupted){kStopPlay();C.turn=1;kSt(C.mute?'mute':'listen')}
   if(s.inputTranscription&&s.inputTranscription.text)kLog('u',s.inputTranscription.text);
   if(s.outputTranscription&&s.outputTranscription.text)kLog('a',s.outputTranscription.text);
   for(const p of (s.modelTurn&&s.modelTurn.parts)||[])if(p.inlineData&&/audio/.test(p.inlineData.mimeType||'')){C.turn=0;kPlay(p.inlineData.data)}
   if(s.turnComplete){C.turn=1;const l=C.log[C.log.length-1];if(l)l.end=1;if(!C.src.size)kSt(C.mute?'mute':'listen')}}})}
async function kCall(){if(KC)return;if(!prof||(!prof.tok&&!INTG)){toast(tx('Avval tizimga kiring','Сначала войдите'));return}
 if(!isVip())return vipLock(tx('Konus usta bilan suhbat','Разговор с Конусом'),tx("Konus usta bilan ovozda, istalgan mavzuda jonli gaplashasiz.","Живой разговор голосом с Конусом-мастером на любую тему."));
 const el=document.createElement('div');el.id='kcall';el.setAttribute('role','dialog');el.setAttribute('aria-label','Konus usta');
 el.innerHTML=`<div class="kc-top"><b>${tx('Konus usta','Конус-мастер')}</b><span class="kc-tm">0:00</span></div><div class="kc-mid"><div class="kc-ring"><div class="kc-face"></div></div><div class="kc-st" aria-live="polite"></div><button class="btn acc kc-re" hidden>${tx('Qayta ulanish','Подключиться снова')}</button></div><div class="kc-cap"></div><div class="kc-bar"><button class="kc-b kc-m" aria-label="${tx('Mikrofon','Микрофон')}">${IC.mic}</button><button class="kc-b kc-x" aria-label="${tx('Tugatish','Завершить')}">${IC.hang}</button></div>`;
 document.body.appendChild(el);document.body.classList.add('kc-on');APE.pause();
 const ac=new (window.AudioContext||window.webkitAudioContext)();const C=KC={el,ac,src:new Set(),log:[],st:'',turn:1,t0:0,old:[]};C.an=ac.createAnalyser();C.an.fftSize=256;C.an.connect(ac.destination);ac.resume&&ac.resume().catch(()=>{});
 el.querySelector('.kc-x').onclick=()=>kEnd();el.querySelector('.kc-re').onclick=()=>{const l=C.log;kEnd(1);kCall().then(()=>{if(KC){KC.log=l.concat(KC.log);kCap()}})};
 el.querySelector('.kc-m').onclick=()=>{C.mute=!C.mute;const b=el.querySelector('.kc-m');b.classList.toggle('off',!!C.mute);b.innerHTML=C.mute?IC.micoff:IC.mic;if(C.st==='listen'||C.st==='mute')kSt(C.mute?'mute':'listen')};
 kSt('conn');kCap();const bf=new Uint8Array(C.an.frequencyBinCount);
 const loop=()=>{if(KC!==C)return;const mo=el.querySelector('.kmo');let v=0;if(C.st==='talk'){C.an.getByteTimeDomainData(bf);for(const x of bf)v=Math.max(v,Math.abs(x-128)/128);if(mo)mo.setAttribute('ry',(2+v*13).toFixed(1))}else v=(C.lv||0)*1.5;C.sm=(C.sm||0)*.7+Math.min(1,v)*.3;el.style.setProperty('--lv',C.sm.toFixed(3));
  if(C.t0){const s=Math.floor((Date.now()-C.t0)/1000);el.querySelector('.kc-tm').textContent=fmtT(s);if(s>=C.max){kEnd();toast(tx("5 daqiqalik suhbat tugadi. Yana qo'ng'iroq qilishingiz mumkin.","5 минут разговора закончились. Можно позвонить снова."));return}}requestAnimationFrame(loop)};loop();
 try{await kMic(C)}catch(e){if(KC===C)kSt('err',tx("Mikrofonga ruxsat bering: Telegram yoki brauzer sozlamalarida mikrofonni yoqing.","Разрешите доступ к микрофону в настройках Telegram или браузера."));return}
 for(let n=0;n<3&&KC===C&&!C.ready;n++){try{await kConn(C,n)}catch(e){if(KC!==C)return;if(e.fin||e.message==='joy'||n===2){kSt('err',e.fin?e.message:e.message==='joy'?tx("Ovozli suhbat bu joydan ishlamayapti. Yozma savol bering.","Голосовой разговор отсюда недоступен. Напишите вопрос."):tx("Ulanib bo'lmadi. Internetni tekshirib, qayta urining.","Не удалось соединиться. Проверьте интернет."));return}}}
 if(KC!==C||!C.ready)return;C.t0=Date.now();C.turn=0;C.ws.send(JSON.stringify({realtimeInput:{text:LANG==='ru'?'Поздоровайся одним коротким предложением и спроси, о чём поговорим.':"Bitta qisqa gap bilan salomlash va nima haqida gaplashamiz deb so'ra."}}))}
function kEnd(quiet){const C=KC;if(!C)return;KC=null;try{C.src.forEach(s=>{try{s.stop()}catch(e){}})}catch(e){}try{C.ws&&C.ws.close()}catch(e){}try{C.ms&&C.ms.getTracks().forEach(t=>t.stop())}catch(e){}try{C.nd&&C.nd.disconnect()}catch(e){}try{C.ac.close()}catch(e){}
 C.el.remove();document.body.classList.remove('kc-on');if(!quiet){C.log.forEach(l=>{const t=l.t.trim();if(t)aiAdd(l.r,t)});if(tab==='ai'){render();aiScroll()}}}
acts.kcall=()=>kCall();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&KC&&KC.ready)kEnd()});
{const _a=vAI;vAI=function(){let h=_a();const vip=isVip();
 const card=`<button class="kcard" data-act="kcall"><span class="kcf">${KONUS('happy')}</span><span class="kct"><b>${tx('Konus usta bilan gaplashing','Поговорите с Конусом-мастером')}</b><small>${tx("Ovozda, istalgan mavzuda","Голосом, на любую тему")}</small></span><span class="kcg">${vip?IC.mic:'VIP'}</span></button>`;
 return h.replace('<h1>AI yordamchi</h1>',`<h1>${tx('Konus usta','Конус-мастер')}</h1>`).replace(/<p class="mut" style="margin:6px 0 0">[^<]*<\/p>/,`<p class="mut" style="margin:6px 0 0">${tx("AI yordamchingiz: gaplashadi, savolga javob beradi, bo'lim va testlarni ochadi.","Ваш AI-помощник: поговорит, ответит, откроет разделы и тесты.")}</p>`)
  .replace(/<b>(Salom! Men PRAVA\.GO AI yordamchisiman|Привет! Я AI-помощник PRAVA\.GO)<\/b>/,`<b>${tx('Salom, men Konus ustaman!','Привет, я Конус-мастер!')}</b>`)
  .replace('<div class="aiempty"><span>'+IC.ai+'</span>','<div class="aiempty"><span class="kcf" style="background:none">'+KONUS('happy')+'</span>')
  .replace(/(<div class="aitools">|<div class="aich")/,card+'$1')}}
{const _t=vToday;vToday=function(){const h=_t();const b=`<button class="kcard kch" data-act="kcall"><span class="kcf">${KONUS('happy')}</span><span class="kct"><b>${tx('Konus usta','Конус-мастер')}</b><small>${tx("AI yordamchi bilan ovozda gaplashing","Поговорите голосом с AI-помощником")}</small></span><span class="kcg">${isVip()?IC.mic:'VIP'}</span></button>`;
 const i=h.indexOf('<button class="card ex2"');return i>0?h.slice(0,i)+b+h.slice(i):h}}

/* v94: 3D avtodrom (VIP) — drive.js faqat ochilganda yuklanadi */
{let ld=null;const nn=(document.querySelector('script[src^="app.js"]')||{src:''}).src.split('v=')[1]||'1';
const get=()=>window.PDRIVE?Promise.resolve():ld||(ld=new Promise((ok,no)=>{const s=document.createElement('script');s.src='drive-'+nn+'.js';s.onload=ok;s.onerror=()=>{ld=null;s.remove();no()};document.head.appendChild(s)}));
acts.drive=()=>{if(!isVip())return vipLock(tx('3D avtodrom','3D автодром'),tx("Amaliy imtihonni telefonda haydab mashq qiling: 12 ta mashq, estakada, boks, ilon izi, parkovka va jarima ballari.","Практический экзамен на телефоне: 12 упражнений, эстакада, бокс, змейка, парковка и штрафные баллы."));
 try{APE.pause()}catch(e){}toast(tx('Avtodrom yuklanmoqda…','Автодром загружается…'));get().then(()=>PDRIVE.open({api:TGAPI,ru:tx(0,1)===1,onClose:()=>render()})).catch(()=>toast(tx("Yuklanmadi. Internetni tekshiring.","Не загрузилось. Проверьте интернет.")))};
const CAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:34px;height:34px"><path d="M3 16v-3.5l2.2-1L7.5 7h8l3 4.3 2.5 1.2V16h-2M9 16h6M3 16h2"/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/><path d="M6 11.5h12M12 7v4.5"/></svg>';
const _t=vToday;vToday=function(){const h=_t();const b=`<button class="kcard kch" data-act="drive"><span class="kcf" style="display:grid;place-items:center;color:#ffb547">${CAR}</span><span class="kct"><b>${tx('3D avtodrom','3D автодром')}</b><small>${tx("Amaliy imtihonni o'zingiz haydab mashq qiling",'Сами проедьте практический экзамен')}</small></span><span class="kcg">${isVip()?'▶':'VIP'}</span></button>`;return h.includes('<button class="kcard kch"')?h.replace('<button class="kcard kch"',b+'<button class="kcard kch"'):b+h}}

/* v68: saytda Telegram orqali kirish / ro'yxatdan o'tish (bot bir martalik kodni tasdiqlaydi) */
let WL=null,WLT=null;
function wlDone(j){clearInterval(WLT);WL=null;
 ans={};marks=new Set();streak={n:0,last:''};days=[];best=null;daily=null;bil={};st.set('pts',0);st.set('usage',{});
 prof={name:j.name||'',phone:j.phone||null,tok:j.token,goal:20,time:'09:00',sms:false,vib:true,pro:false};
 PLAN=['vip','max'].includes(j.plan)?j.plan:'free';saveLocal();syncReady=false;tab='today';render();pullProg().then(()=>render())}
acts.wl=async()=>{if(WL&&WL.st==='load')return;WL={st:'load'};render();
 try{const r=await fetch(TGAPI+'/api/weblogin/new',{method:'POST'});const j=await r.json().catch(()=>({}));if(!r.ok||!j.nonce)throw j;
  WL={st:'wait',n:j.nonce,t0:Date.now()};render();
  try{window.open(BOT+'?start=web_'+j.nonce,'_blank','noopener')}catch(e){}
  clearInterval(WLT);WLT=setInterval(async()=>{if(!WL||WL.st!=='wait'){clearInterval(WLT);return}
   if(Date.now()-WL.t0>600000){clearInterval(WLT);WL={st:'err',msg:tx("Vaqt tugadi. Qaytadan bosing.","Время вышло. Нажмите ещё раз.")};render();return}
   try{const q=await fetch(TGAPI+'/api/weblogin/poll?n='+WL.n);const k=await q.json().catch(()=>({}));
    if(q.ok&&k.token)return wlDone(k);
    if(q.status===410){clearInterval(WLT);WL={st:'err',msg:k.message||tx("Kod eskirdi. Qaytadan bosing.","Код устарел. Нажмите ещё раз.")};render()}}catch(e){}},2000)
 }catch(e){WL={st:'err',msg:(e&&e.message)||tx("Server bilan bog'lanib bo'lmadi. Internetni tekshiring.","Не удалось связаться с сервером. Проверьте интернет.")};render()}};
acts.wlx=()=>{clearInterval(WLT);WL=null;render()};
let WLOK=false;if(!INTG&&TGAPI)fetch(TGAPI+'/api/weblogin/poll?n=AAAAAAAAAAAAAAAA').then(r=>{if(r.status!==404){WLOK=true;if(!(prof&&prof.tok))render()}}).catch(()=>{});
{const _vl=vLogin;vLogin=function(){const h=_vl();if(!WLOK&&!WL)return h;
 const tgb=WL&&WL.st==='wait'?`<div class="wlw"><div class="wlsp"></div><b>${tx("Telegram'da tasdiqlang","Подтвердите в Telegram")}</b>
  <p>${tx("Botda «✅ Ha, men kiryapman» tugmasini bosing — sayt o'zi ochiladi.","В боте нажмите «✅ Да, это я» — сайт откроется сам.")}</p>
  <a class="abtn" href="${BOT}?start=web_${WL.n}" target="_blank" rel="noopener"><span>${tx("Telegram'ni ochish","Открыть Telegram")}</span>${ICR.arr}</a>
  <button type="button" class="lnk" data-act="wlx">${tx("Bekor qilish","Отмена")}</button></div>`
 :`<button type="button" class="abtn wltg ${WL&&WL.st==='load'?'busy':''}" data-act="wl">${WL&&WL.st==='load'?'':`<span>✈️ ${tx("Telegram orqali kirish","Войти через Telegram")}</span>${ICR.arr}`}</button>
  <p class="wlsub">${tx("Birinchi marta bo'lsa ham shu tugma — ro'yxatdan o'tish 10 soniya.","Если вы впервые — эта же кнопка, регистрация за 10 секунд.")}</p>
  ${WL&&WL.st==='err'?`<div class="ferr">${ICR.err}${esc(WL.msg)}</div>`:''}<div class="wlor"><span>${tx("yoki ism va raqam bilan","или по имени и номеру")}</span></div>`;
 return h.replace('<p>'+tx('Ismingiz va telefon raqamingizni kiriting','Введите имя и номер телефона')+'</p>','<p>'+tx("Botdagi barcha imkoniyatlar endi saytda ham","Все возможности бота теперь и на сайте")+'</p>'+tgb)}}

/* v67: pullik bo'limlar uchun shaxsiy, ta'sirli qulf oynalari */
function vLockR(kind,arg){const s=cvStats(),pp=passP(),W=wrongIds();
 const blur=ids=>ids.slice(0,3).map(id=>QI[id]).filter(Boolean).map(q=>`<div class="lkq"><span>✗</span><p>${esc(q.q.length>90?q.q.slice(0,90)+'…':q.q)}</p></div>`).join('');
 let ic='🔒',h='',lead='',body='',pts=[];
 if(kind==='wrong'){ic='❌';h=W.length?tx(`${W.length} ta xatoyingiz kutib turibdi`,`${W.length} ваших ошибок ждут`):tx('Xatolar ustida ishlash','Работа над ошибками');
  lead=W.length?tx(`Imtihonda aynan shu savollar qayta tushishi mumkin. 20 savoldan <b>3 tasida adashsangiz — yiqilasiz</b>. Ularni hozir yopmasangiz, imtihonda ham shu yerda qoqilasiz.`,`На экзамене могут попасться именно эти вопросы. Ошибётесь в <b>3 из 20 — экзамен провален</b>. Не закроете их сейчас — споткнётесь на экзамене.`)
   :tx('Har bir xato avtomatik saqlanadi va shu yerda qayta yechiladi — imtihongacha bitta ham ochiq xato qolmaydi.','Каждая ошибка сохраняется и прорешивается здесь — к экзамену не останется ни одной.');
  body=W.length?`<div class="lkqs">${blur(W.slice().reverse())}<div class="lkqo">🔒 ${tx('PRO bilan ochiladi','Откроется с PRO')}</div></div>`:'';
  pts=[tx('Har bir xato savol to\'g\'ri javobi bilan','Каждая ошибка с правильным ответом'),tx('Takror yechib, xatoni «yopasiz»','Прорешиваете повторно и «закрываете» ошибку'),tx('Imtihongacha 0 ta ochiq xato','К экзамену — 0 открытых ошибок')]}
 else if(kind==='smart'){ic='🧠';h=tx('Aqlli mashq — eslab qolish tizimi','Умная тренировка — система запоминания');
  lead=tx(`Bepul tarifda savollar tasodifiy chiqadi va <b>unutganlaringiz qaytib kelmaydi</b>. Aqlli mashq siz adashgan va unutayotgan savollarni aynan kerakli vaqtda qaytaradi — shu sabab tez yodlanadi.`,`На бесплатном тарифе вопросы идут случайно, и <b>забытые не возвращаются</b>. Умная тренировка возвращает ошибки и забываемые вопросы ровно тогда, когда нужно — так запоминается быстрее.`);
  pts=[tx(`${W.length} ta xato + ${s.rest} ta yangi savol navbatda`,`В очереди ${W.length} ошибок + ${s.rest} новых вопросов`),tx('Har kuni 20 ta eng kerakli savol','Каждый день 20 самых нужных вопросов'),tx('Unutish boshlanganda — takrorlash','Повтор — как только начинаете забывать')]}
 else if(kind==='real'){ic='⏱';h=tx('Haqiqiy imtihon simulyatori','Симулятор настоящего экзамена');
  lead=tx(`Xuddi YHQ imtihonidagidek: <b>20 savol, 25 daqiqa, 3-xatoda imtihon tugaydi</b>, javob ko'rsatilmaydi. Ko'pchilik bilmagani uchun emas, <b>hayajondan</b> yiqiladi — buni oldindan uyda mashq qilgan odam imtihonda xotirjam bo'ladi.`,`Как на экзамене: <b>20 вопросов, 25 минут, на 3-й ошибке экзамен заканчивается</b>, ответы не показываются. Чаще проваливаются не от незнания, а <b>от волнения</b> — кто тренировался дома, на экзамене спокоен.`);
  pts=[tx('Haqiqiy imtihon tartibi va vaqti','Настоящий порядок и время'),tx('Natija: o\'tdingiz / yiqildingiz','Итог: сдал / не сдал'),tx('Cheksiz urinish','Безлимитные попытки')]}
 else if(kind==='bilet'){ic='🎫';h=tx(`${(arg||0)+1}-bilet yopiq`,`Билет ${(arg||0)+1} закрыт`);
  lead=tx(`Bepul tarifda ${FREE_BILETS} ta bilet ochiq. Imtihonda esa <b>${BILETS.length} ta biletning istalgani</b> tushishi mumkin — qolgan ${BILETS.length-FREE_BILETS} tasini ko'rmagan holda kirish — tavakkal.`,`Бесплатно открыто ${FREE_BILETS} билета. А на экзамене может попасться <b>любой из ${BILETS.length}</b> — идти, не видев остальные ${BILETS.length-FREE_BILETS}, — риск.`);
  pts=[tx(`Barcha ${BILETS.length} ta bilet`,`Все ${BILETS.length} билетов`),tx('Har bir bilet bo\'yicha natija','Результат по каждому билету'),tx('Imtihon rejimida yechish','Решение в режиме экзамена')]}
 const risk=pp!=null?`<div class="cvf cvp"><span>🎲</span><p>${passLine(pp)}</p></div>`:'';
 return `<div class="grab"></div><div class="lkh"><div class="lkbig">${ic}</div><h2>${h}</h2><p>${lead}</p></div>${body}${risk}
 <div class="lkpts">${pts.map(x=>`<span>✓ ${x}</span>`).join('')}</div>
 <div class="cvq">${tx("PRO — kuniga ~830 so'm. Qayta imtihonga ketadigan pul, vaqt va asab bundan ancha qimmat.","PRO — ~830 сум в день. Деньги, время и нервы на пересдачу стоят намного дороже.")}</div>${plansHTML()}
 <button class="btn ghost full" style="margin-top:10px" data-act="close">${tx('Keyinroq','Позже')}</button>`}
/* qulflangan plitkalarda PRO belgisi */
{const _t=tileQ;tileQ=function(m,ic,t,sub,c,v=''){let h=_t(m,ic,t,sub,c,v);if(isPro()||!['smart','wrong','real','srs'].includes(m))return h;
 return h.replace('class="tile"','class="tile lkt"').replace('</button>','<i class="lkb">🔒 PRO</i></button>')}}

/* v66: kuchliroq, lekin halol undash — imtihondan o'tish ehtimoli (20 savol, ≤2 xato), bepul qoldiq, xatodan keyin eslatma */
const passP=()=>{const ids=Object.keys(ans).filter(k=>QI[k]);if(ids.length<10)return null;const p=ids.filter(k=>ans[k]===1).length/ids.length;
 const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};let t=0;for(let e=0;e<=2;e++)t+=C(20,e)*Math.pow(1-p,e)*Math.pow(p,20-e);return Math.round(t*100)};
const passLine=pp=>pp<50?tx(`Agar imtihon bugun bo'lsa, o'tish ehtimolingiz <b>~${pp}%</b>. Imtihonda 20 savoldan atigi 2 ta xatoga ruxsat bor.`,`Если бы экзамен был сегодня, шанс сдать — <b>~${pp}%</b>. На экзамене из 20 вопросов можно ошибиться только 2 раза.`)
 :pp<85?tx(`Agar imtihon bugun bo'lsa, o'tish ehtimolingiz <b>~${pp}%</b> — har 10 urinishdan ~${Math.round((100-pp)/10)} tasi yiqiladi. 2 tadan ortiq xato — qayta imtihon.`,`Если бы экзамен был сегодня, шанс сдать — <b>~${pp}%</b>: из 10 попыток ~${Math.round((100-pp)/10)} проваливаются. Больше 2 ошибок — пересдача.`)
 :tx(`O'tish ehtimolingiz <b>~${pp}%</b> — yaxshi! Lekin hali 1235 savolning hammasini ko'rmagansiz, imtihonda notanish savol tushsa, xato qilish oson.`,`Шанс сдать — <b>~${pp}%</b>, хорошо! Но вы видели ещё не все 1235 вопросов, а незнакомый вопрос на экзамене — лёгкая ошибка.`);
{const _f=cvFacts;cvFacts=function(s){const pp=passP();return (pp!=null?`<div class="cvf cvp"><span>🎲</span><p>${passLine(pp)}</p></div>`:'')+_f(s)}}
{const _q=vQuiz;vQuiz=function(){let h=_q();if(isPro()||!quiz||quiz.done)return h;
 const r=remain().q;const chip=`<div class="cvchip ${r<=5?'lo':''}">${tx(`Bugun bepul: ${r} ta savol qoldi`,`Сегодня бесплатно: осталось ${r}`)}</div>`;
 h=h.replace('<div class="qbody',chip+'<div class="qbody');
 const rv=quiz.v!=null&&quiz.v<quiz.i,ix=rv?quiz.v:quiz.i,it=quiz.items[ix],pk=rv?quiz.picks[ix]:quiz.picked,q=it&&QI[it.id];
 if(q&&pk!=null&&it.opts[pk]!==q.o[0]&&!quiz._cvw){quiz._cvw=ix}
 if(quiz._cvw===ix){const k=h.indexOf('<div class="next');if(k>0)h=h.slice(0,k)+`<button class="card cvw" data-act="nudge"><b>${tx('Bu xato saqlandi','Эта ошибка сохранена')}</b><small>${tx(`Imtihonda shunga o'xshash savol tushsa, yana adashish mumkin. PRO'da barcha xatolaringizni alohida qayta yechib, yopib qo'yasiz.`,`Если на экзамене попадётся похожий вопрос, можно ошибиться снова. В PRO вы отдельно прорешаете все ошибки и закроете их.`)}</small><span>PRO →</span></button>`+h.slice(k)}
 return h}}
{const _r=vResult;vResult=function(){let h=_r();if(isPro())return h;const pp=passP();const s=cvStats();
 const box=`<div class="card cvr"><h3>${tx('Imtihonga qanchalik tayyorsiz?','Насколько вы готовы к экзамену?')}</h3>${pp!=null?`<div class="cvbig">~${pp}%</div><p>${passLine(pp)}</p>`:''}<p class="mut">${tx(`${s.tot} ta savoldan ${s.seen} tasini ko'rdingiz.`,`Вы видели ${s.seen} из ${s.tot} вопросов.`)}${s.wr?tx(` ${s.wr} ta xato hali yopilmagan.`,` ${s.wr} ошибок ещё не закрыто.`):''}</p><button class="btn acc full" data-act="nudge">${tx('PRO bilan tayyorlanishni tezlashtirish','Ускорить подготовку с PRO')}</button></div>`;
 const k=h.lastIndexOf('</div>');return k>0?h.slice(0,k)+box+h.slice(k):h+box}}

{const _rn=render;let shown=false;render=function(){_rn();
 if(shown||isPro()||tab!=='today'||sheet||quiz)return;shown=true;
 const v=cvVisit();if(v<2||st.get('nudge_d','')===today())return;
 if(!Object.keys(ans).length)return;
 st.set('nudge_d',today());setTimeout(()=>{if(!sheet&&!quiz&&tab==='today'&&!isPro())openSheet(vNudge)},2500)}}

{const _st=start;start=function(mode,arg){if(!isPro()){
 if(mode==='bilet'&&+arg>=FREE_BILETS)return openSheet(()=>vLockR('bilet',+arg));
 if(mode==='smart'||mode==='srs')return openSheet(()=>vLockR('smart'));
 if(mode==='wrong')return openSheet(()=>vLockR('wrong'))}
 return _st(mode,arg)}}
const lockCard=(t,x)=>`<button class="card" data-act="pro" style="display:flex;gap:14px;align-items:center;width:100%;text-align:left;padding:16px"><span style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--grad);color:#0B132B;flex:none">${IC.star||'★'}</span><span style="flex:1"><b style="display:block">${t} 🔒</b><small class="mut">${x}</small></span></button>`;
{const _r=vReady;vReady=function(){return isPro()?_r():lockCard('Imtihonga tayyorlik tahlili','Tayyorlik foizi, zaif mavzular va kunlik reja — PRO tarifida')}}
{const _r=readyCard;readyCard=function(){return isPro()?_r():lockCard('Tayyorlik tahlili','Imtihonga necha foiz tayyorligingiz — PRO tarifida')}}
/* ===== v59: rus tili ===== */
const RUI={"# / # dars tugatildi · har darsdan keyin # ta savol":"# / # уроков пройдено · после каждого урока # вопроса","# / # savol":"# / # вопросов","# / # savol bugun":"# / # вопросов сегодня","# / # savol yechilgan · aniqlik #%":"# / # вопросов решено · точность #%","# / # ta medal olindi":"# / # медалей получено","# / # yechildi":"# / # решено","# / # yechildi · #% to'g'ri":"# / # решено · #% верно","# daqiqa o'qish · Pro":"# мин чтения · Pro","# daqiqa o'qish · bepul":"# мин чтения · бесплатно","# km/soat":"# км/ч","# kun":"# дн.","# kun ketma-ket":"# дн. подряд","# kun uzluksiz o'qing":"Занимайтесь # дн. без перерыва","# m dan kam":"менее # м","# m dan yaqin":"ближе # м","# m gacha":"до # м","# mavzu":"# тем","# qoldi":"осталось #","# savol":"# вопросов","# savol · # daqiqa · # tagacha xato":"# вопросов · # мин · до # ошибок","# ta":"#","# ta belgi":"# знаков","# ta belgi savolini to'g'ri yeching":"Решите верно # вопросов по знакам","# ta bilet":"# билетов","# ta bilet · # tasi topshirildi":"# билетов · сдано #","# ta biletni topshiring":"Сдайте # билетов","# ta bugun":"# сегодня","# ta javob · #-bilet":"# ответов · билет #","# ta javob · #-bilet · ✓ yechilgan":"# ответов · билет # · ✓ решён","# ta savol":"# вопросов","# ta savol imtihonda tushadigan mavzular bo'yicha # bo'limga ajratilgan. «Imtihon savollari» bo'limida ketma-ket yechasiz.":"# вопросов разделены на # разделов по темам экзамена. В разделе «Экзаменационные вопросы» решаете по порядку.","# ta savol · # mavzu":"# вопросов · # тем","# ta savolga javob bering":"Ответьте на # вопросов","# ta savolni qayta ko'rish kerak":"Нужно повторить # вопросов","# ta to'g'ri javob":"# верных ответов","# ta xato savol bor":"Есть # вопросов с ошибкой","# ta/kun":"# в день","#-#-# gacha faol":"активен до #-#-#","#-biletni boshlash":"Начать билет #","#-dars · # daqiqa":"Урок # · # мин","#-o'rin":"#-е место","#-yilni haydovchilik guvohnomasi bilan kutib oling — har kuni oz-ozdan tayyorlaning.":"Встретьте # год с водительскими правами — готовьтесь понемногу каждый день.","#.# gacha · # kun qoldi":"до #.# · осталось # дн.","#/# dars · ketma-ket · bepul":"#/# уроков · по порядку · бесплатно","#/# talik":"по #/#","+# kun":"+# дн.","+# kun PRO":"+# дн. PRO","/ # kun":"/ # дн.","AI chorraha tahlili — ovozli izoh":"AI-разбор перекрёстков — голосовое пояснение","AI ovoz bilan":"с голосом AI","AI ovozli izoh":"Голосовое AI-пояснение","AI rasm tahlili: belgini suratga oling":"AI-анализ фото: сфотографируйте знак","AI shaxsiy ustoz (chat, ovozli savol)":"Личный AI-учитель (чат, голосовые вопросы)","AI ustoz va ovozli izoh":"AI-учитель и голосовые пояснения","AI ustoz, video darslar, bellashuv, reyting, qoidalar va yana # ta":"AI-учитель, видеоуроки, дуэль, рейтинг, правила и ещё #","AI yordamchi":"AI-помощник","Aholi punktida":"В населённом пункте","Aholi punktidan tashqarida":"Вне населённого пункта","Aholi punktidan tashqarida, yengil avtomobil":"Вне населённого пункта, легковой автомобиль","Amaliy haydashni o'rganish uchun avtomaktab yoki instruktor toping.":"Найдите автошколу или инструктора для практического вождения.","Amaliy imtihon: mashqlar ro'yxati va ketma-ketligi":"Практический экзамен: список и порядок упражнений","Andijon":"Андижан","Aniq baho uchun kamida # ta savol yeching.":"Для точной оценки решите минимум # вопросов.","Aniq nishon":"Точно в цель","Aqlli mashq":"Умная тренировка","Asosiy yo'l ikkinchi darajali yo'l bilan kesishgan chorraha":"Перекрёсток главной и второстепенной дороги","Avto instruktorlar":"Автоинструкторы","Avtomagistralda qanday tezlik ruxsat etilgan?":"Какая скорость разрешена на автомагистрали?","Avtomaktab litsenziyasi va o'quv dasturini so'rang.":"Спросите лицензию и учебную программу автошколы.","Axborot ishora belgilari":"Информационно-указательные знаки","Axborot-ishora belgilar":"Информационно-указательные знаки","Barcha # ta bilet":"Все # билетов","Barcha # ta video dars":"Все # видеоуроков","Barcha bo'limlar":"Все разделы","Barcha turkumlar — haqiqiy belgilar bilan":"Все категории — с настоящими знаками","Batafsil qoidalar — «Qoidalar» bo'limida va":"Подробные правила — в разделе «Правила» и","Bekat belgisidan":"От знака остановки","Belgi izohi":"Описание знака","Belgi skaneri":"Сканер знаков","Belgilar":"Знаки","Belgilar testi":"Тест по знакам","Belgilar ustasi":"Мастер знаков","Belgilash":"Отметить","Bellashuv nima?":"Что такое дуэль?","Bepul":"Бесплатно","Bepul tarifda har kuni cheklangan miqdorda savol yechasiz. PRO (# # so'm/# kun) va VIP (# # so'm/# kun) — cheklovsiz savollar, haqiqiy imtihon rejimi va imtihon rejasi.":"На бесплатном тарифе — ограниченное число вопросов в день. PRO (# # сум/# дн.) и VIP (# # сум/# дн.) — без ограничений, режим настоящего экзамена и план подготовки.","Bepul va PRO farqi nimada?":"Чем отличается бесплатный тариф от PRO?","Bepul: kuniga # ta savol va # ta belgi. Hozirgi tarif:":"Бесплатно: # вопросов и # знаков в день. Текущий тариф:","Bildirishnomalar":"Уведомления","Biletlar":"Билеты","Biletlar qanday ishlaydi?":"Как работают билеты?","Bilish foydali":"Полезно знать","Birinchi bilet":"Первый билет","Birinchi darsni sinov sifatida o'tib ko'ring.":"Пройдите первое занятие как пробное.","Birinchi qadam":"Первый шаг","Birinchi savolni yeching":"Решите первый вопрос","Birinchi tibbiy yordam · #-bilet, #-savol":"Первая помощь · билет #, вопрос #","Biz bilan bog'lanish":"Связаться с нами","Bizga Telegram orqali yozing — tekshirib tuzatamiz.":"Напишите нам в Telegram — проверим и исправим.","Bo'limlar":"Разделы","Bolalar guruhini tashish":"Перевозка групп детей","Bonus kun":"Бонусный день","Bosh ekranga qo'shish":"Добавить на главный экран","Bosh sahifa":"Главная","Boshlash":"Начать","Boshqa foydalanuvchi bilan #×# jang: bir xil savollarga kim tezroq va to'g'riroq javob bersa, o'sha yutadi. Do'stingizni havola orqali chaqirishingiz mumkin.":"Дуэль #×# с другим пользователем: побеждает тот, кто быстрее и точнее ответит на одинаковые вопросы. Друга можно пригласить по ссылке.","Boshqarishni o'rgatishda transport vositasi":"Учебное транспортное средство","Bot har kuni eslatadi. # daqiqada yechasiz, yechilgan savol qayta tushmaydi.":"Бот напоминает каждый день. Решаете за # минут, решённые вопросы не повторяются.","Botda":"В боте","Bugun":"Сегодня","Bugun # ta savol kutmoqda":"Сегодня вас ждут # вопросов","Bugun yana bir qadam":"Сегодня ещё один шаг","Buxoro":"Бухара","Chalg'ituvchi":"С подвохом","Cheksiz":"Безлимит","Cheksiz saqlangan savollar":"Безлимитное избранное","Cheksiz testlar — # ta imtihon savoli":"Безлимитные тесты — # вопросов","Cheksiz «Haqiqiy imtihon» simulyatori":"Безлимитный симулятор «Настоящий экзамен»","Chiqish":"Выйти","Chiroqlar":"Фары","Chorraha izohi":"Пояснение перекрёстка","Chorraha tahlili":"Разбор перекрёстка","Chorrahada, kesishuvchi qatnov qismi chetidan":"На перекрёстке, от края пересекаемой проезжей части","Chorrahalar":"Перекрёстки","Chorrahalardan o'tish · #-bilet, #-savol":"Проезд перекрёстков · билет #, вопрос #","Darslar":"Уроки","Darsliklar":"Учебники","Davom etish — #-savoldan":"Продолжить — с вопроса #","Davom etish →":"Продолжить →","Do'st taklif":"Пригласить друга","Do'stingiz botga shu havola orqali birinchi marta kiradi.":"Друг впервые заходит в бота по этой ссылке.","Do'stingiz havolangiz orqali kirib PRO yoki VIP sotib olsa — sizga":"Если друг зайдёт по вашей ссылке и купит PRO или VIP — вам","Do'stlarga yuborish":"Отправить друзьям","Do'stlarni taklif":"Пригласить друзей","Do'stlarni taklif qiling":"Пригласите друзей","Egiluvchan shatak uzunligi":"Длина гибкой сцепки","Eng to'liq":"Самый полный","Eslatma":"Напоминание","Eslatma vaqti":"Время напоминания","Eslatmani yoqish":"Включить напоминание","Faol tarif: VIP":"Активный тариф: VIP","Farg'ona":"Фергана","Favqulodda raqamlar":"Экстренные номера","Gavjum ko'chalarda (belgi bilan)":"На оживлённых улицах (со знаком)","Ha. Javoblaringiz Telegram hisobingizga bog'lanib serverda saqlanadi — boshqa qurilmada ham davom etasiz.":"Да. Ответы привязаны к вашему Telegram и хранятся на сервере — можно продолжить на другом устройстве.","Haftalik AI hisobot":"Еженедельный AI-отчёт","Hali bilet yechilmagan. Bosh sahifadagi biletlardan boshlang.":"Билеты ещё не решались. Начните с билетов на главной.","Hali saqlangan savol yo'q":"Избранных вопросов пока нет","Hamma biletlar":"Все билеты","Haqiqiy imtihon":"Настоящий экзамен","Haqiqiy imtihon: javob ko'rsatilmaydi, #-xatoda imtihon tugaydi.":"Настоящий экзамен: ответы не показываются, на #-й ошибке экзамен заканчивается.","Har bir bilet — # savol, # daqiqa, # tagacha xato mumkin.":"Каждый билет — # вопросов, # минут, допускается до # ошибок.","Har bir bilet — # savol, # daqiqa. # tagacha xato qilsangiz bilet topshirilgan hisoblanadi. Jami # ta bilet bor.":"Каждый билет — # вопросов, # минут. При ошибках не больше # билет считается сданным. Всего # билетов.","Har dushanba haftalik AI hisobot":"Еженедельный AI-отчёт по понедельникам","Har kuni":"Каждый день","Har kuni # ta yangi savol":"Каждый день # новых вопросов","Havolangizni do'stlaringizga yuboring.":"Отправьте ссылку друзьям.","Haydovchi majburiyatlari · #-bilet, #-savol":"Обязанности водителя · билет #, вопрос #","Haydovchi, piyoda va yo'lovchilarning vazifalari":"Обязанности водителей, пешеходов и пассажиров","Hech narsa topilmadi":"Ничего не найдено","Hisoblash uchun kamida # ta savol yeching.":"Для расчёта решите минимум # вопросов.","Ho'l yo'lda":"На мокрой дороге","Hovlilarda":"Во дворах","Hozirgi tarif: VIP":"Текущий тариф: VIP","ID nusxalandi":"ID скопирован","Ichki ishlar (politsiya)":"Полиция","Ilovada":"В приложении","Ilovani o'rnatish":"Установить приложение","Imkoniyatlar":"Возможности","Imtihon":"Экзамен","Imtihon #/#":"Экзамен #/#","Imtihon kuni":"День экзамена","Imtihon kuni # daqiqa oldin, hujjatlarning asl nusxasi bilan boring.":"В день экзамена приходите за # минут, с оригиналами документов.","Imtihon markazlari":"Экзаменационные центры","Imtihon sanasi":"Дата экзамена","Imtihon sanasi bo'yicha o'qish taqvimi":"Учебный календарь по дате экзамена","Imtihon sanasini belgilang":"Укажите дату экзамена","Imtihon savollari":"Экзаменационные вопросы","Imtihon savollari qayerdan olingan?":"Откуда взяты экзаменационные вопросы?","Imtihon savollarining yarmini yeching":"Решите половину экзаменационных вопросов","Imtihonda #/#":"На экзамене #/#","Imtihonda eng ko'p so'raladigan raqamlar — bir joyda.":"Самые частые цифры на экзамене — в одном месте.","Imtihondan o'tish ehtimoli":"Вероятность сдачи экзамена","Imtihonga Yagona imtihon markazi orqali onlayn yoki markazning o'zida yoziladi.":"На экзамен записываются онлайн через Единый экзаменационный центр или в самом центре.","Imtihonga qanday yoziladi?":"Как записаться на экзамен?","Imtihonga tayyorlik":"Готовность к экзамену","Imtihonga tayyorlik tahlili":"Анализ готовности к экзамену","Imtihongacha kunlik reja":"Ежедневный план до экзамена","Imtihonlardan o'tgach beriladigan sertifikat haydovchilik guvohnomasini rasmiylashtirish uchun # yil davomida asos bo'ladi.":"Сертификат, выдаваемый после экзаменов, действует # год для оформления водительского удостоверения.","Imtihonni birinchi urinishda topshiring":"Сдайте экзамен с первой попытки","Instruktor tanlashda":"При выборе инструктора","Instruktorlar":"Инструкторы","Instruktormisiz?":"Вы инструктор?","Izohsiz · #-xatoda tugaydi":"Без подсказок · заканчивается на #-й ошибке","Jami testlar":"Всего тестов","Javob, qoida va bilet":"Ответ, правило и билет","Javoblar ko'rinadi":"Ответы видны","Jizzax":"Джизак","Kamera orqali aniqlash":"Распознавание через камеру","Kamida # javobda #% aniqlik":"Точность #% минимум в # ответах","Katta testlar va «Chalg'ituvchi savollar»":"Большие тесты и «Вопросы с подвохом»","Kesishmada quvib o'tish, qayrilish, orqaga yurish":"Обгон, разворот, движение задним ходом на переезде","Ketma-ket o'qish":"Учёба подряд","Keyingi savol →":"Следующий вопрос →","Kim birinchi yuradi?":"Кто едет первым?","Ko'p beriladigan savollar.":"Частые вопросы.","Kunlik maqsad":"Цель на день","Kunlik reja shunga qarab hisoblanadi":"По ней рассчитывается план на день","Kunlik savollar":"Ежедневные вопросы","Kunlik topshiriq":"Задание на день","Majburiy jihozlar":"Обязательное оснащение","Maktab va bog'chalar yaqinida (# m)":"Возле школ и детсадов (# м)","Manevr va yo'nalish · #-bilet, #-savol":"Маневрирование · билет #, вопрос #","Masalan: «Asosiy yo'lda chorrahada kim birinchi o'tadi?» yoki «Quvib o'tish qayerda taqiqlanadi?»":"Например: «Кто первым проезжает перекрёсток на главной дороге?» или «Где запрещён обгон?»","Mashg'ulot soati narxi va mashina holatini oldindan kelishing.":"Заранее договоритесь о цене часа и состоянии машины.","Mashq":"Тренировка","Mashq imtihoni":"Пробный экзамен","Matnini ko'rish":"Показать текст","Mavzu":"Тема","Mavzular":"Темы","Muallif:":"Автор:","Muzlatish bor":"Есть заморозка","Namangan":"Наманган","Natijalar arxivi":"Архив результатов","Natijalarim saqlanadimi?":"Сохраняются ли мои результаты?","Navbatni svetofor belgilaydigan chorraha":"Перекрёсток, регулируемый светофором","Navbatni tartibga soluvchi belgilaydigan chorraha":"Перекрёсток, регулируемый регулировщиком","Navoiy":"Навои","Nomi yoki raqami: #, to'xtash…":"Название или номер: #, остановка…","Noto'g'ri. To'g'ri javob: F#":"Неверно. Правильный ответ: F#","Nusxa olish":"Копировать","O'tish ehtimoli":"Вероятность сдачи","O'tkazib yuborish":"Пропустить","O'zlashtirish":"Усвоение","O'zlashtirish #%":"Усвоение #%","Ogohlantirish ishoralari va yoritish · #-bilet, #-savol":"Сигналы и освещение · билет #, вопрос #","Ogohlantiruvchi belgilar":"Предупреждающие знаки","Oldingi mashinagacha masofa (quruq yo'l)":"Дистанция до впереди идущего (сухая дорога)","Orqaga":"Назад","Ovoz bilan so'rash":"Спросить голосом","Ovozli izoh — kim birinchi o'tadi":"Голосовое пояснение — кто проезжает первым","PRAVA.GO · # savol · versiya #":"PRAVA.GO · # вопросов · версия #","PRO'dagi hamma narsa":"Всё, что есть в PRO","Piyodalar o'tish joyidan oldin":"Перед пешеходным переходом","Piyodalar va yo'lovchilar · #-bilet, #-savol":"Пешеходы и пассажиры · билет #, вопрос #","Prava.Go o'quvchilariga o'zingizni tanishtiring — ro'yxatga qo'shilish uchun bizga yozing.":"Представьтесь ученикам Prava.Go — напишите нам, чтобы попасть в список.","Profil":"Профиль","Progressni qaytadan boshlash":"Сбросить прогресс","Promo kod (masalan, YANGIYIL#)":"Промокод (например, YANGIYIL#)","Protektor qoldig'i (yengil avtomobil)":"Остаток протектора (легковой)","Qanday ishlaydi?":"Как это работает?","Qashqadaryo":"Кашкадарья","Qattiq shatak uzunligi":"Длина жёсткой сцепки","Qisqa, aniq va imtihonga yo'naltirilgan darslar.":"Короткие, понятные уроки для экзамена.","Qo'llanmani qayta ko'rish":"Посмотреть инструкцию снова","Qo'llash":"Применить","Qo'shimcha axborot belgilari":"Знаки дополнительной информации","Qoida":"Правило","Qoidalar":"Правила","Qoldi":"Осталось","Qoraqalpog'iston":"Каракалпакстан","Qorong'i":"Тёмная","Qorong'ida va tunnelda yaqin chiroq yoqiladi":"В темноте и в тоннеле включается ближний свет","Quvib o'tish · #-bilet, #-savol":"Обгон · билет #, вопрос #","Raqamli savollar":"Вопросы с цифрами","Reyting":"Рейтинг","Ro'yxatga qo'shilish":"Попасть в список","Salom! Men PRAVA.GO AI o'qituvchisiman":"Привет! Я AI-учитель PRAVA.GO","Samarqand":"Самарканд","Sanani belgilang — ilova kuniga nechta savol yechish kerakligini hisoblaydi, bot har kuni qolgan kunlarni eslatadi.":"Укажите дату — приложение рассчитает, сколько вопросов решать в день, а бот будет напоминать об оставшихся днях.","Saqlangan savollar":"Избранные вопросы","Saqlanganlar":"Избранное","Saqlash":"Сохранить","Sariq chiroq miltillasa nima qilish kerak?":"Что делать при мигающем жёлтом?","Savol-javob":"Вопрос-ответ","Savolda xato topdim, nima qilaman?":"Нашёл ошибку в вопросе, что делать?","Savolingiz bormi? Yozing":"Есть вопрос? Напишите","Savolingizni yozing…":"Напишите вопрос…","Savollar":"Вопросы","Savollar katalogi":"Каталог вопросов","Savollar tartib bilan, # tadan beriladi. Yechganingiz saqlanadi — keyingi safar qolgan joyingizdan davom etasiz.":"Вопросы идут по порядку, по #. Прогресс сохраняется — в следующий раз продолжите с того же места.","Seriya":"Серия","Seriya nishonlari":"Значки серий","Sertifikat guvohnomani rasmiylashtirish uchun # yil amal qiladi.":"Сертификат действует # год для оформления удостоверения.","Sertifikat qancha amal qiladi?":"Сколько действует сертификат?","Servis belgilari":"Знаки сервиса","Shablon testlar tahlili":"Разбор шаблонных тестов","Shatakka olish va texnik holat":"Буксировка и техническое состояние","Shatakka olish: mavzu bo'yicha testlar":"Буксировка: тесты по теме","Shatakka olishda":"При буксировке","Shaxsiy reja":"Личный план","Shaxsiy reja va xatolar mashg'uloti (AI)":"Личный план и работа над ошибками (AI)","Shpargalkalar":"Шпаргалки","Shu mavzu bo'yicha test":"Тест по этой теме","Sinov xabarini yuborish":"Отправить тестовое сообщение","Sirdaryo":"Сырдарья","Sizning natijalaringiz":"Ваши результаты","Sizning o'rningiz":"Ваше место","Sizning tarifingiz":"Ваш тариф","Sotib olgan":"Купили","Surxondaryo":"Сурхандарья","Svetofor va tartibga soluvchi · #-bilet, #-savol":"Светофор и регулировщик · билет #, вопрос #","Svetofor: qizil — to'xtash, sariq — tayyorlanish, yashil — harakat":"Светофор: красный — стоп, жёлтый — внимание, зелёный — движение","Tahlil":"Анализ","Taklif qilingan":"Приглашено","Takrorlash":"Повторение","Takrorlash vaqti":"Пора повторить","Taqiqlovchi belgilar":"Запрещающие знаки","Tarif":"Тариф","Tariflarni solishtirish":"Сравнение тарифов","Tarifni ilovadagi «PRO / VIP» tugmasi orqali tanlaysiz, to'lov Telegram bot orqali amalga oshiriladi. Tarif to'lov tasdiqlangach yoqiladi.":"Тариф выбирается кнопкой «PRO / VIP», оплата — через Telegram-бота. Тариф включается после подтверждения оплаты.","Tayyorlik tahlili":"Анализ готовности","Tebranish":"Вибрация","Telegram bot":"Telegram-бот","Telegramda ulashish":"Поделиться в Telegram","Temir yo'l kesishmalari orqali harakatlanish":"Движение через железнодорожные переезды","Temir yo'l kesishmalari · #-bilet, #-savol":"Железнодорожные переезды · билет #, вопрос #","Temir yo'l kesishmasi":"Железнодорожный переезд","Temir yo'l kesishmasi, tunnel":"Ж/д переезд, тоннель","Temir yo'l kesishmasidan":"От ж/д переезда","Teng ahamiyatli yo'llar chorrahasi — #-qism":"Перекрёсток равнозначных дорог — часть #","Teng chorrahada kim birinchi o'tadi?":"Кто первым проезжает равнозначный перекрёсток?","Tez yordam":"Скорая помощь","Tezlik # baravar oshsa, tormoz yo'li":"Если скорость вырастет в # раза, тормозной путь","Tezlik chegaralari":"Ограничения скорости","Tezlik rejimi · #-bilet, #-savol":"Скоростной режим · билет #, вопрос #","Til":"Язык","Tirkama va yuk tashish · #-bilet, #-savol":"Прицепы и перевозка грузов · билет #, вопрос #","Tirkamali TV va mototsikl":"ТС с прицепом и мотоцикл","Tishli (shipli) shinali transport vositasi":"ТС с шипованными шинами","To'g'ri javoblar":"Верные ответы","To'g'ri javoblar soni bo'yicha · # ishtirokchi":"По числу верных ответов · # участников","To'lov qanday qilinadi?":"Как оплатить?","To'lovlar karta orqali qabul qilinadi. Chekni":"Оплата принимается на карту. Чек","To'lovlar tarixi":"История платежей","To'siq bo'lmasa, birinchi relsgacha":"Без шлагбаума — до первого рельса","To'siq oldida to'xtash":"Остановка перед шлагбаумом","To'xtash taqiqlangan masofalar":"Расстояния, где остановка запрещена","To'xtash va to'xtab turish · #-bilet, #-savol":"Остановка и стоянка · билет #, вопрос #","Tormoz va masofa":"Торможение и дистанция","Toshkent shahri":"г. Ташкент","Toshkent viloyati":"Ташкентская область","Transport nosozliklari · #-bilet, #-savol":"Неисправности ТС · билет #, вопрос #","Transport vositalarining taniqlik belgilari":"Опознавательные знаки транспортных средств","Tugmani bossangiz, admin (@Shox_jaxon#) bilan yozishma ochiladi: karta raqamini olasiz, chekni yuborasiz — admin tarifni ochadi. Muddat tugagach tarif avtomatik bepulga qaytadi.":"По кнопке откроется чат с админом (@Shox_jaxon#): получите номер карты, отправите чек — админ откроет тариф. После окончания срока тариф автоматически станет бесплатным.","Tunnelda":"В тоннеле","U birinchi marta PRO/VIP sotib olganda, sizga avtomatik +# kun PRO qo'shiladi va bot xabar beradi.":"Когда он впервые купит PRO/VIP, вам автоматически добавится +# дн. PRO, и бот сообщит об этом.","Ulashish":"Поделиться","Umumiy":"Общее","Umumiy texnik reglament":"Общий технический регламент","Uzoq chiroqni yaqinga almashtirish":"Переключение дальнего света на ближний","VIP faol":"VIP активен","VIP tarif":"Тариф VIP","VIP'ga kiritilgan":"Входит в VIP","Velosiped va aravalarning harakatlanishi":"Движение велосипедов и повозок","Video darslar":"Видеоуроки","Video kurs":"Видеокурс","Viloyatingizni tanlang — xaritada yaqin markazlar ochiladi.":"Выберите регион — на карте откроются ближайшие центры.","Xaritada ko'rish":"Показать на карте","Xaritada qidirish":"Искать на карте","Xato":"Ошибка","Xatolar":"Ошибки","Xatolar qaytariladi":"Ошибки повторяются","Xatolar tahlili":"Разбор ошибок","Xatolar tarixi va aqlli takrorlash":"История ошибок и умное повторение","Xatolar ustida ishlang":"Поработайте над ошибками","Xatolarim":"Мои ошибки","Xorazm":"Хорезм","YHQ bo'yicha savol bering, belgi yoki chorraha rasmini yuboring.":"Задайте вопрос по ПДД, отправьте фото знака или перекрёстка.","YHQ imtihonida tushadigan # ta savol — # mavzu bo'yicha.":"# вопросов экзамена по ПДД — по # темам.","YHQ rasmiy matnida (lex.uz)":"В официальном тексте ПДД (lex.uz)","YHQ video darslari":"Видеоуроки по ПДД","Yagona imtihon markaziga onlayn yoki markazning o'zida ariza topshiriladi. Istalgan viloyatdagi markazni tanlash mumkin. Batafsil — «Imtihon markazlari» bo'limida.":"Заявление подаётся онлайн в Единый экзаменационный центр или в самом центре. Можно выбрать центр в любом регионе. Подробнее — в разделе «Экзаменационные центры».","Yana ko'rsatish (#)":"Показать ещё (#)","Yangi yilga # kun qoldi!":"До Нового года # дн.!","Yangi: # ta yo'l belgisi":"Новое: # дорожных знаков","Yangi: #/# talik test":"Новое: тест по #/#","Yaqin avtomaktablar":"Ближайшие автошколы","Yashash joyingizga bog'lanmaysiz — istalgan viloyatdagi markazda topshirish mumkin.":"Привязки к месту жительства нет — сдавать можно в центре любого региона.","Yo'l belgilari · #-bilet, #-savol":"Дорожные знаки · билет #, вопрос #","Yo'l chiziqlari (razmetka) · #-bilet, #-savol":"Дорожная разметка · билет #, вопрос #","Yong'in xizmati":"Пожарная служба","Yopish":"Закрыть","Yordam":"Помощь","Yuborish":"Отправить","Yutuqlar":"Достижения","Zaif mavzularingiz":"Ваши слабые темы","Zaif mavzularni aniqlash uchun har mavzudan kamida # ta savol yeching.":"Чтобы найти слабые темы, решите минимум # вопросов по каждой теме.","aniqlik":"точность","aptechka, o't o'chirgich, avariya belgisi, nimcha":"аптечка, огнетушитель, знак аварийной остановки, жилет","da bot sizga yangi savollar haqida yozadi.":"бот напишет вам о новых вопросах.","eng yaxshi imtihon":"лучший экзамен","ga yuborasiz, admin tekshirib tarifni ochadi. Har bir to'lov bo'yicha savol bo'lsa, ID raqamingiz bilan yozing.":"отправляете админу, он проверит и откроет тариф. По вопросам оплаты пишите с вашим ID.","kamida # m":"не менее # м","kamida # mm":"не менее # мм","kamida # soniya":"не менее # секунд","kunlik seriya":"серия дней","qarshidagi TVgacha # m":"до встречного ТС # м","so'm":"сум","sovg'a.":"в подарок.","ta":"","taqiqlangan":"запрещено","tayyor":"готов","to'g'ri yechilgan":"решено верно","topshirildi":"сдан","topshirilgan bilet":"сданных билетов","xato savol":"вопросов с ошибкой","yaqin chiroq":"ближний свет","yechilmagan":"не решён","yiqildi":"не сдан","yiqilgan bilet":"несданных билетов","~# baravar uzayadi":"увеличится ~в # раза","«Avtopoyezd» belgisi":"Знак «Автопоезд»","«Kar haydovchi» belgisi":"Знак «Глухой водитель»","«Katta o'lchamli yuk» belgisi":"Знак «Крупногабаритный груз»","«Tezlik cheklangan» belgisi":"Знак «Ограничение скорости»","«Turish taqiqlangan» belgisi hududida":"В зоне знака «Стоянка запрещена»","«Xavfli yuk» belgisi":"Знак «Опасный груз»","⎋ Chiqish":"⎋ Выйти","▶ Test":"▶ Тест","✍️ @Shox_jaxon# ga yozish":"✍️ Написать @Shox_jaxon#","✓ Faol · uzaytirish":"✓ Активен · продлить","✓ Olindi":"✓ Получено","🎓 Men imtihondan o'tdim!":"🎓 Я сдал экзамен!","🎯 Yangi mavzu:":"🎯 Новая тема:","👑 Imtihondan o'tish ehtimoli":"👑 Вероятность сдачи экзамена","👑 VIP belgisi va ustuvor yordam":"👑 Значок VIP и приоритетная поддержка","📅 Imtihon sanasini belgilang":"📅 Укажите дату экзамена","📖 Savollar va javoblar katalogi":"📖 Каталог вопросов и ответов","📱 Telegramga eslatma":"📱 Напоминание в Telegram","🔒 Oldingi darsni tugating":"🔒 Сначала завершите предыдущий урок","Ro'yxatdan o'ting,":"Регистрация,","osongina.":"это просто.","Ma'lumot":"Данные","Tayyor":"Готово","Hisob yaratish":"Создать аккаунт","Bir daqiqa ham ketmaydi — natijalaringiz saqlanadi":"Займёт меньше минуты — результаты сохранятся","Ismingiz":"Ваше имя","Telefon raqami":"Номер телефона","Viloyatingiz":"Ваш регион","Joylashuvni avtomatik aniqlash":"Определить местоположение автоматически","Ma'lumotlarim xizmat uchun saqlanishiga roziman":"Согласен на хранение моих данных для работы сервиса","Ro'yxatdan o'tish":"Зарегистрироваться","Qayta urinish":"Повторить","Joylashuv faqat viloyatni aniqlash uchun, taxminan (≈# km) saqlanadi.":"Местоположение нужно только для определения региона и хранится приблизительно (≈# км).","Aniqlanmoqda…":"Определяем…","Yuklanmoqda…":"Загрузка…","Hisobingiz tayyor — boshlaymiz":"Аккаунт готов — начинаем","Bugungi mashg'ulot tayyorlanmoqda…":"Готовим сегодняшнее занятие…","Kirish,":"Вход,","bir zumda.":"мгновенно.","Kirish":"Войти","Xush kelibsiz":"Добро пожаловать","Telegram botdagi ismingiz va ulangan raqamingizni kiriting":"Введите имя из Telegram-бота и привязанный номер","Ism":"Имя","Ovozli izoh":"Голосовое пояснение","Keyingi →":"Далее →","Natija":"Результат","Yana urinish":"Ещё раз","Bosh sahifaga":"На главную","Oldingi":"Назад","Keyingi":"Далее","Tugatish":"Завершить","Imtihonni tugatish":"Завершить экзамен","Javob":"Ответ","To'g'ri javob":"Верный ответ","Noto'g'ri":"Неверно","To'g'ri":"Верно","Barchasi":"Все","Tilni tanlang":"Выберите язык","O'zbekcha (lotin)":"Узбекский (латиница)","Ўзбекча (кирилл)":"Узбекский (кириллица)","Русский":"Русский","# ta to'g'ri · # ta xato · # ta yechilmadi":"# верно · # ошибок · # не решено","# ta to'g'ri · # ta xato":"# верно · # ошибок","# ta xato — imtihon #-savolda tugadi":"# ошибки — экзамен завершён на вопросе #","Bu bo'limda hozircha savol yo'q":"В этом разделе пока нет вопросов","Davom etish":"Продолжить","Hali mashq kerak — kuniga # savoldan.":"Нужно ещё потренироваться — по # вопросов в день.","Qaytadan":"Заново","Sarflangan vaqt: #:#":"Затрачено времени: #:#","Servis belgilar":"Знаки сервиса","Xatolar ustida ishlash":"Работа над ошибками","Xatolarni qayta yechish (#)":"Перерешать ошибки (#)","Yana biroz mashq":"Ещё немного практики","← Oldingi":"← Назад","🎯 Zaif mavzu:":"🎯 Слабая тема:","Imtihondan o'tdingiz!":"Экзамен сдан!","Imtihondan o'tolmadingiz":"Экзамен не сдан","Yechilmadi":"Не решено","Imtihonga tayyorlik tahlili 🔒":"Анализ готовности к экзамену 🔒","Tayyorlik foizi, zaif mavzular va kunlik reja — PRO tarifida":"Процент готовности, слабые темы и план на день — в тарифе PRO","Tayyorlik tahlili 🔒":"Анализ готовности 🔒","Imtihonga necha foiz tayyorligingiz — PRO tarifida":"Насколько вы готовы к экзамену — в тарифе PRO","Biletlar — PRO tarifida":"Билеты — в тарифе PRO","Aqlli takrorlash":"Умное повторение","Ilovadagi «PRO olish» tugmasini bosasiz — admin bilan yozishma ochiladi. Karta raqamiga to'lab, chekni yuborasiz, admin tarifni darhol ochadi.":"Нажмите в приложении «Купить PRO» — откроется чат с админом. Оплатите на карту, отправьте чек, и админ сразу откроет тариф.","Qo'shimcha axborot belgilar":"Знаки дополнительной информации","Muddat tugagach tarif avtomatik bepulga qaytadi.":"По окончании срока тариф автоматически вернётся к бесплатному.","1235 savol · 62 bilet · haqiqiy imtihon — # # so'm / # kun":"1235 вопросов · 62 билета · настоящий экзамен — # # сум / # дн.","# savol · # bilet · haqiqiy imtihon — # # so'm / # kun":"# вопросов · # билета · настоящий экзамен — # # сум / # дн.","Bepul: kuniga # ta savol va # ta belgi.":"Бесплатно: # вопросов и # знаков в день.","PRO bilan cheklovsiz":"PRO без ограничений","PRO olish":"Купить PRO","VIP olish":"Купить VIP","Olish":"Купить","bekor qilish":"отменить","Salom! Men PRAVA.GO AI yordamchisiman":"Привет! Я AI-помощник PRAVA.GO","Qanday topiladi — ovozli maslahat":"Как найти ответ — голосовая подсказка","3D avtodrom: amaliy imtihonni haydab mashq qilish":"3D автодром: практика вождения","Hamma savolga ovozli maslahat":"Голосовая подсказка к каждому вопросу","3D avtodrom":"3D автодром"};
let RUD=window.RU||null;
function ruLoad(){if(RUD||ruLoad.p)return;ruLoad.p=1;const sc=document.createElement('script');sc.src=TGAPI+'/w/ru.js?d='+today();sc.onload=()=>{RUD=window.RU||{};render()};sc.onerror=()=>{ruLoad.p=0};document.head.appendChild(sc)}
const RUP=[[/^(Xayrli (?:tong|kun|kech)), (.+)$/,m=>({'Xayrli tong':'Доброе утро','Xayrli kun':'Добрый день','Xayrli kech':'Добрый вечер'}[m[1]]+', '+m[2])],
 [/^Xush kelibsiz, (.+)!$/,m=>'Добро пожаловать, '+m[1]+'!'],[/^✓ To'g'ri javob: (.+)$/,m=>'✓ Правильный ответ: '+trS(m[1])],[/^✗ Sizning javobingiz: (.+)$/,m=>'✗ Ваш ответ: '+trS(m[1])],[/^To'g'ri javob: (.+)$/,m=>'Правильный ответ: '+trS(m[1])],[/^(.+) — aniqlandi$/,m=>trS(m[1])+' — определено']];
function trS(t){if(!t)return t;const r=(RUD&&RUD[t])||RUI[t];if(r!=null)return r;
 const nums=[];const n=t.replace(/\d+([.,]\d+)?/g,x=>{nums.push(x);return '#'});
 if(nums.length){const r2=RUI[n]||(RUD&&RUD[n]);if(r2!=null){let i=0;return r2.replace(/#/g,()=>nums[i++]??'')}}
 for(const [re,f] of RUP){const m=t.match(re);if(m)return f(m)}
 return t}
window.__trT=t=>LANG==='ru'?trS(String(t)):t;
function toRu(el){if(LANG!=='ru'||!el)return;document.documentElement.lang='ru';ruLoad();
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||(p.closest&&p.closest('[data-nocyr],svg')))return NodeFilter.FILTER_REJECT;return /[a-z]/i.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}});
 const L=[];while(w.nextNode())L.push(w.currentNode);
 for(const n of L){const v=n.nodeValue,t=v.trim().replace(/\s+/g,' ');if(!t)continue;const r=trS(t);if(r!==t){const a=v.match(/^\s*/)[0],b=v.match(/\s*$/)[0];n.nodeValue=a+r+b}}
 el.querySelectorAll('[placeholder],[aria-label],[title]').forEach(x=>{for(const at of ['placeholder','aria-label','title']){const v=x.getAttribute(at);if(v&&/[a-z]/i.test(v)){const r=trS(v.trim());if(r!==v.trim())x.setAttribute(at,r)}}})}
function vLang(){const o=[['lat',"O'zbekcha (lotin)",'🇺🇿'],['cyr','Ўзбекча (кирилл)','🇺🇿'],['ru','Русский','🇷🇺']];
 return `<div class="grab"></div><h2 data-nocyr>${LANG==='ru'?'Выберите язык':LANG==='cyr'?'Тилни танланг':'Tilni tanlang'}</h2><div class="list" style="margin-top:14px" data-nocyr>${o.map(x=>`<button class="row" data-act="setlang" data-v="${x[0]}" style="${LANG===x[0]?'border-color:var(--sky)!important':''}"><span style="font-size:22px">${x[2]}</span><span class="tx"><b>${x[1]}</b></span>${LANG===x[0]?'<span style="color:var(--sky)">✓</span>':''}</button>`).join('')}</div>`}
acts.lang=()=>openSheet(vLang);
acts.setlang=v=>{if(!['lat','cyr','ru'].includes(v))return;const was=LANG;LANG=v;st.set('lang',v);csSet('lang',v);sheet=null;root.innerHTML='';render();toast(v==='cyr'?'Кирилл ёзуви':v==='ru'?'Русский язык':'Lotin yozuvi')};
{const _r3=render;render=function(){_r3();if(LANG==='ru')toRu(root);else if(LANG==='cyr'&&root.querySelector('.auth,.welc'))toCyr(root)}}
if(LANG==='ru'){ruLoad()}
if(CS){try{CS.getItems(['guide','reg','lang'],(e,v)=>{if(e||!v)return;let ch=false;
 if(v.guide&&!st.get('guide',0)){st.set('guide',1);gd=0;ch=true}
 if(v.reg&&!RGS){RGS={region:'',name:''};st.set('reg',RGS);ch=true}
 if(v.lang&&['lat','cyr','ru'].includes(v.lang)&&!localStorage.getItem('pp2_lang')){LANG=v.lang;st.set('lang',v.lang);ch=true;if(LANG==='ru')ruLoad()}
 if(ch){root.innerHTML='';render()}})}catch(e){}}
if(RGS)csSet('reg',1);if(st.get('guide',0))csSet('guide',1);
try{if(INTG){TGW.setHeaderColor&&TGW.setHeaderColor('#0B132B');TGW.setBackgroundColor&&TGW.setBackgroundColor('#0B132B')}}catch(e){}
render();


}

/* rasmni kattalashtirish */
document.addEventListener('click',e=>{
 const im=e.target.closest('.pic img');const ov=document.getElementById('zoomov');
 if(ov){ov.remove();return}
 if(!im)return;
 const d=document.createElement('div');d.id='zoomov';d.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.92);display:grid;place-items:center;padding:10px';
 const b=document.createElement('img');b.src=/pythonanywhere/.test(im.src)?im.src:im.src.replace(/\.webp$/,'.jpg');b.alt=im.alt;b.style.cssText='max-width:100%;max-height:100%;border-radius:10px';
 d.appendChild(b);document.body.appendChild(d);
});
