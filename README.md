# Animacedario

**Aprende, crea, refina y revisa animaciones en castellano.** Explora 200 animaciones en el diccionario visual o describe a tu agente cómo quieres que se mueva algo. La skill le ayuda a traducir tus palabras a cambios concretos en tu proyecto.

[Explorar el diccionario](https://omixam.github.io/animacedario/) · [Conocer la skill](https://omixam.github.io/animacedario/skill/) · [Descargar el diccionario HTML](https://github.com/omixam/animacedario/raw/refs/heads/main/animacedario/assets/diccionario.html) · [Descargar la skill con el diccionario](https://github.com/omixam/animacedario/raw/refs/heads/main/animacedario.zip) · [Instalar la skill](#instalar-la-skill)

[![Diccionario visual de Animacedario con el buscador, los filtros y las seis primeras animaciones](docs/animacedario.png)](https://omixam.github.io/animacedario/)

## Usa tus propias palabras

Con la skill instalada, abre una sesión en tu proyecto y describe el movimiento. El agente puede seleccionar Animacedario automáticamente a partir de tu petición y de la conversación, incluso cuando no escribes la palabra «animación». La selección depende del agente y de su configuración.

### Aprender

> ¿Cómo se llama cuando el panel se pasa un poquito y vuelve a su sitio?

**[Overshoot · Sobrepaso](https://omixam.github.io/animacedario/#overshoot)**. El panel cruza su destino y vuelve a él. Si lo que ves es una pelota que toca el suelo y vuelve a subir, busca [bounce](https://omixam.github.io/animacedario/#bounce).

### Crear

> Haz que las seis tarjetas entren desde abajo, una detrás de otra. Quiero que en medio segundo estén todas en su sitio.

Con acceso de edición, el agente localiza el componente e implementa la entrada con las herramientas del proyecto. Una solución posible emplea 300 ms por tarjeta y 40 ms entre arranques. La última termina a los 500 ms. Si solo quieres un prompt, añade «dame un prompt sin tocar los archivos».

### Refinar

> La cascada está bien. Que suban la mitad, pero que sigan llegando a la vez que antes.

El agente parte de la animación actual y ajusta solo el recorrido. Si las tarjetas subían 24 px, ahora subirán 12 px. El orden, el desfase y la duración total se mantienen.

### Revisar

> El trazo parpadea cuando vuelve a empezar. ¿Qué falla? Solo revísalo.

El agente comprueba qué ocurre entre el último fotograma y el primero. Si solo tiene una captura, explica qué puede observar y qué necesita para confirmar la causa. Si pides un diagnóstico, deja los archivos intactos.

[Prueba los cuatro ejemplos interactivos](https://omixam.github.io/animacedario/skill/) o consulta la [guía de dirección por sensaciones](animacedario/references/direccion.md).

## Explorar el diccionario

El [diccionario visual](https://omixam.github.io/animacedario/) reúne **200 conceptos y 2.000 expresiones** de España y América Latina en 11 disciplinas. Cada ficha incluye una animación interactiva, diez expresiones y un prompt editable. Por ejemplo, busca «clavado al bombo» para descubrir [Beat sync · Sincronía musical](https://omixam.github.io/animacedario/#beat-sync).

1. Abre [Animacedario](https://omixam.github.io/animacedario/) o descarga el [archivo HTML](https://github.com/omixam/animacedario/raw/refs/heads/main/animacedario/assets/diccionario.html) y ábrelo en tu navegador. La descarga funciona sin conexión, sin servidor y sin instalar la skill.
2. Busca una expresión como «en cascada», un nombre en inglés o una categoría. Hay ejemplos de tiempo y física, interfaz, tipografía, grafismo, cámara y montaje.
3. Abre una ficha. Puedes pausar, recorrer el movimiento y cambiar su duración. Algunas fichas permiten ajustar propiedades como el desfase o la rigidez.
4. Pulsa «Copiar prompt» para llevarte la descripción con los ajustes de la ficha. La velocidad de previsualización solo cambia la reproducción.

Si editas el prompt, puedes alternar entre «Usar ajustes» y «Ver mi texto» sin perder tu versión. Cada ficha conserva su borrador hasta que recargas la página o sales del diccionario.

Las fichas de [sincronía musical](https://omixam.github.io/animacedario/#beat-sync), [montaje en J](https://omixam.github.io/animacedario/#j-cut), [sincronización labial](https://omixam.github.io/animacedario/#lip-sync) y otras técnicas audiovisuales incluyen sonido sintetizado opcional. Pulsa «Activar sonido» dentro de la ficha para escucharlo. La galería siempre es silenciosa.

Los corazones guardan favoritos en el navegador cuando está disponible el almacenamiento local. Para compartir una ficha, ábrela en la web y copia la dirección del navegador, por ejemplo [la de Overshoot](https://omixam.github.io/animacedario/#overshoot). Si usas el HTML sin conexión, la dirección apunta a un archivo de tu equipo.

## Instalar la skill

La skill incluye el diccionario visual sin conexión. Para actualizar una instalación existente, vuelve a instalarla en el mismo ámbito y abre una sesión nueva.

Para elegir la skill expresamente, escribe `$animacedario` en Codex o `/animacedario` en Claude Code. También puedes pedir «Usa Animacedario» en tu consulta.

### Con el instalador de skills

Con Node.js y npm, elige el comando de tu agente. También puedes [configurar y copiar el comando en la web](https://omixam.github.io/animacedario/skill/#instalar).

**Codex**

```sh
npx --yes skills add omixam/animacedario --skill animacedario --agent codex --global --yes
```

**Cursor**

```sh
npx --yes skills add omixam/animacedario --skill animacedario --agent cursor --global --yes
```

**Claude Code**

```sh
npx --yes skills add omixam/animacedario --skill animacedario --agent claude-code --global --yes
```

Estos comandos instalan la skill para todos tus proyectos. Para limitarla a uno, elimina `--global` y ejecuta el comando desde la raíz del proyecto. Codex y Cursor comparten la carpeta `.agents/skills/` con este instalador.

Las dos opciones `--yes` aceptan las confirmaciones de npm y del instalador de skills, respectivamente. El comando omite el menú «Additional agents» y puede reemplazar una instalación anterior.

### Instalación manual

Descarga y descomprime el [ZIP de la skill](https://github.com/omixam/animacedario/raw/refs/heads/main/animacedario.zip). Copia la carpeta completa `animacedario` dentro de una de estas rutas. Elige un solo ámbito para cada agente.

| Agente | En el proyecto | En tu cuenta local |
| --- | --- | --- |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/` | `~/.agents/skills/` |
| [Cursor](https://cursor.com/docs/context/skills) | `.cursor/skills/` | `~/.cursor/skills/` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/` | `~/.claude/skills/` |

Por ejemplo, en Claude Code el archivo principal quedará en `~/.claude/skills/animacedario/SKILL.md`. Abre una sesión nueva y prueba una consulta.

> Al retirar el cursor del asterisco, que las púas se estiren un pelín de más y vuelvan a su tamaño. Al entrar, déjalo como está.

## Cómo interpreta tus indicaciones

[SKILL.md](animacedario/SKILL.md) guía al agente para que consulte solo las tablas y guías que necesita. Por ejemplo, si dices «que pese más, pero que siga llegando al golpe de batería», puede cambiar la aceleración y reducir el rebote sin mover el instante del impacto.

| Si necesitas… | Guías |
| --- | --- |
| Traducir una sensación y decidir qué conviene animar | [Dirección](animacedario/references/direccion.md) y [criterio y antipatrones](animacedario/references/criterio.md) |
| Coordinar capas, desfases, cámara y sonido | [Composición](animacedario/references/composicion.md) |
| Afinar un detalle sin perder ajustes anteriores | [Correcciones en contexto](animacedario/references/correcciones.md) |
| Interpretar una captura o un vídeo y diagnosticar fallos | [Análisis visual](animacedario/references/analisis.md) y [revisión](animacedario/references/revision.md) |
| Adaptar la solución a CSS, GSAP, Motion, HyperFrames u otras herramientas del proyecto | [Tecnologías](animacedario/references/tecnologias.md) |

Para comparar el comportamiento en Codex, Cursor y Claude Code hay [30 casos de evaluación](evals/README.md) con criterios de activación, modo y calidad de respuesta.

## Cómo se construye

Las [tablas de vocabulario](animacedario/references/) alimentan tanto la [skill](animacedario/SKILL.md) como el diccionario. Las escenas se dibujan con Canvas y JavaScript. El [generador](web/build.py) integra en el HTML los textos, los prompts, las escenas y la tipografía.

Para regenerar la web pública en `docs/`, el HTML y el ZIP, ejecuta desde la raíz del repositorio con Python 3.9 o posterior.

```sh
python3 web/build.py
```

Consulta la [guía de contribución](CONTRIBUTING.md) para proponer expresiones, corregir una escena o comprobar los archivos generados.

## Créditos

Un proyecto de [Máximo Gavete](https://github.com/omixam). La idea de buscar un término a partir de una descripción se inspira en [Animation Vocabulary](https://aiforui.dev/skills/animation-vocabulary), de Emil Kowalski.

La interfaz utiliza [OpenMono](https://openmono.com/) de Anomaly, distribuida bajo la [SIL Open Font License 1.1](web/fonts/OFL.txt).
