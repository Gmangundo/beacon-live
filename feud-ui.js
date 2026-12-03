if(!window.esc)window.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Beacon shared helpers: animated avatar characters, unlock levels and the character picker.
window.AVATARS=['🦁','🐑','🦊','🐼','🐸','🐵','🐰','🕊️','🐙','🔥','🐨','🐻','🐯','🦄','👑','🐲','🦅','🐺'];
window.AVATAR_LV={'🐙':2,'🔥':2,'🐨':3,'🐻':3,'🐯':4,'🦄':4,'👑':5,'🐲':5,'🦅':7,'🐺':10};  // everything else is free at level 1
window.auraOf=lv=>lv>=10?'aura-rainbow':lv>=8?'aura-neon':lv>=5?'aura-gold':lv>=3?'aura-soft':'';
window.levelOf=xp=>Math.floor(Math.sqrt((xp||0)/100))+1;
window.Av=(()=>{
 const seed=s=>[...String(s)].reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,7);
 function html(e,o={}){const n=seed(e+(o.name||'')),hue=(seed(e)%12)*30;
  return `<span class="pav ${o.cls||''}" style="--s:${typeof o.size==='string'?o.size:(o.size||48)+'px'};--bg:hsl(${hue} 55% 30%);--dl:-${(n%30)/10}s;--d:${(32+n%20)/10}s"><i>${esc(e)}</i></span>`}
 // level of the signed-in player (1 for brand-new players)
 async function level(){try{const s=await sb.auth.getSession();if(!s.data.session)return 1;const{data}=await sb.rpc('my_profile');return data?levelOf(data.xp):1}catch(_){return 1}}
 // character picker: locked characters show the level they unlock at
 function picker(box,note,o){let cur=o.cur,lv=o.level||1;
  const draw=()=>{box.innerHTML=AVATARS.map(e=>{const need=AVATAR_LV[e]||1,lock=need>lv;return`<button type="button" data-e="${e}" class="${e===cur?'on':''}${lock?' lock':''}" aria-label="Character ${e}${lock?', unlocks at level '+need:''}">${html(e,{size:52})}${lock?`<span class="lk">Level ${need}</span>`:''}</button>`}).join('')};
  box.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const e=b.dataset.e,need=AVATAR_LV[e]||1;
   if(need>lv){if(note)note.textContent='Reach level '+need+' to unlock this character. Play games to earn XP!';return}
   cur=e;if(note)note.textContent='';o.onPick(e);draw()};
  draw();return{set level(v){lv=v;if(AVATAR_LV[cur]>lv){cur=AVATARS[0];o.onPick(cur)}draw()}}}
 return{html,level,picker}})();

// Race-style leaderboard: rows slide to their new place, bars grow from where they were, scores count up.
window.Race=(()=>{let prev={};
 const countUp=(el,a,b)=>{const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/900);el.textContent=Math.round(a+(b-a)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)};
 function run(root){const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,next={};
  root.querySelectorAll('.lb li').forEach(li=>{const n=(li.querySelector('.lbl')||{}).textContent;if(!n)return;
   const bar=li.querySelector('.fillbar'),pts=li.querySelector('.pts'),top=li.offsetTop,w=bar?+bar.dataset.w:0,s=pts?+pts.textContent||0:0,o=prev[n];next[n]={top,w,s};
   if(bar){bar.style.transition='none';bar.style.width=(o&&!calm?o.w:0)+'%';void bar.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.transition='';bar.style.width=w+'%'}))}
   if(o&&!calm){const dy=o.top-top;li.classList.add('racing');
    if(dy){li.style.transition='none';li.style.transform='translateY('+dy+'px)';li.style.zIndex=dy>0?3:1;void li.offsetWidth;requestAnimationFrame(()=>{li.style.transition='transform .9s cubic-bezier(.2,.8,.2,1)';li.style.transform=''})}
    if(pts&&o.s!==s)countUp(pts,o.s,s)}});
  prev=next}
 return{run}})();

