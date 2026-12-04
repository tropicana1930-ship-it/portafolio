(() => {
 const intro=document.getElementById('intro');
 const hideIntro=()=>intro.classList.add('done');
 window.addEventListener('load',()=>setTimeout(hideIntro,1500));
 setTimeout(hideIntro,3500);
 const toggle=document.getElementById('menuToggle'),nav=document.getElementById('nav');
 toggle.addEventListener('click',()=>nav.classList.toggle('open'));
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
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