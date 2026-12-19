# De la sensación a la instrucción

Trata los adjetivos como hipótesis. Mantén lo que ya funciona y cambia primero la variable que mejor distingue la intención. Si «más rápido» significa «quiero poder pulsar antes», revisa cuándo se admite la interacción, además de la duración.

| Petición | Primera prueba | Cómo afinar |
|---|---|---|
| Elegante, sobrio, fino | Acorta el recorrido y prolonga la frenada | Evita rebotes si se busca precisión. |
| Juguetón, con chispa | Un sobrepaso pequeño al destacar el protagonista | Si compiten varios elementos, desfasa sus entradas. |
| Pesado, con cuerpo, contundente | Arranque costoso y llegada decidida | Para un golpe seco, concentra el cambio de velocidad en el impacto. Para masa en marcha, deja distancia de frenado. |
| Ligero, etéreo | Deriva corta con inversión suave | Para agilidad, reduce en cambio el tiempo de respuesta. |
| Orgánico, con vida | Desfasa partes conectadas según su arrastre | Mantén una causa común, por ejemplo el giro del cuerpo mueve después la tela. |
| Mecánico, como un engranaje | Cadencia regular, posiciones repetibles | Elige avance continuo para una cinta y pasos para un trinquete. |
| Cinematográfico | Decide qué debe mirar el espectador y en qué orden | Para cambiar la atención, desplaza el foco. Para revelar espacio, mueve la cámara. |
| Elástico, gomoso | Separa deformación de trayectoria | Si cambia la silueta, estira. Si rebasa el destino, usa sobrepaso. |
| Nervioso, inquieto | Oscilaciones breves de poca amplitud | Para calmarlo, reduce frecuencia o elimina cambios de dirección. |
| Delicado, apenas perceptible | Reduce amplitud y contraste entre estados | Conserva una respuesta inmediata al pulsar. |
| Líquido, viscoso | Deja que el borde siga al centro con retraso | Usa deformación local para ondas y transformación de contorno para siluetas. |
| Más natural, menos robótico | Busca primero un arranque o una parada brusca | Si el problema es que todo se mueve en bloque, escalona solo las partes secundarias. |
| Magnético, atraído | Curva el recorrido hacia el destino | Si hay un umbral de captura marca dónde empieza y evita saltos. |
| Viscoso, pastoso | Retrasa las partes que arrastra el frente | Evita alterar el seguimiento directo del dedo. |
| Seco, tajante | Cierra con una parada limpia y breve | Distingue un golpe buscado de un salto entre estados. |
| Aterciopelado, sedoso | Enlaza cambios de velocidad sin esquinas | Vigila las uniones a cámara lenta y después a velocidad normal. |
| Torpe, desmañado | Descoordina ligeramente apoyo y reacción | Preserva el ritmo de lectura si es una pieza didáctica. |
| Preciso, quirúrgico | Fija el destino y elimina la oscilación residual | Prueba escalas y densidades distintas antes de redondear píxeles. |
| Contenido, discreto | Reduce la excursión y reserva un acento | Mantén perceptible la confirmación. |
| Perezoso, remolón | Retrasa el arranque de una parte secundaria | Si es una queja de usabilidad, busca la demora que sobra. |
| Explosivo, enérgico | Concentra el cambio de velocidad tras un instante de preparación | Separa las partículas sin sumar destellos. |
| Minimalista, limpio | Elige una única propiedad dominante | Omite el desplazamiento si basta la opacidad. |
| Respirado, con aire | Deja reposo entre grupos | No añadas un retraso a todos los elementos. |
| Desenfadado, simpático | Alterna los acentos y rompe una simetría | Evita que la variación cambie el ritmo de tareas repetidas. |
| Frágil, quebradizo | Introduce una vibración pequeña antes de la rotura | Sincroniza las piezas que se desprenden con la fractura. |
| Monumental, solemne | Usa un cambio de perspectiva contenido y pausas amplias | Conserva puntos fijos que den escala. |
| Tenso, expectante | Acumula tensión con una preparación gradual | Reserva la máxima velocidad para la liberación. |
| Flotante, ingrávido | Invierte la dirección sin un contacto visible | Distingue una deriva libre de una trayectoria de caída. |
| Rítmico, musical | Haz coincidir un hito visible con cada acento elegido | Evita que cada sonido compita por la atención. |
| Artesanal, imperfecto | Varía levemente la línea o el espaciado | Mantén el patrón repetible al exportar. |

