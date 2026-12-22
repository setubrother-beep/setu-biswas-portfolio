/* SetuBro Carmen iPhone bridge — © Setu
   Implements the same window.SetuNative interface the Android 2.0.5 customer
   app uses, for iPhone Safari/PWA and for the Swift WKWebView wrapper.
   Customer mode only: no fal.ai key on the phone; the existing Carmen
   backend holds the key, counts credits and takes bKash payments. */
(function(){
'use strict';
var API='https://setubro-carmen-api.setubrother.workers.dev';
var native=(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.carmen)||null;
var sync=window.__carmenSync||{};
window.__carmenSync=sync;
function post(method,args){try{native.postMessage({method:method,args:args||{}})}catch(e){}}
function uid(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36)}
function emit(e){if(window.__native)window.__native(JSON.stringify(e))}
function token(){return sync.token||localStorage.getItem('carmen_token')||''}
function setToken(t){sync.token=t||'';try{t?localStorage.setItem('carmen_token',t):localStorage.removeItem('carmen_token')}catch(e){}if(native)post('setToken',{token:t||''});return true}

/* ---------- local audio files (IndexedDB) ---------- */
var dbP=null;
function db(){if(dbP)return dbP;dbP=new Promise(function(res,rej){var r=indexedDB.open('setubro-carmen',1);r.onupgradeneeded=function(){r.result.createObjectStore('files',{keyPath:'id'})};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}});return dbP}
function idbPut(rec){return db().then(function(d){return new Promise(function(res,rej){var tx=d.transaction('files','readwrite');tx.objectStore('files').put(rec);tx.oncomplete=res;tx.onerror=function(){rej(tx.error)}})})}
function idbGet(id){return db().then(function(d){return new Promise(function(res,rej){var q=d.transaction('files').objectStore('files').get(id);q.onsuccess=function(){res(q.result||null)};q.onerror=function(){rej(q.error)}})})}
function idbDel(id){return db().then(function(d){return new Promise(function(res){var tx=d.transaction('files','readwrite');tx.objectStore('files').delete(id);tx.oncomplete=res;tx.onerror=res})})}
var urlCache={};
function storeBlob(blob,name){var id=uid();var rec={id:id,blob:blob,name:name||('carmen-'+id),type:blob.type||'audio/mpeg',created:Date.now()};return idbPut(rec).then(function(){return 'idb:'+id})}
function blobOf(ref){
  if(!ref)return Promise.reject(new Error('nofile'));
  if(ref.indexOf('idb:')===0)return idbGet(ref.slice(4)).then(function(r){if(!r)throw new Error('nofile');return r.blob});
  return fetch(ref).then(function(r){if(!r.ok)throw new Error('nofile');return r.blob()});
}
function playableUrl(ref){
  if(urlCache[ref])return Promise.resolve(urlCache[ref]);
  if(ref.indexOf('idb:')!==0)return Promise.resolve(ref);
  return blobOf(ref).then(function(b){var u=URL.createObjectURL(b);urlCache[ref]=u;return u});
}
function extOf(blob,name){
  var m=/\.([a-z0-9]{2,5})$/i.exec(name||'');if(m)return m[1].toLowerCase();
  var t=(blob&&blob.type)||'';
  if(t.indexOf('wav')>=0)return 'wav';if(t.indexOf('flac')>=0)return 'flac';
  if(t.indexOf('mp4')>=0||t.indexOf('m4a')>=0||t.indexOf('aac')>=0)return 'm4a';
  if(t.indexOf('ogg')>=0)return 'ogg';return 'mp3';
}
function safeName(n){return String(n||'SetuBro Track').replace(/[\\/:*?"<>|]+/g,' ').trim()||'SetuBro Track'}

/* ---------- WAV helpers (recordings, trim/fade, WAV export) ---------- */
var AC=window.AudioContext||window.webkitAudioContext;
function decode(blob){return blob.arrayBuffer().then(function(ab){var ctx=new AC();return ctx.decodeAudioData(ab).then(function(buf){ctx.close&&ctx.close();return buf})})}
function wavBlob(buffer,start,end,fadeIn,fadeOut){
  var sr=buffer.sampleRate,ch=Math.min(2,buffer.numberOfChannels);
  var s0=Math.max(0,Math.floor((start||0)*sr)),s1=Math.min(buffer.length,Math.ceil((end==null?buffer.duration:end)*sr));
  var len=Math.max(1,s1-s0),fi=Math.floor((fadeIn||0)*sr),fo=Math.floor((fadeOut||0)*sr);
  var bytes=44+len*ch*2,out=new ArrayBuffer(bytes),v=new DataView(out);
  function str(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}
  str(0,'RIFF');v.setUint32(4,bytes-8,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);
  v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,sr,true);v.setUint32(28,sr*ch*2,true);
  v.setUint16(32,ch*2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,len*ch*2,true);
  var chans=[];for(var c=0;c<ch;c++)chans.push(buffer.getChannelData(c));
  var o=44;
  for(var i=0;i<len;i++){
    var g=1;if(fi>0&&i<fi)g=i/fi;if(fo>0&&i>len-fo)g=Math.min(g,(len-i)/fo);
    for(var c2=0;c2<ch;c2++){var x=Math.max(-1,Math.min(1,chans[c2][s0+i]*g));v.setInt16(o,x<0?x*32768:x*32767,true);o+=2}
  }
  return new Blob([out],{type:'audio/wav'});
}
function blobToDataUri(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=rej;r.readAsDataURL(blob)})}
function durationOf(blob){return new Promise(function(res){var done=false;var fin=function(d){if(!done){done=true;res(d)}};setTimeout(function(){fin(0)},3000);var a=new Audio();var u=URL.createObjectURL(blob);a.preload='metadata';a.onloadedmetadata=function(){var d=a.duration;URL.revokeObjectURL(u);fin(isFinite(d)?d:0)};a.onerror=function(){URL.revokeObjectURL(u);fin(0)};a.src=u})}

