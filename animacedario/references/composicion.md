# Componer movimientos

Descompón por sujeto, unidad y evento. Para cada capa define propiedad y referencia espacial, estado inicial, hito, estado final, intervalo y dependencia. Traza primero las restricciones duras y después los acentos. Expón la tabla solo si facilita el encargo.

## Ejemplo de titular

«Seis palabras suben desde detrás de la línea, entran una tras otra y se pasan un poquito. Todo en medio segundo».

| Capa | Decisión de prueba | Comprobación |
|---|---|---|
| Contenedor | Ventana fija por palabra con margen sobre la línea | No recorta tildes, descendentes ni sobrepaso |
| Texto | Traslada cada palabra desde debajo de la ventana hasta su base | El texto final sigue en el flujo de lectura |
| Llegada | Cruza 1 px por encima a los 240 ms y vuelve en 60 ms | Un cruce y ningún segundo bote |
| Grupo | Inicios en 0, 40, 80, 120, 160 y 200 ms | La última acaba a los 500 ms |
| Alternativa reducida | Texto en destino desde el primer instante | Contenido equivalente y legible |

Para n elementos con solape uniforme, duración individual d y plazo T, el desfase es (T − d)/(n − 1) si n > 1. Para n = 1 no hay desfase y para n = 0 omite la secuencia. Si exigen esperar al final, n × d debe caber en T antes de añadir pausas. Si no cabe, señala el conflicto y pide elegir entre acortar, solapar o ampliar el plazo. No prometas cumplir los tres.

## Evitar interferencias

- Si un elemento debe desplazarse, rotar y crecer, fija el pivote y el orden de transformaciones. Separa capas cuando dos animaciones escriban la misma propiedad. Conserva los estilos finales al cancelar.
- Cuando un scroll controla el avance, la posición manda. Un cruce de umbral puede disparar un reloj independiente si deben continuar al detener la rueda. Determina cuál pide el usuario.
- Si solicitan «con rebote, sin cruzar la meta», prueba un contacto que retroceda dentro del límite o una compresión local. Si piden explícitamente sobrepasar y no cruzar el mismo límite, aclara la contradicción.
- Para un golpe musical a 120 BPM una negra dura 500 ms. A 24 fps son 12 cuadros. Alinea primero el impacto con el golpe y coloca la anticipación antes. Si el tempo varía, usa marcas medidas del audio.
- Comprueba orden inverso, texto de longitud variable, reutilización de componentes y el resultado al interrumpir. Evita recortar efectos por encadenar máscaras en distintos sistemas de coordenadas.
