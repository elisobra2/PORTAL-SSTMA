import { store } from '../store/state.js';
import { COMPANY_NAME } from '../data/seed.js';
import { escapeHTML } from '../utils/sanitize.js';

export function renderHeader() {
  const user = store.currentUser;
  const roleLabel =
    store.activeRole === 'resp' ? 'Responsable de Registro' :
    store.activeRole === 'admin' ? 'Administrador SSOMA' : 'Trabajador Tercero';

  return `
    <header>
      <div class="logo">S</div>
      <div>
        <b>Portal SSTMA</b>
        <small>${escapeHTML(COMPANY_NAME)}</small>
      </div>
      <div class="sp"></div>
      <span style="font-size: 13px;">${escapeHTML(user.name)} · ${roleLabel}</span>
      ${user.dual ? `
        <button class="hdr-btn" data-action="switch-role">
          ⇄ Cambiar a ${store.activeRole === 'resp' ? 'Trabajador' : 'Responsable'}
        </button>
      ` : ''}
      <button class="hdr-btn" data-action="toggle-theme" title="Cambiar tema claro/oscuro">
        ${store.theme === 'dark' ? '☀ Claro' : '☾ Oscuro'}
      </button>
      <button class="hdr-btn" data-action="logout">Salir</button>
    </header>
  `;
}

export function bindHeaderEvents() {
  document.querySelector('[data-action="switch-role"]')?.addEventListener('click', () => store.switchDualRole());
  document.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => store.toggleTheme());
  document.querySelector('[data-action="logout"]')?.addEventListener('click', () => store.logout());
}