/* ---------- backend API (PWA path; native wrapper does this in Swift) ---------- */
function apiFetch(method,url,body){
  var h={accept:'application/json'};var t=token();if(t)h.authorization='Bearer '+t;
  var opt={method:method,headers:h};
  if(body!=null&&body!==''){h['content-type']='application/json';opt.body=typeof body==='string'?body:JSON.stringify(body)}
  return fetch(url.indexOf('http')===0?url:API+url,opt);
}
function api(method,path,body,cb){
  if(native){post('api',{method:method,path:path,body:body||'',cb:cb});return}
  apiFetch(method,path,body).then(function(r){return r.text().then(function(text){emit({type:'api',cb:cb,code:r.status,body:text})})})
  .catch(function(){emit({type:'api',cb:cb,code:0,body:JSON.stringify({detail:'No internet connection',code:'NET'})})});
}

/* ---------- generation jobs ---------- */
var jobs={};
try{jobs=JSON.parse(localStorage.getItem('carmen_jobs')||'{}')}catch(e){jobs={}}
function saveJobs(){try{localStorage.setItem('carmen_jobs',JSON.stringify(jobs))}catch(e){}}
function jobError(id,msg){delete jobs[id];saveJobs();emit({type:'error',job:id,message:msg});notify('Carmen',msg)}
function notify(title,body){
  try{
    if(native){post('notify',{title:title,body:body});return}
    if(window.Notification&&Notification.permission==='granted'&&document.hidden){
      if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(function(r){r.showNotification(title,{body:body,icon:'icon-192.png'})});
      else new Notification(title,{body:body});
    }
  }catch(e){}
}
function audioItems(out){
  var items=[];
  function push(x){if(!x)return;if(typeof x==='string'){items.push({url:x});return}
    var u=x.url||x.audio_url||x.file_url;if(u)items.push({url:u,seed:x.seed,duration:x.duration||x.duration_sec,title:x.title})}
  if(!out)return items;
  (out.audios||[]).forEach(push);push(out.audio);(out.files||[]).forEach(push);push(out);
  var seen={},uniq=[];items.forEach(function(i){if(!seen[i.url]){seen[i.url]=1;uniq.push(i)}});
  return uniq.slice(0,2);
}
function finishJob(id,out,title){
  var items=audioItems(out);
  if(!items.length){jobError(id,'OTHER|The music service finished but sent no audio. Nothing was saved.');return}
  emit({type:'status',job:id,stage:'saving',position:-1});
  Promise.all(items.map(function(it,i){
    return fetch(it.url).then(function(r){if(!r.ok)throw new Error('dl');return r.blob()}).then(function(blob){
      var name=safeName(title)+(items.length>1?' '+String.fromCharCode(65+i):'')+'.'+extOf(blob,it.url);
      return Promise.all([storeBlob(blob,name),durationOf(blob)]).then(function(x){
        return {url:x[0],name:name,dur:it.duration||x[1]||0,seed:it.seed,title:title};
      });
    });
  })).then(function(files){
    delete jobs[id];saveJobs();
    emit({type:'done',job:id,files:files,duration:files[0]&&files[0].dur});
    notify('SetuBro Carmen','Your track is ready: '+title);
  }).catch(function(){jobError(id,'NET|Could not download the track. Please try again.')});
}
function pollJob(id){
  var j=jobs[id];if(!j||j.polling)return;j.polling=true;
  var started=j.started||Date.now();
  function step(){
    if(!jobs[id])return;
    if(Date.now()-started>20*60*1000){jobError(id,'BUSY|The music service took too long. Please try again later.');return}
    apiFetch('GET',j.statusUrl).then(function(r){
      return r.json().catch(function(){return{}}).then(function(s){
        if(r.status===401||r.status===403){jobError(id,'AUTH|Please sign in to make music.');return}
        if(r.status===410||r.status===404){jobError(id,'OTHER|This track is no longer here. Your credits were given back.');return}
        var st=s.status||'IN_QUEUE';
        if(st==='COMPLETED'){
          apiFetch('GET',j.responseUrl).then(function(rr){
            return rr.json().catch(function(){return null}).then(function(out){
              if(!rr.ok||!out){jobError(id,rr.status===422?'INPUT|The track could not be made. Your credits were given back.':'BUSY|The music service is busy. Please try again.');return}
              finishJob(id,out,j.title);
            });
          }).catch(function(){setTimeout(step,4000)});
          return;
        }
        emit({type:'status',job:id,stage:st==='IN_PROGRESS'?'composing':'queue',position:(s.queue_position==null?-1:s.queue_position)});
        setTimeout(step,3000);
      });
    }).catch(function(){
      emit({type:'status',job:id,stage:'waitnet',position:-1});
      setTimeout(step,5000);
    });
  }
  step();
}
function submitJob(id,model,input,title){
  if(!token()){setTimeout(function(){jobError(id,'AUTH|Please sign in to make music.')},50);return}
  emit({type:'status',job:id,stage:'sent',position:-1});
  apiFetch('POST','/v1/queue/'+model,input).then(function(r){
    return r.json().catch(function(){return{}}).then(function(j){
      if(!r.ok||!j.status_url){
        var kind=r.status===401||r.status===403?'AUTH':r.status===402?'NOCREDIT':r.status===422?'INPUT':'BUSY';
        jobError(id,kind+'|'+(j.detail||'Could not start. Please try again.'));return;
      }
      jobs[id]={statusUrl:j.status_url,responseUrl:j.response_url,cancelUrl:j.cancel_url||'',title:title,started:Date.now()};
      saveJobs();pollJob(id);
    });
  }).catch(function(){jobError(id,'NET|No internet connection')});
}
function generate(json){
  var p;try{p=JSON.parse(json)}catch(e){return ''}
  var id=uid();
  if(native){post('generate',{id:id,payload:p});return id}
  var input={prompt:p.prompt||'',lyrics:p.lyrics||'',duration:p.durationSec||120,bpm:p.bpm,
    key_scale:p.key,time_signature:String(p.time||'4/4').charAt(0),thinking:p.thinking!==false,
    num_outputs:p.versions||1};
  if(p.seed!=null)input.seed=p.seed;
  if(p.sde)input.infer_method='sde';
  setTimeout(function(){submitJob(id,'fal-ai/ace-step-1.5',input,p.title||'SetuBro Track')},30);
  return id;
}
function remix(json){
  var p;try{p=JSON.parse(json)}catch(e){return ''}
  var id=uid();
  blobOf(p.url).then(function(blob){
    return decode(blob).then(function(buf){return wavBlob(buf)}).catch(function(){return blob});
  }).then(function(wav){return blobToDataUri(wav)}).then(function(uri){
    if(native){post('remix',{id:id,payload:{audio_url:uri,tags:p.tags,original_tags:p.originalTags,title:p.title}});return}
    submitJob(id,'fal-ai/ace-step/audio-to-audio',
      {audio_url:uri,tags:p.tags||'',original_tags:p.originalTags||'humming'},p.title||'SetuBro Track');
  }).catch(function(){jobError(id,'OTHER|Could not read the recording.')});
  return id;
}
function cancel(id){
  if(native){post('cancel',{id:id});return}
  var j=jobs[id];delete jobs[id];saveJobs();
  if(j&&j.cancelUrl)apiFetch('PUT',j.cancelUrl).catch(function(){});
}

