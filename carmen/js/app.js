/* SetuBro AI Music 2.0 — © Setu. Instrumental music with your own fal.ai key. */
(function(){
'use strict';
const N=window.SetuNative||null;
const DEMO=!!(N&&N.demo&&N.demo());const DEMO_N=DEMO&&N.demoTracks?N.demoTracks():2;const vers=v=>DEMO?Math.max(1,Math.min(v,DEMO_N)):v;// demo copy: no internet, sample tracks, no key
const CUST=!DEMO&&!!(N&&N.customer&&N.customer());// customer app: sign in, credits, no key on the phone
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=s=>(S.lang==='bn'&&window.BN&&BN[s])||s;
const fmt=sec=>{sec=Math.max(0,Math.round(sec||0));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')};
const now=()=>Date.now();
const uid=()=>Math.random().toString(36).slice(2,10)+now().toString(36).slice(-4);

/* ---------- state ---------- */
const KEY='setubro_ai_music_v2';
const DEF={prompt:'',style:'Cinematic',mood:'Epic',bpm:92,note:'D',scale:'Minor',time:'4/4',dur:120,quality:'Best',versions:2,fileType:'WAV',autoPlay:false,haptics:true,lang:'en',sort:'new',loop:false,firstDone:false};
let S=Object.assign({},DEF), D={tracks:[],recs:[],jobs:[],presets:[],history:[],spend:[]};
function load(){
  try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw);S=Object.assign({},DEF,o.S||{});D=Object.assign(D,o.D||{});return}}catch(e){}
  try{const old=JSON.parse(localStorage.getItem('setubro_ai_music_app_v1')||'null');if(old){
    (old.tracks||[]).forEach(o=>{if(!o||!o.file)return;D.tracks.push({id:o.id||uid(),title:o.title||'SetuBro Track',style:o.style||'Cinematic',mood:o.mood||'',bpm:o.bpm||0,key:o.key||'',time:o.time||'',dur:o.duration||0,file:o.file,name:o.fileName||'',fav:!!o.fav,prompt:o.prompt||'',created:o.created||now(),kind:'gen',ver:''})});
    if(old.prompt)S.prompt=old.prompt;if(old.bpm)S.bpm=old.bpm;S.autoPlay=!!old.autoPlay;if(old.haptics===false)S.haptics=false;
    S.firstDone=true;}}catch(e){}
  if(N&&N.hasKey()&&!DEMO)S.firstDone=true;
}
let saveT=0;function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify({S,D}))}catch(e){}},120)}
load();

/* ---------- constants ---------- */
const STYLES=['Cinematic','Lo-fi','Bangla Folk','Rock'],MOODS=['Calm','Epic','Emotional','Dark'];
const STAG={'Cinematic':'cinematic, orchestral, film score, wide strings','Lo-fi':'lo-fi hip hop, mellow keys, soft drums, vinyl warmth','Bangla Folk':'Bengali folk, bansuri flute, dotara, ektara, tabla','Rock':'rock, electric guitars, live drums, bass'};
const MTAG={'Calm':'calm, peaceful, gentle','Epic':'epic, powerful, building','Emotional':'emotional, heartfelt, tender','Dark':'dark, tense, brooding'};
const NOTES=['C','C#','D','E♭','E','F','F#','G','A♭','A','B♭','B'];
const NOTE_API={'E♭':'Eb','A♭':'Ab','B♭':'Bb'};
const SURPRISE={'Cinematic':['Slow cinematic build, warm strings, taiko hits, rain at night','Lone horn over soft strings, sunrise over mountains','Pulsing low strings, ticking clock, a chase through the city'],'Lo-fi':['Night market lo-fi, soft keys, street sounds','Rainy window, warm Rhodes, lazy drums','Late study session, mellow guitar, tape hiss'],'Bangla Folk':['Padma river dawn, bansuri flute, gentle dotara','Village fair evening, ektara and dhol, happy steps','Boatman song melody on flute, slow and wide'],'Rock':['Driving rock anthem, big guitars, stadium drums','Dark riff, heavy bass, slow build to a loud chorus','Highway at night, bright guitars, steady beat']};
const LENS=[[30,'30s'],[60,'1 min'],[120,'2 min'],[180,'3 min']];
const keyShort=()=>(S.note)+(S.scale==='Minor'?'m':'');
const keyApi=()=>(NOTE_API[S.note]||S.note)+' '+S.scale;
const costOf=(dur,ver,q)=>0.0003*dur*ver*(q==='Fast'?1:2);
const money=v=>'$'+(v<0.1?v.toFixed(3).replace(/0$/,''):v.toFixed(2));
let lastTick=0;function buzz(ms){if(!S.haptics)return;const n=performance.now();if(n-lastTick<30)return;lastTick=n;try{if(N&&N.tick&&(ms||8)<=8)N.tick();else if(navigator.vibrate)navigator.vibrate(ms||8)}catch(e){}}

