# Portafolio — Yamileth Klunder

Portafolio profesional de **Yamileth Klunder** — Arquitecta de Sistemas Digitales, Consultora Estratégica & Full-Stack Engineer.

## Ejecutar localmente
Abre `index.html` para ver el portafolio. Para activar el formulario de cotización y el panel, configura Supabase siguiendo `supabase/portfolio.sql` y `supabase-config.js`.

## Personalización de proyectos y medios
Cada proyecto tiene su propia carpeta en `media/projects/<proyecto>/` con subcarpetas `images/` y `videos/`. Puedes subir capturas, fotografías y videos sin cambiar la estructura del sitio.

- Imágenes recomendadas: WebP/JPG, 1600 × 1000 px, formato horizontal.
- Videos: MP4 H.264, 1080p, idealmente clips de 10–30 segundos.
- Publica solo material autorizado; no subas credenciales, datos personales, pantallas con clientes reales ni información privada.

## Contenido
- Intro animada con monograma YK.
- Galería con filtros y 17 proyectos destacados.
- Secciones de servicios, perfil, stack tecnológico y formulario de cotización.
- Panel privado en `admin.html` para editar proyectos, subir portadas y videos, publicar/ocultar fichas y administrar solicitudes.
- Diseño adaptable a móvil y escritorio.

## Proyectos destacados
CinedigPlay / TelePlay (integraciones Drive → Telegram → TelePlay → CinedigPlay), Calidad Berries Pro, Berriey, Nieto Green Care, Klunder AI Business / Agentes Tropi, Tropimahuix / Tropicaña, ComicKlu, PDF Express, Andromeda, NovaVid, MOONI, Sistema de Alertas, Orbit Fleet, Utilidades MX, CVRápido MX, Racha (preview privado), TiendaHub, Klunder Digital Studio y Android Security Analyzer, CVRápido MX, Racha (preview privado) y CinedigPlay & AutoSync (integración privada).

La galería distingue productos desplegados, prototipos y proyectos en desarrollo; no presenta como producción las demostraciones que aún no tienen backend, persistencia o integraciones activas.

## Panel y backend Supabase
1. Ejecuta `supabase/portfolio.sql` en el SQL Editor de un proyecto Supabase dedicado al portafolio.
2. Crea tu usuario en Authentication > Users.
3. Inserta tu UUID en `public.portfolio_admins` (consulta las instrucciones al final del SQL).
4. Copia Project URL y anon/publishable key a `supabase-config.js`. Nunca uses la service_role key en el navegador.
5. El bucket público `portfolio-media` permite mostrar imágenes y videos; solo administradores autenticados pueden subir, reemplazar o borrar objetos. Límite actual por archivo: 50 MB.
6. Las solicitudes se guardan en `portfolio_quotes`; solo la administradora puede leerlas y cambiar su estado.

## Despliegue
El sitio es estático y puede publicarse desde el directorio raíz; no requiere compilación. La conexión Supabase se configura en `supabase-config.js`. Vercel Hobby permite hasta 200 proyectos por equipo, pero sus términos restringen ese plan al uso personal/no comercial; para un portafolio que promociona servicios profesionales, corresponde Vercel Pro. Cloudflare Pages también puede alojar el sitio estático (Free: 100 proyectos por cuenta, 500 builds/mes y archivos de hasta 25 MiB); no uses su CDN gratuito para servir videos grandes: aloja demos en un servicio de video o usa el producto de video correspondiente.

## Repositorio
https://github.com/tropicana1930-ship-it/portafolio
