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
  if(rn){const v=prompt('New name for '+p.name+':',p.name);if(v&&v.trim()){const r=await cfg.rename(p.id,v.trim());if(r&&r.ok===false)alert(r.error==='nickname_taken'?'That name is already taken.':'That name is not allowed. Use 2 to 20 letters or numbers.')}}
  else if(rm&&confirm('Remove '+p.name+' from the game?'))await cfg.remove(p.id);
  if(cfg.after)await cfg.after();paint()}
 function open(){close();ov=document.createElement('div');ov.className='plov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Players');ov.onclick=click;document.body.appendChild(ov);paint()}
 function close(){if(ov){ov.remove();ov=null}}
 // adds a "Players" row to the floating menu
 function dock(c){cfg=c;if(!window.Dock)return;const b=document.createElement('button');b.type='button';b.style.cssText=ROW;b.onclick=()=>{if(window.Dock)open()};Dock.add(b);
  window.__plb=b;update()}
 function update(){if(window.__plb&&cfg)window.__plb.innerHTML='<span>Players</span><span style="padding:2px 12px;border-radius:999px;font-size:.8rem;background:#FFC857;color:#2A1700">'+cfg.list().length+'</span>';paint()}
 return{dock,update,open,close}})();
