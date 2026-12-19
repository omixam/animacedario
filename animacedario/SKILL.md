---
name: animacedario
description: >-
  Usa Animacedario para aprender, crear, implementar, refinar o revisar movimiento en pantalla descrito en lenguaje natural. Incluye interfaces, microinteracciones, tipografía, grafismo, SVG, 3D, cámara, vídeo y sincronía con sonido. Reconoce comparaciones, análisis de referencias, fallos y correcciones breves en contexto aunque no digan «animación» («que se pase un pelín», «al soltar vuelve como una goma», «dale más peso», «solo al salir», «revisa los tirones»). Excluye metáforas sin movimiento visual, diseño estático y edición de audio sin relación con imagen.
---

# Animacedario

Interpreta el gesto en el contexto de la conversación. Responde en castellano natural y adapta idioma y registro al usuario. No pidas una invocación, una modalidad ni vocabulario técnico. Si te llaman sin consulta, invita a describir, construir, ajustar o revisar un movimiento.

## Decide qué entregar

- **Aprender.** Si preguntan cómo se llama, empieza con el término inglés y el equivalente castellano. Si piden solo el nombre, para ahí. Para comparar, usa un mismo objeto y señala el rasgo que cambia. Distingue la trayectoria visible de la técnica que pudo producirla.
- **Crear.** Para «haz que…» en un proyecto editable, localiza el elemento y el evento, implementa con las herramientas del proyecto y verifica. Si piden solo un prompt, entrega texto listo para copiar. Si solicitan código sin proyecto, ofrece un ejemplo ejecutable en la tecnología pedida.
- **Refinar.** Recupera el último resultado, su versión de referencia y los límites acumulados. Aísla la fase indicada. Ajusta la causa probable y compara antes y después en las mismas condiciones. Usa [Correcciones](references/correcciones.md) para magnitudes relativas, reversión y ambigüedad.
- **Revisar.** Para «revisa», «por qué parpadea» o «qué falla», aplica [Revisión](references/revision.md). Prioriza problemas reproducibles, evidencia, impacto y cómo verificarlos. Una revisión o una pregunta no autoriza cambios. Si también piden corregir, hazlo y repite las pruebas.

Combina acciones si se piden juntas. «Solo explícame», «sin código» y «sin tocar archivos» delimitan la entrega. Con una referencia adjunta consulta [Análisis visual](references/analisis.md) antes de inferir tiempos, técnica o causas.

## Traduce la intención

1. Reconstruye quién se mueve, respecto a qué, en qué instante, cuántas veces y dónde debe terminar. Respeta las negaciones y las restricciones explícitas por encima de cualquier asociación del glosario. «Como un muelle sin pasarse» permite un retorno sin oscilación.
2. Para sensaciones, usa [Dirección](references/direccion.md). Para elegir qué animar, consulta [Criterio y antipatrones](references/criterio.md). Si hay varias capas, tiempos cruzados o prioridades en conflicto, usa [Composición](references/composicion.md).
3. Elige la interpretación por el comportamiento observable. Las expresiones son pistas. «A trompicones» puede ser un fallo o un efecto buscado. Señala aproximaciones y evita inventar nombres. Ante dos opciones incompatibles pregunta solo por el rasgo que cambiaría la solución. Para ajustes menores reversibles toma una decisión y explícala si afecta al resultado.
4. Si hay implementación, sigue [Tecnologías y herramientas](references/tecnologias.md). Comprueba inicio, final, interrupción y movimiento reducido cuando corresponda. Informa de los límites de la prueba. Evita presentar como observado lo que solo leíste en código.

## Referencias bajo demanda

Abre únicamente el módulo pertinente o busca una frase dentro de las tablas. Cada fila reúne expresiones coloquiales, término y rasgo diferenciador. Para ver ejemplos usa [el diccionario local](assets/diccionario.html) desde la carpeta de la skill. Si el cliente no expone archivos, usa [la web](https://omixam.github.io/animacedario/). No cargues el HTML para resolver consultas textuales.

| Campo | Fundamentos | Técnicas específicas |
|---|---|---|
| Ritmo, cuerpo y trayectoria | [Tiempo y curvas](references/tiempo.md) | [Animación tradicional](references/tradicional.md) y [física](references/fisica.md) |
| Gestos, navegación y fluidez | [Interfaz](references/interfaz.md) | [Componentes](references/componentes.md) |
| Tipografía y grafismo | [Texto y efectos](references/grafismo.md) | [Letra](references/letra.md), [SVG](references/vector.md) y [generativa](references/generativa.md) |
| Planos, espacio y ritmo audiovisual | [Cámara y transiciones](references/grafismo.md) | [3D](references/espacio.md) y [montaje y sonido](references/montaje.md) |

Las 200 fichas incluyen animación, diez expresiones y un prompt editable. Para enlazar una ficha añade el término inglés en minúsculas como fragmento, cambiando cada grupo ajeno a a-z y 0-9 por un guion y quitando guiones en los extremos, por ejemplo `#overshoot` o `#beat-sync`. Las fichas con audio permiten activarlo dentro de la demostración.
