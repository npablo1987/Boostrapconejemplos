'use strict';

/* =========================================================
   Helper: envuelve un fragmento HTML en un documento completo
   con Bootstrap 5.3 cargado por CDN, para renderizarlo dentro
   de un <iframe> aislado (así los ejemplos son 100% reales).
========================================================= */
const BS_CSS = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
const BS_JS = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js';

function bsDoc(bodyHtml, { padding = '20px', extraStyle = '' } = {}) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link href="${BS_CSS}" rel="stylesheet">
<style>
  body{ padding:${padding}; font-family: system-ui, sans-serif; }
  ${extraStyle}
</style>
</head>
<body>
${bodyHtml}
<script src="${BS_JS}"><\/script>
</body>
</html>`;
}

function setFrame(iframe, bodyHtml, opts) {
  iframe.srcdoc = bsDoc(bodyHtml, opts);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* =========================================================
   THEME TOGGLE
========================================================= */
(function initTheme() {
  const root = document.documentElement;
  const btn = document.getElementById('themeToggle');
  const saved = localStorage.getItem('bs-tutorial-theme');
  if (saved) root.setAttribute('data-theme', saved);

  btn.addEventListener('click', () => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const current = root.getAttribute('data-theme') || (prefersDark ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('bs-tutorial-theme', next);
  });
})();

/* =========================================================
   NAV: menú móvil, scrollspy y barra de progreso
========================================================= */
(function initNav() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('is-open')));

  const navLinks = [...document.querySelectorAll('.navLink')];
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const spy = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === id));
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach(s => spy.observe(s));

  const progressBar = document.getElementById('progressBar');
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
    progressBar.style.width = Math.min(100, Math.max(0, scrolled * 100)) + '%';
  });
})();

/* =========================================================
   COPY TO CLIPBOARD (genérico)
========================================================= */
function wireCopyButton(btn, getText) {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(getText());
      const original = btn.textContent;
      btn.textContent = '¡Copiado!';
      btn.classList.add('is-copied');
      setTimeout(() => { btn.textContent = original; btn.classList.remove('is-copied'); }, 1400);
    } catch (e) {
      btn.textContent = 'Error al copiar';
    }
  });
}

document.querySelectorAll('[data-copy-target]').forEach(btn => {
  wireCopyButton(btn, () => btn.parentElement.querySelector('code').textContent);
});

/* =========================================================
   CODE TABS (sección Instalación)
========================================================= */
(function initCodeTabs() {
  const wrap = document.querySelector('[data-codetabs]');
  if (!wrap) return;
  const btns = wrap.querySelectorAll('.codeTabs__btn');
  const panels = wrap.querySelectorAll('.codeTabs__panel');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('is-active'));
      panels.forEach(p => p.classList.remove('is-active'));
      btn.classList.add('is-active');
      wrap.querySelector(`[data-panel="${btn.dataset.tab}"]`).classList.add('is-active');
    });
  });
})();

/* =========================================================
   BUTTON GROUP helper (usado en Grid y Espaciado)
========================================================= */
function wireButtonGroup(container, onChange) {
  container.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('button').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      container.dataset.value = btn.dataset.val;
      onChange(btn.dataset.val);
    });
  });
}

/* =========================================================
   GRID DEMO
========================================================= */
(function initGrid() {
  const frame = document.getElementById('gridFrame');
  const codeEl = document.getElementById('gridCode');
  const copyBtn = document.getElementById('gridCopy');
  const colsGroup = document.getElementById('gridCols');
  const breakGroup = document.getElementById('gridBreak');
  const containerGroup = document.getElementById('gridContainer');
  const gapInput = document.getElementById('gridGap');
  const gapVal = document.getElementById('gridGapVal');

  const colors = ['primary', 'secondary', 'info', 'success', 'warning', 'danger'];

  function render() {
    const cols = parseInt(colsGroup.dataset.value, 10);
    const bp = breakGroup.dataset.value;
    const containerClass = containerGroup.dataset.value;
    const gap = gapInput.value;
    const colClass = bp ? `col-${bp}-${Math.round(12 / cols)}` : `col-${Math.round(12 / cols)}`;
    const rowClass = gap === '3' ? 'row' : `row g-${gap}`;

    let cells = '';
    for (let i = 0; i < cols; i++) {
      const color = colors[i % colors.length];
      cells += `    <div class="${colClass}">\n      <div class="p-3 bg-${color} bg-opacity-25 border border-${color} rounded text-center">Columna ${i + 1}</div>\n    </div>\n`;
    }
    const html = `<div class="${containerClass}">\n  <div class="${rowClass}">\n${cells}  </div>\n</div>`;

    setFrame(frame, html);
    codeEl.textContent = html;
  }

  wireButtonGroup(colsGroup, render);
  wireButtonGroup(breakGroup, render);
  wireButtonGroup(containerGroup, render);
  gapInput.addEventListener('input', () => { gapVal.textContent = gapInput.value; render(); });
  wireCopyButton(copyBtn, () => codeEl.textContent);

  render();
})();

/* =========================================================
   BREAKPOINT SIMULATOR
========================================================= */
(function initBreakpoints() {
  const switchEl = document.getElementById('bpSwitch');
  const frameWrap = document.getElementById('deviceFrameWrap');
  const frame = document.getElementById('bpFrame');
  const widthLabel = document.getElementById('deviceWidthLabel');
  const bpLabel = document.getElementById('deviceBpLabel');

  const demoHtml = `