/* ---------- icons ---------- */
const sv=(p,w,c,sw)=>`<svg width="${w||20}" height="${w||20}" viewBox="0 0 24 24" fill="none" stroke="${c||'#fff'}" stroke-width="${sw||2.2}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I={chev:'<path d="M9 5l7 7-7 7"/>',play:'<path d="M7 4l13 8-13 8z"/>',back:'<path d="M15 5l-7 7 7 7"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',down:'<path d="M6 9l6 6 6-6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',check:'<path d="M5 12l5 5L20 7"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',circle:'<circle cx="12" cy="12" r="8"/>',share:'<path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 000-7.8z"/>',loop:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/>',book:'<path d="M6 3h12v18l-6-4-6 4z"/>',spark:'<path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/>',alert:'<path d="M12 7v6M12 16.5h.01"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'};
const TABI={play:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>',create:'<path d="M9 18V7l9-2v4"/><circle cx="6.5" cy="18" r="2.5"/><path d="M19 13v6M16 16h6"/>',rec:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',lib:'<path d="M5 4v16M9 4v16M13 4v16M16 4l4 16"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'};
/* a knob like a real hardware knob: the body and its lighting stay still, only the pointer turns around the cap's centre */
const KN=(id,size,ang,style)=>`<div class="kn" style="width:${size}px;height:${size}px;${style||''}"><div class="knsh"></div><img src="img/knob_base.png" alt=""><i class="kp" id="${id}" style="transform:rotate(${(ang||0).toFixed(2)}deg)"></i></div>`;
const LOGO='<img class="logo" src="img/logo.png" alt="SetuBro PRO">';
const MARK='<div class="circ glass"><img src="img/mark.png" style="height:28px" alt=""></div>';
const circBtn=(act,inner,extra)=>`<button class="circ glass press" data-a="${act}" ${extra||''}>${inner}</button>`;

/* ---------- layout: scale to the phone, safe areas ---------- */
let Z=1;
function fit(){Z=Math.max(0.82,Math.min(1.1,window.innerWidth/390));document.documentElement.style.zoom=Z;applyInsets()}
let IT=28,IB=0,IK=0;
window.__insets=(top,bot,kb)=>{IT=top;IB=bot;IK=kb||0;applyInsets()};
function applyInsets(){const r=document.documentElement;r.style.setProperty('--st',Math.max(14,IT/Z)+'px');r.style.setProperty('--sb',Math.max(0,IB/Z)+'px');r.style.setProperty('--kb',Math.max(0,IK/Z)+'px');r.classList.toggle('kb',IK>80)}
if(N){try{const p=N.insets().split(',');IT=+p[0]||0;IB=+p[1]||0;IK=+p[2]||0}catch(e){}}
function refreshInsets(){if(!N)return;try{const p=N.insets().split(',');window.__insets(+p[0]||0,+p[1]||0,+p[2]||0)}catch(e){}}
window.addEventListener('resize',()=>{fit();refreshInsets()});

/* ---------- typing: keep the field in view above the keyboard, hide the bottom bar ---------- */
let kbT=0;
document.addEventListener('focusin',e=>{const el=e.target;if(!el.matches||!el.matches('textarea,input:not([type=range])'))return;clearTimeout(kbT);document.documentElement.classList.add('typing');
  const show=()=>{const card=el.closest('.card,.field,.bsh')||el;if(!el.closest('.bsh'))card.scrollIntoView({block:'center',behavior:'smooth'})};setTimeout(show,250);setTimeout(show,600)});
document.addEventListener('focusout',()=>{kbT=setTimeout(()=>document.documentElement.classList.remove('typing'),120)});
window.addEventListener('resize',()=>{const a=document.activeElement;if(a&&a.matches&&a.matches('textarea,input')&&!a.closest('.bsh')){const card=a.closest('.card,.field')||a;card.scrollIntoView({block:'center'})}});
/* ---------- toast ---------- */
let toastT;
function toast(msg,undo){const el=$('toast');el.innerHTML=`<span>${esc(msg)}</span>`+(undo?`<button data-a="undo">${t('Undo')}</button>`:'');el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),undo?5000:2600);undoFn=undo||null}
let undoFn=null;

/* ---------- covers ---------- */
function coverOf(tr,px){if(tr.kind==='rec')return Cover.url(tr.id,'rec','',px||186);return Cover.url(tr.seedArt||tr.id,tr.style,tr.mood,px||186)}
function cvKey(tr,px){return tr.kind==='rec'?[tr.id,'rec','',px]:[tr.seedArt||tr.id,tr.style,tr.mood,px]}
function cvAttr(tr,px){const k=cvKey(tr,px);const hit=Cover.peek(k[0],k[1],k[2],k[3]);return hit?`style="background-image:url('${hit}')"`:`data-cv="${esc(k.join('|'))}"`}
const thumb=(tr,badge)=>`<div class="th" ${cvAttr(tr,186)}>${badge?'<b>'+badge+'</b>':''}</div>`;
let cvRun=false;function fillCovers(){if(cvRun)return;cvRun=true;const stepF=()=>{const els=document.querySelectorAll('[data-cv]');if(!els.length){cvRun=false;return}const t0=performance.now();for(const el of els){const k=el.dataset.cv.split('|');el.style.backgroundImage=`url('${Cover.url(k[0],k[1],k[2],+k[3])}')`;el.removeAttribute('data-cv');if(performance.now()-t0>8)break}requestAnimationFrame(stepF)};requestAnimationFrame(stepF)}
new MutationObserver(()=>{if(document.querySelector('[data-cv]'))fillCovers()}).observe(document.body,{childList:true,subtree:true});
const knobThumb=()=>`<div class="th knobc spin" style="background:radial-gradient(circle at 50% 40%,#5a3a26,#1a1110)"><img src="img/knob.png" alt=""></div>`;

/* ---------- waveform ---------- */
function bars(pk,n){if(!pk||!pk.length){const a=[];let s=7;for(let i=0;i<n;i++){s=(s*16807)%2147483647;a.push(.15+.1*(s/2147483647))}return a}const a=[];for(let i=0;i<n;i++){a.push(pk[Math.floor(i*pk.length/n)])}return a}
function wave(id,pk,n,h,played){const b=bars(pk,n);return `<div class="wv" id="${id}" style="height:${h}px">${b.map((v,i)=>`<i class="${i/n<played?'p':''}" style="height:${Math.max(6,v*100)}%"></i>`).join('')}</div>`}
function paintWave(el,frac){if(!el)return;const k=el.children,n=k.length,cut=Math.floor(frac*n+1e-6);for(let i=0;i<n;i++){const p=i<cut;if(k[i].classList.contains('p')!==p)k[i].classList.toggle('p',p)}}
const peaksWait={};
function needPeaks(obj){if(obj.pk||!N||!obj.file||peaksWait[obj.file])return;peaksWait[obj.file]=obj;N.peaks(obj.file,96)}
function bindSeek(el,getDur,onSeek){if(!el)return;let on=false;const at=e=>{const r=el.getBoundingClientRect();const x=(e.touches?e.touches[0].clientX:e.clientX);return Math.max(0,Math.min(1,(x/Z-r.left/1)/(r.width)))};
  const pos=e=>{const r=el.getBoundingClientRect();const x=(e.touches?e.touches[0].clientX:e.clientX)/1;return Math.max(0,Math.min(1,(x-r.left*1)/(r.width*1)))};
  el.addEventListener('pointerdown',e=>{on=true;el.setPointerCapture(e.pointerId);const f=fracFromEvent(el,e);paintWave(el,f);onSeek(f,false)});
  el.addEventListener('pointermove',e=>{if(!on)return;const f=fracFromEvent(el,e);paintWave(el,f);onSeek(f,false)});
  el.addEventListener('pointerup',e=>{if(!on)return;on=false;onSeek(fracFromEvent(el,e),true)});}
function fracFromEvent(el,e){const r=el.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX/Z-r.left)/r.width))}

/* ---------- tabs and navigation ---------- */
let tab='create',stack=[];
const TK=Object.keys(TABI);
function renderTabs(){const el=$('tabs');if(!el.firstChild){el.innerHTML='<div class="ind glass"></div>'+TK.map(k=>`<button data-tab="${k}" aria-label="${k}"><svg viewBox="0 0 24 24">${TABI[k]}</svg></button>`).join('')}
  const bs=el.querySelectorAll('button');bs.forEach((b,i)=>{b.classList.toggle('on',TK[i]===tab);b.classList.toggle('live',TK[i]==='play'&&P.playing)});const on=bs[TK.indexOf(tab)];if(on)el.querySelector('.ind').style.transform=`translate3d(${on.offsetLeft}px,${on.offsetTop}px,0)`}
const scrollY={};let outT=0;function go(k){if(k===tab&&!stack.length)return;closeAllOverlays();scrollY[tab]=window.scrollY;
  const dir=Math.sign(TK.indexOf(k)-TK.indexOf(tab));const rs=document.documentElement.style;const rise=k==='play',fall=tab==='play';rs.setProperty('--dx',(rise||fall?0:dir*38)+'px');rs.setProperty('--dy',rise?'70px':'0px');rs.setProperty('--dy2',fall?'60px':'0px');
  const old=$('s-'+tab);document.querySelectorAll('.scr.out').forEach(s=>s.classList.remove('out'));if(old&&k!==tab){old.style.setProperty('--oy',(-window.scrollY)+'px');old.classList.add('out');clearTimeout(outT);outT=setTimeout(()=>old.classList.remove('out'),210)}
  tab=k;document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id==='s-'+k));$('dockCreate').style.display=k==='create'?'':'none';$('recPanel').style.display=k==='rec'?'':'none';renderTabs();render(k);window.scrollTo(0,scrollY[k]||0);buzz(6)}
function render(k){({create:rCreate,lib:rLib,set:rSet,play:rPlay,rec:rRec})[k]()}
function openOvl(id,html){const o=$(id);if(html!=null)o.innerHTML=html;o.scrollTop=0;requestAnimationFrame(()=>o.classList.add('on'));if(stack.indexOf(id)<0)stack.push(id);lock()}
function closeOvl(id){$(id).classList.remove('on');stack=stack.filter(x=>x!==id);if(id==='o-trim')stopPreview();lock()}
function closeAllOverlays(){stack.slice().forEach(closeOvl);closeSheet()}
window.__back=()=>{if(sheetOn){closeSheet();return true}if(stack.length){closeOvl(stack[stack.length-1]);return true}if(tab!=='create'){go('create');return true}return false};

function lock(){const r=document.documentElement;r.classList.toggle('lock',sheetOn||stack.length>0);r.classList.toggle('pushed',stack.length>0)}
document.querySelectorAll('.ovl').forEach(o=>{let x0=null,y0=0,dx=0,go2=false;o.addEventListener('touchstart',e=>{const t=e.touches[0];if(t.clientX>40*Z)return;x0=t.clientX;y0=t.clientY;dx=0;go2=false},{passive:true});
  o.addEventListener('touchmove',e=>{if(x0==null)return;const t=e.touches[0];dx=t.clientX-x0;if(!go2&&Math.abs(t.clientY-y0)>Math.abs(dx)){x0=null;return}go2=true;o.classList.add('drag');o.style.transform=`translate3d(${Math.max(0,dx/Z)}px,0,0)`},{passive:true});
  o.addEventListener('touchend',()=>{if(x0==null)return;o.classList.remove('drag');o.style.transform='';if(dx>110*Z)closeOvl(o.id);x0=null})});
/* ---------- sheet ---------- */
let sheetOn=false,sheetClose=null;
function openSheet(html,onClose){const s=$('sheet');s.innerHTML='<div class="grab"></div>'+html;s.scrollTop=0;$('dim').classList.add('on');requestAnimationFrame(()=>s.classList.add('on'));sheetOn=true;sheetClose=onClose||null;lock()}
function closeSheet(){if(!sheetOn)return;$('sheet').classList.remove('on');$('dim').classList.remove('on');sheetOn=false;lock();const f=sheetClose;sheetClose=null;if(f)f()}
(function sheetDrag(){const s=$('sheet');let y0=null,dy=0;s.addEventListener('touchstart',e=>{if(s.scrollTop>0)return;y0=e.touches[0].clientY;dy=0;s.style.transition='none'},{passive:true});s.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);s.style.transform=`translateY(${dy/Z}px)`},{passive:true});s.addEventListener('touchend',()=>{if(y0==null)return;s.style.transition='';s.style.transform='';if(dy>110)closeSheet();y0=null})})();

/* ======================= CREATE ======================= */
function bpmAngle(b){return b<=92?-135+135*(b-40)/52:135*(b-92)/108}
function angleBpm(a){return Math.round(a<=0?40+52*(a+135)/135:92+108*a/135)}
/* Style tags under the prompt, the Suno way: a tap writes the word into the description, a second tap takes it out. */
const TAGS=['cinematic','lo-fi','rock','bangla folk','calm','epic','emotional','dark','piano','strings','flute','tabla','guitar','synth','metal','jazz','hip hop','edm','classical','ambient','orchestral','sufi','happy','romantic','sad','uplifting','drums','bass','sitar','violin','dhol','saxophone'];
const TAG_STYLE={'cinematic':'Cinematic','lo-fi':'Lo-fi','bangla folk':'Bangla Folk','rock':'Rock'},TAG_MOOD={'calm':'Calm','epic':'Epic','emotional':'Emotional','dark':'Dark'};
let tagOff=0;
const tagLabel=g=>g==='edm'?'EDM':t(g.replace(/(^|\s|-)([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace('Lo-Fi','Lo-fi'));
const tagRe=g=>new RegExp('(^|[\\s,.;])'+g.replace(/[-]/g,'\\-')+'(?=$|[\\s,.;])','i');
const hasTag=(p,g)=>tagRe(g).test(p||'');
function tagOrder(){const n=TAGS.length,o=((tagOff%n)+n)%n;return TAGS.slice(o).concat(TAGS.slice(0,o))}
function tagPills(){const b=g=>`<button class="tg press ${hasTag(S.prompt,g)?'wpill':'glass'}" data-a="tag" data-v="${g}">${esc(tagLabel(g))}</button>`,o=tagOrder();return `<div class="tline">${o.filter((_,i)=>i%2===0).map(b).join('')}</div><div class="tline">${o.filter((_,i)=>i%2===1).map(b).join('')}</div>`}
function detectStyle(p){for(const g in TAG_STYLE)if(hasTag(p,g))return TAG_STYLE[g];return ''}
function detectMood(p){for(const g in TAG_MOOD)if(hasTag(p,g))return TAG_MOOD[g];return ''}
function toggleTag(g){let p=S.prompt||'';
  if(hasTag(p,g)){p=p.replace(new RegExp('(^|[\\s,.;]+)'+g.replace(/[-]/g,'\\-')+'(?=$|[\\s,.;])','i'),'').replace(/^[\s,;]+/,'').replace(/\s*,\s*,/g,',').replace(/[\s,;]+$/,'')}
  else p=p.trim()?p.replace(/[\s,;]+$/,'')+', '+g:g;
  S.prompt=p.slice(0,480);const st=detectStyle(S.prompt),md=detectMood(S.prompt);if(st)S.style=st;if(md)S.mood=md;save();
  const ta=$('cPrompt');if(ta){ta.value=S.prompt;autoGrow(ta)}paintTags()}
function paintTags(){const r=$('tagRow');if(!r)return;r.querySelectorAll('.tg').forEach(b=>{const on=hasTag(S.prompt,b.dataset.v);b.classList.toggle('wpill',on);b.classList.toggle('glass',!on)})}
const IC={lib:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 4v16M10 4v16M15 4l5 16"/></svg>',
 wand:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L15 9M13 7l4 4"/><path d="M18 3v3M16.5 4.5h3M20 9v2M19 10h2M9 3v2M8 4h2" stroke-width="1.8"/></svg>',
 shuffle:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0115-6.7L21 8M21 3v5h-5M21 12a9 9 0 01-15 6.7L3 16M3 21v-5h5"/></svg>',
 expand:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"><path d="M14 4h6v6M10 20H4v-6"/></svg>',
 check:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#151A21" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
const cb=(a,ic,white)=>`<button class="circ press ${white?'wpill':'glass'} cbt" data-a="${a}" style="width:40px;height:40px;${white?'color:#151A21':''}">${ic}</button>`;
/* What's new: shown once after the 2.0.5 update (new look, new name), and from Settings. */
const NEWVER='2.0.5';const CARMEN_LOGO='<img src="img/carmen.png" alt="carmen" style="height:34px;display:inline-block">';
function openWhatsNew(){const li=(h,x)=>`<div style="display:flex;gap:12px;margin-top:14px"><div style="width:8px;height:8px;border-radius:50%;background:#E3A577;margin-top:8px;flex:none"></div><div><div style="font:800 16.5px Inter">${t(h)}</div><div class="mu" style="font:600 14.5px/1.45 Inter;margin-top:2px">${t(x)}</div></div></div>`;
  openSheet(`<div style="text-align:center;margin-top:6px">${typeof CARMEN_LOGO!=='undefined'?CARMEN_LOGO:''}</div><div class="h2" style="text-align:center;margin-top:10px">${t('New look, new name')}</div>
  <div class="mu" style="font:600 15px/1.45 Inter;text-align:center;margin-top:6px">${t('SetuBro AI Music is now SetuBro Carmen.')}</div>
  ${li('A darker, calmer look','Deep dark colours, flatter buttons with a soft white glow.')}
  ${li('Create, the new way','Add lyrics, keep it instrumental, start from your audio or voice, and tap from 32 style tags.')}
  ${li('Everything you made is safe','Your tracks, recordings, presets and key are all still here.')}
  <button class="big press" data-a="wnOk" style="margin-top:24px">${t('Continue')}</button>`,()=>{S.seenVer=NEWVER;save()})}
function rCreate(){
  const el=$('s-create');
  el.innerHTML=`<div class="in">
  <div class="hdr" style="min-height:40px">${LOGO}<button class="circ glass press" data-a="presets" style="margin-left:auto;width:40px;height:40px" aria-label="${t('Presets')}">${sv(I.book,17)}</button><button class="pill glass press" data-a="quality" style="height:40px;padding:0 16px;font-size:14.5px">${t(S.quality)} ▾</button></div>
  <div class="h1 clogo" style="margin-top:22px" aria-label="SetuBro Carmen"><img src="img/carmen.png" alt="carmen" style="height:30px;display:block"></div>
  <div class="glass card" style="margin-top:14px;padding:18px 14px;display:flex;align-items:center;justify-content:space-between">
   <div style="display:flex;flex-direction:column;gap:10px">
    <button class="ro glass press" data-a="sound"><span>${t('KEY')}</span><b id="cKey">${esc(keyShort())}</b></button>
    <button class="ro glass press" data-a="sound"><span>${t('TIME')}</span><b>${S.time}</b></button></div>
   <div style="display:flex;flex-direction:column;align-items:center">
    <div class="knobw" id="bigKnob"><div class="ring"></div><svg class="arcsvg" viewBox="0 0 170 170"><circle id="bigArc" cx="85" cy="85" r="78.5" transform="rotate(135 85 85)"/></svg>${KN('bigKimg',150,bpmAngle(S.bpm),'position:absolute;left:10px;top:15px')}</div>
    <div style="margin-top:6px;display:flex;align-items:baseline;gap:6px"><b id="cBpm" style="font:800 30px 'Inter Display';letter-spacing:-1px">${S.bpm}</b><span style="font:700 12px Inter;letter-spacing:2px;color:rgba(232,236,242,.62)">BPM</span></div></div>
   <div style="display:flex;flex-direction:column;gap:10px">
    <button class="ro glass press" data-a="sound"><span>${t('LENGTH')}</span><b>${fmt(S.dur)}</b></button>
    <button class="ro glass press" data-a="tap" style="flex-direction:row;gap:0;font:800 14px Inter;letter-spacing:1px">${t('TAP')}</button></div>
  </div>
  <div class="glass addbar"><button class="press" data-a="addAudio"><span class="pl">+</span>${t('Audio')}</button><i></i><button class="press" data-a="addVoice"><span class="pl">+</span>${t('Voice')}</button></div>
  <div class="glass card scard ${S.instr!==false?'inst':''}">
   <button class="shd press" data-a="foldLyr">${sv(S.lyrOpen===false?I.chev:I.down,16)}<span>${t('Lyrics')}</span></button>
   ${S.lyrOpen===false?'':`<textarea class="prompt lyr" id="cLyr" rows="4" maxlength="3000" placeholder="${esc(t('Type in your lyrics'))}" ${S.instr!==false?'disabled':''}>${esc(S.lyrics||'')}</textarea>
   <div class="cbar">${cb('lyrLib',IC.lib)}${cb('lyrWand',IC.wand,1)}<button class="ipill press ${S.instr!==false?'on':''}" data-a="instr"><span class="ck">${S.instr!==false?IC.check:''}</span>${t('Instrumental')}</button><div style="flex:1"></div>${cb('lyrFull',IC.expand)}</div>`}</div>
  <div class="glass card scard pcard">
   <button class="shd press" data-a="foldSty">${sv(S.styOpen===false?I.chev:I.down,16)}<span>${t('Styles')}</span></button>
   ${S.styOpen===false?'':`<textarea class="prompt" id="cPrompt" rows="6" maxlength="480" enterkeyhint="done" placeholder="${esc(t('Describe the music you want, or tap a style'))}">${esc(S.prompt)}</textarea>
   <div class="tagrow" id="tagRow" style="margin-top:12px">${tagPills()}</div>
   <div class="cbar">${cb('presets',IC.lib)}${cb('surprise',IC.wand,1)}${cb('tagShuffle',IC.shuffle)}<div style="flex:1"></div>${cb('styFull',IC.expand)}</div>`}</div>
  <button class="glass card scard press more" data-a="sound">${sv(I.chev,16)}<span>${t('More Options')}</span></button>
  <div style="height:90px"></div></div>`;
  setKnob(S.bpm);bindBigKnob();
  const ta=$('cPrompt');if(ta){autoGrow(ta);ta.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ta.blur()}});ta.addEventListener('input',()=>{S.prompt=ta.value;autoGrow(ta);paintTags();save()});}
  const ly=$('cLyr');if(ly){autoGrow(ly);ly.addEventListener('input',()=>{S.lyrics=ly.value;autoGrow(ly);save()})}
  rDock();
}
function autoGrow(ta){if(ta.id==='cLyr'){ta.style.height='auto';ta.style.height=Math.min(220,Math.max(96,ta.scrollHeight))+'px';return}const big=ta.id==='cPrompt';ta.style.height='auto';ta.style.height=Math.min(big?192:96,Math.max(big?144:48,ta.scrollHeight))+'px'}
function rDock(){const busy=D.jobs.length>=3;$('dockCreate').innerHTML=`<button class="big press" data-a="create" ${busy?'disabled':''}><span class="eq ${D.jobs.length?'go':''}"><i></i><i></i><i></i><i></i></span>${t('Create')} <small>${vers(S.versions)===2?t('2 versions'):t('1 version')} · ${DEMO?t('Demo'):CUST?crLabel(crOf(S.dur,S.versions,S.quality)):'~'+money(costOf(S.dur,S.versions,S.quality))}</small></button>`}
const ARC_C=2*Math.PI*78.5;
function setKnobAngle(a){const k=$('bigKimg');if(k)k.style.transform=`rotate(${a.toFixed(2)}deg)`;const arc=$('bigArc');if(arc){const l=(a+135)/360*ARC_C;arc.setAttribute('stroke-dasharray',l.toFixed(1)+' '+ARC_C.toFixed(1))}}
function setKnob(b){setKnobAngle(bpmAngle(b));const n=$('cBpm');if(n&&n.textContent!=String(b))n.textContent=b}
/* turn a knob by following the finger around its centre (or up/down near the middle); drawn once per frame */
function rotKnob(el,getA,onA,onEnd){let on=false,last=0,ang=0,raf=0,cx=0,cy=0,y0=0,a0=0,mode='';const draw=()=>{raf=0;onA(ang)};
  el.addEventListener('pointerdown',e=>{on=true;el.setPointerCapture(e.pointerId);const r=el.getBoundingClientRect();cx=(r.left+r.width/2)*Z;cy=(r.top+r.height/2)*Z;ang=getA();a0=ang;y0=e.clientY;const dx=e.clientX-cx,dy=e.clientY-cy;mode=Math.hypot(dx,dy)>22*Z?'rot':'lin';last=Math.atan2(dy,dx)*180/Math.PI;e.preventDefault()});
  el.addEventListener('pointermove',e=>{if(!on)return;if(mode==='rot'){const a=Math.atan2(e.clientY-cy,e.clientX-cx)*180/Math.PI;let d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;ang=Math.max(-135,Math.min(135,ang+d))}else{ang=Math.max(-135,Math.min(135,a0+(y0-e.clientY)/Z*1.4))}if(!raf)raf=requestAnimationFrame(draw)});
  const up=()=>{if(!on)return;on=false;if(onEnd)onEnd(ang)};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
function knobDrag(el,get,set,lo,hi,step){let y0=0,v0=0,on=false,last=0;el.addEventListener('pointerdown',e=>{on=true;y0=e.clientY;v0=get();el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(!on)return;const v=Math.max(lo,Math.min(hi,Math.round((v0+(y0-e.clientY)/Z/step)))) ;if(v!==last){last=v;set(v);buzz(3)}});el.addEventListener('pointerup',()=>{on=false;save()});el.addEventListener('pointercancel',()=>{on=false})}
let bigAng=0;function bindBigKnob(){bigAng=bpmAngle(S.bpm);rotKnob($('bigKnob'),()=>bigAng,a=>{bigAng=a;setKnobAngle(a);const b=Math.max(40,Math.min(200,angleBpm(a)));if(b!==S.bpm){S.bpm=b;$('cBpm').textContent=b;buzz(4)}},()=>save())}
let taps=[];
function tapTempo(){const n=now();taps=taps.filter(x=>n-x<2500);taps.push(n);buzz(10);if(taps.length>=2){const d=(taps[taps.length-1]-taps[0])/(taps.length-1);S.bpm=Math.max(40,Math.min(200,Math.round(60000/d)));setKnob(S.bpm);bigAng=bpmAngle(S.bpm);const sb=$('sBpm');if(sb){sb.textContent=S.bpm;setSmallKnob()}save()}}
function titleFrom(p,style){const stop=/^(a|an|the|and|with|of|in|on|at|to|for|slow|fast|soft|warm|some|very|just)$/i;const w=(p||'').replace(/[^\p{L}\p{N}\s'-]/gu,' ').split(/\s+/).filter(x=>x&&!stop.test(x)).slice(0,3);if(w.length)return w.map(x=>x[0].toUpperCase()+x.slice(1)).join(' ');const L={'Cinematic':['Iron Horizon','Last Light','Night Rain'],'Lo-fi':['Quiet Window','Late Bus','Soft Static'],'Bangla Folk':['River Morning','Village Evening','Boat Song'],'Rock':['Wild Road','High Voltage','Open Fire']}[style]||['New Track'];return L[Math.floor(Math.random()*L.length)]}

function startCreate(opts){
  opts=opts||{};
  if(!N){toast(t('This works in the phone app'));return}
  if(!N.hasKey()){openFirst(true);return}
  if(CUST&&S.credits!=null){const need=crOf(opts.settings?opts.settings.dur:S.dur,opts.settings?opts.settings.versions:S.versions,opts.settings?opts.settings.quality:S.quality);if(need>S.credits){openBuy(t('This needs')+' '+crLabel(need)+'. '+t('You have')+' '+crLabel(S.credits)+'.');return}}
  if(D.jobs.length>=3){toast(t('3 tracks are already being made. Please wait.'));return}
  if(!opts.settings&&S.instr===false&&!(S.lyrics||'').trim()){toast(t('Write lyrics, or turn Instrumental on'));const l=$('cLyr');if(l)l.focus();return}
  const dS=detectStyle(S.prompt),dM=detectMood(S.prompt);
  const set=opts.settings||{prompt:S.prompt,style:dS||'Cinematic',mood:dM,tagged:true,bpm:S.bpm,key:keyApi(),keyShort:keyShort(),time:S.time,dur:S.dur,quality:S.quality,versions:vers(S.versions),lyrics:S.instr===false?(S.lyrics||'').trim():''};
  if(DEMO)set.versions=vers(set.versions);
  const tags=[set.prompt,(!set.tagged||detectStyle(set.prompt))&&STAG[set.style],(!set.tagged||detectMood(set.prompt))&&MTAG[set.mood],set.lyrics?'':'instrumental, no vocals'].filter(Boolean).join(', ');
  const title=opts.title||titleFrom(set.prompt,set.style);
  const p={prompt:tags,lyrics:set.lyrics||'',durationSec:set.dur,bpm:set.bpm,key:set.key,time:set.time,thinking:set.quality!=='Fast',versions:set.versions,title};
  if(opts.seed!=null){p.seed=opts.seed;p.sde=true}
  const id=N.generate(JSON.stringify(p));
  if(!id){showError('OTHER|'+t('Could not start. Please try again.'),null);return}
  if(CUST&&S.credits!=null)S.credits=Math.max(0,S.credits-crOf(set.dur,set.versions,set.quality));
  const job={id,kind:'gen',title,stage:'sent',pos:-1,started:now(),times:{sent:now()},settings:set,versions:set.versions,cost:DEMO?0:costOf(set.dur,set.versions,set.quality)};
  D.jobs.unshift(job);
  if(set.lyrics){D.lyrSaved=[set.lyrics].concat((D.lyrSaved||[]).filter(x=>x!==set.lyrics)).slice(0,20)}
  if(set.prompt){D.history=[{prompt:set.prompt,settings:set,ts:now()}].concat(D.history.filter(h=>h.prompt!==set.prompt)).slice(0,30)}
  save();buzz(18);rDock();openComposing(id);if(N.askNotifications)N.askNotifications();
}

function acCard(li){const signed=N&&N.hasKey();if(!signed)return `<div class="glass card" style="margin-top:12px;padding:16px"><div style="font:800 17px Inter">${t('Not signed in')}</div><div class="mu" style="font:600 14.5px/1.45 Inter;margin-top:4px">${t('Sign in to make music and buy credits.')}</div><button class="big press" data-a="acSignIn" style="margin-top:14px">${t('Sign in')}</button></div>`;
  const cr=S.credits==null?'…':(S.lang==='bn'?bnNum(S.credits):S.credits);
  return `<button class="glass card press" data-a="acBuy" style="margin-top:12px;padding:16px 18px;display:flex;align-items:center;gap:14px;width:100%;text-align:left"><div style="flex:1"><div class="mu" style="font:700 12.5px Inter;letter-spacing:1.6px">${t('CREDITS')}</div><div style="font:800 40px/1.1 'Inter Display';margin-top:4px">${cr}</div><div class="mu" style="font:600 13.5px Inter;margin-top:2px">${esc(S.acName?S.acName+' · ':'')}${esc(S.acPhone||'')}</div></div><div class="wpill" style="height:44px;padding:0 18px;border-radius:999px;display:flex;align-items:center;font:800 16px Inter;color:#151A21">${t('Buy')}</div></button>
  <div class="glass card" style="margin-top:12px;padding:2px 16px">${li('acHist','receipt',t('Payments'),`<span class="v">${AC.pending?(S.lang==='bn'?bnNum(AC.pending):AC.pending)+' '+t('waiting'):''}</span><span class="chev">›</span>`)}${S.acSupport?li('acWa','chat',t('Help on WhatsApp'),'<span class="chev" style="margin-left:auto">↗</span>'):''}${li('acOut','out',t('Sign out'),'<span class="chev" style="margin-left:auto">›</span>')}</div>`}

/* ---------- sound sheet ---------- */
function setSmallKnob(a){const k=$('sKimg');if(k)k.style.transform=`rotate(${(a==null?bpmAngle(S.bpm):a).toFixed(2)}deg)`}
function openSound(){
  const ch=(a,v,cur,lab,extra)=>`<button class="chip press ${cur?'wpill':'glass'}" data-a="${a}" data-v="${v}" ${extra||''}>${lab}</button>`;
  const custom=!LENS.some(l=>l[0]===S.dur);
  openSheet(`<div style="display:flex;align-items:center"><div class="h2">${t('Sound')}</div><button class="pill wpill press" data-a="sheetDone" style="margin-left:auto;height:40px">${t('Done')}</button></div>
  <div style="display:flex;align-items:center;gap:16px;margin-top:14px"><div id="sKnob" style="touch-action:none">${KN('sKimg',118,bpmAngle(S.bpm))}</div><div><div class="lab" style="margin:0">${t('TEMPO')}</div><div style="display:flex;align-items:baseline;gap:6px;margin-top:2px"><b id="sBpm" style="font:800 40px 'Inter Display';letter-spacing:-1px">${S.bpm}</b><span class="mu" style="font:700 13px Inter">BPM</span></div><div style="display:flex;gap:8px;margin-top:8px">${ch('bpm','-1',0,'−')}${ch('tap','',0,t('TAP'))}${ch('bpm','1',0,'+')}</div></div></div>
  <div class="lab">${t('KEY')}</div><div class="wrap">${ch('scale','Major',S.scale==='Major',t('Major'))}${ch('scale','Minor',S.scale==='Minor',t('Minor'))}</div>
  <div class="wrap" style="margin-top:8px">${NOTES.map(k=>ch('note',k,S.note===k,k,'style="min-width:46px;padding:0 10px"')).join('')}</div>
  <div class="lab">${t('TIME')}</div><div class="wrap">${['2/4','3/4','4/4','6/8'].map(k=>ch('time',k,S.time===k,k)).join('')}</div>
  <div class="lab">${t('LENGTH')}</div><div class="wrap">${LENS.map(l=>ch('len',l[0],S.dur===l[0],t(l[1]))).join('')}${ch('lenCustom','',custom,custom?fmt(S.dur):t('Custom'))}</div>
  <div class="lab">${t('QUALITY')}</div><div class="wrap">${ch('q','Best',S.quality==='Best',t('Best'))}${ch('q','Fast',S.quality==='Fast',t('Fast · half price'))}</div>
  <div class="lab">${t('VERSIONS')}</div><div class="wrap">${ch('ver','1',S.versions===1,t('1 version'))}${ch('ver','2',S.versions===2,t('2 versions · compare A/B'))}</div>`,()=>{save();rCreate()});
  setSmallKnob();let sAng=bpmAngle(S.bpm);rotKnob($('sKnob'),()=>sAng,a=>{sAng=a;setSmallKnob(a);const b=Math.max(40,Math.min(200,angleBpm(a)));if(b!==S.bpm){S.bpm=b;$('sBpm').textContent=b;buzz(4)}},()=>save());
}
function refreshSound(){const y=$('sheet').scrollTop;openSound();$('sheet').scrollTop=y}
function openCustomLen(){openSheet(`<div class="h2">${t('Custom length')}</div><div class="mu" style="font:600 15px Inter;margin-top:6px">${t('10 seconds to 10 minutes')}</div>
  <div style="display:flex;align-items:baseline;justify-content:center;gap:6px;margin-top:18px"><b id="clv" style="font:800 44px 'Inter Display'">${fmt(S.dur)}</b></div>
  <input type="range" id="clr" min="10" max="600" step="5" value="${S.dur}" style="width:100%;margin-top:14px;accent-color:#fff">
  <button class="big press" data-a="sound" style="margin-top:20px">${t('Done')}</button>`,()=>{save();rCreate()});
  const r=$('clr');r.addEventListener('input',()=>{S.dur=+r.value;$('clv').textContent=fmt(S.dur)})}

/* ======================= COMPOSING ======================= */
let compId=null;
const STAGES=['sent','queue','composing','saving','ready'];
function openComposing(id){compId=id;openOvl('o-comp',compHtml(id));}
function compHtml(id){
  const j=D.jobs.find(x=>x.id===id);if(!j)return '';
  const si=STAGES.indexOf(j.stage);
  const lab=[DEMO?t('Getting ready'):CUST?t('Sent'):t('Sent to fal.ai'),t('In the queue'),j.versions===2?t('Composing A and B'):t('Composing'),t('Saving to phone'),t('Ready')];
  const tm=k=>j.times[k]?fmt((j.times[k]-j.started)/1000):'';
  return `<div class="in"><div class="hdr">${circBtn('closeComp',sv(I.back,22))}<div style="margin:0 auto">${LOGO}</div><div style="width:52px"></div></div>
  <div class="ttl">${t('Composing')}</div>
  <div class="glass card" style="margin-top:12px;text-align:center;padding:16px 18px">
   <div style="position:relative;width:118px;height:118px;margin:0 auto"><div id="cpRing" style="position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#fff 0 var(--p,0deg),rgba(255,255,255,.14) var(--p,0deg));-webkit-mask:radial-gradient(circle,transparent 52px,#000 53px)"></div>${KN('cpKnob',98,0,'position:absolute;left:10px;top:12px')}</div>
   <div style="font:800 22px Inter;margin-top:14px">${esc(j.title)}</div><div class="mu" style="font:600 15px Inter;margin-top:4px">${j.kind==='remix'?t('From your recording'):(j.versions===2?t('2 versions'):t('1 version'))} · <span id="cpEl">0:00</span> · ${t('usually 1–2 min')}</div><div class="mu" style="font:600 13.5px Inter;margin-top:6px">${DEMO?t('Demo: a sample track will play.'):j.net?t('Waiting for the internet. The track is still being made.'):t("You can leave. We'll notify you.")}</div></div>
  <div class="glass card cl" style="margin-top:12px;padding:2px 18px">${lab.map((l,i)=>{const done=i<si||(si===4),cur=i===si&&si<4;const k=STAGES[i];return `<div class="li" style="${!done&&!cur?'color:rgba(232,236,242,.45)':''}">${sv(done?I.check:cur?I.clock:I.circle,20,!done&&!cur?'rgba(232,236,242,.45)':'#fff')}${l}${i===1&&cur&&j.pos>0?` <span class="mu" style="font:600 14px Inter">· #${j.pos}</span>`:''}<span class="v">${done||cur?tm(k):''}</span></div>`}).join('')}</div>
  <button class="big glass press" data-a="cancelJob" data-v="${j.id}" style="margin-top:18px">${t('Cancel')}</button></div>`;
}
function updComposing(){if(!compId||stack.indexOf('o-comp')<0)return;const j=D.jobs.find(x=>x.id===compId);if(!j)return;const el=(now()-j.started)/1000;const e=$('cpEl');if(e)e.textContent=fmt(el);
  const si=STAGES.indexOf(j.stage);const exp=40+j.settings.dur*0.35*(j.settings.quality==='Fast'?0.6:1);let p=si<=0?0.04:si===1?0.1:si===2?Math.min(0.88,0.14+0.74*(el-(j.times.composing-j.started)/1000)/exp):0.94;
  const r=$('cpRing');if(r)r.style.setProperty('--p',(p*360)+'deg');const k=$('cpKnob');if(k)k.style.transform=`rotate(${(-135+p*270).toFixed(1)}deg)`}
setInterval(updComposing,500);

/* ======================= TWO VERSIONS ======================= */
let verJob=null;
function openVersions(jobId){verJob=jobId;openOvl('o-ver',verHtml());const ts=D.tracks.filter(x=>x.job===jobId);ts.forEach(needPeaks);bindVerWaves()}
function verHtml(){
  const ts=D.tracks.filter(x=>x.job===verJob);if(!ts.length)return '';const a=ts[0];
  const card=(tr)=>{const on=P.url===tr.file;const pl=on&&P.playing;return `<div class="glass card" style="margin-top:14px"><div class="row" style="padding:0">${thumb(tr)}<div class="x"><div>${t('Version')} ${tr.ver||''}</div><span id="vs-${tr.id}">${on?(pl?t('Playing'):t('Paused'))+' · '+fmt(P.pos)+' / '+fmt(tr.dur):(tr.played?t('Played')+' · '+fmt(tr.dur):t('Not played yet')+' · '+fmt(tr.dur))}</span></div><button class="circ ${pl?'wpill':'glass'} press" data-a="vplay" data-v="${tr.id}" style="width:46px;height:46px">${pl?'<svg width="16" height="16" viewBox="0 0 24 24" fill="#151A21"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>':'<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M7 4l13 8-13 8z"/></svg>'}</button></div><div style="margin-top:14px">${wave('vw-'+tr.id,tr.pk,56,42,on&&tr.dur?P.pos/tr.dur:0)}</div></div>`};
  const two=ts.length>1;const cur=ts.find(x=>x.file===P.url)||a;
  return `<div class="in"><div class="hdr">${circBtn('closeVer',sv(I.back,22))}<div style="margin:0 auto">${LOGO}</div><div style="width:52px"></div></div>
  <div class="ttl">${two?t('2 versions ready'):t('Your track is ready')}</div><div class="mu" style="font:600 15.5px Inter;margin-top:4px">${esc(a.title)} · ${t(a.style)}${a.bpm?' · '+a.bpm+' BPM':''}${a.key?' · '+esc(a.key):''}</div>
  ${ts.map(card).join('')}
  <div class="pills" style="margin-top:18px">${two?`<button class="pill wpill press" data-a="keep" data-v="${cur.id}">★ ${t('Keep')} ${cur.ver}</button><button class="pill glass press" data-a="keepBoth">${t('Keep both')}</button><button class="pill glass press" data-a="ab">A / B</button>`:`<button class="pill wpill press" data-a="keep" data-v="${a.id}">★ ${t('Keep')}</button>`}</div>
  <div class="pills" style="margin-top:0"><button class="pill glass press" data-a="again">↻ ${t('Try again')}</button><button class="pill glass press" data-a="variation" data-v="${cur.id}">≈ ${t('Variation')}</button></div></div>`;
}
function bindVerWaves(){D.tracks.filter(x=>x.job===verJob).forEach(tr=>bindSeek($('vw-'+tr.id),()=>tr.dur,(f,end)=>{if(end)playTrack(tr,f*(tr.dur||0))}))}
function rVersions(){if(stack.indexOf('o-ver')<0)return;$('o-ver').innerHTML=verHtml();bindVerWaves()}

/* ======================= PLAYER ======================= */
const P={url:'',playing:false,pos:0,dur:0,cur:null};
function queue(){return libList().filter(x=>x.file)}
function playTrack(tr,start){if(!tr||!tr.file){toast(t('No audio file for this track'));return}
  P.cur=tr.id;P.url=tr.file;tr.played=true;
  const sub=tr.kind==='rec'?t('Recording'):(t(tr.style)+(tr.ver?' · '+t('Version')+' '+tr.ver:''));
  if(N){N.play(JSON.stringify({url:tr.file,title:tr.title,sub,start:start||0}));try{N.setArt(Cover.png(tr.kind==='rec'?tr.id:(tr.seedArt||tr.id),tr.kind==='rec'?'rec':tr.style,tr.mood,512))}catch(e){}const q=queue();const i=q.findIndex(x=>x.id===tr.id);N.setHasNext(i>0,i>=0&&i<q.length-1);N.setLoop(!!S.loop)}
  P.playing=true;P.pos=start||0;P.dur=tr.dur||0;save();renderTabs();refreshPlayUI(true)}
function togglePlay(){if(!N)return;if(!P.url){const q=queue();if(q[0])playTrack(q[0]);return}if(P.playing){N.pause();P.playing=false}else{N.resume();P.playing=true}refreshPlayUI(true);renderTabs();buzz(8)}
function step(d){const q=queue();let i=q.findIndex(x=>x.id===P.cur);if(i<0)return;i+=d;if(i<0||i>=q.length)return;playTrack(q[i])}
function curTrack(){return D.tracks.find(x=>x.id===P.cur)||D.recs.find(x=>x.id===P.cur)}
function switchAB(){const tr=curTrack();if(!tr||!tr.job){toast(t('This track has no second version'));return}const sib=D.tracks.find(x=>x.job===tr.job&&x.id!==tr.id);if(!sib){toast(t('This track has no second version'));return}playTrack(sib,P.pos);buzz(12);toast(t('Now playing')+' '+t('Version')+' '+sib.ver)}
function poll(){if(!N||!P.url)return;try{const s=JSON.parse(N.state());if(s.url!==P.url&&s.url)P.url=s.url;P.playing=!!s.playing;if(s.ready){P.pos=s.pos;P.dur=s.dur;const tr=curTrack();if(tr&&s.dur&&Math.abs((tr.dur||0)-s.dur)>0.5){tr.dur=s.dur;save()}}}catch(e){}refreshPlayUI(false)}
let pollT=null;function pollLoop(){clearInterval(pollT);pollT=setInterval(()=>{if(document.hidden)return;poll()},250)}
function refreshPlayUI(full){
  const tr=curTrack();
  if(tab==='play'&&stack.length===0){if(full)rPlay();else{const f=P.dur?P.pos/P.dur:0;paintWave($('npW'),f);const a=$('npA'),b=$('npB');if(a)a.textContent=fmt(P.pos);if(b)b.textContent='-'+fmt(Math.max(0,P.dur-P.pos));const pb=$('npPlay');if(pb&&pb.dataset.p!==String(P.playing)){rPlay()}}}
  if(stack.indexOf('o-ver')>=0){if(full)rVersions();else D.tracks.filter(x=>x.job===verJob).forEach(x=>{const on=x.file===P.url;paintWave($('vw-'+x.id),on&&P.dur?P.pos/P.dur:0);const s=$('vs-'+x.id);if(s&&on)s.textContent=(P.playing?t('Playing'):t('Paused'))+' · '+fmt(P.pos)+' / '+fmt(P.dur||x.dur)})}
  if(tab==='rec'&&!stack.length){D.recs.forEach(r=>{const w=$('rw-'+r.id);if(w)paintWave(w,r.file===P.url&&P.dur?P.pos/P.dur:0)});const rb=$('recPlayBtn');if(rb&&rb.dataset.p!==String(P.playing&&P.url===(selRec()||{}).file))rRec()}
  if(stack.indexOf('o-trim')>=0)updTrimHead();
}
function rPlay(){
  const tr=curTrack();const el=$('s-play');
  if(!tr){el.innerHTML=`<div class="in"><div class="hdr">${MARK}<div class="h1" style="margin:0 auto">${t('Now Playing')}</div><div style="width:52px"></div></div><div class="empty glass card" style="margin-top:26px;padding:34px 18px"><img src="img/knob.png" alt=""><div class="h2" style="margin-top:14px">${t('Nothing playing')}</div><div class="mu" style="font:600 15.5px/1.45 Inter;margin-top:6px">${t('Pick a track in your Library, or create a new one.')}</div><button class="big press" data-tab="lib" style="margin-top:20px">${t('Open Library')}</button></div></div>`;return}
  const rec=tr.kind==='rec';const sib=tr.job&&D.tracks.some(x=>x.job===tr.job&&x.id!==tr.id);
  const f=P.dur?P.pos/P.dur:0;const ext=((tr.name||tr.file||'').split('.').pop()||'').toUpperCase();
  el.innerHTML=`<div class="in"><div class="hdr">${circBtn('npDown',sv(I.down,22))}<div style="margin:0 auto">${LOGO}</div>${circBtn('more','<span style="font:800 18px Inter">⋯</span>','data-v="'+tr.id+'"')}</div>
  <div ${cvAttr(tr,900)} style="width:320px;max-width:100%;aspect-ratio:1;margin:22px auto 0;border-radius:26px;background-color:#2a3039;background-position:center;background-size:cover;border:1px solid rgba(255,255,255,.18);box-shadow:0 3px 0 rgba(0,0,0,.55),0 22px 40px rgba(0,0,0,.55)"></div>
  <div style="display:flex;align-items:center;margin-top:24px;gap:12px"><div style="min-width:0;flex:1"><div style="font:800 24px 'Inter Display';letter-spacing:-.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(tr.title)}</div><div class="mu" style="font:600 16px Inter;margin-top:3px">${rec?t('Recording'):esc(t(tr.style))+(tr.ver?' · '+t('Version')+' '+tr.ver:'')}</div></div>${rec?'':`<button class="circ ${tr.fav?'wpill':'glass'} press" data-a="fav" data-v="${tr.id}" style="width:48px;height:48px">${sv(I.heart,20,tr.fav?'#151A21':'#fff')}</button>`}</div>
  <div style="margin-top:18px">${wave('npW',tr.pk,60,36,f)}</div>
  <div class="mu" style="display:flex;justify-content:space-between;font:700 13px Inter;margin-top:8px"><span id="npA">${fmt(P.pos)}</span><span>${esc(ext)}</span><span id="npB">-${fmt(Math.max(0,(P.dur||tr.dur)-P.pos))}</span></div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding:0 4px">
   <button class="press" data-a="ab" style="font:800 14px Inter;color:rgba(232,236,242,${sib?'.85':'.3'});width:44px;height:44px">A/B</button>
   <button class="press" data-a="prev" style="width:50px;height:50px;display:flex;align-items:center;justify-content:center"><svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M11 6v12l-8.5-6zM21 6v12l-8.5-6z"/></svg></button>
   <button class="circ wpill press" id="npPlay" data-p="${P.playing}" data-a="toggle" style="width:78px;height:78px">${P.playing?'<svg width="30" height="30" viewBox="0 0 24 24" fill="#151A21"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>':'<svg width="30" height="30" viewBox="0 0 24 24" fill="#151A21"><path d="M7 4l13 8-13 8z"/></svg>'}</button>
   <button class="press" data-a="next" style="width:50px;height:50px;display:flex;align-items:center;justify-content:center"><svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M3 6v12l8.5-6zM13 6v12l8.5-6z"/></svg></button>
   <button class="press" data-a="loop" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;${S.loop?'background:rgba(255,255,255,.16)':''}">${sv(I.loop,22,S.loop?'#fff':'rgba(232,236,242,.7)')}</button></div></div>`;
  needPeaks(tr);bindSeek($('npW'),()=>P.dur,(f,end)=>{if(end&&N){N.seek(f*P.dur);P.pos=f*P.dur}});
}
window.__vis=v=>{if(v){poll();if(tab==='play')rPlay()}};

/* ======================= LIBRARY ======================= */
let libFilter='All',libSearch='',searchOn=false;
function topStyle(){const c={};D.tracks.forEach(x=>c[x.style]=(c[x.style]||0)+1);let b='Cinematic',m=0;for(const k in c)if(c[k]>m&&STYLES.indexOf(k)>=0){m=c[k];b=k}return b}
function libList(){let a=D.tracks.slice();if(libFilter==='Kept')a=a.filter(x=>x.fav);else if(STYLES.indexOf(libFilter)>=0)a=a.filter(x=>x.style===libFilter);
  if(libSearch){const q=libSearch.toLowerCase();a=a.filter(x=>(x.title+' '+x.style+' '+x.mood+' '+x.prompt+' '+x.bpm+' '+x.key).toLowerCase().indexOf(q)>=0)}
  if(S.sort==='name')a.sort((x,y)=>x.title.localeCompare(y.title));else if(S.sort==='bpm')a.sort((x,y)=>(x.bpm||0)-(y.bpm||0));else a.sort((x,y)=>y.created-x.created);return a}
function rLib(){
  const el=$('s-lib');const ts=libFilter==='Recordings'?[]:libList();const ts4=topStyle();
  const kept=D.tracks.filter(x=>x.fav).length;
  const rows=ts.map(tr=>`<div class="row press" data-a="playRow" data-v="${tr.id}">${thumb(tr,fmt(tr.dur))}<div class="x"><div>${esc(tr.title)}${tr.ver?' · '+tr.ver:''}</div><span>${esc(t(tr.style))}${tr.kind==='edit'?' · '+t('Edited'):tr.kind==='remix'?' · '+t('From recording'):''}${tr.prompt?', '+esc(tr.prompt):''}</span></div><button class="dots" data-a="more" data-v="${tr.id}" aria-label="${t('More')}">⋮</button></div>`).join('');
  const jobs=D.jobs.map(j=>`<div class="row press" data-a="openJob" data-v="${j.id}">${knobThumb()}<div class="x"><div>${esc(j.title)}</div><span>${t('Composing…')}</span></div></div>`).join('');
  const recRows=libFilter==='Recordings'?D.recs.map(r=>`<div class="row press" data-a="openRec" data-v="${r.id}">${thumb(r,fmt(r.dur))}<div class="x"><div>${esc(r.title)}</div><span>${esc(when(r.created))}</span></div><button class="dots" data-a="moreRec" data-v="${r.id}">⋮</button></div>`).join(''):'';
  el.innerHTML=`<div class="in"><div class="hdr">${MARK}<div class="h1" style="margin:0 auto">${t('Library')}</div>${circBtn('search',sv(I.search,20))}</div>
  ${searchOn?`<input class="field glass" id="libQ" placeholder="${esc(t('Search name, style, BPM, key'))}" value="${esc(libSearch)}" style="margin-top:12px">`:''}
  <div class="pills" style="margin-top:16px">${['All','Kept','Recordings',ts4].map(f=>`<button class="pill press ${libFilter===f?'wpill':'glass'}" data-a="libF" data-v="${f}">${t(f)}</button>`).join('')}</div>
  <div class="h2" style="margin-top:12px">${t('Recents')}</div>
  <div style="display:flex;gap:12px;margin-top:12px;padding-bottom:6px">
   <button class="press" data-tab="create" style="flex:1;min-width:0;text-align:left"><div class="glass" style="aspect-ratio:1;border-radius:20px;display:flex;align-items:center;justify-content:center;font:300 42px Inter">+</div><div style="font:700 15.5px Inter;margin-top:8px">${t('Create New')}</div><div class="mu" style="font:600 13.5px Inter">${t('Track or record')}</div></button>
   <button class="press" data-a="libF" data-v="Kept" style="flex:1;min-width:0;text-align:left"><div style="aspect-ratio:1;border-radius:20px;background:url('img/onair_sq.jpg') center/cover;border:1px solid rgba(255,255,255,.15);box-shadow:0 2px 0 rgba(0,0,0,.5),0 8px 14px rgba(0,0,0,.4)"></div><div style="font:700 15.5px Inter;margin-top:8px">★ ${t('Kept')}</div><div class="mu" style="font:600 13.5px Inter">${kept} ${kept===1?t('track'):t('tracks')}</div></button>
   <button class="press" data-tab="rec" style="flex:1;min-width:0;text-align:left"><div style="aspect-ratio:1;border-radius:20px;background:url('img/knob.png') center/78% no-repeat,radial-gradient(circle at 50% 40%,#5a3a26,#1a1110);border:1px solid rgba(255,255,255,.15);box-shadow:0 2px 0 rgba(0,0,0,.5),0 8px 14px rgba(0,0,0,.4)"></div><div style="font:700 15.5px Inter;margin-top:8px">${t('Recordings')}</div><div class="mu" style="font:600 13.5px Inter">${D.recs.length} ${D.recs.length===1?t('recording'):t('recordings')}</div></button></div>
  <div style="display:flex;align-items:center;margin-top:12px"><div class="h2">${libFilter==='Recordings'?t('Recordings'):t('My Tracks')}</div>${libFilter==='Recordings'?'':`<button class="pill glass press" data-a="sort" style="margin-left:auto;height:38px;font-size:14.5px;padding:0 16px">${t({new:'Newest',name:'Name',bpm:'BPM'}[S.sort])} ⌄</button>`}</div>
  <div style="margin-top:4px">${libFilter==='Recordings'?(recRows||emptyRow(t('No recordings yet'))):(jobs+rows||emptyRow(libSearch?t('Nothing found'):libFilter==='Kept'?t('No kept tracks yet. Tap ★ on a track you like.'):t('No tracks yet. Make your first one in Create.')))}</div></div>`;
  const q=$('libQ');if(q){q.focus();q.addEventListener('input',()=>{libSearch=q.value;const p=q.selectionStart;rLib();const n=$('libQ');n.focus();n.setSelectionRange(p,p)})}
}
const emptyRow=m=>`<div class="mu" style="font:600 15.5px/1.45 Inter;padding:18px 2px">${esc(m)}</div>`;
function when(ts){const d=new Date(ts),n=new Date();const tm=d.toLocaleTimeString(S.lang==='bn'?'bn-BD':'en-US',{hour:'numeric',minute:'2-digit'});const day=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();if(ts>=day)return t('Today')+', '+tm;if(ts>=day-864e5)return t('Yesterday');return d.toLocaleDateString(S.lang==='bn'?'bn-BD':'en-US',{day:'numeric',month:'short'})}

/* ---------- more menu ---------- */
const MI=[['reuse','Reuse settings','<path d="M3 12a9 9 0 0115-6.7L21 8M21 3v5h-5M21 12a9 9 0 01-15 6.7L3 16M3 21v-5h5"/>'],['variation','Make a variation','<path d="M2 12c3-6 6-6 10 0s7 6 10 0"/>'],['trim','Trim and fade','<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>'],['saveFile','Save to phone','<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>'],['shareFile','Share','<path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6"/>'],['toSetu','Send to SetuBro','<path d="M12 2l10 10-10 10L2 12z"/>'],['rename','Rename','<path d="M4 20h4L20 8l-4-4L4 16z"/>']];
function openMore(id){const tr=D.tracks.find(x=>x.id===id)||D.recs.find(x=>x.id===id);if(!tr)return;const rec=tr.kind==='rec';
  const items=rec?[['makeMusic','Make music from this',I.spark],['playRec','Play',I.play],['trim','Trim and fade',MI[2][2]],['saveFile','Save to phone',MI[3][2]],['shareFile','Share',MI[4][2]],['rename','Rename',MI[6][2]]]:MI;
  openSheet(`<div style="display:flex;align-items:center;gap:14px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.12)">${thumb(tr)}<div style="min-width:0"><div style="font:700 17.5px Inter;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(tr.title)}${tr.ver?' · '+tr.ver:''}</div><div class="mu" style="font:600 14.5px Inter;margin-top:3px">${rec?t('Recording'):esc(t(tr.style))} · ${fmt(tr.dur)}</div></div><div style="margin-left:auto"><img src="img/mark.png" style="height:26px" alt=""></div></div>
  ${items.map(([a,l,p])=>`<button class="li press" data-a="m_${a}" data-v="${id}"><div class="ico glass">${sv(p,18)}</div>${t(l)}</button>`).join('')}
  <button class="li press" data-a="m_delete" data-v="${id}" style="color:#FF5A52"><div class="ico glass">${sv(I.trash,18,'#FF5A52')}</div>${t('Delete')}</button>`)}

function findAny(id){return D.tracks.find(x=>x.id===id)||D.recs.find(x=>x.id===id)}
function exportName(tr){return (tr.title+(tr.ver?' '+tr.ver:'')).trim()}
function doDelete(id){const tr=findAny(id);if(!tr)return;const isRec=tr.kind==='rec';const list=isRec?D.recs:D.tracks;const i=list.indexOf(tr);list.splice(i,1);if(P.cur===id&&N){N.stop();P.url='';P.cur=null;P.playing=false}save();rerender();
  let undone=false;toast(t('Deleted'),()=>{undone=true;list.splice(i,0,tr);save();rerender()});setTimeout(()=>{if(!undone&&N&&tr.file)N.deleteFile(tr.file)},5600)}
function doRename(id){const tr=findAny(id);if(!tr)return;openSheet(`<div class="h2">${t('Rename')}</div><input class="field glass" id="rnI" value="${esc(tr.title)}" maxlength="60" style="margin-top:14px"><button class="big press" data-a="rnSave" data-v="${id}" style="margin-top:16px">${t('Save')}</button>`);setTimeout(()=>{const i=$('rnI');i.focus();i.select()},250)}
function rerender(){render(tab);if(stack.indexOf('o-ver')>=0)rVersions()}

/* ======================= SETTINGS ======================= */
const SI={out:'<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/>',receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',money:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1.4-1.3-2-3-2s-3 .7-3 2 1.3 1.8 3 2.2 3 .9 3 2.3-1.3 2-3 2-3-.7-3-2"/>',star:I.spark.replace('M12 2','M12 3'),dl:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',play:I.play,vib:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 9v6M21 9v6"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>'};
function monthSpend(){const d=new Date();const m0=new Date(d.getFullYear(),d.getMonth(),1).getTime();return D.spend.filter(x=>x.ts>=m0).reduce((a,x)=>a+x.cost,0)}
function rSet(){const has=N&&N.hasKey();
  const li=(a,i,l,r)=>`<button class="li press" data-a="${a}"><div class="ico glass">${sv(SI[i],18)}</div>${l}${r}</button>`;
  $('s-set').innerHTML=`<div class="in"><div class="hdr" style="min-height:40px">${LOGO}</div><div class="ttl">${t('Settings')}</div>
  ${CUST?acCard(li):DEMO?`<div class="glass card" style="margin-top:12px;padding:14px 16px"><div style="font:800 17px Inter">${t('Demo copy')}</div><div class="mu" style="font:600 14px/1.45 Inter;margin-top:4px">${t('Create plays sample tracks. This copy does not use the internet.')}</div></div>`:`<div class="glass card" style="margin-top:12px;padding:2px 16px">${li('key','key',t('fal.ai API key'),`<span class="v">${has?'•••• '+esc(N.keyHint()):t('Not added')}</span><span class="chev">›</span>`)}${li('spend','money',t('Spent this month'),`<span class="v">${money(monthSpend())}</span><span class="chev">›</span>`)}</div>`}
  <div class="glass card" style="margin-top:12px;padding:2px 16px">${li('quality','star',t('Quality'),`<span class="v">${t(S.quality)}</span><span class="chev">›</span>`)}${li('ftype','dl',t('File type'),`<span class="v">${S.fileType==='WAV'?'WAV':t('Original (FLAC)')}</span><span class="chev">›</span>`)}${li('autoplay','play',t('Auto-play when ready'),`<div class="tog ${S.autoPlay?'on':''}"></div>`)}${li('haptics','vib',t('Haptics'),`<div class="tog ${S.haptics?'on':''}"></div>`)}</div>
  <div class="glass card" style="margin-top:12px;padding:2px 16px">${li('lang','globe',t('Language'),`<span class="v">${S.lang==='bn'?'বাংলা':'English'}</span><span class="chev">›</span>`)}${DEMO||CUST?'':li('howkey','help',t('How to get a key'),'<span class="chev" style="margin-left:auto">↗</span>')}${li('whatsnew','star',t("What's new"),'<span class="chev" style="margin-left:auto">›</span>')}</div>
  <div style="font:800 13px Inter;letter-spacing:1.8px;margin-top:16px">SETUBRO · 2026 · v2.0.5${DEMO?' · DEMO':''}</div><div class="mu" style="font:600 13px Inter;margin-top:3px">© Setu · ${t('Music made with AI')}</div></div>`}
function openKeySheet(){const has=N&&N.hasKey();openSheet(`<div class="h2">${t('fal.ai API key')}</div><div class="mu" style="font:600 15px/1.45 Inter;margin-top:6px">${has?t('A key is saved on this phone')+': •••• '+esc(N.keyHint()):t('No key yet. Paste your key from fal.ai.')}</div>
  <input class="field glass" id="kI" type="password" autocomplete="off" placeholder="${esc(t('Paste your fal.ai API key'))}" style="margin-top:14px">
  <div id="kMsg" class="mu" style="font:600 14px Inter;margin-top:10px;min-height:18px"></div>
  <div style="display:flex;gap:10px;margin-top:8px"><button class="pill glass press" data-a="kTest">${t('Test key')}</button>${has?`<button class="pill glass press" data-a="kRemove" style="color:#FF5A52">${t('Remove')}</button>`:''}</div>
  <button class="big press" data-a="kSave" style="margin-top:16px">${t('Save key')}</button>`)}
function openSpend(){const days=[];const d0=new Date();d0.setHours(0,0,0,0);for(let i=6;i>=0;i--){const s=d0.getTime()-i*864e5;days.push({s,v:D.spend.filter(x=>x.ts>=s&&x.ts<s+864e5).reduce((a,x)=>a+x.cost,0)})}const mx=Math.max(0.01,...days.map(x=>x.v));
  openSheet(`<div class="h2">${t('Spent this month')}</div><div style="font:800 44px 'Inter Display';margin-top:8px">${money(monthSpend())}</div><div class="mu" style="font:600 14.5px/1.45 Inter;margin-top:4px">${t('Counted on this phone from fal.ai prices. Your fal.ai account shows the exact bill.')}</div>
  <div style="display:flex;gap:10px;align-items:flex-end;height:120px;margin-top:20px">${days.map(x=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:${Math.max(3,x.v/mx*96)}px;border-radius:6px;background:${x.v?'#fff':'rgba(255,255,255,.16)'}"></div><span class="mu" style="font:700 11px Inter">${new Date(x.s).toLocaleDateString(S.lang==='bn'?'bn-BD':'en-US',{weekday:'narrow'})}</span></div>`).join('')}</div>
  <button class="big glass press" data-a="sheetDone" style="margin-top:20px">${t('Close')}</button>`)}
function openPick(title,opts,cur,act){openSheet(`<div class="h2">${t(title)}</div><div class="glass card" style="margin-top:14px;padding:2px 16px">${opts.map(([v,l])=>`<button class="li press" data-a="${act}" data-v="${v}">${l}${v===cur?`<span style="margin-left:auto">${sv(I.check,20)}</span>`:''}</button>`).join('')}</div>`)}

/* ======================= TRIM AND FADE ======================= */
const TR={id:null,start:0,end:0,fi:2,fo:6};
function openTrim(id){const tr=findAny(id);if(!tr)return;if(!tr.dur){toast(t('Play the track once, then trim'));return}TR.id=id;TR.start=0;TR.end=tr.dur;TR.fi=Math.min(2,tr.dur/4);TR.fo=Math.min(6,tr.dur/4);openOvl('o-trim',trimHtml());needPeaks(tr);bindTrim()}
function trimHtml(){const tr=findAny(TR.id);const d=tr.dur;const L=TR.start/d*100,R=100-TR.end/d*100;const len=TR.end-TR.start;const fiP=TR.fi/len*100,foP=TR.fo/len*100;
  return `<div class="in"><div class="hdr">${circBtn('closeTrim',sv(I.close,20))}<div style="margin:0 auto">${LOGO}</div><button class="pill wpill press" data-a="trimSave" style="height:42px">${t('Save')}</button></div>
  <div class="ttl">${t('Trim and fade')}</div>
  <div class="glass card" style="margin-top:12px;display:flex;align-items:center;gap:14px;padding:12px 14px">${thumb(tr)}<div style="min-width:0"><div style="font:700 17px Inter;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(tr.title)}${tr.ver?' · '+tr.ver:''}</div><div class="mu" style="font:600 14.5px Inter;margin-top:3px">${t('New length')} <span id="tLen">${fmt(len)}</span></div></div><button class="circ glass press" data-a="trimPrev" id="tPrev" style="margin-left:auto;width:46px;height:46px">${sv(I.play,16)}</button></div>
  <div class="glass card" style="margin-top:12px;padding:18px 14px"><div style="position:relative" id="tBox">${wave('tW',tr.pk,56,104,1)}
   <div id="tDl" style="position:absolute;left:0;width:${L}%;top:0;bottom:0;background:rgba(30,36,45,.8)"></div><div id="tDr" style="position:absolute;right:0;width:${R}%;top:0;bottom:0;background:rgba(30,36,45,.8)"></div>
   <div id="tSel" style="position:absolute;left:${L}%;right:${R}%;top:-8px;bottom:-8px;border:3px solid #fff;border-radius:10px;box-shadow:0 2px 0 rgba(0,0,0,.5);pointer-events:none"></div>
   <svg id="tFade" style="position:absolute;left:${L}%;right:${R}%;top:0;width:${100-L-R}%;height:104px;pointer-events:none" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100 L${fiP} 4 L${100-foP} 4 L100 100" fill="none" stroke="#FF5A52" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
   <div id="tHead" style="position:absolute;top:-8px;bottom:-8px;width:2px;background:#9FD8FF;left:0;display:none"></div></div>
   <div class="mu" style="display:flex;justify-content:space-between;font:700 13px Inter;margin-top:12px"><span>${t('Start')} <span id="tS">${fmt(TR.start)}</span></span><span>${t('End')} <span id="tE">${fmt(TR.end)}</span></span></div></div>
  <div class="glass card" style="margin-top:12px;display:flex;justify-content:space-around;padding:16px 10px">
   <div class="knsm" id="kFi">${KN('kFiI',96,fadeAng(TR.fi))}<span>${t('FADE IN')}</span><b id="kFiV">${TR.fi.toFixed(0)} s</b></div>
   <div class="knsm" id="kFo">${KN('kFoI',96,fadeAng(TR.fo))}<span>${t('FADE OUT')}</span><b id="kFoV">${TR.fo.toFixed(0)} s</b></div></div>
  <div class="mu" style="font:600 13.5px/1.45 Inter;margin-top:12px;text-align:center">${t('Only the start and end change. The middle is never cut or joined.')}</div></div>`}
function fadeAng(s){return -135+270*Math.min(1,s/12)}
function updTrimView(keepKnobs){const tr=findAny(TR.id);if(!tr)return;const d=tr.dur,L=TR.start/d*100,R=100-TR.end/d*100,len=TR.end-TR.start;TR.fi=Math.min(TR.fi,len/2);TR.fo=Math.min(TR.fo,len/2);
  $('tDl').style.width=L+'%';$('tDr').style.width=R+'%';$('tSel').style.left=L+'%';$('tSel').style.right=R+'%';const f=$('tFade');f.style.left=L+'%';f.style.width=(100-L-R)+'%';f.querySelector('path').setAttribute('d',`M0 100 L${TR.fi/len*100} 4 L${100-TR.fo/len*100} 4 L100 100`);
  $('tS').textContent=fmt(TR.start);$('tE').textContent=fmt(TR.end);$('tLen').textContent=fmt(len);if(!keepKnobs){$('kFiI').style.transform=`rotate(${fadeAng(TR.fi)}deg)`;$('kFoI').style.transform=`rotate(${fadeAng(TR.fo)}deg)`}$('kFiV').textContent=TR.fi.toFixed(0)+' s';$('kFoV').textContent=TR.fo.toFixed(0)+' s'}
function bindTrim(){const box=$('tBox');let which=null;box.style.touchAction='none';
  box.addEventListener('pointerdown',e=>{const tr=findAny(TR.id);const r=box.getBoundingClientRect();const x=(e.clientX/Z-r.left)/r.width*tr.dur;which=Math.abs(x-TR.start)<Math.abs(x-TR.end)?'s':'e';box.setPointerCapture(e.pointerId);move(e)});
  const move=e=>{if(!which)return;const tr=findAny(TR.id);const r=box.getBoundingClientRect();let x=Math.max(0,Math.min(tr.dur,(e.clientX/Z-r.left)/r.width*tr.dur));x=Math.round(x*10)/10;if(which==='s')TR.start=Math.min(x,TR.end-5);else TR.end=Math.max(x,TR.start+5);updTrimView()};
  box.addEventListener('pointermove',move);box.addEventListener('pointerup',()=>{which=null;buzz(6)});
  const fk=(id,key)=>{let ang=fadeAng(TR[key]);rotKnob($(id),()=>fadeAng(TR[key]),a=>{const len=TR.end-TR.start;const v=Math.min(len/2,Math.round((a+135)/270*12*2)/2);const img=$(id+'I');if(img)img.style.transform=`rotate(${a.toFixed(2)}deg)`;if(v!==TR[key]){TR[key]=v;updTrimView(true);buzz(4)}})};fk('kFi','fi');fk('kFo','fo')}
let previewing=false;
function trimPreview(){const tr=findAny(TR.id);if(!N||!tr)return;if(previewing&&P.playing){N.pause();P.playing=false;previewing=false;$('tPrev').innerHTML=sv(I.play,16);return}playTrack(tr,TR.start);previewing=true;$('tPrev').innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'}
function stopPreview(){if(previewing&&N&&P.playing){N.pause();P.playing=false}previewing=false;const h=$('tHead');if(h)h.style.display='none'}
function updTrimHead(){const tr=findAny(TR.id);const h=$('tHead');if(!tr||!h)return;if(P.url===tr.file&&previewing){h.style.display='';h.style.left=(P.pos/tr.dur*100)+'%';if(P.pos>=TR.end&&N){N.pause();P.playing=false;previewing=false;$('tPrev').innerHTML=sv(I.play,16)}}}
function trimSave(){const tr=findAny(TR.id);if(!N||!tr)return;stopPreview();const id=N.trimFade(JSON.stringify({url:tr.file,start:TR.start,end:TR.end,fadeIn:TR.fi,fadeOut:TR.fo}));if(!id){toast(t('Could not make the edited copy.'));return}pendingEdits[id]=tr.id;closeOvl('o-trim');toast(t('Making the edited copy…'))}
const pendingEdits={};

/* ======================= PRESETS ======================= */
let preTab='Presets';
function openPresets(){openOvl('o-pre',preHtml())}
function preHtml(){const set=x=>`${t(x.style)} · ${t(x.mood)} · ${x.bpm} · ${esc(x.keyShort||'')}`;
  return `<div class="in"><div class="hdr">${circBtn('closePre',sv(I.close,20))}<div style="margin:0 auto">${LOGO}</div><div style="width:52px"></div></div>
  <div class="ttl">${t(preTab==='Presets'?'Presets':'History')}</div>
  <div class="pills" style="margin-top:12px"><button class="pill press ${preTab==='Presets'?'wpill':'glass'}" data-a="preTab" data-v="Presets">${t('Presets')}</button><button class="pill press ${preTab==='History'?'wpill':'glass'}" data-a="preTab" data-v="History">${t('History')}</button></div>
  ${preTab==='Presets'?`<div class="glass card" style="margin-top:6px;padding:6px 14px">${D.presets.length?D.presets.map(p=>`<div class="row press" data-a="usePre" data-v="${p.id}">${thumb({id:p.id,style:p.s.style,mood:p.s.mood})}<div class="x"><div>${esc(p.name)}</div><span>${set(p.s)}</span></div><button class="dots" data-a="delPre" data-v="${p.id}">✕</button></div>`).join(''):emptyRow(t('No presets yet. Save your current settings to reuse them later.'))}</div>
  <button class="pill glass press" data-a="savePre" style="margin-top:12px">+ ${t('Save current settings')}</button>`:''}
  <div class="h2" style="margin-top:18px">${t('Recent Prompts')}</div>
  <div class="glass card" style="margin-top:10px;padding:4px 16px">${D.history.length?D.history.slice(0,preTab==='Presets'?3:30).map((h,i)=>`<button class="li press" data-a="useHist" data-v="${i}" style="min-height:0;padding:12px 0;display:block"><div style="font:700 16px Inter;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(h.prompt)}</div><div class="mu" style="font:600 14px Inter;margin-top:4px">${esc(when(h.ts))}</div></button>`).join(''):emptyRow(t('Your prompts will show here.'))}</div></div>`}
function applySettings(s){S.prompt=s.prompt||'';S.style=s.style||S.style;S.mood=s.mood||S.mood;S.bpm=s.bpm||S.bpm;if(s.keyShort){const m=s.keyShort.endsWith('m');S.note=m?s.keyShort.slice(0,-1):s.keyShort;S.scale=m?'Minor':'Major'}S.time=s.time||S.time;S.dur=s.dur||S.dur;S.quality=s.quality||S.quality;S.versions=s.versions||S.versions;save()}

/* ======================= FIRST OPEN ======================= */
function openFirstDemo(){openOvl('o-first',`<div class="in" style="text-align:center"><div class="hdr" style="justify-content:center">${LOGO}</div>
  <div style="position:relative;width:230px;height:230px;margin:26px auto 0"><div style="position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from -135deg,rgba(255,255,255,.4) 0 1.2deg,transparent 1.2deg 9deg);-webkit-mask:radial-gradient(circle,transparent 100px,#000 101px,#000 112px,transparent 113px)"></div><img src="img/knob.png" style="position:absolute;left:20px;top:18px;width:190px;filter:drop-shadow(0 14px 14px rgba(0,0,0,.6))" alt=""></div>
  <div class="ttl" style="margin-top:22px">SetuBro Carmen</div><div class="pill glass" style="display:inline-flex;margin-top:10px;padding:6px 14px;font:800 12px Inter;letter-spacing:2px">DEMO</div>
  <div class="mu" style="font:600 16px/1.45 Inter;margin:12px 10px 0">${t('Try the whole app. Create plays sample tracks. This copy does not use the internet.')}</div>
  <button class="big press" data-a="fDemo" style="margin-top:30px">${t('Continue')}</button></div>`)}
function openFirst(fromCreate){if(DEMO){openFirstDemo();return}if(CUST){openSignIn(N&&N.hasKey()?'in':'new');return}openOvl('o-first',`<div class="in" style="text-align:center"><div class="hdr" style="justify-content:center">${LOGO}</div>
  <div style="position:relative;width:230px;height:230px;margin:26px auto 0"><div style="position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from -135deg,rgba(255,255,255,.4) 0 1.2deg,transparent 1.2deg 9deg);-webkit-mask:radial-gradient(circle,transparent 100px,#000 101px,#000 112px,transparent 113px)"></div><img src="img/knob.png" style="position:absolute;left:20px;top:18px;width:190px;filter:drop-shadow(0 14px 14px rgba(0,0,0,.6))" alt=""></div>
  <div class="ttl" style="margin-top:22px">SetuBro Carmen</div><div class="mu" style="font:600 16px/1.45 Inter;margin:8px 10px 0">${t('Instrumental music from your words or your recordings, made with your own fal.ai key.')}</div>
  <input class="field glass" id="fI" type="password" autocomplete="off" placeholder="${esc(t('Paste your fal.ai API key'))}" style="margin-top:20px;text-align:left;padding:17px 18px">
  <div id="fMsg" class="mu" style="font:600 14px Inter;margin-top:8px;min-height:18px"></div>
  <div style="display:flex;gap:10px;justify-content:center;margin-top:6px"><button class="pill glass press" data-a="fTest">${t('Test key')}</button><button class="pill glass press" data-a="howkey">${t('How to get a key')} ↗</button></div>
  <div class="mu" style="font:600 13.5px Inter;margin-top:12px">${t('The key stays on this phone.')}</div>
  <button class="big press" data-a="fGo" style="margin-top:26px">${t('Continue')}</button>${fromCreate?'':`<button class="press mu" data-a="fSkip" style="font:700 15px Inter;margin-top:14px;padding:8px">${t('Look around first')}</button>`}</div>`)}

/* ======================= ERRORS ======================= */
function showError(raw,job){const m=String(raw||'');const kind=m.indexOf('|')>0?m.split('|')[0]:'OTHER';const msg=m.indexOf('|')>0?m.slice(m.indexOf('|')+1):m;
  const T=CUST?{AUTH:t('Please sign in'),NOCREDIT:t('Not enough credits'),NET:t('No internet connection'),BUSY:t('The music service is busy'),INPUT:t('These settings could not be used'),OTHER:t('Track not made')}[kind]:{NOKEY:t('Add your fal.ai key'),KEY:t('fal.ai did not accept your key'),CREDIT:t('fal.ai credit is empty'),NET:t('No internet connection'),BUSY:t('fal.ai is busy'),INPUT:t('fal.ai could not use these settings'),OTHER:t('Track not made')}[kind]||t('Track not made');
  const btn=CUST&&kind==='AUTH'?`<button class="big press" data-a="acSignIn" style="margin-top:22px">${t('Sign in')}</button>`:CUST&&kind==='NOCREDIT'?`<button class="big press" data-a="acBuy" style="margin-top:22px">${t('Buy credits')}</button>`:kind==='NOKEY'||kind==='KEY'?`<button class="big press" data-a="key" style="margin-top:22px">${t('Add key')}</button>`:(job?`<button class="big press" data-a="retry" data-v="${job}" style="margin-top:22px">${t('Try again')}</button>`:'');
  openSheet(`<div style="text-align:center"><div style="width:72px;height:72px;border-radius:50%;margin:6px auto 0;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 35%,#c8303a,#7d141b);border:3px solid #EDEFF2;box-shadow:0 8px 16px rgba(0,0,0,.5),0 0 22px rgba(255,60,60,.3)">${sv(I.alert,30)}</div>
  <div class="h2" style="margin-top:14px">${T}</div><div class="mu" style="font:600 15.5px/1.45 Inter;margin:8px 12px 0">${esc(t(msg))}${job?' '+t('Your settings are kept.'):''}</div>${btn}<button class="big glass press" data-a="sheetDone" style="margin-top:12px">${t('Close')}</button></div>`)}
const failed={};

/* ======================= RECORD ======================= */
let recSel=null,recFilter='All',recOn=false,recT0=0,recTimer=null;
function selRec(){return D.recs.find(x=>x.id===recSel)||D.recs[0]}
function rRec(){const el=$('s-rec');let list=D.recs.slice().sort((a,b)=>b.created-a.created);if(recFilter==='Hums')list=list.filter(r=>!(r.made&&r.made.length));if(recFilter==='Made into music')list=list.filter(r=>r.made&&r.made.length);
  const s=list.find(x=>x.id===recSel)||list[0];const pl=s&&P.playing&&P.url===s.file;
  el.innerHTML=`<div class="in"><div class="hdr">${MARK}<div class="h1" style="margin:0 auto">${t('Record')}</div>${circBtn('recSearch',sv(I.search,20))}</div>
  <div class="pills" style="margin-top:16px">${['All','Hums','Made into music'].map(f=>`<button class="pill press ${recFilter===f?'wpill':'glass'}" data-a="recF" data-v="${f}">${t(f)}</button>`).join('')}</div>
  ${s?`<div class="glass card" style="margin-top:6px"><div style="display:flex;justify-content:space-between;gap:10px"><div style="font:700 18px Inter;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(s.title)}</div><span class="mu" style="font:600 16px Inter">${fmt(s.dur)}</span></div><div class="mu" style="font:600 15px Inter;margin-top:2px">${esc(when(s.created))}${s.made&&s.made.length?' · '+t('Made into music'):''}</div>
   <div style="margin-top:14px">${wave('rw-'+s.id,s.pk,50,40,P.url===s.file&&P.dur?P.pos/P.dur:0)}</div>
   <div style="display:flex;gap:10px;margin-top:16px;align-items:center"><button class="pill wpill press" data-a="m_makeMusic" data-v="${s.id}" style="height:50px;font-size:17.5px">✦ ${t('Make music')}</button><button class="circ ${pl?'wpill':'glass'} press" id="recPlayBtn" data-p="${pl}" data-a="playRecBtn" data-v="${s.id}" style="width:48px;height:48px">${pl?'<svg width="16" height="16" viewBox="0 0 24 24" fill="#151A21"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>':'<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M7 4l13 8-13 8z"/></svg>'}</button><button class="circ glass press" data-a="m_shareFile" data-v="${s.id}" style="width:48px;height:48px">${sv(I.share,18)}</button><button class="dots" data-a="moreRec" data-v="${s.id}" style="margin-left:auto">⋮</button></div></div>`:`<div class="glass card empty" style="margin-top:6px"><div class="h2">${t('No recordings yet')}</div><div class="mu" style="font:600 15px/1.45 Inter;margin-top:6px">${t('Hum a tune, play a riff or record any sound. Then turn it into music.')}</div></div>`}
  <div style="margin-top:8px;padding-bottom:200px">${list.filter(r=>r!==s).map(r=>`<div class="row press" data-a="openRec" data-v="${r.id}">${thumb(r)}<div class="x"><div>${esc(r.title)}</div><span>${esc(when(r.created))} · ${fmt(r.dur)}</span></div><button class="dots" data-a="moreRec" data-v="${r.id}">⋮</button></div>`).join('')}</div></div>`;
  if(s){recSel=s.id;needPeaks(s);bindSeek($('rw-'+s.id),()=>s.dur,(f,end)=>{if(end)playTrack(s,f*s.dur)})}
  rRecPanel()}
function rRecPanel(){$('recPanel').innerHTML=`<div class="recpanel"><div id="recClock" style="font:800 30px Inter;margin-top:18px;font-variant-numeric:tabular-nums">${recOn?'00:00.0':'00:00.0'}</div><div style="margin-top:12px"><button class="recbtn press ${recOn?'':'idle'}" id="recBtn" data-a="recBtn" aria-label="${t(recOn?'Stop':'Record')}"><i></i></button></div></div>`}
function recClock(){if(!recOn)return;const ms=now()-recT0;const c=$('recClock');if(c){const s=ms/1000;c.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+Math.floor((s*10)%10)}const lv=N?N.recLevel():0;const b=$('recBtn');if(b)b.style.boxShadow=`0 0 0 2px rgba(0,0,0,.45),0 10px 20px rgba(0,0,0,.55),0 0 ${30+lv*60}px rgba(255,60,60,${.35+lv*.5}),inset 0 2px 2px rgba(255,255,255,.35)`}
async function recToggle(){if(!N){toast(t('This works in the phone app'));return}
  if(!recOn){if(!N.micAllowed()){N.askMic();return}if(!N.recStart()){toast(t('Could not start the microphone'));return}if(P.playing){P.playing=false}recOn=true;recT0=now();buzz(20);rRecPanel();recTimer=setInterval(recClock,80);return}
  clearInterval(recTimer);recOn=false;const r=await N.recStop();buzz(20);rRecPanel();const b=$('recBtn');if(b)b.style.boxShadow='';
  if(!r){toast(t('The recording was too short'));return}const o=JSON.parse(r);if(o.duration<1){N.deleteFile(o.url);toast(t('The recording was too short'));return}
  const n=D.recs.length+1;const rec={id:uid(),kind:'rec',title:t('Recording')+' '+n,file:o.url,name:o.name,dur:o.duration,created:now(),made:[]};D.recs.unshift(rec);recSel=rec.id;save();rRec();toast(t('Saved'))}
function openMakeMusic(id){const r=D.recs.find(x=>x.id===id);if(!r)return;const st={style:S.style,mood:S.mood};
  const draw=()=>openSheet(`<div class="h2">${t('Make music from this')}</div><div class="mu" style="font:600 15px/1.45 Inter;margin-top:6px">${esc(r.title)} · ${fmt(r.dur)}. ${DEMO?t('Demo: a sample track will play.'):CUST?t('Your recording becomes an instrumental track of the same length.'):t('fal.ai turns your recording into an instrumental track of the same length.')}</div>
   <div class="lab">${t('STYLE')}</div><div class="wrap">${STYLES.map(s=>`<button class="chip press ${st.style===s?'wpill':'glass'}" data-a="mmS" data-v="${s}">${t(s)}</button>`).join('')}</div>
   <div class="lab">${t('MOOD')}</div><div class="wrap">${MOODS.map(s=>`<button class="chip press ${st.mood===s?'wpill':'glass'}" data-a="mmM" data-v="${s}">${t(s)}</button>`).join('')}</div>
   <input class="field glass" id="mmP" placeholder="${esc(t('Extra words, like flute and soft drums (optional)'))}" style="margin-top:16px" value="${esc(st.words||'')}">
   <div class="mu" style="font:600 13.5px/1.45 Inter;margin-top:10px">${t('This is new: humming may come out close to the original. Try a few styles.')}</div>
   <button class="big press" data-a="mmGo" data-v="${r.id}" style="margin-top:16px">✦ ${t('Make music')} <small>${DEMO?t('Demo'):CUST?crLabel(crRemix(r.dur)):'~'+money(0.0002*Math.max(10,r.dur))}</small></button>`);
  MM={st,draw,r};draw()}
let MM=null;
function startRemix(r,st){if(!N)return;if(!N.hasKey()){closeSheet();openFirst(true);return}if(CUST&&S.credits!=null&&crRemix(r.dur)>S.credits){closeSheet();openBuy(t('This needs')+' '+crLabel(crRemix(r.dur))+'. '+t('You have')+' '+crLabel(S.credits)+'.');return}if(D.jobs.length>=3){toast(t('3 tracks are already being made. Please wait.'));return}
  const tags=[st.words,STAG[st.style],MTAG[st.mood],'instrumental'].filter(Boolean).join(', ');const title=r.title+' · '+t(st.style);
  const id=N.remix(JSON.stringify({url:r.file,tags,originalTags:'humming, solo voice, a cappella, home recording',title}));if(!id){toast(t('Could not start. Please try again.'));return}
  if(CUST&&S.credits!=null)S.credits=Math.max(0,S.credits-crRemix(r.dur));
  D.jobs.unshift({id,kind:'remix',recId:r.id,title,stage:'sent',pos:-1,started:now(),times:{sent:now()},settings:{style:st.style,mood:st.mood,prompt:st.words||'',dur:r.dur,quality:'Best',versions:1,bpm:0},versions:1,cost:0.0002*Math.max(10,r.dur)});
  save();closeSheet();rDock();openComposing(id);if(N.askNotifications)N.askNotifications()}

/* ======================= NATIVE EVENTS ======================= */
window.__native=function(json){let e;try{e=JSON.parse(json)}catch(x){return}
  if(e.type==='api'){apiDone(e);return}
  if(CUST&&(e.type==='done'||e.type==='error'))setTimeout(refreshMe,400);
  const j=e.job&&D.jobs.find(x=>x.id===e.job);
  if(e.type==='status'&&j&&e.stage==='waitnet'){j.net=true;if(compId===j.id&&stack.indexOf('o-comp')>=0){$('o-comp').innerHTML=compHtml(j.id);updComposing()}}
  else if(e.type==='demoseed'){const seen=S.demoSeeded||[];let added=0;const base=now();
    (e.items||[]).forEach((it,i)=>{if(seen.indexOf(it.key)>=0)return;seen.push(it.key);if(D.tracks.some(x=>x.file===it.url||x.title===it.title))return;
      const set={prompt:'',style:it.style,mood:it.mood,bpm:0,key:'',keyShort:'',time:'',dur:Math.round(it.dur||0),quality:'Best',versions:1};
      D.tracks.push({id:'demo_'+it.key.replace(/[^A-Za-z0-9]/g,''),kind:'gen',title:it.title,ver:'',style:it.style,mood:it.mood,bpm:0,key:'',time:'',dur:Math.round(it.dur||0),file:it.url,name:it.name,fav:false,prompt:'',created:base-1000*(i+1),settings:set,quality:'Best',demo:true});added++});
    S.demoSeeded=seen;save();if(added){D.tracks.filter(x=>x.demo).forEach(needPeaks);rerender();rDock()}}
  else if(e.type==='status'&&j){j.net=false;j.stage=e.stage;j.pos=e.position;if(!j.times[e.stage])j.times[e.stage]=now();save();if(compId===j.id&&stack.indexOf('o-comp')>=0){$('o-comp').innerHTML=compHtml(j.id);updComposing()}}
  else if(e.type==='done'&&j){D.jobs=D.jobs.filter(x=>x!==j);const s=j.settings;const made=(e.files||[]).map((f,i)=>({id:uid(),job:j.id,kind:j.kind==='remix'?'remix':'gen',title:f.title||j.title,ver:e.files.length>1?String.fromCharCode(65+i):'',style:s.style,mood:s.mood,bpm:e.bpm||s.bpm||0,key:s.keyShort||e.key||'',time:s.time||'',dur:Math.round(f.dur||e.duration||s.dur||0),file:f.url,name:f.name,seed:f.seed,fav:false,prompt:s.prompt||'',created:now()+i,settings:s,quality:s.quality}));
    D.tracks=made.concat(D.tracks);D.spend.push({ts:now(),cost:j.cost||0});if(j.kind==='remix'){const r=D.recs.find(x=>x.id===j.recId);if(r){r.made=(r.made||[]).concat(made.map(m=>m.id))}}save();made.forEach(needPeaks);rDock();
    const onComp=compId===j.id&&stack.indexOf('o-comp')>=0;if(onComp){closeOvl('o-comp');openVersions(j.id)}else toast(made.length>1?t('2 versions ready')+': '+j.title:t('Your track is ready')+': '+j.title);
    if(S.autoPlay&&made[0])playTrack(made[0]);rerender()}
  else if(e.type==='error'){if(j){D.jobs=D.jobs.filter(x=>x!==j);failed[j.id]=j;save();rDock();if(compId===j.id)closeOvl('o-comp');rerender();if(!/cancel/i.test(e.message))showError(e.message,j.id)}else if(pendingEdits[e.job]){delete pendingEdits[e.job];toast(t('Could not make the edited copy.'))}}
  else if(e.type==='trimmed'){const src=findAny(pendingEdits[e.job]);delete pendingEdits[e.job];if(!src)return;
    if(src.kind==='rec'){const r={id:uid(),kind:'rec',title:src.title+' · '+t('edit'),file:e.url,name:e.name,dur:e.duration,created:now(),made:[]};D.recs.unshift(r);recSel=r.id}
    else{const n=Object.assign({},src,{id:uid(),job:null,kind:'edit',title:src.title+(src.ver?' '+src.ver:'')+' · '+t('edit'),ver:'',file:e.url,name:e.name,dur:e.duration,pk:null,fav:false,created:now(),seedArt:src.seedArt||src.id});D.tracks.unshift(n);needPeaks(n)}
    save();rerender();toast(t('Saved as a new copy'))}
  else if(e.type==='peaks'){const o=peaksWait[e.url];delete peaksWait[e.url];const all=D.tracks.concat(D.recs).filter(x=>x.file===e.url);all.forEach(x=>{x.pk=(e.peaks||[]).map(v=>Math.round(v*100)/100);if(e.duration&&!x.dur)x.dur=Math.round(e.duration*10)/10});if(all.length){save();
    all.forEach(x=>{['npW','vw-'+x.id,'rw-'+x.id,'tW'].forEach(id=>{const el=$(id);if(!el)return;const n=el.children.length;const b=bars(x.pk,n);for(let i=0;i<n;i++)el.children[i].style.height=Math.max(6,b[i]*100)+'%'})})}}
  else if(e.type==='player'){if(e.event==='ended'){P.playing=false;if(!previewing){const q=queue();const i=q.findIndex(x=>x.id===P.cur);if(i>=0&&i<q.length-1&&curTrack()&&curTrack().kind!=='rec')playTrack(q[i+1]);else refreshPlayUI(true)}else{previewing=false}}else if(e.event==='next')step(1);else if(e.event==='prev')step(-1);else if(e.event==='playing'){P.playing=true}else if(e.event==='paused'){P.playing=false}else if(e.event==='error'){P.playing=false;toast(t('Could not play this file'))}renderTabs();refreshPlayUI(true)}
  else if(e.type==='keytest'){const m=e.ok?t('Key works'):e.message==='NET'?t('No internet connection'):e.message==='NOKEY'?t('Paste a key first'):e.message==='UNSURE'?t('Could not confirm the key. Make a short track to check.'):t('fal.ai did not accept this key');['kMsg','fMsg'].forEach(id=>{const el=$(id);if(el){el.textContent=m;el.style.color=e.ok?'#34C759':'#FF8A80'}})}
  else if(e.type==='perm'){if(e.what==='mic'&&e.granted)recToggle();else if(e.what==='mic')toast(t('Microphone permission is needed to record'))}
  else if(e.type==='toast'){toast(t({saved:'Saved',savefail:'Could not save the file',nofile:'Audio file not found',preparing:'Preparing the WAV file…',nosaveapp:'No app found to save files',noshareapp:'No app found to share'}[e.key]||e.key))}
  else if(e.type==='open'){const tr=D.tracks.find(x=>x.job===e.job);if(tr){closeAllOverlays();go('create');openVersions(e.job)}}
};

/* ======================= TAPS ======================= */
document.addEventListener('click',ev=>{const tb=ev.target.closest('[data-tab]');if(tb){go(tb.dataset.tab);return}
  const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
  switch(a){
  case 'undo':if(undoFn){undoFn();undoFn=null;$('toast').classList.remove('on')}break;
  case 'create':startCreate();break;
  case 'style':S.style=v;save();rCreate();buzz(6);break;
  case 'tag':toggleTag(v);buzz(6);break;
  case 'wnOk':closeSheet();break;
  case 'whatsnew':openWhatsNew();break;
  case 'foldLyr':S.lyrOpen=S.lyrOpen===false;save();rCreate();break;
  case 'foldSty':S.styOpen=S.styOpen===false;save();rCreate();break;
  case 'instr':S.instr=S.instr===false;save();rCreate();buzz(6);if(S.instr===false){const l=$('cLyr');if(l&&!l.value.trim())setTimeout(()=>l.focus(),80)}break;
  case 'addAudio':{if(!D.recs.length){go('rec');toast(t('Record something first, then make music from it'));break}
    openPick('Make music from a recording',D.recs.slice(0,10).map(r=>[r.id,esc(r.title)+` <span class="mu" style="margin-left:8px;font-weight:600">${fmt(r.dur)}</span>`]),'','pickRecMM');break}
  case 'pickRecMM':closeSheet();setTimeout(()=>openMakeMusic(v),320);break;
  case 'addVoice':go('rec');toast(t('Record your voice or humming, then tap Make music'));break;
  case 'lyrLib':{const L=D.lyrSaved||[];if(!L.length){toast(t('No saved lyrics yet. Lyrics you use are kept here.'));break}
    openPick('Saved lyrics',L.slice(0,12).map((x,i)=>[String(i),esc(x.split('\n').filter(l=>l.trim()&&!/^\[/.test(l.trim()))[0]||x.slice(0,40))]),'','pickLyr');break}
  case 'pickLyr':{const L=D.lyrSaved||[];const x=L[+v];if(x){S.lyrics=x;S.instr=false;save()}closeSheet();rCreate();break}
  case 'lyrWand':{if((S.lyrics||'').trim()){toast(t('The lyrics box already has words'));break}
    S.lyrics='[Verse]\n\n\n[Chorus]\n\n\n[Verse]\n\n\n[Chorus]\n';S.instr=false;save();rCreate();toast(t('Write your lines under each part'));const l=$('cLyr');if(l){l.focus();l.setSelectionRange(8,8)}buzz(8);break}
  case 'lyrFull':case 'styFull':{const ly=a==='lyrFull';const val=ly?(S.lyrics||''):(S.prompt||'');
    openSheet(`<div class="h2">${ly?t('Lyrics'):t('Styles')}</div><textarea class="prompt field glass" id="fullTa" maxlength="${ly?3000:480}" style="margin-top:14px;height:52vh;max-height:none;padding:14px 16px;border-radius:22px;overflow:auto" placeholder="${esc(ly?t('Type in your lyrics'):t('Describe the music you want, or tap a style'))}">${esc(val)}</textarea><button class="big press" data-a="fullDone" style="margin-top:16px">${t('Done')}</button>`,()=>{const ta=$('fullTa');if(ta){if(ly){S.lyrics=ta.value;if(ta.value.trim())S.instr=false}else S.prompt=ta.value;save();rCreate()}});break}
  case 'fullDone':closeSheet();break;
  case 'tagShuffle':{tagOff+=5;const r=$('tagRow');if(r){r.innerHTML=tagPills();r.scrollLeft=0}buzz(6);break}
  case 'mood':S.mood=v;save();rCreate();buzz(6);break;
  case 'surprise':{const L=SURPRISE[detectStyle(S.prompt)||STYLES[Math.floor(Math.random()*STYLES.length)]]||SURPRISE.Cinematic;let p;do{p=L[Math.floor(Math.random()*L.length)]}while(p===S.prompt&&L.length>1);S.prompt=p;save();const ta=$('cPrompt');ta.value=p;autoGrow(ta);paintTags();buzz(10);break}
  case 'quality':if(tab==='set')openPick('Quality',[['Best',t('Best')],['Fast',t('Fast · half price')]],S.quality,'setQ');else{S.quality=S.quality==='Best'?'Fast':'Best';save();rCreate();toast(S.quality==='Fast'?t('Fast: half price, quicker'):t('Best: richest sound'))}break;
  case 'setQ':S.quality=v;save();closeSheet();rSet();break;
  case 'presets':preTab='Presets';openPresets();break;
  case 'sound':openSound();break;
  case 'sheetDone':closeSheet();break;
  case 'tap':tapTempo();break;
  case 'bpm':S.bpm=Math.max(40,Math.min(200,S.bpm+(+v)));$('sBpm').textContent=S.bpm;setSmallKnob();buzz(4);break;
  case 'scale':S.scale=v;refreshSound();break;case 'note':S.note=v;refreshSound();break;case 'time':S.time=v;refreshSound();break;
  case 'len':S.dur=+v;refreshSound();break;case 'lenCustom':openCustomLen();break;
  case 'q':S.quality=v;refreshSound();break;case 'ver':S.versions=+v;refreshSound();break;
  case 'closeComp':closeOvl('o-comp');break;
  case 'cancelJob':{if(N)N.cancel(v);D.jobs=D.jobs.filter(x=>x.id!==v);save();closeOvl('o-comp');rDock();rerender();toast(t('Cancelled'));break}
  case 'openJob':openComposing(v);break;
  case 'closeVer':closeOvl('o-ver');break;
  case 'vplay':{const tr=findAny(v);if(P.url===tr.file){togglePlay()}else playTrack(tr,0);rVersions();break}
  case 'keep':{const tr=findAny(v);const others=D.tracks.filter(x=>x.job===tr.job&&x.id!==tr.id);tr.fav=true;const removed=others.map(o=>({o,i:D.tracks.indexOf(o)}));D.tracks=D.tracks.filter(x=>others.indexOf(x)<0);if(others.some(o=>o.file===P.url)&&N){N.stop();P.url='';P.playing=false}save();closeOvl('o-ver');rerender();
    toast(others.length?t('Kept')+' '+(tr.ver||'')+'. '+t('The other version was removed.'):t('Kept'),others.length?()=>{removed.forEach(r=>D.tracks.splice(r.i,0,r.o));save();rerender()}:null);setTimeout(()=>{others.forEach(o=>{if(D.tracks.indexOf(o)<0&&N)N.deleteFile(o.file)})},5600);break}
  case 'keepBoth':D.tracks.filter(x=>x.job===verJob).forEach(x=>x.fav=true);save();closeOvl('o-ver');toast(t('Both versions kept'));rerender();break;
  case 'ab':switchAB();break;
  case 'again':{const tr=D.tracks.find(x=>x.job===verJob)||curTrack();if(tr&&tr.settings){closeOvl('o-ver');startCreate({settings:tr.settings,title:tr.title})}break}
  case 'variation':case 'm_variation':{const tr=findAny(v)||curTrack();if(tr&&tr.settings){closeSheet();closeOvl('o-ver');startCreate({settings:Object.assign({},tr.settings,{versions:1}),seed:tr.seed!=null?tr.seed:Math.floor(Math.random()*1e9),title:tr.title+' ≈'})}else toast(t('This track has no saved settings'));break}
  case 'toggle':togglePlay();break;case 'prev':step(-1);break;case 'next':step(1);break;
  case 'loop':S.loop=!S.loop;if(N)N.setLoop(S.loop);save();rPlay();break;
  case 'fav':{const tr=findAny(v);tr.fav=!tr.fav;save();rPlay();buzz(10);toast(tr.fav?t('Kept'):t('Removed from Kept'));break}
  case 'npDown':go(lastTab&&lastTab!=='play'?lastTab:'lib');break;
  case 'more':openMore(v||P.cur);break;case 'moreRec':openMore(v);break;
  case 'playRow':{const tr=findAny(v);if(P.cur===v&&P.playing){go('play');break}playTrack(tr,0);go('play');break}
  case 'libF':libFilter=v;rLib();buzz(6);break;
  case 'search':searchOn=!searchOn;if(!searchOn)libSearch='';rLib();break;
  case 'sort':openPick('Sort',[['new',t('Newest')],['name',t('Name')],['bpm',t('BPM')]],S.sort,'setSort');break;
  case 'setSort':S.sort=v;save();closeSheet();rLib();break;
  case 'm_reuse':{const tr=findAny(v);if(tr&&tr.settings){applySettings(tr.settings);closeSheet();go('create');toast(t('Settings loaded. Press Create.'))}else toast(t('This track has no saved settings'));break}
  case 'm_trim':closeSheet();openTrim(v);break;
  case 'm_saveFile':{const tr=findAny(v);closeSheet();if(!N)break;if(S.fileType==='WAV'&&tr.kind!=='rec')N.saveWav(tr.file,exportName(tr));else N.save(tr.file,exportName(tr));break}
  case 'm_shareFile':{const tr=findAny(v);closeSheet();if(N)N.share(tr.file,exportName(tr),t('Share'));break}
  case 'm_toSetu':{const tr=findAny(v);closeSheet();if(N)N.share(tr.file,exportName(tr),t('Send to SetuBro PRO'));break}
  case 'm_rename':doRename(v);break;
  case 'rnSave':{const tr=findAny(v);const n=$('rnI').value.trim();if(n){tr.title=n;save()}closeSheet();rerender();break}
  case 'm_delete':closeSheet();doDelete(v);break;
  case 'm_makeMusic':closeSheet();setTimeout(()=>openMakeMusic(v),sheetOn?0:10);break;
  case 'm_playRec':case 'playRecBtn':{const r=findAny(v);closeSheet();if(P.url===r.file){togglePlay()}else playTrack(r,0);if(tab==='rec')rRec();break}
  case 'mmS':MM.st.style=v;MM.st.words=($('mmP')||{}).value;MM.draw();break;case 'mmM':MM.st.mood=v;MM.st.words=($('mmP')||{}).value;MM.draw();break;
  case 'mmGo':MM.st.words=($('mmP')||{}).value||'';startRemix(MM.r,MM.st);break;
  case 'openRec':recSel=v;if(tab!=='rec')go('rec');else rRec();break;
  case 'recF':recFilter=v;rRec();break;case 'recSearch':go('lib');libFilter='Recordings';rLib();break;
  case 'recBtn':recToggle();break;
  case 'key':if(DEMO)break;closeSheet();openKeySheet();break;
  case 'kTest':{const k=$('kI').value;$('kMsg').textContent=t('Checking…');$('kMsg').style.color='';if(N)N.testKey(k);break}
  case 'kSave':{const k=$('kI').value.trim();if(k.length<8){$('kMsg').textContent=t('That key looks too short');break}const ok=N&&N.setKey(k);closeSheet();rSet();toast(ok?t('Key saved on this phone'):t('Could not save the key'));break}
  case 'kRemove':if(N)N.clearKey();closeSheet();rSet();toast(t('Key removed'));break;
  case 'spend':if(DEMO)break;openSpend();break;
  case 'fDemo':S.firstDone=true;save();closeOvl('o-first');break;
  case 'ftype':openPick('File type',[['WAV','WAV'],['FLAC',t('Original (FLAC)')]],S.fileType,'setFT');break;
  case 'setFT':S.fileType=v;save();closeSheet();rSet();break;
  case 'autoplay':S.autoPlay=!S.autoPlay;save();rSet();break;
  case 'haptics':S.haptics=!S.haptics;save();rSet();buzz(10);break;
  case 'lang':openPick('Language',[['en','English'],['bn','বাংলা']],S.lang,'setLang');break;
  case 'setLang':S.lang=v;document.documentElement.lang=v;save();closeSheet();renderAll();break;
  case 'howkey':if(N)N.openUrl('https://fal.ai/dashboard/keys');break;
  case 'closeTrim':closeOvl('o-trim');break;case 'trimSave':trimSave();break;case 'trimPrev':trimPreview();break;
  case 'closePre':closeOvl('o-pre');break;
  case 'preTab':preTab=v;$('o-pre').innerHTML=preHtml();break;
  case 'usePre':{const p=D.presets.find(x=>x.id===v);applySettings(p.s);closeOvl('o-pre');go('create');rCreate();toast(t('Preset loaded'));break}
  case 'delPre':ev.stopPropagation();D.presets=D.presets.filter(x=>x.id!==v);save();$('o-pre').innerHTML=preHtml();break;
  case 'savePre':openSheet(`<div class="h2">${t('Save current settings')}</div><input class="field glass" id="pnI" maxlength="40" placeholder="${esc(t('Preset name'))}" value="${esc(titleFrom(S.prompt,S.style))}" style="margin-top:14px"><button class="big press" data-a="pnSave" style="margin-top:16px">${t('Save')}</button>`);break;
  case 'pnSave':{const n=$('pnI').value.trim()||titleFrom(S.prompt,S.style);D.presets.unshift({id:uid(),name:n,s:{prompt:S.prompt,style:S.style,mood:S.mood,bpm:S.bpm,keyShort:keyShort(),time:S.time,dur:S.dur,quality:S.quality,versions:S.versions}});save();closeSheet();$('o-pre').innerHTML=preHtml();break}
  case 'useHist':{const h=D.history[+v];applySettings(h.settings||{prompt:h.prompt});closeOvl('o-pre');go('create');rCreate();toast(t('Settings loaded. Press Create.'));break}
  case 'fTest':{const k=$('fI').value;$('fMsg').textContent=t('Checking…');$('fMsg').style.color='';if(N)N.testKey(k);break}
  case 'fGo':{const k=$('fI').value.trim();if(k.length>=8){if(N&&N.setKey(k))toast(t('Key saved on this phone'));else{$('fMsg').textContent=t('Could not save the key');break}}else if(!(N&&N.hasKey())){$('fMsg').textContent=t('Paste your key to make music, or look around first.');$('fMsg').style.color='#FF8A80';if(stack.indexOf('o-first')>=0&&!$('o-first').querySelector('[data-a="fSkip"]'))break;break}S.firstDone=true;save();closeOvl('o-first');rSet();break}
  case 'fSkip':S.firstDone=true;save();closeOvl('o-first');break;
  case 'retry':{const j=failed[v];closeSheet();if(j){if(j.kind==='remix'){const r=D.recs.find(x=>x.id===j.recId);if(r)startRemix(r,{style:j.settings.style,mood:j.settings.mood,words:j.settings.prompt})}else startCreate({settings:j.settings,title:j.title})}break}
  }
});
$('dim').addEventListener('click',closeSheet);
let lastTab='create';const _go=go;go=function(k){if(k!==tab)lastTab=tab;_go(k)};

function renderAll(){renderTabs();render(tab);if(stack.indexOf('o-pre')>=0)$('o-pre').innerHTML=preHtml();if(tab!=='create')rCreate();rDock()}


/* ======================= CUSTOMER ACCOUNT (customer app only) ======================= */
/* The customer app has no fal.ai key. It signs in to the SetuBro server, which holds the key, counts credits and takes bKash payments.
   The owner's bKash number is never stored here: the server sends it only on the payment step, after a pack is picked. */
const crOf=(dur,ver,q)=>Math.ceil(dur*ver*(q==='Fast'?1:2)/20);
const crRemix=d=>Math.ceil(Math.max(10,Math.min(600,d||10))/30);
const crLabel=n=>(S.lang==='bn'?bnNum(n):n)+' '+t(n===1?'credit':'credits');
const bnNum=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const taka=n=>'৳'+(S.lang==='bn'?bnNum(n):n);
const PACKS_DEF=[{id:'starter',name:'Starter',price:99,credits:60},{id:'plus',name:'Plus',price:299,credits:200},{id:'pro',name:'Pro',price:799,credits:600}];
const AC={cfg:null,pending:0,pay:null,busy:false,mode:'new'};
const apiWait={};let apiN=0;
function api(method,path,body){return new Promise(res=>{if(!N||!N.api){res({code:0,j:{detail:t('This works in the phone app')}});return}const cb='c'+(++apiN);apiWait[cb]=res;N.api(method,path,body?JSON.stringify(body):'',cb);setTimeout(()=>{if(apiWait[cb]){delete apiWait[cb];res({code:0,j:{detail:t('No internet connection'),code:'NET'}})}},30000)})}
function apiDone(e){const f=apiWait[e.cb];if(!f)return;delete apiWait[e.cb];let j={};try{j=JSON.parse(e.body||'{}')}catch(x){}f({code:e.code,j})}
function acMsg(id,m,bad){const el=$(id);if(!el)return;el.textContent=m||'';el.style.color=bad?'#FF8A80':'#34C759'}
function loadCfg(){if(!CUST)return Promise.resolve();return api('GET','/v1/config').then(r=>{if(r.code===200){AC.cfg=r.j;S.acSupport=r.j.support||'';save()}})}
function refreshMe(){if(!CUST||!N.hasKey())return;api('GET','/v1/me').then(r=>{if(r.code===200){S.credits=r.j.user.credits;S.acPhone=r.j.user.phone;S.acName=r.j.user.name;AC.pending=r.j.pending||0;save();rDock();if(tab==='set')rSet()}else if(r.code===401||r.code===403){signedOut(r.j.detail)}})}
function signedOut(msg){N.setToken('');S.credits=null;S.acPhone='';S.acName='';save();rDock();if(tab==='set')rSet();openSignIn('in',msg)}
const packs=()=>(AC.cfg&&AC.cfg.packs)||PACKS_DEF;
const songsFor=c=>Math.floor(c/crOf(120,1,'Best'));

function openSignIn(mode,msg){if(mode)AC.mode=mode;const nw=AC.mode==='new';const free=AC.cfg?AC.cfg.free_credits:20;
  const seg=(m,l)=>`<button class="pill press ${AC.mode===m?'wpill':''}" data-a="acMode" data-v="${m}" style="flex:1;height:42px;${AC.mode===m?'color:#151A21':'background:transparent'}">${l}</button>`;
  openOvl('o-first',`<div class="in" style="text-align:center"><div class="hdr" style="justify-content:center">${LOGO}</div>
  <div style="margin-top:22px"><img src="img/carmen.png" alt="carmen" style="height:40px;display:inline-block"></div>
  <div class="mu" style="font:600 16px/1.45 Inter;margin:12px 14px 0">${t('Music from your words or your voice. Sign in to start.')}</div>
  <div class="glass" style="display:flex;gap:4px;padding:4px;border-radius:999px;margin:22px 0 0">${seg('new',t('New account'))}${seg('in',t('Sign in'))}</div>
  ${nw?`<input class="field glass" id="acName" autocomplete="name" maxlength="60" placeholder="${esc(t('Your name'))}" style="margin-top:14px;text-align:left" value="${esc(S.acNameDraft||'')}">`:''}
  <input class="field glass" id="acPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="${esc(t('Mobile number, 01…'))}" style="margin-top:12px;text-align:left" value="${esc(S.acPhoneDraft||'')}">
  <input class="field glass" id="acPw" type="password" autocomplete="${nw?'new-password':'current-password'}" maxlength="128" placeholder="${esc(nw?t('Make a password, 6 or more letters'):t('Password'))}" style="margin-top:12px;text-align:left">
  <div id="acMsgI" class="mu" style="font:600 14px/1.4 Inter;margin-top:10px;min-height:20px">${esc(msg||'')}</div>
  <button class="big press" data-a="acGo" style="margin-top:8px">${nw?t('Create account'):t('Sign in')}${nw&&free?` <small>${crLabel(free)} ${t('free')}</small>`:''}</button>
  ${nw?'':`<button class="press mu" data-a="acForgot" style="font:700 15px Inter;margin-top:16px;padding:8px">${t('Forgot password?')}</button>`}
  <div class="mu" style="font:600 13px/1.45 Inter;margin:18px 8px 0">${t('Your number is only used for your account.')}</div></div>`);
  if(msg)acMsg('acMsgI',msg,true)}

function acSubmit(){if(AC.busy)return;const nw=AC.mode==='new';const phone=($('acPhone').value||'').trim(),pw=$('acPw').value||'',name=nw?($('acName').value||'').trim():'';
  S.acPhoneDraft=phone;if(nw)S.acNameDraft=name;
  if(!/^(\+?880|0)1[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,''))){acMsg('acMsgI',t('Please enter an 11-digit mobile number that starts with 01.'),true);return}
  if(pw.length<6){acMsg('acMsgI',t('The password needs at least 6 characters.'),true);return}
  AC.busy=true;acMsg('acMsgI',t('Please wait…'));const btn=document.querySelector('[data-a="acGo"]');if(btn)btn.disabled=true;
  api('POST',nw?'/v1/auth/signup':'/v1/auth/login',{phone,password:pw,name}).then(r=>{AC.busy=false;if(btn)btn.disabled=false;
    if(r.code===200&&r.j.token&&N.setToken(r.j.token)){S.credits=r.j.user.credits;S.acPhone=r.j.user.phone;S.acName=r.j.user.name;S.firstDone=true;S.acPhoneDraft='';S.acNameDraft='';save();closeOvl('o-first');rDock();renderAll();
      toast(nw?(S.credits?t('Welcome. You have')+' '+crLabel(S.credits)+'.':t('Welcome')):t('Signed in'));refreshMe()}
    else acMsg('acMsgI',t(r.j.detail||'Could not sign in. Please try again.'),true)})}

function acForgot(){const sp=S.acSupport||(AC.cfg&&AC.cfg.support)||'';openSheet(`<div class="h2">${t('Forgot password?')}</div>
  <div class="mu" style="font:600 15.5px/1.5 Inter;margin-top:8px">${t('Message SetuBro support from the number you signed up with. We will set a new password for you.')}</div>
  ${sp?`<button class="big press" data-a="acWa" style="margin-top:20px">${t('Message on WhatsApp')}</button>`:''}<button class="big glass press" data-a="sheetDone" style="margin-top:12px">${t('Close')}</button>`)}
function acWa(){const sp=(S.acSupport||(AC.cfg&&AC.cfg.support)||'').replace(/\D/g,'');if(!sp)return;const n=sp.startsWith('0')?'88'+sp:sp;N.openUrl('https://wa.me/'+n)}

/* ---------- buy credits ---------- */
function openBuy(note){if(!CUST)return;if(!N.hasKey()){openSignIn('new');return}
  const row=p=>`<button class="glass press" data-a="acPack" data-v="${p.id}" style="display:flex;align-items:center;gap:14px;width:100%;border-radius:24px;padding:16px 16px 16px 18px;margin-top:12px;text-align:left${p.id==='plus'?';border-color:rgba(255,255,255,.34);box-shadow:0 0 16px rgba(255,255,255,.12)':''}">
    <div style="flex:1"><div style="font:800 18px Inter">${t(p.name)}${p.id==='plus'?` <span style="font:800 10.5px Inter;letter-spacing:1.4px;padding:3px 8px;border-radius:999px;background:#E3A577;color:#151A21;vertical-align:3px;margin-left:4px">${t('POPULAR')}</span>`:''}</div>
    <div style="font:700 15px Inter;margin-top:3px">${crLabel(p.credits)}</div><div class="mu" style="font:600 13.5px Inter;margin-top:2px">${S.lang==='bn'?'প্রায় '+bnNum(songsFor(p.credits))+'টি ২ মিনিটের ট্র্যাক':'About '+songsFor(p.credits)+' two-minute tracks'}</div></div>
    <div class="wpill" style="height:44px;padding:0 18px;border-radius:999px;display:flex;align-items:center;font:800 18px Inter;color:#151A21">${taka(p.price)}</div></button>`;
  openSheet(`<div class="h2">${t('Buy credits')}</div>${note?`<div style="font:700 15px/1.45 Inter;margin-top:6px;color:#E3A577">${esc(note)}</div>`:`<div class="mu" style="font:600 15px Inter;margin-top:6px">${t('You have')} ${crLabel(S.credits||0)}. ${t('A 2-minute track costs')} ${crLabel(crOf(120,1,'Best'))}.</div>`}
  ${packs().map(row).join('')}
  <div class="mu" style="font:600 13.5px/1.45 Inter;margin-top:14px">${t('Pay with bKash. Credits are added after we check your payment.')}</div>
  <button class="big glass press" data-a="acHist" style="margin-top:14px">${t('Payments')}${AC.pending?` <small>${S.lang==='bn'?bnNum(AC.pending):AC.pending} ${t('waiting')}</small>`:''}</button>`);
  if(!AC.cfg)loadCfg()}

function acPack(id){const p=packs().find(x=>x.id===id);if(!p)return;toast(t('Please wait…'));
  api('POST','/v1/payments/start',{pack:id}).then(r=>{if(r.code===401){closeSheet();signedOut(r.j.detail);return}
    if(r.code!==200){toast(t(r.j.detail||'Could not start. Please try again.'));return}AC.pay={pack:r.j.pack,number:r.j.number,type:r.j.type};$('toast').classList.remove('on');drawPay()})}
function drawPay(msg){const P2=AC.pay;if(!P2)return;const p=P2.pack;const step=(n,h)=>`<div style="display:flex;gap:12px;margin-top:14px"><div style="width:26px;height:26px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font:800 13px Inter;background:rgba(255,255,255,.12)">${S.lang==='bn'?bnNum(n):n}</div><div style="font:600 15.5px/1.45 Inter;flex:1">${h}</div></div>`;
  openSheet(`<div class="h2">${S.lang==='bn'?'বিকাশে '+taka(p.price)+' পে করুন':'Pay '+taka(p.price)+' with bKash'}</div><div class="mu" style="font:600 14.5px Inter;margin-top:4px">${t(p.name)} · ${crLabel(p.credits)}</div>
  <div class="glass card" style="margin-top:14px;padding:4px 16px 16px">
   ${step(1,S.lang==='bn'?`বিকাশ খুলে <b>${esc(t(P2.type||'Send Money'))}</b> বাছুন।`:`Open bKash and choose <b>${esc(P2.type||'Send Money')}</b>.`)}
   ${step(2,`${t('Send exactly')} <b>${taka(p.price)}</b> ${t('to this number')}:`)}
   <div style="display:flex;align-items:center;gap:10px;margin:10px 0 0 38px"><div id="payNo" style="font:800 24px Inter;letter-spacing:1px">${esc(P2.number)}</div><button class="pill glass press" data-a="acCopy" style="height:36px;padding:0 14px;font-size:14px">${t('Copy')}</button></div>
   ${step(3,t('bKash sends you a message with a TrxID, like 9JK3X7PQ2A. Enter it below.'))}</div>
  <input class="field glass" id="paySender" type="tel" inputmode="tel" maxlength="16" placeholder="${esc(t('The bKash number you paid from'))}" style="margin-top:14px" value="${esc(S.acPaySender||S.acPhone||'')}">
  <input class="field glass" id="payTrx" maxlength="14" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="${esc(t('TrxID'))}" style="margin-top:12px;text-transform:uppercase;letter-spacing:1.5px">
  <div id="payMsg" class="mu" style="font:600 14px/1.4 Inter;margin-top:10px;min-height:20px"></div>
  <button class="big press" data-a="acPaySend" style="margin-top:4px">${t('Send for checking')}</button>
  <div class="mu" style="font:600 13px/1.45 Inter;margin-top:12px;text-align:center">${t('Keep the bKash message until your credits arrive.')}</div>`,()=>{AC.pay=null});
  if(msg)acMsg('payMsg',msg,true)}
function acPaySend(){const P2=AC.pay;if(!P2||AC.busy)return;const sender=($('paySender').value||'').trim(),trx=($('payTrx').value||'').trim().toUpperCase().replace(/\s/g,'');
  if(!/^(\+?880|0)1[3-9]\d{8}$/.test(sender.replace(/[\s-]/g,''))){acMsg('payMsg',t('Please enter the bKash number you paid from (01…).'),true);return}
  if(!/^[A-Z0-9]{8,12}$/.test(trx)){acMsg('payMsg',t('The TrxID is the 10-letter code in your bKash message, like 9JK3X7PQ2A.'),true);return}
  AC.busy=true;acMsg('payMsg',t('Please wait…'));S.acPaySender=sender;save();
  api('POST','/v1/payments',{pack:P2.pack.id,sender,trxid:trx}).then(r=>{AC.busy=false;
    if(r.code===200){const p=P2.pack;AC.pay=null;AC.pending++;closeSheet();setTimeout(()=>openSheet(`<div style="text-align:center"><div style="width:72px;height:72px;border-radius:50%;margin:6px auto 0;display:flex;align-items:center;justify-content:center;background:#F2F3F5;box-shadow:0 0 22px rgba(255,255,255,.25)"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#151A21" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <div class="h2" style="margin-top:16px">${t('Sent for checking')}</div><div class="mu" style="font:600 15.5px/1.5 Inter;margin:8px 10px 0">${crLabel(p.credits)} ${t('are added as soon as we match your TrxID. You can keep using the app.')}</div>
      <button class="big press" data-a="sheetDone" style="margin-top:22px">${t('Done')}</button></div>`),350);if(tab==='set')rSet()}
    else if(r.code===401){closeSheet();signedOut(r.j.detail)}
    else acMsg('payMsg',t(r.j.detail||'Could not send. Please try again.'),true)})}

function openHist(){openSheet(`<div class="h2">${t('Payments')}</div><div id="histBox" class="mu" style="font:600 15px Inter;margin-top:14px">${t('Please wait…')}</div>`);
  api('GET','/v1/history').then(r=>{const b=$('histBox');if(!b)return;if(r.code!==200){b.textContent=t(r.j.detail||'Could not load. Please try again.');return}
    S.credits=r.j.user.credits;save();rDock();const ps=r.j.payments||[];AC.pending=ps.filter(x=>x.status==='pending').length;
    const pill=s=>{const m={pending:[t('Waiting'),'rgba(255,255,255,.14)','#fff'],approved:[t('Added'),'#34C759','#0B0D11'],rejected:[t('Not found'),'rgba(255,107,97,.18)','#FF8A80']}[s]||[s,'',''];return `<span style="font:800 11.5px Inter;letter-spacing:.6px;padding:5px 10px;border-radius:999px;background:${m[1]};color:${m[2]}">${m[0]}</span>`};
    const name=id=>{const p=packs().find(x=>x.id===id);return p?t(p.name):id};
    b.innerHTML=ps.length?ps.map(p=>`<div class="glass" style="border-radius:20px;padding:14px 16px;margin-top:10px;color:#fff"><div style="display:flex;align-items:center;gap:10px"><div style="font:800 16.5px Inter;flex:1">${esc(name(p.pack))} · ${taka(p.amount)}</div>${pill(p.status)}</div>
      <div class="mu" style="font:600 13.5px/1.45 Inter;margin-top:4px">${crLabel(p.credits)} · TrxID ${esc(p.trxid)} · ${new Date(p.created).toLocaleDateString(S.lang==='bn'?'bn-BD':'en-GB',{day:'numeric',month:'short'})}${p.note?'<br>'+esc(p.note):''}</div></div>`).join('')
      :`<div class="mu">${t('No payments yet.')}</div>`;
    if(tab==='set')rSet()})}

function acOut(){openSheet(`<div class="h2">${t('Sign out?')}</div><div class="mu" style="font:600 15.5px/1.5 Inter;margin-top:8px">${t('Your tracks stay on this phone. Your credits stay in your account.')}</div>
  <button class="big press" data-a="acOutGo" style="margin-top:20px">${t('Sign out')}</button><button class="big glass press" data-a="sheetDone" style="margin-top:12px">${t('Cancel')}</button>`)}
function acOutGo(){api('POST','/v1/auth/logout',{}).then(()=>{});closeSheet();N.setToken('');S.credits=null;S.acPhone='';S.acName='';save();rDock();rSet();setTimeout(()=>openSignIn('in'),300)}

const acActions={acMode:v=>{const ph=$('acPhone');if(ph)S.acPhoneDraft=ph.value;openSignIn(v)},acGo:acSubmit,acForgot,acWa,acBuy:()=>openBuy(),acPack,acCopy:()=>{if(AC.pay&&N.copyText){N.copyText(AC.pay.number);toast(t('Number copied'))}},acPaySend,acHist:openHist,acOut,acOutGo,acSignIn:()=>{closeSheet();openSignIn('in')}};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const f=acActions[b.dataset.a];if(f){ev.stopPropagation();f(b.dataset.v)}},true);

/* ---------- boot ---------- */
document.documentElement.lang=S.lang;
$('grain').style.backgroundImage=`url(${Cover.grainUrl()})`;
fit();renderTabs();rCreate();[150,600,1500].forEach(ms=>setTimeout(()=>{refreshInsets();renderTabs()},ms));$('recPanel').style.display='none';
if(N&&N.resumeJobs){let live=[];try{live=JSON.parse(N.resumeJobs())}catch(e){}D.jobs=D.jobs.filter(j=>live.indexOf(j.id)>=0)}// jobs fal.ai is still making are followed again after Android closed the app
else D.jobs=D.jobs.filter(j=>now()-j.started<30*60*1000);
save();rDock();pollLoop();
if(N){try{const s=JSON.parse(N.state());if(s.url){P.url=s.url;P.playing=s.playing;const tr=D.tracks.concat(D.recs).find(x=>x.file===s.url);if(tr)P.cur=tr.id}}catch(e){}
  const oj=N.openJob();if(oj&&D.tracks.some(x=>x.job===oj))setTimeout(()=>openVersions(oj),300)}
if(CUST){S.seenVer=NEWVER;loadCfg().then(()=>{if(tab==='set')rSet()});if(!N.hasKey())setTimeout(()=>openSignIn('new'),250);else refreshMe();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshMe()})}
else if(!S.firstDone){S.seenVer=NEWVER;setTimeout(()=>openFirst(false),250)}else if(S.seenVer!==NEWVER&&!DEMO)setTimeout(openWhatsNew,600);
if(DEMO&&N.demoSeed)N.demoSeed();
D.tracks.slice(0,12).forEach(needPeaks);
window.__app={openBuy,openSignIn,openHist,refreshMe,AC,go,openSound,openComposing,openVersions,openTrim,openPresets,openMore,openFirst,showError,openKeySheet,S,D,P,render,rerender,closeAllOverlays,openMakeMusic};
})();
