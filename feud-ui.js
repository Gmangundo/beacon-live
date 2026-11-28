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