<div class="container-fluid">
  <p class="d-block d-sm-none badge text-bg-danger">Visible solo en XS (&lt;576px) — clase: d-block d-sm-none</p>
  <p class="d-none d-sm-block d-md-none badge text-bg-warning">Visible solo en SM — clase: d-sm-block d-md-none</p>
  <p class="d-none d-md-block d-lg-none badge text-bg-info">Visible solo en MD — clase: d-md-block d-lg-none</p>
  <p class="d-none d-lg-block d-xl-none badge text-bg-primary">Visible solo en LG — clase: d-lg-block d-xl-none</p>
  <p class="d-none d-xl-block d-xxl-none badge text-bg-success">Visible solo en XL — clase: d-xl-block d-xxl-none</p>
  <p class="d-none d-xxl-block badge text-bg-dark">Visible solo en XXL (≥1400px) — clase: d-xxl-block</p>

  <hr>
  <div class="row g-2 mt-2">
    <div class="col-12 col-md-6 col-lg-4"><div class="p-2 bg-primary bg-opacity-25 border border-primary rounded small text-center">col-12 col-md-6 col-lg-4</div></div>
    <div class="col-12 col-md-6 col-lg-4"><div class="p-2 bg-primary bg-opacity-25 border border-primary rounded small text-center">col-12 col-md-6 col-lg-4</div></div>
    <div class="col-12 col-md-6 col-lg-4"><div class="p-2 bg-primary bg-opacity-25 border border-primary rounded small text-center">col-12 col-md-6 col-lg-4</div></div>
  </div>
  <p class="text-muted small mt-2">Esta rejilla es 1 columna en móvil, 2 en tablet (md) y 3 en escritorio (lg).</p>
</div>`;

  function apply(btn) {
    switchEl.querySelectorAll('button').forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const w = btn.dataset.w;
    const bp = btn.dataset.bp;
    frame.style.width = w + 'px';
    frameWrap.scrollLeft = 0;
    widthLabel.textContent = w + 'px';
    bpLabel.textContent = bp;
  }

  switchEl.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => apply(btn));
  });

  setFrame(frame, demoHtml, { padding: '14px' });
  apply(switchEl.querySelector('button'));
})();

/* =========================================================
   COMPONENTES (galería)
========================================================= */
const COMPONENTS = [
  {
    id: 'buttons', label: 'Botones',
    code: `<button class="btn btn-primary">Primary</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-success">Success</button>
<button class="btn btn-outline-danger">Outline</button>
<button class="btn btn-primary" disabled>Disabled</button>`
  },
  {
    id: 'alerts', label: 'Alertas',
    code: `<div class="alert alert-primary" role="alert">Un mensaje informativo.</div>
<div class="alert alert-success" role="alert">¡Operación exitosa!</div>
<div class="alert alert-danger d-flex align-items-center justify-content-between" role="alert">
  Algo salió mal.
  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