/* ---------- player ---------- */
var audio=new Audio();audio.preload='auto';audio.setAttribute('playsinline','');
var curRef='',curTitle='',loop=false,hasPrev=false,hasNext=false;
function playerEvent(ev){emit({type:'player',event:ev})}
audio.addEventListener('ended',function(){if(loop){audio.currentTime=0;audio.play()}else playerEvent('ended')});
audio.addEventListener('playing',function(){playerEvent('playing');mediaState()});
audio.addEventListener('pause',function(){playerEvent('paused');mediaState()});
audio.addEventListener('error',function(){if(curRef)playerEvent('error')});
function mediaState(){
  try{
    if(!('mediaSession' in navigator))return;
    navigator.mediaSession.metadata=new MediaMetadata({title:curTitle||'SetuBro Carmen',artist:'SetuBro Carmen',
      artwork:sync.art?[{src:sync.art,sizes:'512x512',type:'image/png'}]:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]});
    navigator.mediaSession.playbackState=audio.paused?'paused':'playing';
    navigator.mediaSession.setActionHandler('play',function(){audio.play()});
    navigator.mediaSession.setActionHandler('pause',function(){audio.pause()});
    navigator.mediaSession.setActionHandler('previoustrack',hasPrev?function(){playerEvent('prev')}:null);
    navigator.mediaSession.setActionHandler('nexttrack',hasNext?function(){playerEvent('next')}:null);
    navigator.mediaSession.setActionHandler('seekto',function(d){if(d.seekTime!=null)audio.currentTime=d.seekTime});
  }catch(e){}
}
function play(json){
  var p;try{p=JSON.parse(json)}catch(e){return}
  curRef=p.url;curTitle=p.title||'';
  playableUrl(p.url).then(function(u){
    if(audio.src!==u)audio.src=u;
    var go=function(){try{audio.currentTime=p.start||0}catch(e){}audio.play().catch(function(){playerEvent('error')});mediaState()};
    if(audio.readyState>=1)go();else{audio.addEventListener('loadedmetadata',go,{once:true});audio.load()}
  }).catch(function(){playerEvent('error')});
}
function state(){
  return JSON.stringify({url:curRef,playing:!audio.paused&&!audio.ended,
    pos:audio.currentTime||0,dur:isFinite(audio.duration)?audio.duration:0,ready:audio.readyState>=1});
}

