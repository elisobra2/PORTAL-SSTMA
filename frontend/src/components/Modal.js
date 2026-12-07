import { escapeHTML } from '../utils/sanitize.js';

export function openModal({ title, description = '', fields = [], confirmText = 'Confirmar', onConfirm }) {
  const root = document.getElementById('modal-root');

  const fieldsHTML = fields.map((f) => `
    <div style="margin-bottom: 12px;">
      <label for="modal-${f.name}">${escapeHTML(f.label)}</label>
      <input
        id="modal-${f.name}"
        name="${f.name}"
        type="${f.type || 'text'}"
        placeholder="${escapeHTML(f.placeholder || '')}"
        ${f.minLength ? `minlength="${f.minLength}"` : ''}
        ${f.required ? 'required' : ''}
      >
    </div>
  `).join('');

  root.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal-card card fm">
        <h2>${escapeHTML(title)}</h2>
        ${description ? `<p class="sub">${escapeHTML(description)}</p>` : ''}
        <form id="modal-form">
          ${fieldsHTML}
          <div id="modal-error" class="err"></div>
          <div class="modal-actions">
            <button type="submit" class="p">${escapeHTML(confirmText)}</button>
            <button type="button" id="modal-cancel">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  `;

  const close = () => {
    root.innerHTML = '';
  };

  document.getElementById('modal-cancel').addEventListener('click', close);
  document.getElementById('modal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const values = {};
    for (const f of fields) {
      const val = document.getElementById(`modal-${f.name}`).value.trim();
      if (f.required && !val) {
        document.getElementById('modal-error').textContent = `El campo "${f.label}" es obligatorio.`;
        return;
      }
      if (f.minLength && val.length < f.minLength) {
        document.getElementById('modal-error').textContent = `Mínimo ${f.minLength} caracteres.`;
        return;
      }
      values[f.name] = val;
    }
    close();
    onConfirm(values);
  });
}
