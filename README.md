# Aprende Bootstrap — Guía Interactiva

Página web interactiva para aprender **Bootstrap 5.3** haciendo, no solo leyendo: cambias controles, mueves sliders y ves el HTML y el resultado renderizado actualizarse en tiempo real. Construida desde cero en **HTML, CSS y JavaScript puro** (sin frameworks ni build tools).

## Demo local

El proyecto es 100% estático, no necesita instalación de dependencias. Solo hace falta servirlo con un servidor HTTP simple (abrir `index.html` directamente con `file://` puede bloquear los `iframe.srcdoc` en algunos navegadores).

```bash
# Desde la carpeta del proyecto
python3 -m http.server 8931
```

Luego abre [http://localhost:8931](http://localhost:8931) en el navegador.

Alternativas equivalentes: `npx serve`, la extensión "Live Server" de VS Code, o `php -S localhost:8931`.

> Necesitas conexión a internet: los ejemplos cargan Bootstrap 5.3 real desde CDN (jsDelivr) dentro de cada `iframe`.

## Estructura del proyecto

```
Boostrap/
├── index.html        # Estructura y contenido de las 8 secciones
├── css/
│   └── style.css      # Estilos propios de la página (no de Bootstrap)
├── js/
│   └── script.js       # Toda la interactividad y los datos de ejemplo
└── README.md
```

## Contenido, sección por sección

| # | Sección | Qué muestra |
|---|---------|-------------|
| 01 | **Qué es Bootstrap** | Los 4 pilares del framework (grid, componentes, utilidades, responsive) y el flujo de "cómo funciona por dentro". |
| 02 | **Instalación** | Pestañas de código copiables: CDN, npm y una plantilla HTML base. |
| 03 | **Grid en vivo** | Controles para nº de columnas (1/2/3/4/6/12), breakpoint (`xs`–`xl`), tipo de contenedor y gutter (`g-0`…`g-5`). El HTML generado y el render se actualizan al instante. |
| 04 | **Breakpoints** | Simulador de ancho de pantalla (`xs` a `xxl`) que redimensiona un `iframe` para ver en vivo qué clases `d-*-none/block` y columnas responsive se activan en cada tamaño. Incluye tabla de referencia de los 6 breakpoints. |
| 05 | **Galería de componentes** | 12 componentes reales de Bootstrap (botones, alertas, cards, navbar, acordeón, modal, carrusel, badges, formularios, tooltip/popover, spinners, toast), cada uno con demo funcional + código + botón de copiar. |
| 06 | **Utilidades** | Playground de espaciado (elige propiedad `m`/`p`, lado y tamaño con sliders) y playground de flexbox (`justify-content`, `align-items`, `flex-direction`) con caja visual y clase generada. |
| 07 | **Playground libre** | Editor de HTML con clases Bootstrap + vista previa en vivo (debounce de 350ms). Incluye 6 ejemplos de partida (navbar, card, formulario, grid, alertas, modal). |
| 08 | **Cheatsheet** | Tabla buscable con ~30 clases de Bootstrap agrupadas por categoría (Layout, Grid, Flexbox, Espaciado, Color, Componentes, etc.). |

## Cómo funciona técnicamente

- **Aislamiento con iframes**: cada demo en vivo se renderiza dentro de un `<iframe>` cuyo `srcdoc` es un documento HTML completo que carga Bootstrap 5.3 por CDN (`bootstrap.min.css` + `bootstrap.bundle.min.js`). Esto permite mostrar Bootstrap "real" sin que sus estilos choquen con el CSS propio de la página tutorial.
- **Generación dinámica de HTML**: los controles (botones, sliders, selects) modifican un pequeño estado en JS que arma el string de HTML de ejemplo, lo inyecta en el `iframe` y lo muestra en un bloque `<pre><code>` para copiar.
- **Sin build step**: JavaScript vanilla con funciones auto-invocadas (`IIFE`) por sección para evitar colisión de variables globales, sin módulos ni bundler.
- **Tema claro/oscuro**: variables CSS (`:root`) con detección de `prefers-color-scheme` y un toggle manual que persiste en `localStorage`.
- **Accesibilidad básica**: scrollspy con `IntersectionObserver` para resaltar la sección activa en la navegación, `aria-label`/`aria-expanded` en el menú móvil.

## Tecnologías

- HTML5 semántico
- CSS3 (variables custom, Flexbox, Grid, `color-mix()`)
- JavaScript ES6+ vanilla (sin dependencias)
- [Bootstrap 5.3.3](https://getbootstrap.com/) vía CDN (jsDelivr), cargado únicamente dentro de los `iframe` de ejemplo
- Fuentes [Inter](https://fonts.google.com/specimen/Inter) y [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) vía Google Fonts

## Personalizar / extender

- **Añadir un componente a la galería**: agrega un objeto `{ id, label, code }` al array `COMPONENTS` en [js/script.js](js/script.js).
- **Añadir una fila al cheatsheet**: agrega un objeto `{ cls, cat, desc }` al array `CHEATSHEET` en [js/script.js](js/script.js).
- **Añadir un preset al playground**: agrega una entrada al objeto `PLAYGROUND_PRESETS` y una `<option>` en el `<select id="presetSelect">` de [index.html](index.html).

## Contexto

Proyecto realizado para la asignatura de Programación Front-End (UCM, 2026) como material de apoyo para aprender Bootstrap de forma práctica.