/* ---------- recording ---------- */
var micOk=false,rec=null,recChunks=[],recStream=null,analyser=null,level=0,recT0=0,lastRec=null;
function askMic(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){emit({type:'perm',what:'mic',granted:false});return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
    micOk=true;recStream=s;setupAnalyser(s);
    emit({type:'perm',what:'mic',granted:true});
  }).catch(function(){micOk=false;emit({type:'perm',what:'mic',granted:false})});
}
function setupAnalyser(stream){
  try{
    var ctx=new AC();var src=ctx.createMediaStreamSource(stream);
    analyser=ctx.createAnalyser();analyser.fftSize=512;src.connect(analyser);
    var data=new Uint8Array(analyser.fftSize);
    (function tick(){if(!analyser)return;analyser.getByteTimeDomainData(data);
      var sum=0;for(var i=0;i<data.length;i++){var x=(data[i]-128)/128;sum+=x*x}
      level=Math.min(1,Math.sqrt(sum/data.length)*3);requestAnimationFrame(tick)})();
  }catch(e){}
}
function recStart(){
  if(!recStream||!window.MediaRecorder)return false;
  try{
    if(audio&&!audio.paused)audio.pause();
    recChunks=[];rec=new MediaRecorder(recStream);
    rec.ondataavailable=function(e){if(e.data&&e.data.size)recChunks.push(e.data)};
    rec.onstop=function(){
      var raw=new Blob(recChunks,{type:rec.mimeType||'audio/mp4'});
      var dur=(Date.now()-recT0)/1000;
      decode(raw).then(function(buf){return wavBlob(buf)}).catch(function(){return raw}).then(function(blob){
        var name='Recording '+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.'+extOf(blob,'');
        return storeBlob(blob,name).then(function(ref){lastRec={url:ref,name:name,duration:dur}});
      }).catch(function(){lastRec=null});
    };
    rec.start(250);recT0=Date.now();return true;
  }catch(e){return false}
}
function recStop(){
  if(!rec)return Promise.resolve('');
  var r=rec;rec=null;
  var dur=(Date.now()-recT0)/1000;
  return new Promise(function(resolve){
    r.onstop=function(){
      var raw=new Blob(recChunks,{type:r.mimeType||'audio/mp4'});
      if(dur<0.4||!raw.size){resolve('');return}
      decode(raw).then(function(buf){return wavBlob(buf)}).catch(function(){return raw}).then(function(blob){
        var name='Recording '+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.'+extOf(blob,'');
        return storeBlob(blob,name).then(function(ref){resolve(JSON.stringify({url:ref,name:name,duration:dur}))});
      }).catch(function(){resolve('')});
    };
    try{r.stop()}catch(e){resolve('')}
  });
}

