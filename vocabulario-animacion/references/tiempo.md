# Tiempo, física y principios de animación


## Ritmo

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| En cascada, uno detrás de otro, desfasados | Stagger · escalonamiento | Los inicios se separan en el tiempo. Puede haber solape. |
| Primero esto y luego aquello, por turnos | Sequence · secuencia | Importa el orden de las acciones. Explicita si una espera a la anterior. |
| A la vez, al unísono | Synchronization · sincronización | Comparten una referencia temporal, por ejemplo el instante de impacto. |
| Que espere un poco, que tarde en arrancar | Delay · retardo | Antes del inicio no hay cambio. Si ya avanza despacio, mira ease-in. |
| Que tarde más en llegar, más cortito | Duration · duración | Tiempo entre inicio y fin de la acción. |
| Que aguante ahí, que se quede clavado un instante | Hold · pausa | Conserva una pose durante un intervalo. |
| Que marque estas poses, aquí arriba y luego abajo | Keyframes · fotogramas clave | Se fijan valores en instantes concretos. |
| Que rellene el movimiento, que una las poses | Tweening · interpolación | Calcula estados intermedios entre valores definidos. |
| A saltitos, por pasos, como un reloj de cuarzo | Stepped easing · avance por pasos | Mantiene valores y salta deliberadamente al siguiente. |
| En bucle, vuelta a empezar | Loop · repetición | Al terminar vuelve al principio. Para un bucle continuo cuida la unión. |
| Ida y vuelta, vaivén que desanda el camino | Yoyo / alternate · alternancia | Cada ciclo recorre el anterior al revés. |

## Curvas y fuerzas

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| Que cambie el ritmo, con suavidad al frenar | Easing · curva de progreso | Relaciona tiempo y avance. Describe dónde acelera y frena. |
| A piñón fijo, parejito | Linear · lineal | El valor interpolado cambia a ritmo constante. |
| Que le cueste arrancar, que coja carrerilla | Ease-in · aceleración inicial | Empieza lento y gana velocidad. |
| Entra de golpe y frena, que aterrice suave | Ease-out · desaceleración final | Avanza deprisa al principio y pierde velocidad al llegar. |
| Arranca y para suave, rápido por el medio | Ease-in-out · aceleración y frenada | Ambos extremos son más lentos que el tramo central. |
| Que se pase un pelín, que se pase tantito y vuelva | Overshoot · sobrepaso | Cruza el destino y regresa. Puede ocurrir una sola vez. |
| Que bote, que pique como una pelota | Bounce · rebote | Tras tocar un límite se aleja y vuelve a tocarlo, a menudo con menor altura. |
| Como un muelle, como un resorte | Spring · muelle | Una fuerza tira hacia el equilibrio. Puede asentarse sin oscilar. |
| Más tenso, que tire más fuerte hacia el sitio | Stiffness · rigidez | A igual desplazamiento aumenta la fuerza de retorno. |
| Que deje de bailar antes, que se apague el rebote | Damping · amortiguación | Disipa energía. Un exceso puede ralentizar el retorno. |
| Que cueste moverlo, que tenga más cuerpo | Mass · masa | A igual fuerza, más masa implica menor aceleración. |
| Que siga al soltar, que se deslice por inercia | Inertial motion · movimiento inercial | Tras soltar conserva velocidad y la pierde gradualmente. |
| Que oscile, que vaya de un lado al otro | Oscillation · oscilación | Alterna alrededor de una posición central. |

## Gesto y trayectoria

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| Que coja impulso hacia atrás, que se agache antes de saltar | Anticipation · anticipación | Un gesto previo prepara la acción principal. |
| Que la punta siga al parar, que la cola dé un latigazo al final | Follow-through · continuación del movimiento | Una parte sigue moviéndose cuando el cuerpo principal se detiene. |
| Que vaya por partes, que la manga vaya con retraso | Overlapping action · acción solapada | Las partes arrancan o frenan en momentos distintos. |
| Que se chafe y se estire, como chicle | Squash and stretch · compresión y estiramiento | Cambia la proporción entre ejes sugiriendo volumen constante. |
| Que haga una comba, por una curva | Arc · arco | La trayectoria se curva aunque el ritmo sea constante. |
| Dando vueltas alrededor, como un satélite | Orbit · órbita | El centro del objeto rodea otro punto. |
| Sobre sí mismo, que dé una vuelta | Rotation · giro | Cambia la orientación alrededor de un eje. |
| Que respire, como un latido | Pulse · pulso | Aumenta y disminuye periódicamente escala o intensidad. |
| Que flote, que suba y baje despacito | Float · flotación | La posición deriva suavemente en ciclos pequeños. |
