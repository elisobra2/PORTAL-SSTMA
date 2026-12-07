import { store } from '../store/state.js';
import { COMPANY_NAME } from '../data/seed.js';
import { escapeHTML } from '../utils/sanitize.js';

export function renderLoginView() {
  return `
    <div class="login card">
      <h1>Portal SSTMA</h1>
      <p class="sub">${escapeHTML(COMPANY_NAME)} — acceso para trabajadores y contratistas</p>
      <form id="login-form">
        <label for="login-user">Usuario (N° de DNI)</label>
        <input id="login-user" autocomplete="username" required>
        <br><br>
        <label for="login-pass">Contraseña</label>
        <input id="login-pass" type="password" autocomplete="current-password" required>
        <div class="err" id="login-err"></div>
        <button type="submit" class="y" style="width:100%">Ingresar</button>
      </form>
      <p class="sub" style="margin-top:14px;font-size:12px">
        Demo: trabajador <b>47000001</b>/<b>47000001</b> · responsable <b>40000001</b>/<b>40000001</b> · SSOMA <b>admin</b>/<b>admin</b>.
      </p>
    </div>
  `;
}

export function bindLoginEvents() {
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const dni = document.getElementById('login-user').value;
      const pass = document.getElementById('login-pass').value;
      store.login(dni, pass);
    } catch (err) {
      document.getElementById('login-err').textContent = err.message;
    }
  });
}