/* ---------- peaks / trim ---------- */
function peaks(ref,n){
  blobOf(ref).then(decode).then(function(buf){
    var ch=buf.getChannelData(0),out=[],block=Math.max(1,Math.floor(ch.length/(n||96)));
    for(var i=0;i<(n||96);i++){var m=0;for(var j=0;j<block;j+=Math.max(1,Math.floor(block/64))){var x=Math.abs(ch[i*block+j]||0);if(x>m)m=x}out.push(Math.round(m*1000)/1000)}
    emit({type:'peaks',url:ref,peaks:out,duration:buf.duration});
  }).catch(function(){emit({type:'peaks',url:ref,peaks:[],duration:0})});
}
function trimFade(json){
  var p;try{p=JSON.parse(json)}catch(e){return ''}
  var id=uid();
  blobOf(p.url).then(decode).then(function(buf){
    var blob=wavBlob(buf,p.start,p.end,p.fadeIn,p.fadeOut);
    var name='Edit '+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.wav';
    return storeBlob(blob,name).then(function(ref){
      emit({type:'trimmed',job:id,url:ref,name:name,duration:Math.max(0,(p.end||buf.duration)-(p.start||0))});
    });
  }).catch(function(){emit({type:'error',job:id,message:'OTHER|Could not make the edited copy.'})});
  return id;
}

/* ---------- save / share ---------- */
function download(blob,name){
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000);
  emit({type:'toast',key:'saved'});
}
function shareBlob(blob,name,title){
  var file=null;
  try{file=new File([blob],name,{type:blob.type||'audio/mpeg'})}catch(e){}
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
    navigator.share({files:[file],title:title||name}).catch(function(){});
    return;
  }
  download(blob,name);
}
function saveFile(ref,name,wav){
  blobOf(ref).then(function(blob){
    if(wav&&blob.type.indexOf('wav')<0){
      return decode(blob).then(function(buf){return wavBlob(buf)}).then(function(b){shareBlob(b,safeName(name)+'.wav',name)});
    }
    shareBlob(blob,safeName(name)+'.'+extOf(blob,''),name);
  }).catch(function(){emit({type:'toast',key:'nofile'})});
}
function shareFile(ref,name,title){
  if(native&&ref.indexOf('carmen-file://')===0){post('share',{ref:ref,name:name,title:title});return}
  blobOf(ref).then(function(blob){shareBlob(blob,safeName(name)+'.'+extOf(blob,''),title)})
  .catch(function(){emit({type:'toast',key:'nofile'})});
}

