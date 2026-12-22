# Acceso y alojamiento de Bilbobus

El repositorio guarda el código y los vídeos ilustrados de muestra. No es el alojamiento de las grabaciones privadas. No se han contratado recursos, comprado un dominio ni desplegado la web.

## Implementado y probado localmente

- Inicio de sesión con usuario y contraseña, creados por el administrador.
- Duración en días, renovación desde hoy, desactivación y cambio de contraseña. Estos cambios revocan las sesiones anteriores.
- Contraseñas derivadas con PBKDF2, sesiones en cookies HttpOnly, validación de vigencia en el servidor y límite de intentos de acceso.
- Solo el administrador dispone de gestión de usuarios, importación local, exportación MP4 y endpoints de descarga.
- Vídeos de muestra con el logo Bilbobus grabado en sus fotogramas; exportaciones con marca de agua adicional.
- API para lectura autenticada de archivos de un bucket privado R2, con reproducción por rangos.

La muestra abierta con ABRIR-MUESTRA.command funciona como administrador local, sin cuentas reales. No debe usarse ese servidor local para publicar la web. La versión con servidor utiliza server/worker.js y exige iniciar sesión.

## Alojamiento previsto

Cloudflare Workers sirve la aplicación y comprueba cada acceso. D1 guarda usuarios, caducidades, sesiones y el catálogo de medios. R2 privado guarda los GPX y vídeos; no se habilita acceso público al bucket. Un usuario vigente podrá ver los recorridos publicados. En esta versión todos los usuarios vigentes comparten el catálogo, sin asignación individual por línea.

Ejemplo de archivos privados: lineas/10/ida/v1/recorrido.gpx y video.mp4. El servidor resuelve identificadores del catálogo; no acepta claves arbitrarias del usuario.

## Activación futura

1. Crear D1 y R2 en la cuenta elegida y sustituir el identificador provisional de wrangler.jsonc.
2. Aplicar server/schema.sql a D1, configurar ADMIN_SETUP_TOKEN como secreto y publicar el Worker con su dominio HTTPS.
3. Crear el administrador mediante POST /api/setup con Authorization: Bearer y el secreto, Origin del mismo dominio y JSON con username/password. El endpoint solo permite la creación inicial. Retirar el secreto al terminar.
4. Incorporar el panel de subida y selección del catálogo a la interfaz. Los botones actuales de importar GPX/vídeo solo cargan archivos durante la sesión local; todavía no publican medios en R2.
5. Procesar los vídeos reales para grabar permanentemente el logo antes de publicarlos. El campo watermarked del catálogo es una declaración del proceso de preparación, no un detector automático de logos.
6. Probar el despliegue real, copias de seguridad y la reproducción de grabaciones largas antes de dar acceso a clientes.

Los botones y endpoints de descarga se reservan al administrador. Ninguna web puede impedir por completo que un usuario autorizado guarde los bytes reproducidos o grabe la pantalla. La marca de agua queda dentro de los vídeos preparados y de las exportaciones.

## Validación de esta entrega

Compilación de producción correcta. Pruebas locales con Worker y D1: rechazo anónimo, bloqueo de URL directa de medios (incluyendo extensión codificada), alta, sesión, permisos de lector, descarga de administrador, desactivación, caducidad, renovación y reproducción HTTP 206. No se han utilizado cuentas reales para las pruebas.

## Compilación en Cloudflare Workers Builds

El comando de despliegue puede mantenerse como `npx wrangler deploy`. La configuración de Wrangler ejecuta automáticamente `npm run build` antes de recoger los archivos de `dist`. No es necesario guardar `dist` en Git. Esta corrección evita el error de carpeta de assets inexistente; no sustituye la creación y vinculación de D1/R2 descrita arriba.

## Actualización 30/10/2026

La web bilbobus.admobility26.workers.dev utiliza ahora el Worker de acceso y la base D1 bilbobus-users. La configuración del repositorio apunta a estos recursos. El administrador dispone de «Mi contraseña». No se incluyen credenciales en Git.

La biblioteca permite importar PDF con texto, revisar las paradas de las 56 líneas del catálogo oficial, seleccionar sentido y guardar el recorrido en D1. Los lectores vigentes pueden abrir los recorridos guardados. Los PDF escaneados requieren selección manual; no hay OCR. El documento original no se almacena: solo su nombre y las paradas revisadas. Solo se dibuja el trazado oficial cuando coincide toda la variante; en otro caso se muestran puntos.

R2 y la subida persistente de vídeos siguen pendientes. No hay binding R2 activo; la carga de vídeo actual es local a la sesión. Las indicaciones anteriores de recursos pendientes se mantienen únicamente para esa biblioteca multimedia, no para usuarios y recorridos PDF ya activados.

## Recuperación de la cuenta administradora

La pantalla de acceso ofrece «He olvidado la contraseña». El enlace enviado caduca a los 20 minutos, solo funciona una vez y en D1 se conserva únicamente su hash. Después del cambio se cierran todas las sesiones de la cuenta. Las solicitudes devuelven el mismo mensaje aunque el correo no coincida para no revelar cuentas.

El envío utiliza Resend mediante la API HTTPS. Verifica primero un dominio o subdominio de envío y configura estos secretos en el Worker `bilbobus`:

```sh
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put ADMIN_RECOVERY_EMAIL
npx wrangler secret put RESET_FROM_EMAIL
```

`ADMIN_RECOVERY_EMAIL` es el destinatario autorizado. `RESET_FROM_EMAIL` debe ser un remitente admitido por el dominio verificado, por ejemplo `Bilbobus <acceso@avisos.admobility26.com>`. No guardar estos valores en Git ni en `wrangler.jsonc`.

La tabla `password_events` registra a partir de esta versión el tipo y la fecha de cada actualización (`self_change`, `email_reset`, `login_rehash` o `administrator_reset`), nunca la contraseña ni el token. Los cambios anteriores no pueden atribuirse retrospectivamente porque no existía este registro.

## Fichas por línea y archivos (30/10/2026)

Todas las líneas pueden seleccionarse en la biblioteca. Cada una agrupa sus recorridos por sentido. Desde su ficha se importa el PDF para detectar paradas; cada recorrido dispone de adjuntos PDF, GPX y MP4. Los archivos se transmiten mediante endpoints autenticados y solo el administrador puede subirlos o descargarlos. Al abrir un recorrido se carga el último GPX y vídeo guardados, o la versión seleccionada. Límite actual: 90 MB por archivo. Los MP4 deben prepararse con el logo ya grabado; la interfaz requiere confirmarlo y no afirma detectar o añadir la marca automáticamente.

Cloudflare devolvió el error 10042: R2 no está habilitado en la cuenta. Las subidas permanecen desactivadas hasta activarlo y vincular un bucket privado como MEDIA. Los recorridos y paradas siguen guardándose en D1. Después de activar R2: crear bilbobus-private-media y añadir r2_buckets con binding MEDIA y bucket_name bilbobus-private-media a wrangler.jsonc. No habilitar acceso público al bucket. Validar subida y lectura real antes de anunciar que el almacenamiento está operativo.