</div>`
  },
  {
    id: 'cards', label: 'Tarjetas',
    code: `<div class="card" style="max-width: 20rem;">
  <div class="card-body">
    <h5 class="card-title">Título de la tarjeta</h5>
    <h6 class="card-subtitle mb-2 text-body-secondary">Subtítulo</h6>
    <p class="card-text">Un bloque reutilizable para agrupar contenido relacionado.</p>
    <a href="#" class="btn btn-primary btn-sm">Ir</a>
  </div>
</div>`
  },
  {
    id: 'navbar', label: 'Navbar',
    code: `<nav class="navbar navbar-expand-lg bg-body-tertiary rounded">
  <div class="container-fluid">
    <a class="navbar-brand" href="#">MiMarca</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav1">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="nav1">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link active" href="#">Inicio</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Servicios</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Contacto</a></li>
      </ul>
    </div>
  </div>
</nav>`
  },
  {
    id: 'accordion', label: 'Acordeón',
    code: `<div class="accordion" id="acc1">
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#a1">
        ¿Qué es Bootstrap?
      </button>
    </h2>
    <div id="a1" class="accordion-collapse collapse show" data-bs-parent="#acc1">
      <div class="accordion-body">Un framework CSS/JS para maquetar rápido.</div>
    </div>
  </div>
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#a2">
        ¿Necesito saber JS para usarlo?
      </button>
    </h2>
    <div id="a2" class="accordion-collapse collapse" data-bs-parent="#acc1">
      <div class="accordion-body">No para lo básico: HTML + clases es suficiente.</div>
    </div>
  </div>
</div>`
  },
  {
    id: 'modal', label: 'Modal',
    code: `<button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#m1">Abrir modal</button>

<div class="modal fade" id="m1" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title">Título del modal</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body">Contenido emergente sobre la página actual.</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
        <button class="btn btn-primary">Guardar</button>
      </div>
    </div>
  </div>
</div>`
  },
  {
    id: 'carousel', label: 'Carrusel',
    code: `<div id="c1" class="carousel slide" data-bs-ride="carousel">
  <div class="carousel-indicators">
    <button data-bs-target="#c1" data-bs-slide-to="0" class="active"></button>
    <button data-bs-target="#c1" data-bs-slide-to="1"></button>
  </div>
  <div class="carousel-inner">
    <div class="carousel-item active"><div class="bg-primary text-white text-center py-5">Slide 1</div></div>
    <div class="carousel-item"><div class="bg-secondary text-white text-center py-5">Slide 2</div></div>
  </div>
  <button class="carousel-control-prev" type="button" data-bs-target="#c1" data-bs-slide="prev">
    <span class="carousel-control-prev-icon"></span>
  </button>
  <button class="carousel-control-next" type="button" data-bs-target="#c1" data-bs-slide="next">
    <span class="carousel-control-next-icon"></span>
  </button>
</div>`
  },
  {
    id: 'badges', label: 'Badges',
    code: `<h5>Notificaciones <span class="badge bg-danger">4</span></h5>
<span class="badge bg-primary">Nuevo</span>
<span class="badge bg-success">Activo</span>
<span class="badge rounded-pill bg-warning text-dark">Pendiente</span>`
  },
  {
    id: 'forms', label: 'Formularios',
    code: `<form>
  <div class="mb-3">
    <label class="form-label">Correo electrónico</label>
    <input type="email" class="form-control" placeholder="nombre@ejemplo.com">
  </div>
  <div class="mb-3 form-check">
    <input type="checkbox" class="form-check-input" id="chk1">
    <label class="form-check-label" for="chk1">Recordarme</label>
  </div>
  <button type="submit" class="btn btn-primary">Enviar</button>
</form>`
  },
  {
    id: 'tooltip', label: 'Tooltip / Popover',
    code: `<button class="btn btn-outline-secondary" data-bs-toggle="tooltip" title="Soy un tooltip">Pasa el mouse</button>
<button class="btn btn-outline-secondary" data-bs-toggle="popover" title="Título" data-bs-content="Contenido del popover">Click aquí</button>

<script>
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
  document.querySelectorAll('[data-bs-toggle="popover"]').forEach(el => new bootstrap.Popover(el));
</script>`
  },
  {
    id: 'spinners', label: 'Spinners',
    code: `<div class="spinner-border text-primary" role="status"></div>
<div class="spinner-grow text-success" role="status"></div>
<button class="btn btn-primary" disabled>
  <span class="spinner-border spinner-border-sm" role="status"></span>
  Cargando...
