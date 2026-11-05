# Biblioteca local trasladable

Requiere Node.js 24. Con el código fuente: npm ci y npm run build. Después: npm start. Abre http://127.0.0.1:5190. Este modo pide contraseña y guarda usuarios, recorridos y archivos. El antiguo ABRIR-MUESTRA.command es solo la demostración sin cuentas.

El primer arranque crea admin y una contraseña aleatoria en datos-locales/ACCESO-ADMIN.txt. Cámbiala en Mi contraseña. Esta carpeta es privada, está excluida de Git y no se publica en Cloudflare.

En Biblioteca selecciona la línea, incorpora el PDF y revisa su sentido/paradas. En la ficha del recorrido añade el PDF original, MP4 y GPX opcional. El límite local es 8 GB por archivo; el vídeo debe llevar el logo grabado. Los mapas base siguen requiriendo Internet. Las paradas y trazados oficiales están incluidos en la aplicación. No es un paquete de cartografía sin conexión.

## Exportar

Detén el servidor antes de copiar/exportar la biblioteca. Ejecuta npm run package:local para exportar la aplicación. Ejecuta python3 scripts/package-local.py --with-data para incluir la biblioteca y cuentas existentes. El ZIP privado incluye contraseñas cifradas mediante derivación, sesiones y documentos privados: entrégalo solo al responsable del servidor. No incluye el archivo de contraseña inicial.

En el servidor de destino, descomprime el paquete, instala Node.js 24 y ejecuta node server/local.mjs. No requiere Cloudflare, R2 ni instalar dependencias para ejecutar el servidor empaquetado. Conserva datos-locales en disco persistente y realiza copias de seguridad.

Para acceso externo, el administrador del servidor debe configurar HTTPS mediante proxy inverso, BILBOBUS_ORIGIN=https://dominio-elegido y BILBOBUS_HOST=127.0.0.1 (proxy en la misma máquina). Ajustar el límite de subida del proxy, el cortafuegos, arranque automático y copias. No publiques la carpeta datos-locales como contenido web. Validar rendimiento y acceso externo antes de entregar a usuarios.

La muestra se completará con dos recorridos y cuatro vídeos proporcionados por el administrador; no se crean grabaciones reales ficticias.

## Sincronización y recorridos de una hora

Adaptado del flujo de src/premium/ReviewStudio.jsx de admobility26/elorrietatrack: seleccionar el mismo instante del GPX y vídeo, vincularlo y mantener un reloj común. Carga GPX con tiempos y vídeo, pulsa Ajustar sincronización, mueve la barra del recorrido y el segundo del vídeo por separado, y pulsa Vincular este instante. El desfase se aplica a reproducción, desplazamiento por la barra y exportación. Se conserva en la biblioteca por recorrido y nombres de archivos; al cambiar los archivos hay que comprobarlo de nuevo. Sin tiempos GPX solo hay avance proporcional, no sincronización temporal comprobada.

El exportador acepta hasta 3600 segundos de vídeo por sentido y ofrece guardar directamente en disco en Chrome/Edge. No acumula el MP4 completo en memoria cuando se elige ese archivo. En navegadores sin guardado directo el límite sigue siendo cinco minutos. Mantener la pestaña abierta durante la exportación. Cancelar aborta la escritura. El máximo se refiere a cada vídeo seleccionado, no recorta automáticamente un original más largo. Las grabaciones largas deben comprobarse con material real antes de dar por validada la exportación completa de una hora.

## Flujo actualizado

Crear recorrido desde GPX, añadir vídeo original y PDF opcional de consulta. El PDF ya no determina el itinerario en los recorridos nuevos. Los puntos inicial/final del GPX son referencias del recorrido, no paradas oficiales inferidas. Los originales en el servidor local son accesibles solo por administrador. El logo Bilbobus se graba en la exportación, sin exigir marca previa al original local. Abrir con ABRIR-EDITOR.command o http://127.0.0.1:5190. La cuenta local del propietario se ha sincronizado una vez con su cuenta web; futuros cambios de contraseña son independientes. La contraseña no está en el código ni en Git.

## Publicar una exportación y crear usuarios

