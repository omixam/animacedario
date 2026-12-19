# Contribuir a Animacedario

¿Conoces otra manera de describir un movimiento? [Abre una incidencia](https://github.com/omixam/animacedario/issues/new) con la frase que usarías, qué se mueve y cómo termina. Si señalas un fallo visual, incluye la ficha, el navegador y el momento en que aparece.

## Editar una ficha

- Las expresiones, los nombres y los rasgos observables se reparten en las 11 tablas de [referencias](animacedario/references/) enumeradas en `fields` en [el generador](web/build.py). Cada concepto tiene diez expresiones distintas separadas por coma y espacio. Conserva las tres columnas de cada fila y el separador ` · ` entre el término inglés y el castellano.
- La [guía de dirección](animacedario/references/direccion.md) ayuda a interpretar sensaciones. Sus ejemplos se usan en la skill.
- Cada línea de [scenes.txt](web/scenes.txt) corresponde a la misma línea de [prompts.txt](web/prompts.txt). El índice de la escena empieza en cero en [draw.js](web/draw.js) y [app.js](web/app.js). Conserva el orden para que las escenas mantengan su identidad.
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