</button>`
  },
  {
    id: 'toast', label: 'Toast',
    code: `<button class="btn btn-primary" id="showToastBtn">Mostrar notificación</button>
<div class="toast-container position-fixed bottom-0 end-0 p-3">
  <div id="t1" class="toast" role="alert">
    <div class="toast-header">
      <strong class="me-auto">Aviso</strong>
      <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
    </div>
    <div class="toast-body">Se guardaron los cambios.</div>
  </div>
</div>
<script>
  document.getElementById('showToastBtn').addEventListener('click', () => {
    new bootstrap.Toast(document.getElementById('t1')).show();
  });
</script>`
  }
];

(function initComponentGallery() {
  const list = document.getElementById('compList');
  const frame = document.getElementById('compFrame');
  const codeEl = document.getElementById('compCode');
  const titleEl = document.getElementById('compTitle');
  const copyBtn = document.getElementById('compCopy');

  list.innerHTML = COMPONENTS.map(c =>
    `<button data-id="${c.id}">${c.label}</button>`
  ).join('');

  function show(comp) {
    list.querySelectorAll('button').forEach(b => b.classList.toggle('is-active', b.dataset.id === comp.id));
    titleEl.textContent = comp.label;
    codeEl.textContent = comp.code;
    setFrame(frame, comp.code);
  }

  list.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const comp = COMPONENTS.find(c => c.id === btn.dataset.id);
      show(comp);
    });
  });

  wireCopyButton(copyBtn, () => codeEl.textContent);
  show(COMPONENTS[0]);
})();

/* =========================================================
   UTILIDADES: tabs
========================================================= */
(function initUtilTabs() {
  const btns = document.querySelectorAll('.utilTabs__btn');
  const panels = document.querySelectorAll('.utilPanel');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('is-active'));
      panels.forEach(p => p.classList.remove('is-active'));
      btn.classList.add('is-active');
      document.querySelector(`[data-utilpanel="${btn.dataset.util}"]`).classList.add('is-active');
    });
  });
})();

/* =========================================================
   UTILIDADES: espaciado (margin / padding)
========================================================= */
(function initSpacing() {
  const frame = document.getElementById('spFrame');
  const codeEl = document.getElementById('spCode');
  const copyBtn = document.getElementById('spCopy');
  const propGroup = document.getElementById('spProp');
  const sideGroup = document.getElementById('spSide');
  const sizeInput = document.getElementById('spSize');
  const sizeVal = document.getElementById('spSizeVal');

  function render() {
    const prop = propGroup.dataset.value;
    const side = sideGroup.dataset.value;
    const size = sizeInput.value;
    const cls = `${prop}${side}-${size}`;
    const html = `<div class="border border-secondary-subtle bg-light-subtle p-2">
  <div class="bg-primary bg-opacity-75 text-white text-center rounded ${cls}" style="padding-top:14px;padding-bottom:14px;">
    .${cls}
  </div>
</div>`;
    setFrame(frame, html);
    codeEl.textContent = `class="${cls}"`;
  }

  wireButtonGroup(propGroup, render);
  wireButtonGroup(sideGroup, render);
  sizeInput.addEventListener('input', () => { sizeVal.textContent = sizeInput.value; render(); });
  wireCopyButton(copyBtn, () => codeEl.textContent);

  render();
})();

/* =========================================================
   UTILIDADES: flexbox
========================================================= */
(function initFlex() {
  const frame = document.getElementById('flexFrame');
  const codeEl = document.getElementById('flexCode');
  const copyBtn = document.getElementById('flexCopy');
  const justify = document.getElementById('flexJustify');
  const align = document.getElementById('flexAlign');
  const dir = document.getElementById('flexDir');

  function render() {
    const jc = `justify-content-${justify.value}`;
    const ai = `align-items-${align.value}`;
    const fd = dir.value === 'row' ? '' : ` flex-${dir.value}`;
    const cls = `d-flex ${jc} ${ai}${fd}`;
    const boxes = [1, 2, 3].map(n => {
      const h = 40 + n * 14;
      return `<div class="bg-primary text-white d-flex align-items-center justify-content-center rounded" style="width:56px;height:${h}px;">${n}</div>`;
    }).join('\n    ');

    const html = `<div class="${cls}" style="height:220px;background:#f1eef9;border-radius:10px;gap:10px;">
    ${boxes}
  </div>`;
    setFrame(frame, html);
    codeEl.textContent = `class="${cls}"`;
  }

  [justify, align, dir].forEach(el => el.addEventListener('change', render));
  wireCopyButton(copyBtn, () => codeEl.textContent);

  render();
})();

/* =========================================================
   PLAYGROUND
========================================================= */
const PLAYGROUND_PRESETS = {
  navbar: `<nav class="navbar navbar-expand-lg navbar-dark bg-dark">
  <div class="container-fluid">
    <a class="navbar-brand" href="#">Mi Sitio</a>
    <div class="navbar-nav">
      <a class="nav-link active" href="#">Inicio</a>
      <a class="nav-link" href="#">Acerca</a>
      <a class="nav-link" href="#">Contacto</a>
    </div>
  </div>
