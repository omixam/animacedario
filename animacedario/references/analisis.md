# Analizar una referencia

1. Comprueba qué puedes inspeccionar. Para un vídeo o GIF usa un visor, fotogramas o una herramienta de análisis disponible. Si solo tienes una imagen fija, describe geometría y composición. Para deducir orden o velocidad pide el clip o estados con tiempos. Sin sonido accesible no afirmes sincronía musical.
2. Elige un tramo, identifica la base temporal y separa cortes de movimiento continuo. Usa marcas de presentación si el vídeo tiene cadencia variable. En un GIF suma los retardos de cada cuadro. No asumas 30 fps. Un vídeo ralentizado documenta la reproducción observada.
3. Sigue un punto del objeto respecto a un ancla estable. Si fondo y primer plano se desplazan, separa cámara y desplazamiento local. Anota primer cambio, extremo, cruces del destino, inversión, asentamiento y último estado. Para grupos compara inicios y finales, no solo el orden.
4. Muestrea varias posiciones a tiempos equidistantes. Distancias decrecientes sugieren frenada. Un cruce seguido de regreso indica sobrepaso. Varias oscilaciones decrecientes son compatibles con un muelle, pero también con poses dibujadas. Una máscara y una traslación pueden actuar a la vez. Compara fotogramas a ambos lados de cada hito.
5. Con un eje estable, origen x0 y destino xf, normaliza mediante (x − x0)/(xf − x0). El exceso sobre 1 mide sobrepaso relativo incluso al desplazarse a la izquierda. Si xf = x0, separa ida y vuelta o usa amplitud absoluta. Para curvas usa recorrido o proyección al eje relevante y declara la referencia.
6. Si se pide recrear el comportamiento, especifica fases, capas, ritmo y rangos de parámetros. Contrasta a velocidad real y lenta. Para una consulta de nombre resume en una línea.

## Ejemplo de evidencia

Con cuadros de prueba a 25 fps, x = 20 en el cuadro 0, x = 130 en el 8 y destino x = 120 a partir del 12, la muestra del cuadro 8 supera el recorrido un 10 % a los 320 ms. Se observa reposo desde los 480 ms si los cuadros siguientes lo sostienen. Entre muestras puede existir un máximo mayor. No se puede deducir una curva exacta o biblioteca.

Si el análisis es el encargo, separa observación, medición y margen de incertidumbre, explicación probable, alternativas y receta de prueba. Indica qué parte de la referencia no has podido comprobar.
