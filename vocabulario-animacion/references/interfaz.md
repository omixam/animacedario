# Interfaz y gestos


## Entradas y continuidad

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| Que aparezca poco a poco, que se desvanezca | Fade in / out · aparición o desaparición gradual | Cambia la opacidad sin necesidad de mover el elemento. |
| Que entre de lado, que se vaya por abajo | Slide in / out · entrada o salida deslizante | Se desplaza desde o hacia fuera del área visible. |
| Que vaya creciendo, que se haga pequeñito | Scale · escala | Cambia el tamaño visual respecto a un punto de origen. |
| Que aparezca de un golpe, que haga pop | Pop-in · aparición rápida con escala | Gana tamaño rápidamente al aparecer. Precisa aparte si hay sobrepaso. |
| Que nazca del botón, que salga de donde he pulsado | Origin-aware animation · animación desde el activador | La apertura parece partir del punto que la disparó. |
| Como una bisagra, que pivote por una esquina | Transform origin · punto de transformación | Punto que permanece fijo al girar o escalar. |
| Que se dé la vuelta, como una carta | Card flip · volteo | Gira en profundidad y puede mostrar el reverso. |
| Que se incline al seguir el ratón, que se ladee | 3D tilt · inclinación | Cambia ligeramente la orientación sin llegar a voltearse. |
| Que se recoloquen, que cierren el hueco | Layout animation · cambio de disposición animado | Los elementos pasan de su geometría anterior a la nueva. |
| Que la miniatura se convierta en la portada, que viaje la misma foto | Shared element transition · transición de elemento compartido | Se percibe el mismo objeto entre dos vistas. |
| Que se despliegue empujando el resto, como un acordeón | Expand / collapse · expansión y contracción | Varía el espacio ocupado y desplaza el contenido vecino. |
| Que al volver entre por el otro lado, que indique si avanzo | Direction-aware transition · transición según dirección | El sentido del movimiento depende de la navegación. |

## Respuesta a la interacción

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| Al pasar por encima, al poner el cursor | Hover feedback · respuesta al puntero | Reacciona al entrar o salir el puntero sin pulsar. |
| Que se hunda al apretar, que encoja al tocar | Press feedback · respuesta a la pulsación | El cambio acompaña al contacto y se revierte al soltar o cancelar. |
| Que haya que mantener apretado, que se llene al dejar el dedo | Hold to confirm · pulsación mantenida | Exige mantener la presión un tiempo para completar la acción. |
| Ondas al tocar, como una gota | Ripple · onda expansiva | Un frente se expande desde el contacto. |
| Que diga que no, que tiemble al fallar | Shake · sacudida | Alterna la posición rápidamente, a menudo en horizontal. |
| Que se menee, que cabecee de lado a lado | Wiggle · balanceo corto | Oscila ligeramente, a menudo en rotación. |
| Que vaya pegado al dedo, que lo pueda arrastrar | Drag · arrastre | La posición sigue el gesto mientras dura el contacto. |
| Que se quite de un manotazo, deslizar para descartar | Swipe to dismiss · descarte por deslizamiento | Un gesto con dirección y recorrido o velocidad suficientes retira el elemento. |
| Que oponga resistencia y vuelva, como una goma al tirar del borde | Rubber-banding · resistencia elástica | Más allá del límite el contenido avanza menos que el dedo y vuelve al soltar. |
| Que encaje, que se imante al sitio más cercano | Snapping · ajuste a un destino | Termina en una de varias posiciones definidas. |
| Que pueda darle la vuelta a medio camino, sin esperar a que acabe | Interruptible animation · animación interrumpible | Una nueva orden retoma el estado actual sin salto. |

## Desplazamiento y fluidez

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| Que aparezca al llegar, que se active al entrar en pantalla | Scroll-triggered animation · activación por desplazamiento | Cruzar un umbral lanza una animación con su propio reloj. |
| Que avance según bajo, que se deshaga al subir | Scroll scrubbing · avance ligado al desplazamiento | La posición de lectura determina el progreso. |
| Que el fondo vaya más lento, capas a distintas velocidades | Parallax · paralaje | El desplazamiento relativo de planos sugiere profundidad. |
| Que se quede fijo mientras paso, que se ancle un rato | Pinning · fijación temporal | Una zona permanece en pantalla durante parte del desplazamiento. |
| Como un brillo que barre la carga, un destello que recorre la maqueta | Shimmer · barrido de luz | Una banda luminosa cruza una superficie, a menudo un marcador de carga. |
| Va a tirones, se traba sin querer | Jank · falta de fluidez | El avance se percibe irregular. No presupongas la causa. |
| Parpadea al poner el ratón, entra y sale solo | Hover flicker · parpadeo al pasar el puntero | Comprueba si al moverse deja el cursor fuera de la zona activa y vuelve a entrar. |
| Que maree menos, quitar desplazamientos grandes | Reduced motion · movimiento reducido | Preserva la información mediante cambios discretos o transiciones suaves según la preferencia del usuario. |