</nav>
<div class="p-4">
  <p class="lead">Edita este HTML y mira el resultado a la derecha.</p>
</div>`,
  card: `<div class="d-flex justify-content-center p-4">
  <div class="card" style="width: 18rem;">
    <div class="card-body">
      <h5 class="card-title">Curso de Bootstrap</h5>
      <p class="card-text">Aprende maquetación responsive con clases utilitarias.</p>
      <a href="#" class="btn btn-primary">Inscribirme</a>
    </div>
  </div>
</div>`,
  form: `<div class="p-4">
  <form class="mx-auto" style="max-width: 420px;">
    <div class="mb-3">
      <label class="form-label">Nombre</label>
      <input type="text" class="form-control" placeholder="Tu nombre">
    </div>
    <div class="mb-3">
      <label class="form-label">Mensaje</label>
      <textarea class="form-control" rows="3"></textarea>
    </div>
    <button class="btn btn-primary w-100">Enviar</button>
  </form>
</div>`,
  grid: `<div class="container p-3">
  <div class="row g-2">
    <div class="col-6 col-md-3"><div class="bg-primary text-white p-3 rounded text-center">1</div></div>
    <div class="col-6 col-md-3"><div class="bg-primary text-white p-3 rounded text-center">2</div></div>
    <div class="col-6 col-md-3"><div class="bg-primary text-white p-3 rounded text-center">3</div></div>
    <div class="col-6 col-md-3"><div class="bg-primary text-white p-3 rounded text-center">4</div></div>
  </div>
</div>`,
  alert: `<div class="p-4">
  <div class="alert alert-success">Cambios guardados correctamente.</div>
  <div class="alert alert-warning">Revisa este campo antes de continuar.</div>
  <div class="alert alert-danger">Ocurrió un error inesperado.</div>
</div>`,
  modal: `<div class="p-4">
  <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#demoModal">Abrir modal</button>
</div>
<div class="modal fade" id="demoModal" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title">Hola 👋</h5>
        <button class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body">Este modal funciona sin escribir JS propio.</div>
    </div>
  </div>
