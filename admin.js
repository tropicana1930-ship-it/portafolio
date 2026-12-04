import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const config=window.PORTFOLIO_SUPABASE_CONFIG||{};
const db=config.url&&config.anonKey&&!config.url.includes('TU-PROYECTO')&&!config.anonKey.includes('TU_SUPABASE')?createClient(config.url,config.anonKey):null;
const $=s=>document.querySelector(s);
const loginView=$('#loginView'),dashboard=$('#dashboard');
let projects=[],selected=null,session=null,coverUrl='',videoUrl='';
const say=(id,msg)=>{const el=$(id);if(el)el.textContent=msg};
function escapeHtml(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showSession(s){session=s;loginView.classList.toggle('hidden',!!s);dashboard.classList.toggle('hidden',!s);if(s)refreshAll()}
async function init(){
 if(!db){say('#loginMessage','Falta configurar la URL y la anon/publishable key de Supabase en supabase-config.js.');return}
 const {data:{session:s}}=await db.auth.getSession();showSession(s);
 db.auth.onAuthStateChange((_event,s)=>showSession(s));
}
$('#loginForm').addEventListener('submit',async e=>{e.preventDefault();if(!db)return;const f=new FormData(e.currentTarget);say('#loginMessage','Validando acceso...');const {error}=await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});say('#loginMessage',error?.message||'')});
$('#logoutBtn').addEventListener('click',async()=>{await db.auth.signOut();showSession(null)});
document.querySelectorAll('.dash-tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.dash-tab').forEach(x=>x.classList.toggle('active',x===b));$('#projectsTab').classList.toggle('hidden',b.dataset.tab!=='projects');$('#quotesTab').classList.toggle('hidden',b.dataset.tab!=='quotes')}));
async function refreshAll(){await Promise.all([loadProjects(),loadQuotes()])}
async function loadProjects(){
 const {data,error}=await db.from('portfolio_projects').select('*').order('sort_order');
 if(error){say('#projectMessage',error.message);return}projects=data||[];renderProjectList();
 if(selected){const current=projects.find(p=>p.id===selected);if(current)editProject(current)}
}
function renderProjectList(){
 $('#projectList').innerHTML=projects.map(p=>`<button class="project-admin-item ${selected===p.id?'active':''}" data-id="${p.id}"><span><b>${escapeHtml(p.title)}</b><small>${escapeHtml(p.category)}</small></span><em>${p.is_published?'PUBLICADO':'OCULTO'}</em></button>`).join('')||'<p class="empty-state">No hay proyectos registrados.</p>';
 $('#projectList').querySelectorAll('[data-id]').forEach(b=>b.addEventListener('click',()=>{const p=projects.find(x=>x.id===b.dataset.id);if(p)editProject(p)}));
}
function editProject(p){
 selected=p?.id||null;coverUrl=p?.cover_url||'';videoUrl=p?.video_url||'';
 const f=$('#projectForm');f.reset();f.elements.id.value=p?.id||'';f.elements.slug.value=p?.slug||'';
 f.elements.title.value=p?.title||'';f.elements.category.value=p?.category||'Proyecto';f.elements.description.value=p?.description||'';f.elements.project_url.value=p?.project_url||'';f.elements.sort_order.value=p?.sort_order??99;f.elements.is_published.checked=p?.is_published??true;
 $('#editorTitle').textContent=p?.title||'Nuevo proyecto';preview('#coverPreview',coverUrl,'image');preview('#videoPreview',videoUrl,'video');renderProjectList();say('#projectMessage','');
}
function preview(sel,url,type){const el=$(sel);el.innerHTML=url?(type==='image'?'<img src="'+escapeHtml(url)+'" alt="Portada actual">':'<video src="'+escapeHtml(url)+'" controls playsinline></video>'):'Sin archivo cargado'}
$('#newProjectBtn').addEventListener('click',()=>editProject(null));
async function uploadFile(file,kind,slug){
 if(!file)return '';
 const isVideo=kind==='video',allowed=isVideo?['video/mp4','video/webm']:['image/jpeg','image/png','image/webp','image/avif'];
 if(!allowed.includes(file.type))throw new Error('Formato no permitido.');
 if(file.size>50*1024*1024)throw new Error('El archivo supera el límite de 50 MB.');
 const clean=file.name.toLowerCase().replace(/[^a-z0-9.-]+/g,'-');
 const path=slug+'/'+kind+'-'+Date.now()+'-'+clean;
 const {error}=await db.storage.from('portfolio-media').upload(path,file,{upsert:false,contentType:file.type});
 if(error)throw error;
 return db.storage.from('portfolio-media').getPublicUrl(path).data.publicUrl;
}
$('#coverFile').addEventListener('change',e=>{const f=e.target.files[0];if(f)previewLocal('#coverPreview',f,'image')});
$('#videoFile').addEventListener('change',e=>{const f=e.target.files[0];if(f)previewLocal('#videoPreview',f,'video')});
function previewLocal(sel,file,type){const url=URL.createObjectURL(file);$(sel).innerHTML=type==='image'?'<img src="'+url+'" alt="Vista previa">':'<video src="'+url+'" controls></video>'}
$('#projectForm').addEventListener('submit',async e=>{
 e.preventDefault();if(!db)return;const f=e.currentTarget,btn=$('#saveProjectBtn');btn.disabled=true;say('#projectMessage','Guardando proyecto y archivos...');
 try{
  const slug=f.elements.slug.value||f.elements.title.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const coverFile=$('#coverFile').files[0],videoFile=$('#videoFile').files[0];
  if(coverFile)coverUrl=await uploadFile(coverFile,'image',slug);
  if(videoFile)videoUrl=await uploadFile(videoFile,'video',slug);
  const payload={slug,title:f.elements.title.value.trim(),category:f.elements.category.value.trim(),description:f.elements.description.value.trim(),project_url:f.elements.project_url.value.trim(),sort_order:Number(f.elements.sort_order.value)||99,is_published:f.elements.is_published.checked,cover_url:coverUrl,video_url:videoUrl,updated_at:new Date().toISOString()};
  const id=f.elements.id.value;
  const q=id?db.from('portfolio_projects').update(payload).eq('id',id).select().single():db.from('portfolio_projects').insert(payload).select().single();
  const {data,error}=await q;if(error)throw error;
  selected=data.id;$('#coverFile').value='';$('#videoFile').value='';await loadProjects();say('#projectMessage','Cambios guardados. El portafolio público ya puede mostrarlos.');
 }catch(err){say('#projectMessage',err.message||'No se pudo guardar.')}
 finally{btn.disabled=false}
});
async function loadQuotes(){
 const {data,error}=await db.from('portfolio_quotes').select('*').order('created_at',{ascending:false});
 if(error){$('#quotesList').innerHTML='<p class="empty-state">'+escapeHtml(error.message)+'</p>';return}
 const rows=data||[];$('#newQuoteCount').textContent=rows.filter(q=>q.status==='Nueva').length;
 $('#quotesList').innerHTML=rows.map(q=>`<article class="quote-card"><div><h3>${escapeHtml(q.name)} · ${escapeHtml(q.service)}</h3><div class="quote-meta"><span>${escapeHtml(q.email)}</span><span>${escapeHtml(q.phone||'Sin teléfono')}</span><span>${new Date(q.created_at).toLocaleString('es-MX')}</span></div><p>${escapeHtml(q.message)}</p><div class="quote-meta"><span>Presupuesto: ${escapeHtml(q.budget||'No indicado')}</span><span>Plazo: ${escapeHtml(q.timeline||'No indicado')}</span></div></div><div class="quote-actions"><select data-quote-status="${q.id}">${['Nueva','En revisión','Cotizada','En negociación','Aceptada','No concretada'].map(s=>'<option '+(q.status===s?'selected':'')+'>'+s+'</option>').join('')}</select><a class="admin-outline" href="mailto:${encodeURIComponent(q.email)}?subject=${encodeURIComponent('Seguimiento de tu proyecto')}" >Responder por correo ↗</a>${q.phone?'<a class="admin-outline" target="_blank" rel="noreferrer" href="https://wa.me/'+q.phone.replace(/\D/g,'')+'">WhatsApp ↗</a>':''}</div></article>`).join('')||'<p class="empty-state">Todavía no has recibido solicitudes.</p>';
 $('#quotesList').querySelectorAll('[data-quote-status]').forEach(s=>s.addEventListener('change',async()=>{const {error}=await db.from('portfolio_quotes').update({status:s.value}).eq('id',s.dataset.quoteStatus);if(error)alert(error.message);else loadQuotes()}));
}
$('#refreshQuotes').addEventListener('click',loadQuotes);
init();
