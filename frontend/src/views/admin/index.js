import { store } from '../../store/state.js';
import { COURSES_CATALOG } from '../../data/catalog.js';
import { escapeHTML, validators } from '../../utils/sanitize.js';
import { todayISO, formatDatePe, getDocEffectiveStatus } from '../../utils/date.js';
import { openModal } from '../../components/Modal.js';
import { showToast } from '../../components/Toast.js';
import { downloadFM07PDF } from '../../services/pdfService.js';
import { exportAdminExcel } from '../../services/excelService.js';

const adminState = {
  searchQuery: '',
  companyForm: null,
  reviewDocId: null,
  filterCompany: '',
  filterStatus: ''
};

function getUserStatusBadge(user) {
  const passed = COURSES_CATALOG.filter((c) => store.getAttempt(user.id, c.id).passed).length;
  const locked = COURSES_CATALOG.some((c) => store.getAttempt(user.id, c.id).locked);
  const cls = passed === COURSES_CATALOG.length ? 'ok' : locked ? 'bad' : 'amb';
  return `<span class="b ${cls}">${passed}/${COURSES_CATALOG.length} aprobadas${locked ? ' · bloqueado' : ''}</span>`;
}

function renderExportBar(pageKey) {
  return `
    <div style="text-align:right;margin-bottom:12px">
      <button class="y" data-export="${pageKey}">⬇ Exportar esta ventana (Excel)</button>
      <button data-export="all">⬇ Base de datos completa (Excel)</button>
    </div>
  `;
}