</div>`
};

(function initPlayground() {
  const editor = document.getElementById('playgroundEditor');
  const frame = document.getElementById('playgroundFrame');
  const presetSelect = document.getElementById('presetSelect');
  const resetBtn = document.getElementById('resetPlayground');

  let debounceTimer;
  function update() {
    setFrame(frame, editor.value);
  }
  function scheduleUpdate() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(update, 350);
  }

  function loadPreset(name) {
    editor.value = PLAYGROUND_PRESETS[name] || '';
    update();
  }

  presetSelect.addEventListener('change', () => loadPreset(presetSelect.value));
  resetBtn.addEventListener('click', () => loadPreset(presetSelect.value));
  editor.addEventListener('input', scheduleUpdate);

  loadPreset('navbar');
})();

/* =========================================================
   CHEATSHEET
========================================================= */
const CHEATSHEET = [
  { cls: 'container', cat: 'Layout', desc: 'Ancho fijo y centrado según el breakpoint.' },
  { cls: 'container-fluid', cat: 'Layout', desc: 'Ancho 100% siempre.' },
  { cls: 'row', cat: 'Grid', desc: 'Fila que agrupa columnas (usa flexbox).' },
  { cls: 'col / col-6 / col-md-4', cat: 'Grid', desc: 'Columna del grid de 12; el número indica cuántas ocupa.' },
  { cls: 'g-0 … g-5', cat: 'Grid', desc: 'Espacio (gutter) entre columnas y filas.' },
  { cls: 'd-flex', cat: 'Flexbox', desc: 'Convierte el elemento en un contenedor flex.' },
  { cls: 'justify-content-*', cat: 'Flexbox', desc: 'Alinea los hijos en el eje principal (start, center, between…).' },
  { cls: 'align-items-*', cat: 'Flexbox', desc: 'Alinea los hijos en el eje transversal.' },
  { cls: 'flex-row / flex-column', cat: 'Flexbox', desc: 'Cambia la dirección del eje principal.' },
  { cls: 'm{t|b|s|e|x|y}-0..5 / auto', cat: 'Espaciado', desc: 'Margen exterior; letra = lado, número = tamaño (0.25rem por paso).' },
  { cls: 'p{t|b|s|e|x|y}-0..5', cat: 'Espaciado', desc: 'Relleno interior; misma lógica que margin.' },
  { cls: 'd-none / d-block / d-md-none', cat: 'Visibilidad', desc: 'Oculta o muestra elementos según breakpoint.' },
  { cls: 'text-center / text-start / text-end', cat: 'Texto', desc: 'Alineación horizontal del texto.' },
  { cls: 'fw-bold / fw-light / fst-italic', cat: 'Texto', desc: 'Peso y estilo de la tipografía.' },
  { cls: 'text-primary / text-danger / text-muted', cat: 'Color', desc: 'Color del texto según la paleta del tema.' },
  { cls: 'bg-primary / bg-light / bg-dark', cat: 'Color', desc: 'Color de fondo según la paleta del tema.' },
  { cls: 'bg-opacity-25 … 75', cat: 'Color', desc: 'Transparencia del color de fondo.' },
  { cls: 'btn / btn-primary / btn-outline-*', cat: 'Componentes', desc: 'Estilo de botón sólido o con borde.' },
  { cls: 'card / card-body / card-title', cat: 'Componentes', desc: 'Contenedor de contenido con borde y sombra suave.' },
  { cls: 'navbar / navbar-expand-lg', cat: 'Componentes', desc: 'Barra de navegación que colapsa en móvil.' },
  { cls: 'modal / data-bs-toggle="modal"', cat: 'Componentes', desc: 'Ventana emergente activada sin JS propio.' },
  { cls: 'alert / alert-success / alert-danger', cat: 'Componentes', desc: 'Mensaje de aviso con color semántico.' },
  { cls: 'badge / rounded-pill', cat: 'Componentes', desc: 'Etiqueta pequeña para contadores o estados.' },
  { cls: 'form-control / form-label', cat: 'Formularios', desc: 'Estiliza inputs y sus etiquetas.' },
  { cls: 'rounded / rounded-circle', cat: 'Bordes', desc: 'Redondea las esquinas del elemento.' },
  { cls: 'shadow / shadow-sm / shadow-lg', cat: 'Efectos', desc: 'Sombra suave alrededor del elemento.' },
  { cls: 'border / border-primary', cat: 'Bordes', desc: 'Añade y colorea un borde de 1px.' },
  { cls: 'w-25 … w-100 / vw-100', cat: 'Tamaño', desc: 'Ancho relativo al contenedor padre o al viewport.' },
  { cls: 'position-relative / position-absolute', cat: 'Posición', desc: 'Tipo de posicionamiento CSS.' },
  { cls: 'data-bs-toggle="tooltip"', cat: 'JS Plugins', desc: 'Activa un tooltip inicializándolo con bootstrap.Tooltip.' }
];

(function initCheatsheet() {
  const body = document.getElementById('cheatBody');
  const search = document.getElementById('cheatSearch');

  function renderRows(filter = '') {
    const f = filter.trim().toLowerCase();
    body.innerHTML = CHEATSHEET.map(row => {
      const hay = `${row.cls} ${row.cat} ${row.desc}`.toLowerCase();
      const hidden = f && !hay.includes(f) ? 'is-hidden' : '';
      return `<tr class="${hidden}">
        <td><code>${escapeHtml(row.cls)}</code></td>
        <td>${row.cat}</td>
        <td>${row.desc}</td>
      </tr>`;
    }).join('');
  }

  search.addEventListener('input', () => renderRows(search.value));
  renderRows();
})();
