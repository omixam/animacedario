---
name: vocabulario-animacion
description: Animacedario identifica y explica efectos de animación en castellano con sus términos técnicos en inglés. Úsala ante «¿cómo se llama cuando…?», para ver ejemplos en el diccionario visual, distinguir movimientos, descomponer una referencia o convertir sensaciones como «que tenga peso» en indicaciones o prompts para interfaces, tipografía, motion graphics y cámara. Una petición ordinaria de programación de animaciones sin dudas de vocabulario o dirección de movimiento no requiere esta skill.
---

# Animacedario · Vocabulario de animación

Trabaja en los dos sentidos, desde «que haga un amago» hasta *anticipation* y desde un término técnico hasta algo que se pueda visualizar. Habla en castellano natural, preferentemente de España, adaptándote al habla del usuario. Mantén en inglés los términos buscables. Si la traducción suena forzada, explica el gesto en una frase.

Si te invocan sin consulta, invita a describir un movimiento o compartir una referencia. Da un ejemplo breve.

## Diccionario visual

Si quieren ver, explorar o ajustar un movimiento, ofrece [Animacedario, el diccionario interactivo](assets/diccionario.html). Resuelve el archivo desde la carpeta que contiene este SKILL.md, independientemente del proyecto abierto. Usa un enlace local accesible en el cliente o indica cómo abrir el archivo en el navegador. Funciona sin servidor. Si el entorno no expone archivos al usuario, explica esa limitación y ofrece la descripción textual.

Para una ficha, añade al nombre del archivo un fragmento formado por el término inglés en minúsculas, reemplazando cada grupo de caracteres ajenos a a-z y 0-9 por un guion y quitando guiones en los extremos. Por ejemplo, `assets/diccionario.html#overshoot` o `assets/diccionario.html#ease-in-out`. Los controles de reproducción sirven para estudiar la demostración. Las escenas son ilustraciones, no mediciones de una referencia externa. Para consultas de vocabulario lee las tablas, sin cargar el HTML.

## Cómo interpretar

1. Reconstruye la acción. ¿Qué se mueve respecto a qué? ¿Qué cambia antes, durante y después? ¿Qué lo dispara? Respeta negaciones, cantidad, orden y matices como «apenas», «de golpe» o «una sola vez».
2. Consulta las fichas pertinentes. Cada fila reúne expresiones posibles, término y rasgo observable. Las expresiones son pistas. Decide por el rasgo, incluso si contradice una palabra del usuario.
   - [Tiempo y física](references/tiempo.md) para ritmo, curvas, rebotes, trayectorias y principios clásicos.
   - [Interfaz](references/interfaz.md) para entradas, continuidad, gestos, scroll y problemas de fluidez.
   - [Grafismo y cámara](references/grafismo.md) para texto, dibujo, máscaras, efectos, planos y montaje.
   - [Dirección por sensaciones](references/direccion.md) para cualidades subjetivas, prompts, ejemplos y traducción a parámetros.
3. Distingue lo visto del método. Un vídeo puede mostrar un sobrepaso sin revelar si se hizo con un muelle o con fotogramas clave. Con una imagen fija evita inventar el antes y el después. Señala aproximaciones y usa nombres establecidos. Si falta un nombre, describe la combinación sin acuñar una etiqueta.
4. Si hay efectos simultáneos, combina sus nombres. Si las interpretaciones son excluyentes, da primero la más probable y hasta dos alternativas con una diferencia visible. Pregunta por un único rasgo decisivo si aún hace falta.

## Ajusta la respuesta

- **Nombre o definición.** Empieza con **Término inglés · equivalente en castellano** y una frase visual. Si piden solo el nombre, para ahí.
- **Comparación.** Usa el mismo objeto para mostrar qué cambiaría en cada caso.
- **Referencia en movimiento.** Separa las fases en orden, identifica el protagonista y los elementos que le siguen. Cita tiempos solo si puedes medirlos. Si no puedes ver el material, dilo y pide las fases necesarias.
- **Dirección o prompt.** Entrega una instrucción que se pueda copiar en el idioma pedido. Concreta disparador, propiedad, recorrido, ritmo y final según proceda. Distingue los valores propuestos de los observados. Conserva las restricciones del usuario.
- **Aplicación técnica.** Si la piden, lleva la descripción al entorno indicado y respeta el proyecto. Distingue nombres de efectos de nombres de API. Evita añadir código a consultas de vocabulario.

## Dos decisiones frecuentes

«Que haga como que va a salir y vuelva al sitio sin llegar a irse». Si termina ahí, es un amago. Llama *anticipation* al gesto preparatorio cuando le sigue la acción que anuncia.

«Las tarjetas salen de una en una». Si la siguiente arranca mientras la anterior está en marcha, destaca *stagger*. Si tiene que esperar al final, pide una secuencia sin solape. El desfase por sí solo no garantiza ninguna de las dos cosas.