Los nombres de usuario admiten espacios (3–64 caracteres); las contraseñas nuevas requieren al menos 10 caracteres. En Biblioteca, elige línea y sentido, pulsa Gestionar PDF, vídeo y GPX y selecciona el archivo en «MP4 final exportado · visible para usuarios». El archivo queda asociado al recorrido. Los lectores ven una biblioteca de MP4 finales y reproducen la última exportación de cada recorrido. No tienen acceso a originales, GPX o PDF. La descarga sigue reservada al administrador. En local esto publica dentro de la biblioteca local; para acceso remoto debe trasladarse la biblioteca al servidor elegido.

## Biblioteca de usuarios: vídeo final y PDF

Los lectores tienen la misma navegación por líneas y recorridos, con botones de cabecera funcionales. Cada recorrido ofrece Vídeo PIP y Consultar PDF de forma independiente: puede consultarse un PDF antes de disponer del MP4. El PDF se representa con un visor de páginas sin herramientas de edición o descarga de la aplicación. La API permite lectura de PDF y exportaciones a usuarios vigentes, pero rechaza la descarga explícita, los GPX y los vídeos originales. Como cualquier contenido mostrado en una web, no se garantiza impedir capturas o copias mediante herramientas externas.

### Base privada de puntos conflictivos

Entra como administrador y abre «Puntos conflictivos». Sitúa el recorrido con la barra del mapa y usa «Usar posición actual del recorrido». Escribe el título y la indicación, comprueba las coordenadas, entrada y salida y guarda. También puedes introducir coordenadas manualmente. Los datos se guardan en SQLite local (D1 en Cloudflare) y viajan en el paquete con datos.

Cada GPX abierto se cruza automáticamente con la base activa. El radio de asignación es de 20 m por defecto; entrada y salida se comparan con una tolerancia de 45°. Los ángulos son geográficos: norte 0°, este 90°, sur 180°, oeste 270°. Deja salida vacía si solo importa la aproximación, o ambos sentidos vacíos si afecta a todas las direcciones. Se distinguen sentidos físicos, no etiquetas «ida/vuelta» que pueden variar entre líneas. Revisa las coincidencias con «revisar paso», especialmente con GPS impreciso o calles paralelas. No se infiere por sí solo el riesgo de un giro: lo define el administrador.

Como Elorrieta, aparece la tarjeta del punto más próximo a menos de 85 m durante el recorrido. La misma selección se dibuja en el MP4 con la marca Bilbobus. El usuario no tiene acceso al catálogo: ve la tarjeta integrada en el vídeo final cuando pasa por el punto. Tras editar avisos, exporta y publica de nuevo los MP4 afectados; los anteriores no se modifican. La consulta y modificación de toda la base están reservadas al administrador en el servidor.

### Corregir asignaciones y seleccionar varias líneas

En «Puntos conflictivos», cada punto tiene un selector «En este recorrido»: **Automático**, **Incluir** o **Excluir de este recorrido**. Este selector guarda inmediatamente y solo afecta al recorrido abierto (por ejemplo, la ida), sin eliminar el punto de la base ni cambiar la vuelta. Volver a Automático elimina la excepción.

Para asignar a varias líneas, pulsa **Editar punto y asignaciones**. En «Asignación por línea y recorrido» puedes buscar, marcar una línea entera o recorridos individuales y aplicar Incluir, Excluir o Automático a la selección. Finalmente pulsa **Guardar cambios**. El selector muestra los recorridos ya guardados en la biblioteca; los nuevos comienzan en Automático. Las excepciones pertenecen al recorrido concreto, por lo que actualizar su GPX conserva la decisión y crear otro recorrido no la hereda.

**Incluir** fuerza el aviso en el paso continuo más cercano del GPX, ignorando radio y orientación; revisa ese paso antes de exportar. Si está a más de 60 m del punto, la lista de coincidencias lo marca como alejado. No atraviesa discontinuidades del GPX. Un punto desactivado globalmente no se muestra aunque esté incluido manualmente.

**Eliminar de toda la base** requiere confirmar y elimina el punto para todos los recorridos futuros; para corregir solo una línea/sentido usa Excluir. Las correcciones se aplican tanto a la vista previa como al siguiente MP4 exportado. Los MP4 ya creados deben volver a exportarse y publicarse.
