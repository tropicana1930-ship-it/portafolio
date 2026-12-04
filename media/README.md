# Biblioteca multimedia del portafolio

Ahora puedes cargar los medios desde el panel privado `/admin.html`; ya no necesitas editar el HTML ni subir archivos al repositorio. La estructura anterior se conserva como referencia para archivos estáticos.

- Imagen de portada: `images/cover.webp`
- Video demostrativo: `videos/demo.mp4`

Ejemplo:
`media/projects/cinedigplay/images/cover.webp`
`media/projects/cinedigplay/videos/demo.mp4`

El sitio detecta los archivos disponibles automáticamente. Si no subes una portada o un video, conserva la ilustración gráfica de esa tarjeta.

## Recomendaciones
- Portadas: WebP, 1600 × 1000 px, horizontal.
- Videos: MP4 H.264, 1080p, 10–30 segundos. Si se publica en Vercel Pro, el archivo puede ir en el repositorio si respeta los límites de GitHub; si se usa Cloudflare Free, inserta un video externo o usa el servicio de video de Cloudflare en vez de servir MP4 grandes desde Pages.
- No subas credenciales, datos personales, información de usuarios ni material de clientes sin autorización.
- Para videos pesados, usa un enlace externo/streaming en vez de guardarlos en el repositorio.
