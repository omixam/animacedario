# Animacedario

**Diccionario visual de animación en castellano.** Explora 96 movimientos, descubre cómo se llaman en inglés y prueba cómo pedirlos en un prompt.

[Explorar el diccionario](https://omixam.github.io/animacedario/) · [Conocer la skill](https://omixam.github.io/animacedario/skill/) · [Descargar el diccionario HTML](https://github.com/omixam/animacedario/raw/refs/heads/main/animacedario/assets/diccionario.html) · [Descargar la skill con el diccionario](https://github.com/omixam/animacedario/raw/refs/heads/main/animacedario.zip) · [Instalar la skill](#instalar-la-skill)

![Animacedario con las demostraciones de escalonamiento, sobrepaso, muelle, transformación de forma, texto escalonado y órbita](docs/animacedario.png)

## ¿Cómo se llama ese movimiento?

> Quiero que el panel se pase un pelín de su sitio y vuelva una sola vez.

Eso es **overshoot** o **sobrepaso**. Si el panel choca con un límite y se aleja de él, busca **bounce**. Si te interesa cómo cambia el movimiento al ajustar la rigidez o la amortiguación, prueba **spring**.

Puedes explorar las diferencias en el diccionario o pedirle a tu agente que traduzca una idea a instrucciones de animación.

## Explorar el diccionario

1. Abre [Animacedario](https://omixam.github.io/animacedario/) o descarga el [archivo HTML](https://github.com/omixam/animacedario/raw/refs/heads/main/animacedario/assets/diccionario.html) y ábrelo en tu navegador. La descarga funciona sin conexión, sin servidor y sin instalar la skill.
2. Busca una expresión como «en cascada», un nombre en inglés o una categoría. Hay ejemplos de tiempo y física, interfaz, tipografía, grafismo, cámara y montaje.
3. Abre una ficha. Puedes pausar, recorrer el movimiento y cambiar su duración. Algunas fichas permiten ajustar propiedades como el desfase o la rigidez.
4. Adapta el prompt y cópialo. La velocidad de previsualización solo afecta a la reproducción.

Los corazones guardan favoritos en el navegador cuando está disponible el almacenamiento local. Si abres el HTML desde tu equipo, los enlaces a fichas apuntan a esa copia local. Para identificar una ficha en otra copia, conserva el fragmento final, por ejemplo `#overshoot`.

## Instalar la skill

La skill se llama `animacedario`. Interpreta descripciones en castellano, distingue efectos parecidos y propone instrucciones para reproducirlos. Incluye el diccionario visual.

En Codex puedes invocarla con `$animacedario`. En Claude Code usa `/animacedario`.

Si ya tenías `vocabulario-animacion`, instala `animacedario` en el mismo ámbito. Comprueba que se carga en una sesión nueva antes de retirar la versión anterior. Los enlaces antiguos al ZIP descargan la versión actualizada.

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

> Usa Animacedario para explicarme cómo pedir que seis palabras entren en cascada y la última termine a los 500 ms.

> ¿Qué diferencia hay entre un zoom y un dolly? Explícamelo con el mismo retrato.

> Quiero que el botón se hunda al pulsarlo y vuelva como un resorte, sin pasarse. Dame un prompt.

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
