/* RIDA Technology · vídeo de RIDA APPCC: portada con botón, capítulos y capítulo en curso.
   Deja window.ridaVideo.arranca(t) para el cristal (assets/cristal) y avisa con el evento «rida:capitulo»
   (detail = índice del capítulo en curso, -1 si ninguno) cada vez que cambia. */
(function(){
  const caja=document.getElementById('reproductor');if(!caja)return;
  const v=caja.querySelector('video'),play=caja.querySelector('.play');
  const tiempos=[...document.querySelectorAll('.capitulos button')].map(b=>parseFloat(b.dataset.t));
  v.controls=false;
  function irA(t){
    if(v.readyState>=1){v.currentTime=t}
    else v.addEventListener('loadedmetadata',()=>{v.currentTime=t},{once:true});
  }
  function arranca(t){
    caja.classList.add('en-marcha');v.controls=true;
    if(typeof t==='number')irA(t);
    const p=v.play();if(p&&p.catch)p.catch(()=>{});
    // Desde el play, el foco pasa al vídeo (el botón desaparece); desde un capítulo, se queda en los capítulos.
    if(typeof t!=='number')v.focus({preventScroll:true});
  }
  const ridaVideo=window.ridaVideo={arranca,capitulo:-1};
  play.addEventListener('click',()=>arranca());
  // Los botones de capítulo de la página (si el cristal los cambia por los suyos, estos ya no están).
  document.querySelectorAll('.capitulos button').forEach(b=>b.addEventListener('click',()=>arranca(parseFloat(b.dataset.t))));
  // Si se baja (o se sube) y el vídeo sale de la pantalla (se ve menos de una cuarta parte), se para: que no siga
  // sonando sin verse.
  // (En pantalla completa no: ahí el vídeo es toda la pantalla.)
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
    if(e.intersectionRatio>=.25||v.paused||document.fullscreenElement||v.webkitDisplayingFullscreen)return;
    v.pause();
  },{threshold:.25}).observe(v);
  v.addEventListener('timeupdate',()=>{
    let a=-1;tiempos.forEach((t,i)=>{if(v.currentTime>=t-.3)a=i});
    if(a===ridaVideo.capitulo)return;
    ridaVideo.capitulo=a;
    document.querySelectorAll('.capitulos button').forEach((b,i)=>b.setAttribute('aria-current',i===a?'true':'false'));
    window.dispatchEvent(new CustomEvent('rida:capitulo',{detail:a}));
  });
})();
