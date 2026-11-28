window.Sound=(()=>{let AC,off=localStorage.lampMute==='1';
const ctx=()=>{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();return AC};
const run=f=>{if(off)return;try{f(ctx())}catch(_){}};
const beep=(f,d,ty,v,t0)=>run(c=>{const o=c.createOscillator(),k=c.createGain(),n=c.currentTime+(t0||0);o.type=ty;o.frequency.value=f;k.gain.setValueAtTime(v,n);k.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(k);k.connect(c.destination);o.start(n);o.stop(n+d)});
const horn=(f0,f1,t0,d,vib)=>run(c=>{const n=c.currentTime+t0,o=c.createOscillator(),lp=c.createBiquadFilter(),k=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0,n);o.frequency.linearRampToValueAtTime(f1,n+d);lp.type='lowpass';lp.frequency.value=900;
 k.gain.setValueAtTime(.0001,n);k.gain.linearRampToValueAtTime(.28,n+.04);k.gain.exponentialRampToValueAtTime(.001,n+d);
 if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=6;lg.gain.value=7;l.connect(lg);lg.connect(o.frequency);l.start(n);l.stop(n+d)}
 o.connect(lp);lp.connect(k);k.connect(c.destination);o.start(n);o.stop(n+d)});
const clap=()=>run(c=>{const len=Math.floor(c.sampleRate*.05),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
 const T=2.6;for(let i=0;i<130;i++){const t=Math.random()*T,s=c.createBufferSource(),f=c.createBiquadFilter(),k=c.createGain();s.buffer=buf;s.playbackRate.value=.8+Math.random()*.6;f.type='bandpass';f.frequency.value=1200+Math.random()*1800;f.Q.value=1.2;
  k.gain.value=(.15+Math.random()*.3)*Math.pow(Math.sin(Math.PI*t/T),.7);s.connect(f);f.connect(k);k.connect(c.destination);s.start(c.currentTime+t)}});
const api={right(){clap();beep(1047,.3,'triangle',.18)},
 wrong(none){if(none){horn(233,208,0,.4);horn(208,185,.45,.7,1)}else{horn(233,233,0,.35);horn(220,220,.4,.35);horn(208,208,.8,.35);horn(196,160,1.2,1.1,1)}},
 reveal(){beep(880,.25,'sine',.22);beep(1320,.4,'sine',.18,.12)},
 lock(){beep(440,.12,'square',.18);beep(440,.12,'square',.18,.18)},
 clap(){clap()},cheer(){clap();[523,659,784,1047].forEach((f,i)=>beep(f,.3,'triangle',.22,i*.1))},sad(){api.wrong(false)},ding(){api.reveal()}};
let au;
const wav=()=>{const n=2205,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,22050,true);v.setUint32(28,22050,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))};
const unlock=()=>{try{const c=ctx(),z=c.createBuffer(1,1,22050),p=c.createBufferSource();p.buffer=z;p.connect(c.destination);p.start(0);
 if(!au){au=new Audio(wav());au.loop=true}au.play().catch(()=>{})}catch(_){}};
['click','touchend','keydown'].forEach(e=>addEventListener(e,unlock,true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state!=='running')AC.resume()});
// One small floating button opens a tray with the sound switch, the reactions (host) and a "save progress" link (guests).
window.Dock=(()=>{let fab,tray,t,sw;
 const sv=d=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
 IC={on:sv('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>'),off:sv('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/>')},
 safe=(n,k)=>`calc(${n}px + env(safe-area-inset-${k},0px))`;
 const open=v=>{tray.style.display=v?'flex':'none';fab.setAttribute('aria-expanded',String(v));clearTimeout(t);if(v)t=setTimeout(()=>open(false),9000)};
 function ensure(){if(fab||!document.body)return;
  fab=document.createElement('button');fab.type='button';fab.id='dockfab';fab.setAttribute('aria-label','Sound and reactions');fab.setAttribute('aria-haspopup','true');fab.setAttribute('aria-expanded','false');
  fab.style.cssText='position:fixed;right:'+safe(14,'right')+';bottom:'+safe(14,'bottom')+';z-index:60;width:46px;height:46px;min-width:0;padding:0;margin:0;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(7,10,20,.82);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 22px -8px rgba(0,0,0,.8)';
  tray=document.createElement('div');tray.setAttribute('role','group');tray.setAttribute('aria-label','Sound and reactions');
  tray.style.cssText='position:fixed;right:'+safe(14,'right')+';bottom:'+safe(68,'bottom')+';z-index:60;display:none;flex-direction:column;align-items:stretch;gap:8px;padding:10px;border-radius:20px;background:rgba(7,10,20,.94);border:1px solid rgba(255,255,255,.18);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);max-width:calc(100vw - 28px);box-shadow:0 18px 40px -12px rgba(0,0,0,.8)';
  fab.onclick=e=>{e.stopPropagation();open(tray.style.display==='none')};
  document.addEventListener('click',e=>{if(tray.style.display!=='none'&&!tray.contains(e.target))open(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tray.style.display!=='none'){open(false);fab.focus()}});
  tray.addEventListener('click',()=>{clearTimeout(t);t=setTimeout(()=>open(false),9000)});
  document.body.append(tray,fab);
  const st=document.createElement('style');st.textContent='body{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}';document.head.appendChild(st);icon()}
 function icon(){if(fab)fab.innerHTML=(localStorage.lampMute==='1')?IC.off:IC.on}
 function add(node,first){ensure();if(!tray)return;first?tray.insertBefore(node,tray.firstChild):tray.appendChild(node)}
 return{add,icon,ensure}})();
addEventListener('DOMContentLoaded',()=>{Dock.ensure();
 const b=document.createElement('button');b.type='button';
 b.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:18px;width:100%;min-width:190px;padding:10px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-weight:700;font-size:.92rem;cursor:pointer';
 const sync=()=>{b.innerHTML='<span>Sound</span><span style="padding:2px 12px;border-radius:999px;font-size:.8rem;background:'+(off?'rgba(255,255,255,.14)':'#FFC857')+';color:'+(off?'#fff':'#2A1700')+'">'+(off?'Off':'On')+'</span>';b.setAttribute('aria-pressed',String(!off));Dock.icon()};sync();
 b.onclick=()=>{off=!off;localStorage.lampMute=off?'1':'0';sync();if(!off)api.reveal()};Dock.add(b,true);
 try{if(typeof sb!=='undefined'&&!/profile\.html$/.test(location.pathname))sb.auth.getUser().then(({data})=>{const u=data&&data.user;if(u&&u.is_anonymous){const a=document.createElement('a');a.href='profile.html#acct';a.textContent='Save my progress';
  a.style.cssText='display:block;text-align:center;padding:10px 14px;border-radius:14px;background:linear-gradient(180deg,#FFD479,#FF9F1C);color:#2A1700;font-weight:800;font-size:.9rem;text-decoration:none';Dock.add(a)}})}catch(_){}});
return api})();
