# Contribuir a Animacedario

¿Conoces otra manera de describir un movimiento? [Abre una incidencia](https://github.com/omixam/animacedario/issues/new) con la frase que usarías, qué se mueve y cómo termina. Si señalas un fallo visual, incluye la ficha, el navegador y el momento en que aparece.

## Editar una ficha

- Las expresiones, los nombres y los rasgos observables se reparten en las 11 tablas de [referencias](animacedario/references/) enumeradas en `fields` en [el generador](web/build.py). Cada concepto tiene diez expresiones distintas separadas por coma y espacio. Conserva las tres columnas de cada fila y el separador ` · ` entre el término inglés y el castellano.
- La [guía de dirección](animacedario/references/direccion.md) ayuda a interpretar sensaciones. Sus ejemplos se usan en la skill.
- Cada línea de [scenes.txt](web/scenes.txt) corresponde a la misma línea de [prompts.txt](web/prompts.txt). El índice de la escena empieza en cero en [draw.js](web/draw.js). Las escenas 96 a 199 se dibujan en [lessons.js](web/lessons.js). Para los filtros consulta [app.js](web/app.js), para la costura del bucle [common.js](web/common.js) y para el audio optativo [audio.js](web/audio.js). Conserva el orden para que las escenas mantengan su identidad.
- Si añades una escena, incorpora su identificador y su prompt al final de las listas. Revisa el dibujo, la categoría, el reinicio del bucle y los recuentos en el generador, la interfaz y el README.

## Verificar los cambios

1. Ejecuta `python3 web/build.py` en la raíz. Solo requiere la biblioteca estándar de Python. El archivo `web/index.html` es la plantilla.
2. Abre `animacedario/assets/diccionario.html` en el navegador. Busca la expresión en castellano y el término en inglés. Comprueba que coinciden la ficha, el movimiento y el prompt.
3. Revisa la animación a velocidad normal y lenta, desde el inicio hasta la siguiente repetición. Prueba la pausa, el desplazamiento manual y el modo de movimiento reducido.
4. Comprueba el paquete con `python3 -m zipfile -t animacedario.zip`. Incluye los archivos regenerados en la propuesta si han cambiado.

Ejecuta `python3 evals/comprobar.py` para comprobar el catálogo y el ZIP. Si cambias la interpretación de peticiones, usa también los [casos de evaluación](evals/README.md).

Si cambias la interfaz, adjunta una captura de escritorio y otra de móvil. Indica qué problema resuelve el cambio y cómo comprobarlo.

## Probar la web

Después de generar los archivos, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` y abre [la portada local](http://127.0.0.1:8000/). Prueba el menú, los enlaces a fichas y las dos descargas en la sección Skill. GitHub Pages publica la carpeta `docs/` de `main`. Edita los originales de `web/`, vuelve a ejecutar el generador y guarda también los cambios en `docs/`.

## Prueba de reproducción

Con Chrome y `playwright-core` disponibles para Node, ejecuta `node evals/escenas.cjs` desde la raíz. La prueba abre el HTML descargable sin conexión. Compara 49 instantes por escena, verifica el rebobinado, localiza fotogramas vacíos o cortes grandes en las escenas nuevas y prueba el sonido opcional. Los cambios bruscos de plano en Hard cut, J-cut y L-cut son deliberados. Revisa también a velocidad normal la legibilidad del gesto.

Para revisar el movimiento de la interfaz, edita `web/motion.css` para los estilos compartidos con la descarga y `web/site.css` para los exclusivos de la web. Tras regenerar, ejecuta `node evals/interfaz.cjs` con Chrome y `playwright-core`. La prueba levanta un servidor local temporal y comprueba cambios de página, estabilidad de los controles, teclado, cierre y reapertura de fichas y movimiento reducido.

Para comprobar los cambios entre documentos en Safari, Firefox o Chrome, ejecuta `node evals/navegacion.cjs` desde la raíz y abre la URL local que imprime en una pestaña nueva. Mantén esa pestaña visible sin cambiar su tamaño. Se prueban las dos páginas, Atrás y Adelante, el fundido y la posición del menú. El servidor se cierra al terminar. Repite el comando para cada navegador. La prueba usa las páginas generadas sin modificar los archivos de `docs/`. El código compartido de compatibilidad está en `web/motion.js`.

Para comprobar gestos táctiles con emulación, ejecuta `node evals/movil.cjs` con WebKit de Playwright instalado y `node evals/movil.cjs chrome` con Chrome. Prueba también en Safari del simulador de iPhone el deslizamiento desde ambos bordes, la apertura de una ficha, el desplazamiento hasta el prompt, el cierre y el regreso a Skill con un solo gesto. Comprueba que se conserva la posición de lectura.

Para revisar la edición de prompts, los favoritos con teclado y la copia de prompts sin conexión, ejecuta `node evals/edicion.cjs` en Chrome y `node evals/edicion.cjs webkit` en WebKit. La prueba simula el portapapeles y trabaja con una sesión temporal.

La ficha comparte el movimiento de la miniatura con el reproductor. Al revisar esta transición en `web/app.js`, comprueba que la escena conserva su posición en el ciclo, que el texto mantiene su tamaño y que al pulsar Escape a mitad del recorrido el lienzo vuelve sin saltos. En Safari de iPhone confirma que la ficha tiene altura visible y que puedes cerrarla después de desplazarte hasta el prompt. La prueba `evals/movil.cjs` mide el inicio, el destino y la inversión del movimiento.

Si cambia la portada del diccionario, regenera la web y ejecuta `node evals/captura.cjs` con Chrome y `playwright-core`. El script guarda en `docs/animacedario.png` la captura del README con las animaciones en un instante fijo. Comprueba que se leen los títulos y las traducciones de las dos primeras filas.

## Portadas para redes

Para cambiar la composición, edita `web/social.py`. Instala Pillow y `fonttools[woff]` en tu entorno de Python. Ejecuta `python3 web/social.py` para crear los dos PNG de 1200 × 630. Con FFmpeg, añade `--gif` para regenerar los dos GIF o `--mp4 salida.mp4` para exportar la portada animada del diccionario en Full HD a 50 fps. El comando anterior `node web/social.cjs` admite las mismas opciones.

Regenera la web con `python3 web/build.py`. Comprueba en ambas páginas que Open Graph y Twitter Card indican el PNG correcto y que el texto alternativo describe la portada. La imagen para compartir el repositorio se configura por separado en GitHub.

## Publicar en GitHub Pages

GitHub Pages publica automáticamente [animacedario.com](https://animacedario.com/) desde `main` y `/docs`. Antes de subir los cambios, ejecuta `python3 web/build.py && python3 evals/comprobar.py` e incluye los archivos generados en el commit. El generador conserva el dominio en `docs/CNAME`.

Hover mantiene el registro y Cloudflare solo gestiona los DNS. El dominio raíz usa los registros A y AAAA de [GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). El CNAME de `www` apunta a `omixam.github.io`. Mantén todos los registros en modo «Solo DNS» y HTTPS activado en Pages.

Tras el despliegue, comprueba la redirección de `www`, la portada, `/skill/`, `/animacedario.zip` y `/diccionario.html`.
