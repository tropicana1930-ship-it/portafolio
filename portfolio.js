import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const config=window.PORTFOLIO_SUPABASE_CONFIG||{};
const db=config.url&&config.anonKey&&!config.url.includes('TU-PROYECTO')&&!config.anonKey.includes('TU_SUPABASE')?createClient(config.url,config.anonKey):null;
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function addMedia(card,p){
 const visual=card.querySelector('.project-visual');if(!visual)return;
 if(p.cover_url){const img=document.createElement('img');img.className='project-cover loaded';img.src=p.cover_url;img.alt='';img.loading='lazy';visual.prepend(img)}
 if(p.video_url){const video=document.createElement('video');video.className='project-video';video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.dataset.src=p.video_url;video.addEventListener('loadeddata',()=>{video.classList.add('loaded');video.play().catch(()=>{})});visual.prepend(video);if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){video.src=video.dataset.src;video.load();io.disconnect()}}),{rootMargin:'160px'});io.observe(video)}}
}
async function loadManagedProjects(){
 if(!db)return;
 const {data,error}=await db.from('portfolio_projects').select('*').eq('is_published',true).order('sort_order');
 if(error)return;
 for(const p of data||[]){const card=document.querySelector('[data-project="'+CSS.escape(p.slug)+'"]');if(!card)continue;
  const title=card.querySelector('h3'),desc=card.querySelector('.project-info p'),type=card.querySelector('.project-type'),link=card.querySelector('.project-visual');
  if(title)title.textContent=p.title;if(desc)desc.textContent=p.description;if(type)type.textContent=p.category.toUpperCase();
  if(link&&p.project_url)link.href=p.project_url;addMedia(card,p);
 }
}
const form=document.querySelector('#quoteForm');
if(form){form.addEventListener('submit',async e=>{e.preventDefault();const status=form.querySelector('[role=status]');const submit=form.querySelector('button[type=submit]');if(!db){status.textContent='El formulario está pendiente de configurar. Puedes escribirme por correo mientras tanto.';return}
 const formData=new FormData(form);if(formData.get('company_site')){status.textContent='No se pudo validar la solicitud.';return}formData.delete('company_site');const values=Object.fromEntries(formData.entries());submit.disabled=true;status.textContent='Enviando tu solicitud...';
 const {error}=await db.from('portfolio_quotes').insert(values);
 submit.disabled=false;if(error){status.textContent='No pudimos registrar tu solicitud. Intenta nuevamente o escríbeme por correo.';return}
 form.reset();status.textContent='¡Solicitud recibida! Revisaré los detalles y me pondré en contacto contigo para preparar tu propuesta.';
})}
loadManagedProjects();
