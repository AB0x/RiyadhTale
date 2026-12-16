// Android touch controls: floating thumb-stick (left) + gas/brake pedals (right).
// Feeds the game through the same keyboard events it already listens to.
(function(){
  if(!matchMedia('(pointer:coarse)').matches) return;
  const held={};                       // key -> Set of sources holding it
  function set(src,key,on){
    const s=held[key]||(held[key]=new Set()), was=s.size>0;
    on?s.add(src):s.delete(src);
    const now=s.size>0;
    if(now!==was) window.dispatchEvent(new KeyboardEvent(now?'keydown':'keyup',{code:key,key:key,bubbles:true}));
  }
  function buzz(){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}

  // ---- thumb-stick ----
  const zone=document.getElementById('rtStickZone'), base=document.getElementById('rtStick'), knob=base.firstElementChild;
  let sid=null, cx=0, cy=0, dirs={KeyW:0,KeyS:0,KeyA:0,KeyD:0};
  const R=62, DEAD=0.28;
  function applyStick(dx,dy){
    const d=Math.hypot(dx,dy), k=d>R?R/d:1;
    knob.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
    const nx=dx/R, ny=dy/R;
    const want={KeyA:nx<-DEAD,KeyD:nx>DEAD,KeyW:ny<-0.45,KeyS:ny>0.45};
    for(const key in want) if(want[key]!==!!dirs[key]){dirs[key]=want[key];set('stick',key,want[key])}
  }
  zone.addEventListener('pointerdown',e=>{
    if(sid!==null) return; e.preventDefault(); sid=e.pointerId; zone.setPointerCapture(sid);
    const r=zone.getBoundingClientRect(); cx=e.clientX; cy=e.clientY;
    base.style.left=(cx-r.left)+'px'; base.style.top=(cy-r.top)+'px'; base.classList.add('on'); buzz();
    applyStick(0,0);
  });
  zone.addEventListener('pointermove',e=>{ if(e.pointerId===sid){e.preventDefault();applyStick(e.clientX-cx,e.clientY-cy)} });
  function stickUp(e){ if(e.pointerId!==sid) return; sid=null; applyStick(0,0); base.classList.remove('on'); base.style.left=''; base.style.top=''; }
  zone.addEventListener('pointerup',stickUp); zone.addEventListener('pointercancel',stickUp); zone.addEventListener('lostpointercapture',stickUp);

  // ---- pedals: one wide zone, finger can slide between brake and gas ----
  const pz=document.getElementById('rtPedals'), gas=document.getElementById('rtGas'), brk=document.getElementById('rtBrake');
  const fingers=new Map();             // pointerId -> 'KeyW' | 'KeyS'
  function pick(x){ const r=pz.getBoundingClientRect(); return x>r.left+r.width*0.45?'KeyW':'KeyS'; }
  function paint(){ const v=[...fingers.values()]; gas.classList.toggle('on',v.includes('KeyW')); brk.classList.toggle('on',v.includes('KeyS')); }
  function press(id,key){ const old=fingers.get(id); if(old===key) return; if(old) set('pedal'+id,old,false); fingers.set(id,key); set('pedal'+id,key,true); buzz(); paint(); }
  pz.addEventListener('pointerdown',e=>{ e.preventDefault(); pz.setPointerCapture(e.pointerId); press(e.pointerId,pick(e.clientX)); });
  pz.addEventListener('pointermove',e=>{ if(fingers.has(e.pointerId)){ e.preventDefault(); press(e.pointerId,pick(e.clientX)); } });
  function pedalUp(e){ const k=fingers.get(e.pointerId); if(!k) return; fingers.delete(e.pointerId); set('pedal'+e.pointerId,k,false); paint(); }
  pz.addEventListener('pointerup',pedalUp); pz.addEventListener('pointercancel',pedalUp); pz.addEventListener('lostpointercapture',pedalUp);

  // Release everything if the app loses focus or a menu opens.
  function releaseAll(){ for(const key in held){ const s=held[key]; if(s.size){ s.clear(); window.dispatchEvent(new KeyboardEvent('keyup',{code:key,key:key})); } }
    fingers.clear(); paint(); sid=null; dirs={KeyW:0,KeyS:0,KeyA:0,KeyD:0}; knob.style.transform=''; base.classList.remove('on'); }
  window.addEventListener('blur',releaseAll); document.addEventListener('visibilitychange',releaseAll);
  new MutationObserver(()=>{ if(!document.getElementById('overlay').hidden||!document.getElementById('lines').hidden) releaseAll(); })
    .observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']});
  ['contextmenu','touchstart'].forEach(t=>{zone.addEventListener(t,e=>e.preventDefault(),{passive:false});pz.addEventListener(t,e=>e.preventDefault(),{passive:false})});
})();

