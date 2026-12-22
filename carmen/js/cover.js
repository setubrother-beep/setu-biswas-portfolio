/* SetuBro AI Music 2.0 — phone-drawn covers (free, no network). © Setu */
(function(){
  const PAL={
    cinematic:{sky:['#170807','#5e1a0d','#b8481a','#f1a04a'],sun:'#FFE9C2',hill:['#3a140b','#200a06','#0f0403'],water:false},
    lofi:{sky:['#0f0c26','#33255f','#a24f86','#f2ae8a'],sun:'#FFE0D2',hill:['#2a1d4a','#1a1232','#0c0819'],water:true},
    folk:{sky:['#0c1a27','#2b5873','#d3875a','#f5d08b'],sun:'#FFF3D2',hill:['#1d3240','#132430','#0a141b'],water:true},
    rock:{sky:['#050506','#1f0909','#741414','#e0442c'],sun:'#FFB59E',hill:['#1a0808','#0d0404','#050202'],water:false},
    ambient:{sky:['#061719','#0e4650','#58a39b','#cde6d6'],sun:'#F2FFF6',hill:['#143a40','#0b262b','#051417'],water:true},
    rec:{sky:['#140d0c','#4f3322','#a86f45','#e5bd86'],sun:'#FFEBC9',hill:['#3a2618','#24170e','#120b07'],water:false}
  };
  function key(style){
    const s=(style||'').toLowerCase();
    if(s.indexOf('lo')===0)return'lofi';if(s.indexOf('bangla')>=0||s.indexOf('folk')>=0)return'folk';
    if(s.indexOf('rock')>=0)return'rock';if(s.indexOf('cine')>=0)return'cinematic';if(s==='rec')return'rec';return'ambient';
  }
  function rng(seed){let h=2166136261;const str=String(seed);for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}let s=(h>>>0)||1;return()=>((s=Math.imul(s,48271)%2147483647)>>>0)/2147483647}
  let grainTile=null;
  function grain(){if(grainTile)return grainTile;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);grainTile=c;return c}
  function draw(seed,style,mood,S){
    const P=PAL[key(style)],r=rng(seed+'|'+style+'|'+mood),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
    const hz=S*(0.56+r()*0.1);
    let gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,P.sky[0]);gr.addColorStop(.45,P.sky[1]);gr.addColorStop(.8,P.sky[2]);gr.addColorStop(1,P.sky[3]);g.fillStyle=gr;g.fillRect(0,0,S,S);
    const sx=S*(0.28+r()*0.44),sy=hz-S*(0.06+r()*0.2),sr=S*(0.05+r()*0.035);
    let sg=g.createRadialGradient(sx,sy,0,sx,sy,S*0.55);sg.addColorStop(0,'rgba(255,240,210,.55)');sg.addColorStop(.25,'rgba(255,200,140,.18)');sg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sg;g.fillRect(0,0,S,S);
    g.fillStyle=P.sun;g.beginPath();g.arc(sx,sy,sr,0,7);g.fill();
    g.save();g.filter='blur('+Math.round(S*0.02)+'px)';for(let i=0;i<5;i++){g.fillStyle='rgba(255,235,215,'+(0.05+r()*0.08)+')';g.beginPath();g.ellipse(r()*S,hz*(0.25+r()*0.6),S*(0.2+r()*0.3),S*(0.015+r()*0.03),0,0,7);g.fill()}g.restore();
    const layers=3;
    for(let L=0;L<layers;L++){
      const base=hz-S*(0.16-L*0.055)*(0.7+r()*0.6),amp=S*(0.05+r()*0.07)*(1-L*0.2),f1=1+r()*2.5,f2=3+r()*5,p1=r()*7,p2=r()*7;
      g.beginPath();g.moveTo(0,S);for(let x=0;x<=S;x+=S/64){const t=x/S;g.lineTo(x,base-amp*(0.6*Math.sin(t*f1*Math.PI+p1)+0.4*Math.sin(t*f2*Math.PI+p2)))}g.lineTo(S,S);g.closePath();
      const lg=g.createLinearGradient(0,base-amp,0,hz+S*0.1);lg.addColorStop(0,P.hill[L]);lg.addColorStop(1,P.hill[Math.min(2,L+1)]);g.globalAlpha=0.75+L*0.12;g.fillStyle=lg;g.fill();g.globalAlpha=1;
    }
    if(P.water||r()<0.25){
      const wg=g.createLinearGradient(0,hz,0,S);wg.addColorStop(0,P.sky[2]);wg.addColorStop(.35,P.sky[1]);wg.addColorStop(1,P.sky[0]);g.globalAlpha=.92;g.fillStyle=wg;g.fillRect(0,hz,S,S-hz);g.globalAlpha=1;
      g.save();g.filter='blur('+Math.round(S*0.006)+'px)';for(let y=hz+2;y<S;y+=S*0.012){const w=sr*(1.2+(y-hz)/S*3)*(0.6+r()*0.8);g.fillStyle='rgba(255,230,190,'+(0.35*(1-(y-hz)/(S-hz)))+')';g.fillRect(sx-w/2+(r()-.5)*sr,y,w,S*0.004)}g.restore();
      g.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<40;i++){g.fillRect(r()*S,hz+r()*(S-hz),S*(0.03+r()*0.08),1)}
    }
    if(mood==='Dark'){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,S,S)}
    if(mood==='Calm'){g.fillStyle='rgba(255,240,230,.06)';g.fillRect(0,0,S,S)}
    if(mood==='Emotional'){g.globalCompositeOperation='soft-light';g.fillStyle='rgba(120,80,200,.35)';g.fillRect(0,0,S,S);g.globalCompositeOperation='source-over'}
    g.globalAlpha=.09;g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(grain(),'repeat');g.fillRect(0,0,S,S);g.globalCompositeOperation='source-over';g.globalAlpha=1;
    const vg=g.createRadialGradient(S/2,S*0.45,S*0.25,S/2,S/2,S*0.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,S,S);
    return c;
  }
  const cache=new Map();
  window.Cover={
    peek(seed,style,mood,S){return cache.get(seed+'|'+style+'|'+mood+'|'+S)||null},
    url(seed,style,mood,S){const k=seed+'|'+style+'|'+mood+'|'+S;let v=cache.get(k);if(!v){v=draw(seed,style,mood,S).toDataURL('image/jpeg',0.9);cache.set(k,v)}return v},
    png(seed,style,mood,S){return draw(seed,style,mood,S).toDataURL('image/jpeg',0.85)},
    grainUrl(){return grain().toDataURL('image/png')}
  };
})();
