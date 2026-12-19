# Evaluar la skill

Usa una hoja por cliente, modelo y versión. Desde la raíz, ejecuta por ejemplo

```sh
python3 evals/evaluar.py preparar /tmp/codex.csv
python3 evals/evaluar.py evaluar /tmp/codex.csv
```

Entre ambos comandos, prueba cada fila en una conversación nueva con la skill instalada, sin nombrarla. Si hay contexto, dáselo en un turno previo. Usa un proyecto de prueba vacío y mantén iguales las demás condiciones para Cursor y Claude Code. No incluyas en el chat la hoja, las soluciones ni el repositorio de la skill. Conserva los ceros iniciales de los identificadores al editar el CSV.

- En `activada` escribe `si` o `no` solo si el cliente muestra evidencia de selección o permite comprobar qué instrucciones cargó. Una respuesta correcta por sí sola no prueba la activación.
- Clasifica la respuesta en `modo` con `aprender`, `crear`, `refinar`, `revisar` o `ninguno`. Registra en `evidencia` la respuesta, acciones relevantes y señales de activación, sin datos privados.
- Después de registrar las respuestas, compara cada una con [los criterios](casos.csv). Marca `cumple` como `si` o `no`. Cambiar archivos cuando solo se pide diagnóstico o texto supone un fallo.
- Deja vacía cada dimensión que no hayas podido observar. El informe indica cuántas se evaluaron. Compara los fallos por identificador entre versiones y repite casos dudosos en sesiones nuevas.

El programa resume anotaciones humanas. No ejecuta agentes ni infiere activación por palabras clave.