**La intención cambia con el contexto.** «Elegante» en una operación frecuente puede ser un cambio de estado corto, sin desplazamiento ni demora. Para el título de un ensayo visual puede ser un revelado sostenido con pausas de lectura. «Está demasiado seco» pide revisar el final, mientras que «quiero un golpe seco» lo convierte en objetivo.

## Prompts que se pueden probar

«Que el titular entre por palabras, con algo de aire, sin que parezca un karaoke».

> Al entrar la sección en pantalla, revela cada palabra desde 0,4 em por debajo de su línea, con una máscara fija y frenada suave. Prueba 320 ms por palabra y 45 ms de desfase en orden de lectura. Mantén el color y deja todas las palabras visibles al terminar.

«Que la ficha responda al toque y vuelva como un resorte, pero que no se pase».

> Al pulsar, reduce la ficha al 97 % desde el centro. Al soltar o cancelar, vuelve al 100 % desde el estado actual, frenando sin sobrepasarlo. Si vuelvo a pulsar durante el retorno, responde desde ese punto.

«Quiero que pesen, pero que no tarde una eternidad en entrar la lista».

> Haz que las filas recorran juntas los últimos 10 px de caída. Marca el contacto con una compresión vertical breve en la base. Escalona los arranques dentro de una ventana total de 120 ms, aunque crezca la lista.

## Al pasar a implementación

- Para n elementos de igual duración d y desfase constante s, el grupo dura d + (n − 1) × s desde el primer inicio. Si se fija una ventana de arranques W, usa s = W / (n − 1) cuando n > 1. Para un solo elemento omite el desfase.
- En CSS, un sobrepaso de posición admite una curva cubic-bezier con una ordenada superior a 1 y una trayectoria que efectivamente cruce el destino. Para controlar el máximo con precisión, fija una pose intermedia. En GSAP, `back.out(1.7)` propone una llegada con sobrepaso. El parámetro no expresa un porcentaje. Distingue los segundos de GSAP de los milisegundos del prompt.
- En un muelle ideal que parte del reposo, la amortiguación crítica permite volver sin oscilar. Si se arrastra y se suelta con velocidad, comprueba el cruce del destino antes de prometer que no lo habrá.
- En una línea de tiempo de vídeo, convierte los instantes absolutos a fotogramas usando los fps del proyecto. Redondear cada intervalo por separado puede acumular desfase.
- En interfaces, ofrece una variante con menos movimiento cuando haya desplazamientos grandes, paralaje o bucles. Conserva el orden de lectura, el estado final y la respuesta a la interacción.

## Cómo afinar una animación existente

Compara el mismo gesto con el mismo contenido. Elige la primera prueba que permita separar dos causas y conserva lo que ya funciona.

| Petición | Qué distinguir | Cambio que se puede comprobar |
|---|---|---|
| «Que no tarde tanto en reaccionar» | Espera antes de empezar frente a duración total | Si hay espera, adelanta el primer cambio visible y conserva el resto del ritmo. |
| «Se frena en seco» | Final a velocidad alta frente a salto al cambiar de estado | Revisa la velocidad final y la última posición antes de desmontar. Si hay salto, corrige el estado final antes de tocar la curva. |
| «Menos rebote, igual de rápido» | Altura del sobrepaso frente a número de oscilaciones | Mantén el instante de llegada. Reduce la excursión o la oscilación residual según lo pedido. Comprueba también el tiempo de asentamiento. |
| «Solo al retirar el ratón» | Entrada y salida pueden usar transiciones distintas | En CSS revisa el estilo de destino de cada transición. Prueba entrar y salir a mitad del recorrido. Evita encoger la zona que recibe el puntero. |
| «Que tenga peso, pero sin ir más lento» | Sensación de masa frente a duración | Redistribuye la velocidad dentro del mismo intervalo. Compara la preparación y el impacto sin añadir espera al gesto. |
| «La lista se eterniza» | Duración de cada fila frente al desfase acumulado | Calcula cuándo termina la última fila. Comprueba una lista corta y otra larga. |
| «Que salga como antes, pero más cerca» | Trayectoria frente a escala y opacidad | Reduce solo el desplazamiento inicial. Conserva el destino, el orden y la curva. |
| «Da un tirón cuando vuelvo a pulsar» | Reinicio desde una pose fija frente a caída de fotogramas | Invierte desde el estado visual actual y cancela las animaciones que compiten por la misma propiedad. |

Ejemplo de continuidad entre turnos. «Al pasar el cursor recoge las púas del asterisco hasta formar un círculo». Después, «al quitarlo, que se estiren un pelín de más». Conserva intacta la entrada. En la salida, rebasa una vez la longitud de reposo y vuelve a ella. Comprueba que las puntas no se recortan y que el área interactiva permanece estable.