// Join-code input shown as big boxes. The real input stays (invisible, on top) so typing, pasting and autofill all work.
window.OTP=(()=>{
 function init(id,len=6){const inp=document.getElementById(id);if(!inp||inp.dataset.otp)return;inp.dataset.otp='1';
  const w=document.createElement('div');w.className='otp';inp.parentNode.insertBefore(w,inp);
  const bx=document.createElement('div');bx.className='otpb';bx.setAttribute('aria-hidden','true');bx.style.gridTemplateColumns='repeat('+len+',1fr)';
  for(let i=0;i<len;i++)bx.appendChild(document.createElement('span'));
  w.append(bx,inp);inp.classList.add('otpi');inp.maxLength=len;inp.placeholder='';inp.setAttribute('autocomplete','one-time-code');
  const paint=()=>{const v=inp.value.replace(/\D/g,'').slice(0,len);if(v!==inp.value)inp.value=v;
   [...bx.children].forEach((s,i)=>{s.textContent=v[i]||'';s.className=(v[i]?'f':'')+((document.activeElement===inp&&i===Math.min(v.length,len-1))?' act':'')})};
  ['input','focus','blur','change'].forEach(e=>inp.addEventListener(e,paint));inp._paint=paint;paint()}
 const sync=id=>{const i=document.getElementById(id);if(i&&i._paint)i._paint()};
 return{init,sync}})();

// Lobby bubble cloud: every player is a floating character. New players pop in, removed players pop out.
window.Bubbles=(()=>{
 const h=s=>[...String(s)].reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,5381);
 function layout(names){const pts=[],out={};names.forEach(n=>{let best=null;
  for(let k=0;k<30;k++){const q=h(n+':'+k),x=9+(q%8200)/100,y=14+((q>>>9)%7200)/100,d=pts.length?Math.min(...pts.map(p=>Math.hypot((p.x-x)*1.7,p.y-y))):99;if(!best||d>best.d)best={x,y,d};if(d>24)break}
  pts.push(best);out[n]=best});return out}
 function render(root,list,o={}){if(!root)return;root.classList.add('cloud');const map=root._m||(root._m=new Map()),lay=layout(list.map(p=>p.name));
  root.style.minHeight=Math.max(230,Math.ceil(list.length/3)*118)+'px';
  const keys=new Set(list.map(p=>String(p.id||p.name)));
  map.forEach((el,k)=>{if(!keys.has(k)){el.classList.add('out');setTimeout(()=>el.remove(),450);map.delete(k)}});
  list.forEach(p=>{const k=String(p.id||p.name),pos=lay[p.name];let el=map.get(k);
   if(!el){el=document.createElement('div');el.className='bub in';const q=h(p.name);el.style.setProperty('--fd',(4+q%30/10)+'s');el.style.setProperty('--fl',(-(q%40)/10)+'s');
    el.innerHTML='<div class="bi">'+Av.html(p.emoji||'\u{1F981}',{size:60,name:p.name})+'<span class="bn"></span>'+(o.remove?'<button type="button" class="bx" data-rm="'+esc(k)+'" aria-label="Remove '+esc(p.name)+'">&times;</button>':'')+'</div>';
    root.appendChild(el);map.set(k,el);setTimeout(()=>el.classList.remove('in'),800)}
   el.querySelector('.bn').textContent=p.name;el.style.left=pos.x+'%';el.style.top=pos.y+'%'})}
 return{render}})();

