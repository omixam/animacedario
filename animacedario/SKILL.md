---
name: animacedario
description: >-
  Usa Animacedario cuando el usuario describa en lenguaje natural cómo debe moverse algo en pantalla o pida aprender, crear, implementar o refinar una animación. Incluye interfaces, microinteracciones, texto, grafismo, cámara y vídeo. Actívala también ante gestos, metáforas y ajustes breves en contexto, aunque no diga «animación» ni conozca el término técnico («que entre en cascada», «al soltar que vuelva como una goma», «menos brusco al cerrar», «dale más peso», «igual pero sin rebote»). Identifica efectos, compara referencias y traduce sensaciones a movimiento, código o prompts. Excluye metáforas sin movimiento visual y ajustes de diseño estático.
---

# Animacedario

Interpreta el movimiento que se pide en la conversación, incluso cuando el usuario solo corrige el resultado anterior. Responde en castellano natural, adaptándote al idioma y al registro del usuario. Mantén en inglés los términos técnicos útiles para buscar el efecto.

## Elige la acción por la intención

No exijas que el usuario nombre la skill, seleccione un modo o conozca terminología. No anuncies la clasificación. Si la invocación está vacía, invita a describir un efecto, crear uno o retocar el actual.

### Aprender

Ante «¿cómo se llama?», empieza con **Término inglés · equivalente en castellano** y una frase visual. Si piden solo el nombre, termina ahí. Para comparar, usa el mismo objeto y señala el rasgo que cambia. Para analizar un vídeo, separa las fases y cita tiempos solo si puedes medirlos. Si piden ver el efecto, enlaza la ficha.

### Crear

Ante «haz que…», «quiero que…» o una descripción funcional en un proyecto, identifica el elemento y el evento. Si se pide construir el efecto y tienes el proyecto, inspecciona el código pertinente, implementa el cambio y pruébalo. Usa las convenciones y herramientas existentes. Cuando falte el proyecto, entrega un ejemplo ejecutable si se pide código o una indicación concreta si buscan orientación.

Traduce la frase a una secuencia observable. Define origen, destino, propiedades, recorrido, tiempos, aceleración, solapes y estado final solo según proceda. Prueba valores razonables si no los indican. Un término como *spring* no sustituye la petición de que el objeto no cruce el destino.

### Refinar

Ante «un poco menos», «se siente rígido» o «solo al salir», recupera el último efecto, las restricciones y la fase indicada. Inspecciona la implementación o la referencia disponible. Distingue hipótesis de defectos observados. Conserva todo lo que el usuario quiere mantener, incluidos los cambios de turnos anteriores. Ajusta la causa más probable con el menor cambio útil. Compara antes y después en las mismas condiciones.

Si la petición combina modos, cumple todas las partes. «¿Cómo se llama y puedes aplicarlo?» requiere una identificación breve y la implementación. «Solo explícame», «dame un prompt» o «sin tocar el código» limitan la entrega. Una pregunta sobre el efecto por sí sola no autoriza editar el proyecto.

## Al crear o refinar

- Para sensaciones, consulta [Dirección por sensaciones](references/direccion.md). Usa las fichas para decidir internamente. Evita dar una lección de vocabulario si quieren ver el resultado.
- Prioriza límites explícitos como «una vez», «sin rebote» y «en 500 ms en total». Si un detalle cambia de forma sustancial el comportamiento y no se deduce del contexto, pregunta por ese detalle. Para decisiones reversibles menores, elige una opción y señala el supuesto relevante.
- Si piden un prompt, entrega texto listo para copiar. Si piden alternativas, compara usando el mismo criterio. Si piden implementación, comprueba los estados inicial, intermedio y final, el sentido inverso y las interrupciones relevantes. En interfaces respeta el movimiento reducido y conserva la funcionalidad. En vídeo verifica el ritmo, los cortes y los fotogramas de unión.
- Resume qué cambió y qué se pudo comprobar. No afirmes que viste una animación cuando solo revisaste su código. Si no puedes ejecutar el resultado, indica el límite.

## Diccionario visual

Si quieren ver una demostración o explorar ejemplos, ofrece [Animacedario, el diccionario interactivo](assets/diccionario.html). Resuelve el archivo desde la carpeta que contiene este SKILL.md, independientemente del proyecto abierto. Usa un enlace local accesible en el cliente o indica cómo abrir el archivo en el navegador. Funciona sin servidor. Si el entorno no expone archivos al usuario, explica esa limitación y ofrece la descripción textual.

Para una ficha, añade al nombre del archivo un fragmento formado por el término inglés en minúsculas, reemplazando cada grupo de caracteres ajenos a a-z y 0-9 por un guion y quitando guiones en los extremos. Por ejemplo, `assets/diccionario.html#overshoot` o `assets/diccionario.html#ease-in-out`. Los controles de reproducción sirven para estudiar la demostración. Las escenas son ilustraciones, no mediciones de una referencia externa. Para consultas de vocabulario lee las tablas, sin cargar el HTML.

## Cómo interpretar

1. Reconstruye la acción. ¿Qué se mueve respecto a qué? ¿Qué cambia antes, durante y después? ¿Qué lo dispara? Respeta negaciones, cantidad, orden y matices como «apenas», «de golpe» o «una sola vez».
2. Consulta las fichas pertinentes. Cada fila reúne expresiones posibles, término y rasgo observable. Las expresiones son pistas. Decide por el rasgo, incluso si contradice una palabra del usuario.
   - [Tiempo y física](references/tiempo.md) para ritmo, curvas, rebotes, trayectorias y principios clásicos.
   - [Interfaz](references/interfaz.md) para entradas, continuidad, gestos, scroll y problemas de fluidez.
   - [Grafismo y cámara](references/grafismo.md) para texto, dibujo, máscaras, efectos, planos y montaje.
   - [Dirección por sensaciones](references/direccion.md) para cualidades subjetivas, prompts, ejemplos y traducción a parámetros.
3. Distingue lo visto del método. Un vídeo puede mostrar un sobrepaso sin revelar si se hizo con un muelle o con fotogramas clave. Con una imagen fija evita inventar el antes y el después. Señala aproximaciones y usa nombres establecidos. Si falta un nombre, describe la combinación sin acuñar una etiqueta.
4. Si hay efectos simultáneos, combina sus nombres. En consultas de aprendizaje, si las interpretaciones son excluyentes, da primero la más probable y hasta dos alternativas con una diferencia visible. Pregunta por un único rasgo decisivo si aún hace falta.

## Dos decisiones frecuentes

«Que haga como que va a salir y vuelva al sitio sin llegar a irse». Si termina ahí, es un amago. Llama *anticipation* al gesto preparatorio cuando le sigue la acción que anuncia.

«Las tarjetas salen de una en una». Si la siguiente arranca mientras la anterior está en marcha, destaca *stagger*. Si tiene que esperar al final, pide una secuencia sin solape. El desfase por sí solo no garantiza ninguna de las dos cosas.
