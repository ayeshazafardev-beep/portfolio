(function(){
const C=window.CONFIG,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- config links ---- */
const hrefs={PHONE_HREF:'tel:'+C.PHONE.replace(/[^+\d]/g,''),EMAIL_HREF:'mailto:'+C.EMAIL};
$$('[data-link]').forEach(a=>{const v=hrefs[a.dataset.link]||C[a.dataset.link]||'';if(!v||v[0]==='#'||v.includes('YOUR_'))a.remove();else a.href=v});
$$('[data-text]').forEach(e=>e.textContent=C[e.dataset.text]);
$('#yr').textContent=new Date().getFullYear();

/* ---- CV: view in new tab / download to device ---- */
const toRaw=u=>u.replace(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/,'https://raw.githubusercontent.com/$1/$2/$3');
const toBlob=u=>u.replace(/^https?:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/(.+)$/,'https://github.com/$1/$2/blob/$3');
function save(blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='Ayesha_Zafar_CV.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}
async function downloadCV(){
  for(const u of [toRaw(C.CV_URL),C.CV_FALLBACK].filter(Boolean)){
    try{const r=await fetch(u);if(!r.ok)throw 0;return save(new Blob([await r.blob()],{type:'application/pdf'}))}catch(e){}
  }
  window.open(toBlob(C.CV_URL),'_blank','noopener');
}
$$('[data-cv]').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.cv==='view')window.open(toBlob(C.CV_URL),'_blank','noopener');else downloadCV();
}));

/* ---- nav ---- */
const burger=$('#burger'),menu=$('#menu');
const closeMenu=()=>{menu.classList.remove('open');burger.classList.remove('open');burger.setAttribute('aria-expanded','false')};
burger.onclick=()=>{const o=menu.classList.toggle('open');burger.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
menu.addEventListener('click',e=>{if(e.target.closest('a,button'))closeMenu()});
const links=$$('nav a');
$$('main section[id]').forEach(s=>new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+s.id))}),{rootMargin:'-45% 0px -50% 0px'}).observe(s));
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
addEventListener('click',e=>{if(!e.target.closest('#menu,#burger'))closeMenu()});

/* ---- typed roles ---- */
const roles=['Junior QA Engineer','Mobile & Web Tester','Selenium + Appium Automation','Firebase Crashlytics Detective'];
let ri=0,ci=0,del=false;const el=$('#typed');
(function tick(){const w=roles[ri];el.textContent=w.slice(0,ci);
  if(!del&&ci++===w.length){del=true;return setTimeout(tick,1500)}
  if(del&&--ci<0){del=false;ci=0;ri=(ri+1)%roles.length}
  setTimeout(tick,del?35:70)})();

/* ---- reveal + counters ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(count);io.unobserve(e.target)}),{threshold:.01});
$$('.reveal').forEach(e=>io.observe(e));
function count(n){const t=parseFloat(n.dataset.count)||0,d=+n.dataset.dec||0,s=n.dataset.suffix||'',t0=performance.now();
  (function f(now){const p=Math.min((now-t0)/1400,1),v=t*(1-Math.pow(1-p,3));n.textContent=v.toFixed(d)+s;if(p<1)requestAnimationFrame(f)})(t0)}

/* ---- 3D tilt cards ---- */
if(!matchMedia('(hover:none)').matches&&!reduce)$$('.tilt').forEach(c=>{
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    c.style.transform=`perspective(800px) rotateY(${x*14}deg) rotateX(${-y*14}deg) translateZ(8px)`});
  c.addEventListener('pointerleave',()=>c.style.transform='')});

/* ---- cursor glow ---- */
const glow=$('#glow');addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'});

/* ---- EmailJS (direct REST call, no SDK needed) ---- */
const E=C.EMAILJS||{},form=$('#form'),st=$('#status'),send=$('#send');
const say=(t,c)=>{st.className=c||'';st.textContent=t};
const configured=[E.PUBLIC_KEY,E.SERVICE_ID,E.TEMPLATE_ID].every(v=>v&&!v.startsWith('YOUR'));
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!form.checkValidity()){say('Please fill in every field with a valid email.','err');return}
  if(!configured){say('Contact form is not set up yet. Add your EmailJS keys in js/config.js.','err');return}
  send.disabled=true;send.textContent='Sending…';say('');
  const d=Object.fromEntries(new FormData(form));
  /* extra aliases so any common EmailJS template variable names work */
  const params={...d,name:d.from_name,email:d.from_email,reply_to:d.from_email,title:d.subject,to_email:C.EMAIL,to_name:'Ayesha',time:new Date().toLocaleString()};
  try{
    const r=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({service_id:E.SERVICE_ID,template_id:E.TEMPLATE_ID,user_id:E.PUBLIC_KEY,template_params:params})});
    const txt=await r.text();if(!r.ok)throw new Error(r.status+' '+txt);
    say('Message sent. Thank you, I’ll reply soon.','ok');form.reset();
  }catch(err){console.error('EmailJS error:',err);say('Message not sent ('+err.message+'). You can also email me at '+C.EMAIL+'.','err')}
  send.disabled=false;send.textContent='Send message';
});