// ---- optional tilt steering (toggle button "ميلان", remembered between sessions) ----
(function(){
  if(!matchMedia('(pointer:coarse)').matches) return;
  const btn=document.getElementById('rtTiltBtn'); if(!btn) return;
  const STORE='riyadh.android.tilt';
  let on=false, steer=0, timer=null, phase=0, cur={KeyA:false,KeyD:false};
  const DEAD=0.10, FULL=0.45;          // ~6° dead zone, full lock at ~27°
  function key(k,down){
    if(cur[k]===down) return; cur[k]=down;
    window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:k,key:k,bubbles:true}));
  }
  function motion(e){
    const g=e.accelerationIncludingGravity; if(!g||g.y==null) return;
    const ang=(screen.orientation&&screen.orientation.angle)||window.orientation||90;
    let s=(ang===270||ang===-90?-g.y:g.y)/9.81;
    steer=steer*0.6+s*0.4;              // smoothing
  }
  // Game steering is on/off, so partial tilt is sent as a pulse: more tilt = longer "held" time.
  function tick(){
    const a=Math.abs(steer), amt=a<DEAD?0:Math.min(1,(a-DEAD)/(FULL-DEAD));
    phase=(phase+1)%10;
    const hold=amt>=0.95||phase<Math.round(amt*10);
    key('KeyD',hold&&steer>0); key('KeyA',hold&&steer<0);
  }
  function setOn(v){
    on=v; btn.classList.toggle('on',on);
    try{localStorage.setItem(STORE,on?'1':'0')}catch(e){}
    if(on){ addEventListener('devicemotion',motion); timer=setInterval(tick,30); }
    else { removeEventListener('devicemotion',motion); clearInterval(timer); timer=null; steer=0; key('KeyA',false); key('KeyD',false); }
  }
  btn.addEventListener('pointerdown',e=>{e.preventDefault();setOn(!on);try{navigator.vibrate(20)}catch(_){}});
  btn.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  // Pause tilt while a menu or dialog is open, or the app is in the background.
  function paused(){ return document.hidden||!document.getElementById('overlay').hidden||!document.getElementById('lines').hidden; }
  setInterval(()=>{ if(on&&paused()){ steer=0; key('KeyA',false); key('KeyD',false); } },100);
  let saved='0'; try{saved=localStorage.getItem(STORE)||'0'}catch(e){}
  if(saved==='1') setOn(true);
})();

// ---- "المزيد" list, music toggle, recenter button ----
(function(){
  const more=document.getElementById('rtMoreBtn'), panel=document.getElementById('rtMorePanel'), music=document.getElementById('rtMusicBtn');
  function musicLabel(){ try{ const on=data.radio; music.textContent=on?'الموسيقى: تشغيل':'الموسيقى: إيقاف'; music.classList.toggle('off',!on);}catch(e){} }
  function open(v){ panel.hidden=!v; more.classList.toggle('on',v); if(v) musicLabel(); }
  if(more&&panel){
    more.addEventListener('pointerdown',e=>{e.preventDefault();open(panel.hidden)});
    more.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
    // Close the list once a key in it is released (the game's own handlers fire first).
    panel.addEventListener('pointerup',e=>{ if(e.target.closest('[data-key]')) setTimeout(()=>open(false),0); });
  }
  if(music){
    music.addEventListener('pointerdown',e=>{e.preventDefault();try{activate();toggleRadio()}catch(_){};musicLabel()});
    music.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  }
  // Recenter: put the car back on the nearest road lane, upright and stopped. Keeps damage, money and mission.
  const btn=document.getElementById('rtRecenter');
  if(btn) btn.addEventListener('click',()=>{
    try{
      if(chatScene||room||flying||riding) { tell('غير متاح الآن',1400); return; }
      let v=car; if(!v) return;
      let a=roadSpawn(drive?v:player);
      Object.assign(v,a,{vy:0,airborne:false,groundY:null,flip:null,tiltRisk:0,tipSign:0,ruts:null,bogged:false,paths:null,sink:0,speed:0,drift:0,steer:0,y:surface(a.x,a.z)});
      v.roll=v.pitch=0;
      clearHandling(v);suspension(v,1/60,0);
      if(drive){orbit=pitchAdj=0;cameraSnap=true}
      tell(drive?'رجعت السيارة للطريق':'سيارتك على أقرب طريق',1600);
    }catch(e){console.warn(e)}
  });
})();