// Host tool: list of players with Rename and Remove, available at any time
window.PlayersPanel=(()=>{let ov,cfg;
 const ROW='display:flex;align-items:center;justify-content:space-between;gap:18px;width:100%;min-width:190px;padding:10px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-weight:700;font-size:.92rem;cursor:pointer';
 function paint(){if(!ov)return;const list=cfg.list();
  ov.innerHTML='<div class="plbox"><div class="plh"><h2>Players ('+list.length+')</h2><button type="button" class="alt" data-x="1">Close</button></div><div class="pll">'+
  (list.length?list.map(p=>'<div class="plr"><span>'+Av.html(p.emoji||'\u{1F981}',{size:38,name:p.name})+'</span><b>'+esc(p.name)+(p.team?'<small class="tm '+p.team+'">'+p.team.toUpperCase()+'</small>':'')+'</b><button type="button" class="alt" data-rn="'+esc(p.id)+'">Rename</button><button type="button" class="alt dng" data-rm="'+esc(p.id)+'">Remove</button></div>').join(''):'<p class="small">Nobody has joined yet.</p>')+'</div></div>'}
 async function click(e){const t=e.target;if(t===ov||t.dataset.x){close();return}
  const rn=t.dataset.rn,rm=t.dataset.rm,p=cfg.list().find(x=>String(x.id)===(rn||rm));if(!p)return;
  if(rn){const v=await Dlg.prompt({title:'Rename player',body:'New name for '+p.name+' (2 to 20 characters):',value:p.name,ok:'Rename'});
   if(v&&v.trim()){const r=await cfg.rename(p.id,v.trim());if(r&&r.ok===false)await Dlg.alert({title:'Could not rename',body:r.error==='nickname_taken'?'That name is already taken.':'That name is not allowed. Use 2 to 20 letters or numbers.'})}}
  else if(rm&&await Dlg.confirm({title:'Remove '+p.name+'?',body:'They will be taken out of the game and cannot rejoin it.',ok:'Remove player',danger:true}))await cfg.remove(p.id);
  if(cfg.after)await cfg.after();paint()}
 function open(){close();ov=document.createElement('div');ov.className='plov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Players');ov.onclick=click;document.body.appendChild(ov);paint()}
 function close(){if(ov){ov.remove();ov=null}}
 // adds a "Players" row to the floating menu
 function dock(c){cfg=c;if(!window.Dock)return;const b=document.createElement('button');b.type='button';b.style.cssText=ROW;b.onclick=()=>{if(window.Dock)open()};Dock.add(b);
  window.__plb=b;update()}
 function update(){if(window.__plb&&cfg)window.__plb.innerHTML='<span>Players</span><span style="padding:2px 12px;border-radius:999px;font-size:.8rem;background:#FFC857;color:#2A1700">'+cfg.list().length+'</span>';paint()}
 return{dock,update,open,close}})();

