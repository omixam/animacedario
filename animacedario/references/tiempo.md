# Tiempo, física y principios de animación


## Ritmo

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| En cascada, uno detrás de otro, desfasados, efecto dominó, por tandas, cada uno un poco después, que se pisen un poco, en oleada, arranques escalonados, que se sigan en fila | Stagger · escalonamiento | Los inicios se separan en el tiempo. Puede haber solape. |
| Primero esto y luego aquello, por turnos, por orden, sin pisarse, al terminar la primera, paso a paso, que espere al anterior, en cadena, una cosa cada vez, en tres tiempos | Sequence · secuencia | Importa el orden de las acciones. Explicita si una espera a la anterior. |
| A la vez, al unísono, todos juntos, que coincidan, clavados al golpe, en bloque, en el mismo instante, al mismo ritmo, que lleguen juntos, sin desfase | Synchronization · sincronización | Comparten una referencia temporal, por ejemplo el instante de impacto. |
| Que espere un poco, que tarde en arrancar, una pausa previa, que no salga aún, con retraso, que entre más tarde, dale un respiro antes, arranca después, aguanta al principio, espera un toque | Delay · retardo | Antes del inicio no hay cambio. Si ya avanza despacio, mira ease-in. |
| Que tarde más en llegar, más cortito, más breve, que dure menos, alarga el gesto, recorta el tiempo, dale otro segundo, tarda una eternidad, todo en medio segundo, acaba antes | Duration · duración | Tiempo entre inicio y fin de la acción. |
| Que aguante ahí, que se quede clavado un instante, congela la pose, sostén la imagen, que repose arriba, dale aire en medio, quieto al final, mantenlo ahí, para un instante, que aguante la mirada | Hold · pausa | Conserva una pose durante un intervalo. |
| Que marque estas poses, aquí arriba y luego abajo, puntos clave, poses marcadas, hitos del movimiento, fija el inicio, marca la llegada, estados de referencia, poses extremas, claves de posición | Keyframes · fotogramas clave | Se fijan valores en instantes concretos. |
| Que rellene el movimiento, que una las poses, une los estados, rellena los huecos, genera los intermedios, conecta los puntos, entre dos valores, de una pose a otra, transición calculada, pasos intermedios | Tweening · interpolación | Calcula estados intermedios entre valores definidos. |
| A saltitos, por pasos, como un reloj de cuarzo, como un segundero, a golpes regulares, por escalones, de casilla en casilla, saltos discretos, sin suavizar, avanza a pulsos | Stepped easing · avance por pasos | Mantiene valores y salta deliberadamente al siguiente. |
| En bucle, vuelta a empezar, sin fin, sin parar, repite el ciclo, que empiece de nuevo, que no se note el corte, en bucle infinito, al acabar reinicia, vuelve al principio | Loop · repetición | Al terminar vuelve al principio. Para un bucle continuo cuida la unión. |
| Ida y vuelta, vaivén que desanda el camino, como un yoyó, al revés al volver, de ida y de vuelta, que deshaga el recorrido, alterna el sentido, regresa por donde vino, rebobina al llegar, de aquí para allá | Yoyo / alternate · alternancia | Cada ciclo recorre el anterior al revés. |

