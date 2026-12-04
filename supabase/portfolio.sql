-- PORTAFOLIO YAMILETH KLUNDER
-- Ejecutar en Supabase SQL Editor una sola vez.
-- Este esquema usa nombres propios portfolio_* y no modifica tablas de otros productos.

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Proyecto',
  description text not null default '',
  project_url text not null default '',
  cover_url text not null default '',
  video_url text not null default '',
  sort_order integer not null default 100,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_quotes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  phone text not null default '',
  service text not null,
  budget text not null default '',
  timeline text not null default '',
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'Nueva' check (status in ('Nueva','En revisión','Cotizada','En negociación','Aceptada','No concretada')),
  created_at timestamptz not null default now()
);

create or replace function public.is_portfolio_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.portfolio_admins
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to authenticated, anon;

alter table public.portfolio_admins enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_quotes enable row level security;

drop policy if exists "portfolio_admin_self_read" on public.portfolio_admins;
create policy "portfolio_admin_self_read" on public.portfolio_admins
for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "portfolio_public_projects_read" on public.portfolio_projects;
create policy "portfolio_public_projects_read" on public.portfolio_projects
for select to anon, authenticated using (is_published = true or public.is_portfolio_admin());

drop policy if exists "portfolio_admin_projects_insert" on public.portfolio_projects;
create policy "portfolio_admin_projects_insert" on public.portfolio_projects
for insert to authenticated with check (public.is_portfolio_admin());

drop policy if exists "portfolio_admin_projects_update" on public.portfolio_projects;
create policy "portfolio_admin_projects_update" on public.portfolio_projects
for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "portfolio_admin_projects_delete" on public.portfolio_projects;
create policy "portfolio_admin_projects_delete" on public.portfolio_projects
for delete to authenticated using (public.is_portfolio_admin());

drop policy if exists "portfolio_public_quote_insert" on public.portfolio_quotes;
create policy "portfolio_public_quote_insert" on public.portfolio_quotes
for insert to anon, authenticated with check (
  char_length(name) between 2 and 120 and
  char_length(email) between 5 and 254 and
  char_length(message) between 10 and 5000 and
  status = 'Nueva'
);

drop policy if exists "portfolio_admin_quotes_read" on public.portfolio_quotes;
create policy "portfolio_admin_quotes_read" on public.portfolio_quotes
for select to authenticated using (public.is_portfolio_admin());

drop policy if exists "portfolio_admin_quotes_update" on public.portfolio_quotes;
create policy "portfolio_admin_quotes_update" on public.portfolio_quotes
for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Bucket público para mostrar portadas y demos; solo administradores pueden escribir/borrar.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800,
  array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio_media_public_read" on storage.objects;
create policy "portfolio_media_public_read" on storage.objects
for select to anon, authenticated using (bucket_id = 'portfolio-media');

drop policy if exists "portfolio_media_admin_insert" on storage.objects;
create policy "portfolio_media_admin_insert" on storage.objects
for insert to authenticated with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "portfolio_media_admin_update" on storage.objects;
create policy "portfolio_media_admin_update" on storage.objects
for update to authenticated using (bucket_id = 'portfolio-media' and public.is_portfolio_admin())
with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "portfolio_media_admin_delete" on storage.objects;
create policy "portfolio_media_admin_delete" on storage.objects
for delete to authenticated using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

