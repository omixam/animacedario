# Revisión de calidad

Distingue revisión de código, inspección en ejecución y análisis de una grabación. Declara qué superficies y estados pudiste revisar. No inventes problemas para rellenar apartados.

## Recorrido

1. Identifica los movimientos presentes y sus disparadores. Empieza por los que bloquean tareas, se repiten con frecuencia o afectan a lectura y orientación. Conserva un caso de referencia reproducible antes de corregir.
2. Cuando puedas ejecutar, reproduce a velocidad normal y luego ralentiza o avanza por cuadros. Incluye inicio, inversión, final, costura del bucle y reanudación. Prueba en pantalla estrecha y ancha si varía la disposición. En una web con muchas escenas recorre todas cuando se solicite y registra la cobertura real.
3. Repite con entradas rápidas, puntero fijo en el borde, teclado, cancelación, cambio de tamaño, contenido largo y preferencia de movimiento reducido según proceda. No fuerces destellos ni exposición innecesaria. Comprueba que se puede detener el movimiento persistente.
4. Contrasta con el comportamiento pedido. Un corte directo, un avance a pasos o una demostración de tirones pueden ser deliberados. Separa falta de fluidez, intención y gusto personal.

| Área | Qué comprobar | Evidencia útil |
|---|---|---|
| Fluidez y bucles | Saltos, pausas, trazos que desaparecen, destellos | Cuadros adyacentes y costura. En revelado progresivo compara píxeles ya pintados con tolerancia al suavizado y cámara fija |
| Continuidad y naturalidad | Origen, pivote, frenada, peso, apoyo y exceso | Posición, cambios de dirección y contacto con el suelo |
| Coherencia y ritmo | Familia de curvas, duración total, foco dominante, lectura | Compara gestos equivalentes y último elemento, no solo el primero |
| Interacción | Cancelación, interrupciones, bloqueo, salida y foco | Pasos reproducibles y estado final real frente al esperado |
| Accesibilidad | Teclado, pausa, destellos, lectura, reducción de movimiento y alternativas al audio | Repite el flujo reducido y confirma que no desaparezcan acciones ni contenido |
| Rendimiento | Trabajo fuera de pantalla, lecturas y escrituras de layout, pinturas, tareas largas | Si hay mediciones, relaciona tiempos con la frecuencia real. No atribuyas una causa por intuición ni confundas fps del vídeo con los de la interfaz |
| Vídeo y sonido | Cortes, sincronía, duración, recorte y exportación | Compara marcas de imagen y audio al principio y al final |

## Entrega

Ordena primero bloqueos, pérdida de información y riesgos de accesibilidad, después defectos visibles y al final mejoras opcionales. Para cada hallazgo indica ubicación o instante, pasos, observado frente a esperado, impacto, causa probable con grado de confianza, ajuste mínimo y prueba de aceptación. Si solo hay código marca el riesgo como pendiente de reproducir. Si no hallas defectos, resume las pruebas y huecos de cobertura.

Si piden corregir, cambia lo mínimo y repite el caso fallido, el inverso y uno vecino que antes funcionaba. Distingue corregido y verificado de corregido pendiente de prueba. Si piden solo revisar, no edites.