export function renderAdminRouter() {
  const page = store.currentPage;
  const db = store.db;
  const headerBar = renderExportBar(page);

  if (page === 'blq') {
    const blocked = [];
    db.users.forEach((u) =>
      COURSES_CATALOG.forEach((c) => {
        if (store.getAttempt(u.id, c.id).locked) blocked.push([u, c]);
      })
    );
    return `
      ${headerBar}
      <h1>Exámenes bloqueados</h1>
      <p class="sub">Trabajadores que agotaron 3 intentos. El reseteo exige motivo y queda en auditoría.</p>
      <div class="card tw">
        <table>
          <tr><th>Trabajador</th><th>Capacitación</th><th>Puntajes</th><th></th></tr>
          ${blocked.map(([u, c]) => `
            <tr>
              <td>${escapeHTML(u.name)} (${escapeHTML(u.id)})</td>
              <td>${escapeHTML(c.tema)}</td>
              <td>${store.getAttempt(u.id, c.id).hist.map((h) => `${h.score}%`).join(' · ')}</td>
              <td><button class="p" data-reset-uid="${u.id}" data-reset-cid="${c.id}">Resetear intentos</button></td>
            </tr>
          `).join('') || '<tr><td colspan="4">Ningún trabajador bloqueado.</td></tr>'}
        </table>
      </div>
    `;
  }

  if (page === 'emp') {
    const f = adminState.companyForm;
    let formHTML = '';
    if (f) {
      const c = db.co[f.index];
      const resp = c && db.users.find((u) => u.id === c.resp);
      const respFields = `
        <div class="row">
          <div><label>Responsable: apellidos y nombres</label><input id="co-rn" required></div>
          <div><label>N° DNI</label><input id="co-rd" maxlength="8" inputmode="numeric" required></div>
          <div><label>Cargo</label><select id="co-rc"><option>Prevencionista</option><option>Supervisor</option></select></div>
        </div>
      `;

      if (f.type === 'new') {
        formHTML = `
          <form id="form-co-new" class="card fm">
            <h2>Nueva empresa contratista</h2>
            <div class="row">
              <div><label>Razón social</label><input id="co-fn" required></div>
              <div><label>RUC (11 dígitos)</label><input id="co-fr" maxlength="11" inputmode="numeric" required></div>
            </div>
            ${respFields}
            <label style="display:flex;gap:8px;text-transform:none"><input type="checkbox" id="co-rx" style="width:auto"> También rinde capacitaciones (doble rol)</label>
            <p class="sub">Se crea el acceso del responsable con usuario y contraseña = DNI.</p>
            <button type="submit" class="p">Guardar</button>
            <button type="button" data-action="cancel-co-form">Cancelar</button>
          </form>
        `;
      } else if (f.type === 'edit') {
        formHTML = `
          <form id="form-co-edit" class="card fm">
            <h2>Editar empresa</h2>
            <div class="row">
              <div><label>Razón social</label><input id="co-fn" value="${escapeHTML(c.name)}" required></div>
              <div><label>RUC</label><input id="co-fr" maxlength="11" value="${escapeHTML(c.ruc)}" required></div>
            </div>
            ${c.hist.length ? `<p class="sub"><b>Cambios de responsable:</b><br>${c.hist.map((h) => `${escapeHTML(h.fecha)}: ${escapeHTML(h.de)} → ${escapeHTML(h.a)} (${escapeHTML(h.motivo)})`).join('<br>')}</p>` : ''}
            <button type="submit" class="p">Guardar</button>
            <button type="button" data-action="cancel-co-form">Cancelar</button>
          </form>
        `;
      } else {
        formHTML = `
          <form id="form-co-resp" class="card fm">
            <h2>Cambiar responsable — ${escapeHTML(c.name)}</h2>
            <p class="sub">Actual: ${resp ? `${escapeHTML(resp.name)} (DNI ${escapeHTML(resp.id)})` : '—'}</p>
            ${respFields}
            <div class="row"><div><label>Motivo del cambio (obligatorio)</label><input id="co-rm" required></div></div>
            <label style="display:flex;gap:8px;text-transform:none"><input type="checkbox" id="co-rk" style="width:auto"> Mantener al anterior como trabajador (si no, se desactiva su cuenta)</label><br>
            <button type="submit" class="p">Guardar</button>
            <button type="button" data-action="cancel-co-form">Cancelar</button>
          </form>
        `;
      }
    }

    return `
      ${headerBar}
      <h1>Empresas contratistas</h1>
      <p class="sub">Alta de contratistas y gestión de su Responsable de Registro.</p>
      <button class="y" id="btn-new-co">＋ Agregar empresa contratista</button><br><br>
      ${formHTML}
      <div class="card tw">
        <table>
          <tr><th>Empresa</th><th>RUC</th><th>Responsable de Registro</th><th>Trabajadores</th><th>Cumplimiento</th><th>Acciones</th></tr>
          ${db.co.map((c, idx) => {
            const resp = db.users.find((u) => u.id === c.resp);
            const ws = db.users.filter((u) => u.role === 'worker' && !u.inactive && u.company === c.name);
            const total = ws.length * COURSES_CATALOG.length;
            const passed = ws.reduce((sum, u) => sum + COURSES_CATALOG.filter((x) => store.getAttempt(u.id, x.id).passed).length, 0);
            return `
              <tr>
                <td>
                  <b>${escapeHTML(c.name)}</b>
                  ${c.baja ? ` <span class="b bad">De baja</span><br><small>${escapeHTML(`${c.baja.fecha} · ${c.baja.motivo}`)}</small>` : ''}
                </td>
                <td>${escapeHTML(c.ruc)}</td>
                <td>${resp ? `${escapeHTML(resp.name)}<br><small>DNI ${escapeHTML(resp.id)} · ${escapeHTML(resp.cargo || '')}</small>` : '—'}</td>
                <td>${ws.length}</td>
                <td>${total ? `${Math.round((passed / total) * 100)}%` : '—'}</td>
                <td>
                  <button data-edit-co="${idx}">Editar</button>
                  <button class="p" data-resp-co="${idx}">Cambiar responsable</button>
                  ${c.baja
                    ? `<button data-reactivate-co="${idx}">Reactivar</button>`
                    : `<button style="color:var(--bad)" data-deactivate-co="${idx}">Dar de baja</button>`}
                </td>
              </tr>
            `;
          }).join('')}
        </table>
      </div>
    `;
  }

  if (page === 'reg') {
    return `
      ${headerBar}
      <h1>Registros FM-SGSST-07 generados</h1>
      <div class="card tw">
        <table>
          <tr><th>N°</th><th>Trabajador</th><th>Empresa</th><th>Capacitación</th><th>Fecha</th><th>Puntaje</th><th></th></tr>
          ${db.rec.map((r) => `
            <tr>
              <td>${escapeHTML(r.no)}</td>
              <td>${escapeHTML(r.name)}</td>
              <td>${escapeHTML(r.company)}</td>
              <td>${escapeHTML(r.tipo)}: ${escapeHTML(r.tema)}</td>
              <td>${escapeHTML(r.fecha)}</td>
              <td>${r.puntaje}%</td>
              <td><button data-pdf="${escapeHTML(r.no)}">PDF</button></td>
            </tr>
          `).join('') || '<tr><td colspan="7">Sin registros emitidos.</td></tr>'}
        </table>
      </div>
    `;
  }

  if (page === 'evr') {
    return `
      ${headerBar}
      <h1>Evaluaciones de responsables</h1>
      <p class="sub">Resultados de las evaluaciones técnicas de SST rendidas por los responsables.</p>
      <div class="card tw">
        <table>
          <tr><th>Fecha</th><th>Responsable</th><th>Empresa</th><th>Tema</th><th>Puntaje</th></tr>
          ${db.ev.map((e) => `
            <tr>
              <td>${escapeHTML(e.date)}</td>
              <td>${escapeHTML(e.name)}</td>
              <td>${escapeHTML(e.company)}</td>
              <td>${escapeHTML(e.tn)}</td>
              <td><span class="b ${e.score >= 70 ? 'ok' : 'bad'}">${e.score}%</span></td>
            </tr>
          `).join('') || '<tr><td colspan="5">Sin evaluaciones registradas.</td></tr>'}
        </table>
      </div>
    `;
  }

  if (page === 'doc') {
    const targetDoc = adminState.reviewDocId && db.docs.find((x) => x.id === adminState.reviewDocId);
    const filteredDocs = db.docs.filter(
      (d) => (!adminState.filterCompany || d.co === adminState.filterCompany) && (!adminState.filterStatus || getDocEffectiveStatus(d) === adminState.filterStatus)
    );

    const reviewForm = targetDoc ? `
      <form id="form-review-doc" class="card fm">
        <h2>Revisar: ${escapeHTML(targetDoc.tipo)}</h2>
        <p class="sub">${escapeHTML(targetDoc.co)} · 📄 ${escapeHTML(targetDoc.file)} · cargado el ${formatDatePe(targetDoc.fcarga)}</p>
        <div class="row">
          <div><label>Decisión</label><select id="rev-decision"><option>Aprobado</option><option>Rechazado</option></select></div>
          <div><label>Inicio de vigencia</label><input id="rev-ini" type="date" value="${todayISO()}"></div>
          <div><label>Fin de vigencia</label><input id="rev-fin" type="date"></div>
        </div>
        <div class="row"><div><label>Observación (obligatoria si rechazas)</label><input id="rev-obs"></div></div>
        <button type="submit" class="p">Guardar revisión</button>
        <button type="button" id="btn-cancel-review">Cancelar</button>
      </form>
    ` : '';

    return `
      ${headerBar}
      <h1>Requisitos básicos 2026</h1>
      <p class="sub">Documentación cargada por los responsables de cada contratista.</p>
      ${reviewForm}
      <div class="row">
        <div>
          <label>Empresa</label>
          <select id="filter-doc-co">
            <option value="">Todas</option>
            ${db.co.map((c) => `<option ${adminState.filterCompany === c.name ? 'selected' : ''}>${escapeHTML(c.name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label>Estado</label>
          <select id="filter-doc-st">
            ${['', 'Cargado', 'Aprobado', 'Rechazado', 'Vencido'].map((st) => `
              <option value="${st}" ${adminState.filterStatus === st ? 'selected' : ''}>${st || 'Todos'}</option>
            `).join('')}
          </select>
        </div>
      </div>
      <div class="card tw">
        <table>
          <tr><th>Empresa</th><th>Tipo de documento / archivo</th><th>F. carga</th><th>Inic. vigencia</th><th>Fin vigencia</th><th>Estado</th><th>Acciones</th></tr>
          ${filteredDocs.map((d) => {
            const eff = getDocEffectiveStatus(d);
            const cls = eff === 'Aprobado' ? 'ok' : eff === 'Cargado' ? 'amb' : 'bad';
            return `
              <tr>
                <td>${escapeHTML(d.co)}</td>
                <td>${escapeHTML(d.tipo)}<br><small>📄 ${escapeHTML(d.file)}</small></td>
                <td>${formatDatePe(d.fcarga)}</td>
                <td>${formatDatePe(d.ini)}</td>
                <td>${formatDatePe(d.fin)}</td>
                <td><span class="b ${cls}">${eff}</span>${d.estado === 'Rechazado' && d.obs ? `<br><small>${escapeHTML(d.obs)}</small>` : ''}</td>
                <td>
                  <button data-view-doc="${d.id}">Ver</button>
                  <button class="p" data-review-doc="${d.id}">Revisar</button>
                </td>
              </tr>
            `;
          }).join('') || '<tr><td colspan="7">Sin documentos para los filtros seleccionados.</td></tr>'}
        </table>
      </div>
    `;
  }

  // Default: Resumen SSOMA ('res')
  const nonAdmins = db.users.filter((u) => u.role !== 'admin');
  const lockedCount = nonAdmins.reduce(
    (sum, u) => sum + COURSES_CATALOG.filter((c) => store.getAttempt(u.id, c.id).locked).length,
    0
  );
  const q = adminState.searchQuery.toLowerCase();
  const filteredUsers = nonAdmins.filter(
    (u) => !q || u.name.toLowerCase().includes(q) || u.id.includes(q) || (u.company || '').toLowerCase().includes(q)
  );

  return `
    ${headerBar}
    <h1>Resumen SSOMA</h1>
    <p class="sub">Vista global del sistema de capacitación y control contratista.</p>
    <div class="grid">
      <div class="card stat"><b>${db.co.length}</b><span>Empresas contratistas</span></div>
      <div class="card stat"><b>${nonAdmins.length}</b><span>Usuarios registrados</span></div>
      <div class="card stat"><b>${db.rec.length}</b><span>Registros FM-SGSST-07</span></div>
      <div class="card stat"><b>${lockedCount}</b><span>Exámenes bloqueados</span></div>
    </div>
    <div class="card tw">
      <div class="toolbar">
        <h2 style="margin:0">Usuarios</h2>
        <input class="search-box" id="admin-user-search" placeholder="Buscar por DNI, nombre o empresa..." value="${escapeHTML(adminState.searchQuery)}">
      </div>
      <table>
        <tr><th>Nombre</th><th>DNI</th><th>Empresa</th><th>Rol</th><th>Capacitaciones</th></tr>
        ${filteredUsers.map((u) => `
          <tr>
            <td>${escapeHTML(u.name)}${u.inactive ? ' <span class="b bad">Inactivo</span>' : ''}</td>
            <td>${escapeHTML(u.id)}</td>
            <td>${escapeHTML(u.company || '')}</td>
            <td>${u.role === 'resp' ? 'Responsable' : 'Trabajador'}</td>
            <td>${getUserStatusBadge(u)}</td>
          </tr>
        `).join('') || '<tr><td colspan="5">Sin coincidencias.</td></tr>'}
      </table>
    </div>
    <button id="btn-reset-demo">Reiniciar datos de demostración</button>
  `;
}

export function bindAdminEvents() {
  const user = store.currentUser;
  const db = store.db;

  // Exportación Excel
  document.querySelectorAll('[data-export]').forEach((btn) => {
    btn.addEventListener('click', () => exportAdminExcel(store, btn.dataset.export));
  });

  // Buscador de usuarios en Dashboard
  const searchInp = document.getElementById('admin-user-search');
  searchInp?.addEventListener('input', (e) => {
    adminState.searchQuery = e.target.value;
    store.notify(false);
    const newInp = document.getElementById('admin-user-search');
    if (newInp) {
      newInp.focus();
      newInp.setSelectionRange(newInp.value.length, newInp.value.length);
    }
  });

  // Reiniciar demo con Modal
  document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
    openModal({
      title: 'Reiniciar base de datos de demostración',
      description: 'Se eliminarán todos los registros, documentos y usuarios creados en esta sesión y se restaurarán los datos iniciales.',
      confirmText: 'Sí, reiniciar todo',
      onConfirm: () => {
        store.resetDemoDatabase();
        showToast('Base de datos reiniciada');
      }
    });
  });

  // Resetear intentos de examen bloqueado
  document.querySelectorAll('[data-reset-uid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.resetUid;
      const cid = btn.dataset.resetCid;
      openModal({
        title: 'Resetear intentos de examen',
        description: 'Esta acción quedará registrada en el historial de auditoría SSOMA.',
        fields: [{ name: 'motivo', label: 'Motivo del reseteo (obligatorio)', required: true }],
        confirmText: 'Resetear intentos',
        onConfirm: ({ motivo }) => {
          const att = store.getAttempt(uid, cid);
          att.done = false;
          att.resets.push({ motivo, by: user.name, date: new Date().toLocaleString('es-PE') });
          att.n = 0;
          att.locked = false;
          att.passed = false;
          att.hist = [];
          store.notify();
          showToast('Intentos reiniciados correctamente');
        }
      });
    });
  });

  // CRUD Empresas
  document.getElementById('btn-new-co')?.addEventListener('click', () => {
    adminState.companyForm = { type: 'new' };
    store.notify(false);
  });

  document.querySelectorAll('[data-edit-co]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.companyForm = { type: 'edit', index: Number(btn.dataset.editCo) };
      store.notify(false);
    });
  });

  document.querySelectorAll('[data-resp-co]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.companyForm = { type: 'resp', index: Number(btn.dataset.respCo) };
      store.notify(false);
    });
  });

  document.querySelector('[data-action="cancel-co-form"]')?.addEventListener('click', () => {
    adminState.companyForm = null;
    store.notify(false);
  });

  document.getElementById('form-co-new')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('co-fn').value.trim();
    const ruc = document.getElementById('co-fr').value.trim();
    const respName = document.getElementById('co-rn').value.trim();
    const respDni = document.getElementById('co-rd').value.trim();

    if (!name || !validators.isRUC(ruc) || !respName || !validators.isDNI(respDni)) {
      return showToast('Completa razón social, RUC (11 dígitos) y responsable con DNI (8 dígitos).');
    }
    if (db.co.some((c) => c.ruc === ruc || c.name === name)) return showToast('Esa empresa o RUC ya existe.');
    if (db.users.some((u) => u.id === respDni)) return showToast('Ese DNI ya está registrado.');

    db.users.push({
      id: respDni,
      name: respName,
      pass: respDni,
      role: 'resp',
      dual: document.getElementById('co-rx').checked,
      company: name,
      cargo: document.getElementById('co-rc').value,
      by: user.name
    });
    db.co.push({ name, ruc, resp: respDni, hist: [] });
    adminState.companyForm = null;
    store.notify();
    showToast(`Empresa creada. Acceso del responsable: ${respDni} / ${respDni}`);
  });

  document.getElementById('form-co-edit')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const idx = adminState.companyForm.index;
    const company = db.co[idx];
    const name = document.getElementById('co-fn').value.trim();
    const ruc = document.getElementById('co-fr').value.trim();

    if (!name || !validators.isRUC(ruc)) return showToast('Razón social y RUC de 11 dígitos obligatorios.');
    if (db.co.some((c, k) => k !== idx && (c.ruc === ruc || c.name === name))) {
      return showToast('Esa empresa o RUC ya existe.');
    }
    db.users.forEach((u) => {
      if (u.company === company.name) u.company = name;
    });
    company.name = name;
    company.ruc = ruc;
    adminState.companyForm = null;
    store.notify();
    showToast('Empresa actualizada');
  });

  document.getElementById('form-co-resp')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const idx = adminState.companyForm.index;
    const company = db.co[idx];
    const respName = document.getElementById('co-rn').value.trim();
    const respDni = document.getElementById('co-rd').value.trim();
    const motivo = document.getElementById('co-rm').value.trim();
    const oldResp = db.users.find((u) => u.id === company.resp);

    if (!respName || !validators.isDNI(respDni) || !motivo) {
      return showToast('Completa nombre, DNI (8) y motivo del cambio.');
    }
    if (respDni === company.resp) return showToast('Esa persona ya es el responsable actual.');

    const existing = db.users.find((u) => u.id === respDni);
    if (existing && (existing.company !== company.name || existing.role === 'admin')) {
      return showToast('Ese DNI pertenece a otra empresa o cuenta.');
    }

    if (existing) {
      existing.role = 'resp';
      existing.cargo = document.getElementById('co-rc').value;
    } else {
      db.users.push({
        id: respDni,
        name: respName,
        pass: respDni,
        role: 'resp',
        company: company.name,
        cargo: document.getElementById('co-rc').value,
        by: user.name
      });
    }

    if (oldResp) {
      if (document.getElementById('co-rk').checked) {
        oldResp.role = 'worker';
        delete oldResp.dual;
      } else {
        oldResp.inactive = true;
      }
    }

    company.hist.push({
      fecha: new Date().toLocaleDateString('es-PE'),
      de: oldResp ? oldResp.name : '—',
      a: respName,
      motivo,
      by: user.name
    });
    company.resp = respDni;
    adminState.companyForm = null;
    store.notify();
    showToast('Responsable actualizado');
  });

  // Baja y reactivación de contratista
  document.querySelectorAll('[data-deactivate-co]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const company = db.co[Number(btn.dataset.deactivateCo)];
      openModal({
        title: `Dar de baja a ${company.name}`,
        description: 'Se desactivarán los accesos de todos sus trabajadores y responsables activos.',
        fields: [{ name: 'motivo', label: 'Motivo de la baja (obligatorio)', required: true }],
        confirmText: 'Dar de baja',
        onConfirm: ({ motivo }) => {
          company.baja = { fecha: new Date().toLocaleDateString('es-PE'), motivo, by: user.name };
          db.users.forEach((u) => {
            if (u.company === company.name && !u.inactive) {
              u.inactive = true;
              u.bajaCo = true;
            }
          });
          store.notify();
          showToast('Contratista dada de baja: accesos desactivados');
        }
      });
    });
  });

  document.querySelectorAll('[data-reactivate-co]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const company = db.co[Number(btn.dataset.reactivateCo)];
      delete company.baja;
      db.users.forEach((u) => {
        if (u.company === company.name && u.bajaCo) {
          u.inactive = false;
          delete u.bajaCo;
        }
      });
      store.notify();
      showToast('Contratista reactivada');
    });
  });

  // PDFs en Registros
  document.querySelectorAll('[data-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = db.rec.find((r) => r.no === btn.dataset.pdf);
      downloadFM07PDF(rec);
    });
  });

  // Revisión de Requisitos 2026
  document.getElementById('filter-doc-co')?.addEventListener('change', (e) => {
    adminState.filterCompany = e.target.value;
    store.notify(false);
  });

  document.getElementById('filter-doc-st')?.addEventListener('change', (e) => {
    adminState.filterStatus = e.target.value;
    store.notify(false);
  });

  document.querySelectorAll('[data-review-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminState.reviewDocId = btn.dataset.reviewDoc;
      store.notify(false);
    });
  });

  document.getElementById('btn-cancel-review')?.addEventListener('click', () => {
    adminState.reviewDocId = null;
    store.notify(false);
  });

  document.getElementById('form-review-doc')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const doc = db.docs.find((x) => x.id === adminState.reviewDocId);
    const decision = document.getElementById('rev-decision').value;
    const ini = document.getElementById('rev-ini').value;
    const fin = document.getElementById('rev-fin').value;
    const obs = document.getElementById('rev-obs').value.trim();

    if (decision === 'Aprobado' && (!ini || !fin || fin < ini)) {
      return showToast('Indica fechas de inicio y fin de vigencia válidas.');
    }
    if (decision === 'Rechazado' && !obs) {
      return showToast('Indica el motivo del rechazo en observaciones.');
    }

    doc.estado = decision;
    doc.ini = decision === 'Aprobado' ? ini : '';
    doc.fin = decision === 'Aprobado' ? fin : '';
    doc.obs = obs;
    doc.rev = user.name;
    adminState.reviewDocId = null;
    store.notify();
    showToast(`Documento ${decision.toLowerCase()}`);
  });

  document.querySelectorAll('[data-view-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const doc = db.docs.find((d) => d.id === btn.dataset.viewDoc);
      if (!doc?.data) return showToast('Archivo no almacenado en vista previa local (> 350 KB).');
      const a = document.createElement('a');
      a.href = doc.data;
      a.download = doc.file;
      a.click();
    });
  });
}