-- Catálogo inicial: slugs enlazados con las tarjetas existentes del sitio.
insert into public.portfolio_projects (slug,title,category,description,project_url,sort_order)
values
('cinedigplay','CinedigPlay / TelePlay','Plataforma · Automatización','Integración ficha → Google Drive → Telegram → TelePlay → CinedigPlay; sincronización de enlaces, coincidencia por TMDB, cuota semanal, deduplicación y seguimiento de estados.','https://cinedigplay.com',1),
('calidad-berries-pro','Calidad Berries Pro','App móvil · Operación','Aplicación para muestreos, defectos y evaluación de calidad en campo, con captura offline y sincronización controlada.','https://github.com/fernandacherry60-creator/Calidad-berries',2),
('nieto-green-care','Nieto Green Care','App · Panel administrativo','Ecosistema de operaciones de jardinería: clientes, cotizaciones, agenda, trabajos, trabajadores, facturación, rutas y seguimiento.','https://github.com/Yamilethklu/NietoGreenCareApp',3),
('klunder-ai-business','Klunder AI Business','SaaS · Inteligencia artificial','Plataforma multiempresa en desarrollo para centralizar agentes de IA, automatizaciones y paneles por organización.','https://github.com/klunderyami/agentes_tropi_saas',4),
('tropimahuix-tropicana','Tropimahuix / Tropicaña','Ecommerce · Marca','Ecommerce para marca veracruzana de bebidas: catálogo, carrito, órdenes y administración.','https://xn--tropicaamahuix-wnb.net',5),
('comicklu','ComicKlu','Software creativo · IA','Estudio web para crear cómics y contenido multimedia con IA, biblioteca y exportación.','https://github.com/Yamilethklu/comicklu',6),
('pdf-express','PDF Express','Micro-SaaS · PDF','Herramientas para unir, comprimir y extraer páginas PDF con modelo freemium.','https://github.com/klunderyami/pdf-express-app',7),
('andromeda','Andromeda','Aplicación · Proyecto independiente','Proyecto móvil independiente. Ficha preparada para completar con capturas y demo autorizadas.','',8),
('novavid','NovaVid','Multimedia · IA','Proyecto de creación y edición multimedia.','https://github.com/tropicana1930-ship-it/novavid',9),
('berriey','Berriey','App móvil · Flutter','Proyecto móvil independiente relacionado con operación y control de calidad de berries.','',10),
('mooni','MOONI','Backend · Movilidad','Backend y conectores para plataforma de transporte bajo demanda, con rutas e integración de mensajería.','https://github.com/Yamilethklu/mooni',11),
('sistema-alertas','Sistema de Alertas','Automatización · Alertas','Monitor de fuentes públicas que detecta señales y envía alertas privadas.','https://github.com/Yamilethklu/sistema_alertas',12),
('orbit-fleet','Orbit Fleet','SaaS · Arquitectura GPS','Base SaaS para gestión de flotas con API, mapas y datos geoespaciales.','https://github.com/Yamilethklu/gps-saas-boilerplate',13),
('utilidades-mx','Utilidades MX','Web · Herramientas','Calculadora de IVA, contador de palabras, generador de contraseñas y división de propinas.','https://utilidades-mx.vercel.app',14),
('tienda-hub','TiendaHub','Ecommerce · Prototipo','Prototipo de marketplace multivendedor con escaparate, carrito y paneles.','https://github.com/tropicana1930-ship-it/tienda-_hub',15),
('klunder-digital-studio','Klunder Digital Studio','Sitio · Cotización · Panel','Sitio profesional con catálogo de proyectos, formulario de cotización y panel privado.','https://klunder-digital-studio-zrfd.vercel.app',16),
('android-security-analyzer','Android Security Analyzer','Android · Ciberseguridad','Aplicación y backend para análisis de configuraciones de seguridad y reportes.','https://github.com/tropicana1930-ship-it/AndroidSecurityAnalyzer1',17),
('cvrapido-mx','CVRápido MX','Web app · Herramienta gratuita','Aplicación web para crear currículums profesionales con editor, vista previa en vivo y descarga en PDF, sin registro.','https://cvrapido-mx.vercel.app',18),
('racha-app','Racha','PWA · App de hábitos · Preview privado','Aplicación de retos diarios de 60 segundos con seguimiento de rachas, niveles y calendario de actividad. La versión desplegada está en preview privado.','',19),
('cinedigplay-autosync','CinedigPlay & AutoSync','Plataforma digital · Integración privada','Plataforma de catálogo audiovisual y flujo Drive → Telegram → TelePlay, con coincidencia TMDB, cola, control de duplicados, cuota semanal y panel de supervisión. Demo privada bajo solicitud.','',20)
on conflict (slug) do update set
  title = excluded.title,
  category = excluded.category,
  description = excluded.description,
  project_url = excluded.project_url,
  sort_order = excluded.sort_order;

-- IMPORTANTE:
-- 1) Crea tu usuario en Authentication > Users con correo y contraseña propios.
-- 2) Copia el UUID de ese usuario y ejecuta:
-- insert into public.portfolio_admins(user_id) values ('UUID_DE_TU_USUARIO');
-- No compartas nunca service_role key. El frontend usa únicamente la anon/publishable key.