/* ---------- insets ---------- */
function insets(){
  var probe=document.createElement('div');
  probe.style.cssText='position:fixed;top:0;left:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.documentElement.appendChild(probe);
  var cs=getComputedStyle(probe);
  var top=parseFloat(cs.paddingTop)||0,bot=parseFloat(cs.paddingBottom)||0;
  probe.remove();
  var kb=0;
  if(window.visualViewport)kb=Math.max(0,window.innerHeight-window.visualViewport.height-window.visualViewport.offsetTop);
  return [Math.round(top),Math.round(bot),Math.round(kb)].join(',');
}
if(window.visualViewport)window.visualViewport.addEventListener('resize',function(){
  if(window.__insets){var p=insets().split(',');window.__insets(+p[0],+p[1],+p[2])}
});

/* ---------- the bridge ---------- */
window.SetuNative={
  customer:function(){return true},
  demo:function(){return false},
  demoTracks:function(){return 2},
  demoSeed:function(){},
  hasKey:function(){return !!token()},
  keyHint:function(){var t=token();return t?t.slice(-4):''},
  setKey:function(){return false},
  clearKey:function(){setToken('')},
  testKey:function(){emit({type:'keytest',ok:false,message:'NOKEY'})},
  setToken:setToken,
  api:api,
  generate:generate,
  remix:remix,
  cancel:cancel,
  resumeJobs:function(){
    if(native)return JSON.stringify(sync.jobs||[]);
    var ids=Object.keys(jobs);
    ids.forEach(function(id){jobs[id].polling=false;pollJob(id)});
    return JSON.stringify(ids);
  },
  openJob:function(){return sync.openJob||''},
  play:play,
  pause:function(){audio.pause()},
  resume:function(){audio.play().catch(function(){})},
  stop:function(){audio.pause();audio.removeAttribute('src');audio.load();curRef=''},
  seek:function(sec){try{audio.currentTime=sec}catch(e){}},
  state:state,
  setLoop:function(v){loop=!!v;audio.loop=!!v},
  setHasNext:function(p,n){hasPrev=!!p;hasNext=!!n;mediaState()},
  setArt:function(dataUrl){sync.art=dataUrl;mediaState()},
  peaks:peaks,
  trimFade:trimFade,
  save:function(ref,name){saveFile(ref,name,false)},
  saveWav:function(ref,name){saveFile(ref,name,true)},
  share:shareFile,
  deleteFile:function(ref){
    if(native&&ref.indexOf('carmen-file://')===0){post('deleteFile',{ref:ref});return}
    if(ref&&ref.indexOf('idb:')===0)idbDel(ref.slice(4));
    if(urlCache[ref]){URL.revokeObjectURL(urlCache[ref]);delete urlCache[ref]}
  },
  micAllowed:function(){return micOk},
  askMic:askMic,
  recStart:recStart,
  recStop:recStop,
  recLevel:function(){return rec?level:0},
  askNotifications:function(){
    if(native){post('askNotifications',{});return}
    try{if(window.Notification&&Notification.permission==='default')Notification.requestPermission()}catch(e){}
  },
  openUrl:function(url){if(native){post('openUrl',{url:url});return}window.open(url,'_blank')},
  copyText:function(text){
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).catch(function(){})}
    else{var ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()}
  },
  tick:function(){try{if(navigator.vibrate)navigator.vibrate(8)}catch(e){}},
  insets:insets
};
document.addEventListener('visibilitychange',function(){if(window.__vis)window.__vis(!document.hidden)});
})();