/* ---- Three.js 3D background ---- */
if(!window.THREE)return;
const mob=innerWidth<700,cv=$('#bg');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:!mob,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,mob?1.5:2));
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,100);cam.position.z=9;
function texture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,'#3a2bb0');g.addColorStop(.55,'#7c5cff');g.addColorStop(1,'#22d3ee');x.fillStyle=g;x.fillRect(0,0,256,256);
  for(let i=0;i<2200;i++){x.fillStyle=`rgba(${Math.random()>.5?255:0},${Math.random()*255|0},255,${Math.random()*.18})`;x.fillRect(Math.random()*256,Math.random()*256,2,2)}
  x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=1.5;for(let i=0;i<=256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.moveTo(0,i);x.lineTo(256,i);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,1);return t}
const tx=texture();
const knot=new THREE.Mesh(new THREE.TorusKnotGeometry(1.5,.46,mob?90:180,mob?14:28),new THREE.MeshStandardMaterial({map:tx,bumpMap:tx,bumpScale:.08,metalness:.55,roughness:.35}));
S.add(knot);
const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(2.8,1),new THREE.MeshBasicMaterial({color:0x22d3ee,wireframe:true,transparent:true,opacity:.16}));S.add(wire);
const shapes=[],geos=[new THREE.OctahedronGeometry(.35),new THREE.TetrahedronGeometry(.4),new THREE.IcosahedronGeometry(.3)];
const mats=[0x7c5cff,0xff5ca8,0x22d3ee].map(c=>new THREE.MeshStandardMaterial({color:c,map:tx,metalness:.5,roughness:.3}));
for(let i=0;i<(mob?9:18);i++){const m=new THREE.Mesh(geos[i%3],mats[i%3]);m.position.set((Math.random()-.5)*20,(Math.random()-.5)*14,(Math.random()-.5)*8-2);m.userData={s:Math.random()*.02+.004,p:Math.random()*6};shapes.push(m);S.add(m)}
const N=mob?450:1100,pos=new Float32Array(N*3);for(let i=0;i<N*3;i++)pos[i]=(Math.random()-.5)*32;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.04,color:0xb4b8ff,transparent:true,opacity:.8}));S.add(pts);
S.add(new THREE.AmbientLight(0x7766ff,.7));
const l1=new THREE.PointLight(0x22d3ee,1.6,40);l1.position.set(6,5,6);S.add(l1);
const l2=new THREE.PointLight(0xff5ca8,1.4,40);l2.position.set(-6,-4,5);S.add(l2);
let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
function place(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  const wide=w>900;knot.position.set(wide?4.2:0,wide?0:2.2,-1);knot.scale.setScalar(wide?1:.7);wire.position.set(wide?-5:0,-1,-4)}
addEventListener('resize',place);place();
(function loop(t){requestAnimationFrame(loop);t*=.001;const k=reduce?.2:1,sy=scrollY;
  knot.rotation.x=t*.25*k;knot.rotation.y=t*.4*k;wire.rotation.x=t*.1*k;wire.rotation.y=-t*.15*k;
  shapes.forEach(m=>{m.rotation.x+=m.userData.s*k;m.rotation.y+=m.userData.s*1.3*k;m.position.y+=Math.sin(t+m.userData.p)*.003*k});
  pts.rotation.y=t*.02*k+sy*.0004;pts.rotation.x=sy*.0002;
  cam.position.x+=(mx*2-cam.position.x)*.04;cam.position.y+=(-my*1.4-cam.position.y)*.04;cam.lookAt(0,0,0);
  S.rotation.y=sy*.0005;knot.position.y+=((innerWidth>900?0:2.2)-sy*.0016-knot.position.y)*.06;
  R.render(S,cam)})(0);
})();
