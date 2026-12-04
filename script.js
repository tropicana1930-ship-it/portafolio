(() => {
 const intro=document.getElementById('intro');
 const hideIntro=()=>intro.classList.add('done');
 window.addEventListener('load',()=>setTimeout(hideIntro,1500));
 setTimeout(hideIntro,3500);
 const toggle=document.getElementById('menuToggle'),nav=document.getElementById('nav');
 toggle.addEventListener('click',()=>nav.classList.toggle('open'));
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
 document.querySelectorAll('.project-card[data-project]').forEach(card=>{
  const folder=card.dataset.project;
  const visual=card.querySelector('.project-visual');
  if(!visual)return;
  const cover=document.createElement('img');
  cover.className='project-cover';
  cover.alt='';
  cover.loading='lazy';
  cover.src=`media/projects/${folder}/images/cover.webp`;
  cover.addEventListener('load',()=>cover.classList.add('loaded'));
  cover.addEventListener('error',()=>cover.remove());
  visual.prepend(cover);
  const video=document.createElement('video');
  video.className='project-video';
  video.muted=true;
  video.loop=true;
  video.playsInline=true;
  video.preload='none';
  video.dataset.src=`media/projects/${folder}/videos/demo.mp4`;
  video.addEventListener('loadeddata',()=>{
   video.classList.add('loaded');
   const playback=video.play();
   if(playback&&typeof playback.catch==='function')playback.catch(()=>{});
  });
  video.addEventListener('error',()=>video.remove());
  visual.prepend(video);
  if('IntersectionObserver' in window){
   const videoObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){
     const target=entry.target;
     target.src=target.dataset.src;
     target.load();
     videoObserver.unobserve(target);
    }
   }),{rootMargin:'180px'});
   videoObserver.observe(video);
  }else{
   video.src=video.dataset.src;
  }
 });
 document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));
  button.classList.add('active');
  const filter=button.dataset.filter;
  document.querySelectorAll('.project-card').forEach(card=>{
   card.classList.toggle('hidden',filter!=='todos'&&!card.dataset.category.split(' ').includes(filter));
  });
 }));
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('visible');reveal.unobserve(entry.target)}
 }),{threshold:.12});
 document.querySelectorAll('.project-card,.service-list article,.about-stamp').forEach(el=>{el.style.opacity='0';el.style.transform='translateY(18px)';el.style.transition='opacity .65s ease,transform .65s ease';reveal.observe(el)});
 const style=document.createElement('style');style.textContent='.visible{opacity:1!important;transform:translateY(0)!important}';document.head.appendChild(style);
})();