/* RIDA Technology · ridasystems.com */
(function(){
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
// menú móvil
const nv=document.querySelector('nav'),mb=document.getElementById('menu');
mb.addEventListener('click',()=>{const o=nv.classList.toggle('abierto');mb.setAttribute('aria-expanded',o)});
document.querySelectorAll('#lista a').forEach(a=>a.addEventListener('click',()=>{nv.classList.remove('abierto');mb.setAttribute('aria-expanded','false')}));
// barra de progreso
const prog=document.getElementById('prog');
addEventListener('scroll',()=>{const h=document.documentElement;prog.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'},{passive:true});
// revelado al hacer scroll
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}}),{rootMargin:'-8% 0px -12%'});
document.querySelectorAll('.rev').forEach(n=>io.observe(n));
// temperatura viva del esquema
const t=document.getElementById('temp');
if(t&&!reduce)setInterval(()=>{t.textContent='−'+(19.8+Math.random()*1.1).toFixed(1).replace('.',',')+' °C'},2200);
// gráfica de monitorización
(function(){
  const linea=document.getElementById('linea'),punta=document.getElementById('punta'),alerta=document.getElementById('alerta'),graf=document.getElementById('graf');
  if(!linea)return;
  const pts=[];for(let i=0;i<=26;i++){const x=20+i*10;let y=100+Math.sin(i/2.4)*7+(Math.random()*4-2);if(i>18)y-=(i-18)*7.4;pts.push([x,Math.max(44,y)])}
  linea.setAttribute('d','M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L '));
  const len=linea.getTotalLength();linea.style.strokeDasharray=len;linea.style.strokeDashoffset=reduce?0:len;
  if(reduce){const e=pts[pts.length-1];punta.setAttribute('cx',e[0]);punta.setAttribute('cy',e[1]);alerta.setAttribute('opacity',1);return}
  let raf,ini=null;const dur=2600;
  function paso(ts){if(!ini)ini=ts;const k=Math.min(1,(ts-ini)/dur);linea.style.strokeDashoffset=len*(1-k);
    const p=linea.getPointAtLength(len*k);punta.setAttribute('cx',p.x);punta.setAttribute('cy',p.y);
    alerta.setAttribute('opacity',p.y<56?1:0);
    if(k<1)raf=requestAnimationFrame(paso);else{ini=null;setTimeout(()=>{alerta.setAttribute('opacity',0);requestAnimationFrame(paso)},2400)}}
  new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){requestAnimationFrame(paso)}else{cancelAnimationFrame(raf)}}),{threshold:.3}).observe(graf);
})();
// cifras en vivo: lee un JSON {"controles":1234,"avisos":56,"sensores":78} de data-src. Sin números, se oculta.
(function(){
  const box=document.querySelector('.cifras[data-src]');if(!box)return;
  const fmt=n=>new Intl.NumberFormat('es-ES').format(n);const ocultar=()=>box.classList.add('pendiente');
  fetch(box.dataset.src,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{
    const keys=[...box.querySelectorAll('[data-key]')];
    if(!d||!keys.every(el=>typeof d[el.dataset.key]==='number')){ocultar();return}
    box.classList.remove('pendiente');
    keys.forEach(el=>{const v=d[el.dataset.key];if(reduce){el.textContent=fmt(v);return}
      const t0=performance.now();(function tick(ts){const k=Math.min(1,(ts-t0)/1400);el.textContent=fmt(Math.round(v*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(tick)})(t0)})
  }).catch(ocultar);
})();
// formulario: la URL está en action / data-action. Con [ENDPOINT_FORMULARIO] sin sustituir, se oculta y el contacto va a una columna.
(function(){
  const f=document.getElementById('form');if(!f)return;
  const url=f.dataset.action||f.getAttribute('action')||'';
  if(!url||url.includes('[ENDPOINT_FORMULARIO]')||url.includes('[ID_FORMSPREE]')){f.addEventListener('submit',e=>{e.preventDefault();alert('Formulario pendiente de conectar al receptor de RIDA')});return}
  f.classList.remove('pendiente');const c=document.getElementById('contacto');if(c)c.classList.remove('una');
  f.addEventListener('submit',async e=>{
    e.preventDefault();const btn=f.querySelector('button');btn.disabled=true;
    try{const r=await fetch(url,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});
      if(r.ok){f.classList.add('enviado');f.reset()}else{f.submit()}}
    catch(_){f.submit()}finally{btn.disabled=false}
  });
})();
})();
