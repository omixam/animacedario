# Traducir el movimiento al proyecto

Primero localiza el entorno, la versión, las convenciones y el propietario de cada propiedad. Mantén una única descripción de la acción y las restricciones al cambiar de tecnología. Si existe una skill especializada pertinente, úsala para implementar en ese entorno y valida el resultado con los mismos criterios. Sin ella, usa las primitivas ya disponibles. No instales librerías por defecto.

| Entorno | Traducción | Prueba decisiva |
|---|---|---|
| CSS y Web Animations | Estados simples con transiciones. Poses intermedias para máximos exactos. El estilo de destino gobierna la transición de entrada o de salida. | Reentrada rápida, foco con teclado, cancelación y movimiento reducido |
| GSAP | Con la skill gsap si está disponible, usa una línea de tiempo para solapes y etiquetas para hitos. Expresa segundos, controla el desfase y limpia al desmontar. | Reproduce hacia atrás y vuelve a montar sin duplicar efectos |
| Motion | Reutiliza variantes y estados del componente. Distingue duración de interpolación de asentamiento físico. Si cambia el layout, revisa transformaciones del contenedor. | Salida antes del desmontaje, interrupción y reposo |
| HyperFrames | Consulta las skills de composición, animación o audio pertinentes si existen. Convierte hitos a tiempo absoluto de la composición. Fija semillas y sincroniza con los fps de salida. | Salta al mismo fotograma desde dos posiciones. Compara previsualización y render |
| SVG | Distingue geometría y presentación. Conserva la ruta al revelar un trazo. Para una transformación de silueta, revisa dirección y correspondencia de contornos. | Uniones, límites del viewBox, escala y extremos redondeados |
| Canvas y WebGL | Calcula por tiempo transcurrido, separa simulación de dibujo y limita los saltos de tiempo tras ocultar la pestaña. | Prueba distinta densidad de píxeles, redimensionado y recuperación del foco |
| Escena 3D | Distingue espacio local y global, pivote, perspectiva, iluminación y contacto. Separa movimiento de cámara y de objeto. | Revisa oclusiones, escala respecto al fondo y continuidad de sombras |
| Audio e imagen | Distingue marcas de pulso de reacción a amplitud o bandas. Alinea tiempos con el reloj de reproducción y suaviza la señal para evitar vibración. | Compara arranque, mitad y final con y sin sonido |

Para el mismo encargo de una entrada de 300 ms con inicios cada 40 ms, usa 300 ms de duración y 40 ms por índice en CSS, 0,3 s y 0,04 s en GSAP. A 25 fps coloca cada inicio un fotograma después del anterior y redondea extremos absolutos. Confirma los parámetros en la API disponible, especialmente con muelles. No atribuyas a la herramienta un efecto que solo has descrito.
