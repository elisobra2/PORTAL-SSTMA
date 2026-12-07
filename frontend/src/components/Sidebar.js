import { store } from '../store/state.js';
import { COMPANY_NAME } from '../data/seed.js';
import { escapeHTML } from '../utils/sanitize.js';

const MENUS = {
  admin: [
    ['res', '▦ Resumen'],
    ['blq', '⚠ Exámenes bloqueados'],
    ['emp', '🏢 Empresas contratistas'],
    ['reg', '📄 Registros FM-07'],
    ['evr', '🧪 Evaluaciones responsables'],
    ['doc', '📁 Requisitos básicos 2026']
  ],
  resp: [
    ['cuad', '☺ Mi cuadrilla'],
    ['alta', '＋ Registrar trabajador'],
    ['eva', '✎ Evaluaciones SST'],
    ['doc', '📁 Requisitos básicos 2026']
  ],
  worker: [
    ['cap', '▤ Capacitaciones'],
    ['hist', '📄 Mi historial'],
    ['perf', '◐ Perfil']
  ]
};

export function renderSidebar() {
  const items = MENUS[store.activeRole] || [];
  const user = store.currentUser;
  const roleTitle =
    store.activeRole === 'admin' ? 'Administrador del sistema' :
    store.activeRole === 'resp' ? 'Responsable de Registro' : 'Trabajador Tercero';

  return `
    <aside>
      ${items.map(([id, label]) => `
        <button class="nv ${store.currentPage === id ? 'on' : ''}" data-nav="${id}">
          ${label}
        </button>
      `).join('')}
      <div class="ub">
        <b>${escapeHTML(user.name)}</b>
        ${roleTitle}<br>
        ${escapeHTML(user.company || COMPANY_NAME)}
      </div>
    </aside>
  `;
}

export function bindSidebarEvents() {
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => store.navigate(btn.dataset.nav));
  });
}