## Curvas y fuerzas

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| Que cambie el ritmo, con suavidad al frenar, modula la velocidad, curva de avance, dale intención al ritmo, que no vaya tan plano, cambia la frenada, ajusta la aceleración, suaviza el movimiento, cómo reparte el tiempo | Easing · curva de progreso | Relaciona tiempo y avance. Describe dónde acelera y frena. |
| A piñón fijo, parejito, sin acelerar, sin frenar, ritmo uniforme, velocidad constante, como una cinta transportadora, sin cambios de ritmo, todo el rato igual, avance regular | Linear · lineal | El valor interpolado cambia a ritmo constante. |
| Que le cueste arrancar, que coja carrerilla, de menos a más, salida lenta, que gane velocidad, acelera al salir, que coja fuerza, que agarre velocidad, que arranque con calma, final rápido | Ease-in · aceleración inicial | Empieza lento y gana velocidad. |
| Entra de golpe y frena, que aterrice suave, de más a menos, que pierda fuelle, sal rápido, acaba despacio, que vaya frenando, que se pose, suaviza la llegada, de golpe y luego suave | Ease-out · desaceleración final | Avanza deprisa al principio y pierde velocidad al llegar. |
| Arranca y para suave, rápido por el medio, como un ascensor, suave en los extremos, acelera y frena, con entrada y salida suaves, lento rápido lento, frena después de acelerar, sin tirón al arrancar ni al parar, punta de velocidad en medio | Ease-in-out · aceleración y frenada | Ambos extremos son más lentos que el tramo central. |
| Que se pase un pelín, que se pase tantito y vuelva, que se pase de frenada, se pasa de largo y rectifica, que vuelva un poquito, corrección al llegar, que rebase el destino, un pelín de más y vuelve, que cruce la línea y regrese, que sobrepase la meta | Overshoot · sobrepaso | Cruza el destino y regresa. Puede ocurrir una sola vez. |
| Que bote, que pique como una pelota, que dé un bote, como una pelota de goma, que rebote en el suelo, varios saltitos, que brinque al caer, como un balón, cada vez menos alto, un rebote seco | Bounce · rebote | Tras tocar un límite se aleja y vuelve a tocarlo, a menudo con menor altura. |
| Como un muelle, como un resorte, con efecto muelle, con resorte, como una liga, retorno elástico, que tire de vuelta, que busque el equilibrio, con un tirón elástico, que vuelva como una goma | Spring · muelle | Una fuerza tira hacia el equilibrio. Puede asentarse sin oscilar. |
| Más tenso, que tire más fuerte hacia el sitio, endurece el muelle, dale rigidez, más tirante, resorte más duro, afloja la tensión, que tire con fuerza, que recupere antes, muelle más flojo | Stiffness · rigidez | A igual desplazamiento aumenta la fuerza de retorno. |
| Que deje de bailar antes, que se apague el rebote, apaga las oscilaciones, menos rebote, que no colee, que se estabilice antes, frena el vaivén, amortigua la vuelta, que deje de vibrar, que no siga botando | Damping · amortiguación | Disipa energía. Un exceso puede ralentizar el retorno. |
| Que cueste moverlo, que tenga más cuerpo, más masa, que pese más, como plomo, más pesado al arrancar, menos liviano, difícil de empujar, dale más peso, como si cargara algo | Mass · masa | A igual fuerza, más masa implica menor aceleración. |
| Que siga al soltar, que se deslice por inercia, que ruede solo, que no pare en seco, con el envión, mantén el impulso, que siga de largo, dale inercia, que se deje llevar, que siga corriendo | Inertial motion · movimiento inercial | Tras soltar conserva velocidad y la pierde gradualmente. |
| Que oscile, que vaya de un lado al otro, un péndulo, que bascule, de lado a lado, balanceo regular, alrededor del centro, un vaivén constante, como un columpio, que vaya y venga | Oscillation · oscilación | Alterna alrededor de una posición central. |

## Gesto y trayectoria

| Cómo lo dirías | Término | Qué observar |
|---|---|---|
| Que coja impulso hacia atrás, que se agache antes de saltar, un amago previo, que se prepare, que tome impulso, antes de salir, que cargue el salto, un paso atrás, que se recoja primero, como tensar un arco | Anticipation · anticipación | Un gesto previo prepara la acción principal. |
| Que la punta siga al parar, que la cola dé un latigazo al final, que siga la cola, un remate al parar, que aún se mueva el pelo, arrastre final, que siga la tela, la punta tarda en parar, que colee al frenar, que el extremo llegue después | Follow-through · continuación del movimiento | Una parte sigue moviéndose cuando el cuerpo principal se detiene. |
| Que vaya por partes, que la manga vaya con retraso, en fases solapadas, que siga la ropa, partes a destiempo, unidas con retraso, que no parezca una pieza, primero hombro luego mano, que la punta se atrase, como eslabones | Overlapping action · acción solapada | Las partes arrancan o frenan en momentos distintos. |
| Que se chafe y se estire, como chicle, que se aplaste, que se achate al caer, como gelatina, estira al salir, que se espachurre, aprieta y alarga, como una pelota blanda, deformación elástica | Squash and stretch · compresión y estiramiento | Cambia la proporción entre ejes sugiriendo volumen constante. |
| Que haga una comba, por una curva, trayectoria arqueada, en parábola, como un lanzamiento, que dibuje un arco, que no vaya recto, por arriba curvando, una media luna, con curva en el aire | Arc · arco | La trayectoria se curva aunque el ritmo sea constante. |
| Dando vueltas alrededor, como un satélite, que lo rodee, como un planeta, alrededor del eje externo, que dé una órbita, como una luna, gira alrededor del centro, en círculo alrededor, que circule por fuera | Orbit · órbita | El centro del objeto rodea otro punto. |
| Sobre sí mismo, que dé una vuelta, que rote, como una peonza, como un trompo, que gire en el sitio, una vuelta completa, como una rueda, media vuelta, giro sobre su eje | Rotation · giro | Cambia la orientación alrededor de un eje. |
| Que respire, como un latido, que palpite, que lata, se hincha y deshincha, como un corazón, un pulso suave, que aumente y disminuya, como una respiración, que bombee | Pulse · pulso | Aumenta y disminuye periódicamente escala o intensidad. |
| Que flote, que suba y baje despacito, como en el agua, como un globo, sin gravedad, que levite, a la deriva, balanceo vertical, que se meza en el aire, suspendido en el aire | Float · flotación | La posición deriva suavemente en ciclos pequeños. |