// ---------- styled dialogs (replace the browser's plain confirm / alert / prompt) ----------
window.Dlg=(()=>{
 function open(o){return new Promise(res=>{const prev=document.activeElement,ov=document.createElement('div');ov.className='dlgov';
  const id='dlg'+Math.random().toString(36).slice(2,7);
  ov.innerHTML='<div class="dlg'+(o.danger?' danger':'')+'" role="dialog" aria-modal="true" aria-labelledby="'+id+'t"><h3 id="'+id+'t">'+esc(o.title||'')+'</h3>'+(o.body?'<p>'+esc(o.body)+'</p>':'')+
   (o.list?'<ul>'+o.list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
   (o.multiline?'<textarea id="'+id+'i" rows="9" placeholder="'+esc(o.placeholder||'')+'" aria-label="'+esc(o.title||'Text')+'">'+esc(o.value||'')+'</textarea>':o.input?'<input id="'+id+'i" value="'+esc(o.value||'')+'" aria-label="'+esc(o.title||'Text')+'" maxlength="'+(o.max||60)+'" autocomplete="off">':'')+
   (o.word?'<p class="small">Type <b>'+esc(o.word)+'</b> to confirm:</p><input id="'+id+'w" autocomplete="off" aria-label="Type '+esc(o.word)+' to confirm">':'')+
   '<div class="dlga">'+(o.cancel?'<button type="button" class="alt" data-c="1">'+esc(o.cancel)+'</button>':'')+'<button type="button" class="'+(o.danger?'dng2':'primary')+'" data-o="1"'+(o.word?' disabled':'')+'>'+esc(o.ok||'OK')+'</button></div></div>';
  document.body.appendChild(ov);
  const box=ov.firstChild,okb=ov.querySelector('[data-o]'),inp=ov.querySelector('#'+id+'i'),wd=ov.querySelector('#'+id+'w');
  const done=v=>{ov.remove();try{prev&&prev.focus&&prev.focus()}catch(_){}res(v)};
  if(wd)wd.oninput=()=>{okb.disabled=wd.value.trim().toUpperCase()!==String(o.word).toUpperCase()};
  ov.onclick=e=>{if(e.target===ov&&o.cancel)done(o.input||o.multiline?null:false);else if(e.target.dataset.c)done(o.input||o.multiline?null:false);else if(e.target.dataset.o&&!okb.disabled)done(o.input||o.multiline?(inp.value):true)};
  ov.onkeydown=e=>{if(e.key==='Escape'&&o.cancel){e.preventDefault();done(o.input||o.multiline?null:false)}
   else if(e.key==='Enter'&&!o.multiline&&e.target.tagName!=='BUTTON'&&!okb.disabled){e.preventDefault();done(o.input?(inp.value):true)}
   else if(e.key==='Tab'){const f=[...box.querySelectorAll('button:not([disabled]),input,textarea')];if(!f.length)return;const i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}};
  (inp||wd||okb).focus();if(inp&&inp.select&&!o.multiline)inp.select()})}
 function pick(o){return new Promise(res=>{const prev=document.activeElement,ov=document.createElement('div');ov.className='dlgov';
  ov.innerHTML='<div class="dlg" role="dialog" aria-modal="true" aria-label="'+esc(o.title)+'"><h3>'+esc(o.title)+'</h3>'+(o.body?'<p>'+esc(o.body)+'</p>':'')+'<div class="pkl">'+o.items.map(it=>'<div class="rrow"><span><b>'+esc(it.label)+'</b><br><small>'+esc(it.sub||'')+'</small></span><button type="button" class="primary" data-u="'+esc(it.id)+'">Use</button>'+(o.del?'<button type="button" class="alt" data-d="'+esc(it.id)+'">Delete</button>':'')+'</div>').join('')+'</div><div class="dlga"><button type="button" class="alt" data-c="1">Close</button></div></div>';
  document.body.appendChild(ov);const done=v=>{ov.remove();try{prev&&prev.focus()}catch(_){}res(v)};
  ov.onclick=e=>{const t=e.target;if(t===ov||t.dataset.c)done(null);else if(t.dataset.u)done({use:t.dataset.u});else if(t.dataset.d)done({del:t.dataset.d})};
  ov.onkeydown=e=>{if(e.key==='Escape')done(null)};(ov.querySelector('[data-u]')||ov.querySelector('[data-c]')).focus()})}
 return{pick,confirm:o=>open({cancel:'Cancel',...o}),alert:o=>open(typeof o==='string'?{body:o}:o).then(()=>{}),prompt:o=>open({input:true,cancel:'Cancel',...o}),text:o=>open({multiline:true,cancel:'Cancel',...o})}})();

// ---------- drafts: autosave on this device ----------
window.Draft=(()=>{const K=k=>'beaconDraft:'+k,pad=n=>String(n).padStart(2,'0'),when=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
 return{save(k,data){try{localStorage.setItem(K(k),JSON.stringify({at:Date.now(),data}));return Date.now()}catch(_){return 0}},
  load(k){try{return JSON.parse(localStorage.getItem(K(k))||'null')}catch(_){return null}},clear(k){try{localStorage.removeItem(K(k))}catch(_){}},when}})();

// ---------- paste-in importers ----------
window.Bulk=(()=>{
 const blocks=t=>String(t||'').replace(/\r/g,'').split(/\n\s*\n/).map(b=>b.split('\n').map(l=>l.trim()).filter(Boolean)).filter(b=>b.length);
 const clean=l=>l.replace(/^[-*\u2022]\s*(?=\S)/,'').replace(/^\(?[A-Da-d1-4][\).:]\s+/,'').trim();
 // Quiz: first line = question, next lines = options. Mark the right one with * (before or after) or finish with "Answer: B".
 function quiz(text,def){const out=[],warn=[];blocks(text).forEach((b,n)=>{
  if(b.length<3){warn.push('Block '+(n+1)+': needs a question and at least 2 options, skipped.');return}
  const prompt=b[0].replace(/^(?:Q(?:uestion)?\s*\d*[:.)]|\d+[.)])\s*/i,'').trim();let lines=b.slice(1),ans=null;
  const al=lines.findIndex(l=>/^(answer|ans|correct)\s*[:=]/i.test(l));if(al>=0){ans=lines[al].replace(/^[^:=]*[:=]\s*/,'').trim();lines.splice(al,1)}
  let correct=-1;const opts=lines.map((l,i)=>{const m=/^\*|\*$|\u2713|\u2714/.test(l);if(m&&correct<0)correct=i;return clean(l.replace(/^\*+|\*+$/g,'').replace(/[\u2713\u2714]/g,'').trim())});
  if(ans!==null&&correct<0){const k=/^[A-Da-d]$/.test(ans)?ans.toUpperCase().charCodeAt(0)-65:opts.findIndex(o=>o.toLowerCase()===ans.toLowerCase());if(k>=0&&k<opts.length)correct=k}
  const tf=opts.length===2&&opts[0].toLowerCase()==='true'&&opts[1].toLowerCase()==='false';
  if(opts.length>4)warn.push('Question '+(n+1)+': only the first 4 options were kept.');
  if(correct<0){correct=0;warn.push('Question '+(n+1)+': no correct answer marked, so option 1 was assumed. Check it.')}
  if(correct>3){correct=0;warn.push('Question '+(n+1)+': the correct answer was beyond option 4, so option 1 was assumed.')}
  out.push({kind:tf?'true_false':'multiple_choice',prompt:prompt.slice(0,300),opts:tf?['True','False','','']:[...opts.slice(0,4),'','','',''].slice(0,4),correct,time:def.time,pts:def.pts,scaleLo:'Strongly disagree',scaleHi:'Strongly agree'})});
  return{items:out,warn}}
 // Feud: first line = question, next lines = "Answer, points" (words after | are other wordings). No points? They are filled in automatically.
 function feud(text){const out=[],warn=[];blocks(text).forEach((b,n)=>{
  const q=b[0].replace(/^(?:Q(?:uestion)?\s*\d*[:.)]|\d+[.)])\s*/i,'').trim(),rows=b.slice(1);
  if(!q||rows.length<2){warn.push('Round '+(n+1)+': needs a question and at least 2 answers, skipped.');return}
  const answers=rows.slice(0,8).map((l,i)=>{const k=l.lastIndexOf(','),hasPts=k>=0&&/^\d+$/.test(l.slice(k+1).trim()),t=(hasPts?l.slice(0,k):l).trim(),p=t.split('|').map(x=>x.trim()).filter(Boolean);
   return{text:p[0]||t,alts:p.slice(1),points:hasPts?parseInt(l.slice(k+1)):Math.max(5,40-i*6)}});
  if(rows.length>8)warn.push('Round '+(n+1)+': only the first 8 answers were kept.');
  out.push({question:q.slice(0,200),answers})});return{items:out,warn}}
 return{quiz,feud}})();

// ---------- live status bar for host screens ----------
window.HostStatus=(()=>{let el,last=0,lab='';
 function mount(){if(el)return el;el=document.createElement('div');el.className='hstat';el.setAttribute('role','status');el.setAttribute('aria-live','off');
  const m=document.querySelector('main');(m||document.body).insertBefore(el,(m||document.body).firstChild);draw();setInterval(draw,1000);addEventListener('online',draw);addEventListener('offline',draw);return el}
 function draw(){if(!el)return;const age=last?Math.round((Date.now()-last)/1000):null,off=!navigator.onLine,st=off?'bad':age===null?'warn':age<8?'ok':age<20?'warn':'bad';
  el.className='hstat '+st;el.innerHTML='<i></i><b>'+(off?'Offline':st==='ok'?'Connected':age===null?'Connecting...':st==='warn'?'Slow connection':'Connection lost')+'</b><span>'+esc(lab)+'</span><em>'+(age===null?'':'updated '+(age<2?'just now':age+'s ago'))+'</em>'}
 return{mount,ok(){last=Date.now();draw()},set(l){lab=l||'';draw()}}})();
