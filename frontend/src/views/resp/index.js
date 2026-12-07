import { store } from '../../store/state.js';
import { COURSES_CATALOG, RESP_EVAL_TOPICS } from '../../data/catalog.js';
import { REQUIREMENTS_2026 } from '../../data/requirements.js';
import { escapeHTML, validators } from '../../utils/sanitize.js';
import { todayISO, formatDatePe, getDocEffectiveStatus } from '../../utils/date.js';
import { openModal } from '../../components/Modal.js';
import { showToast } from '../../components/Toast.js';
import { downloadWorkerTemplate, parseWorkersExcel } from '../../services/excelService.js';

const respState = {
  searchQuery: '',
  importPreview: null,
  activeEval: null
};

const shuffle = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

function getWorkerBadge(user) {
  const passed = COURSES_CATALOG.filter((c) => store.getAttempt(user.id, c.id).passed).length;
  const locked = COURSES_CATALOG.some((c) => store.getAttempt(user.id, c.id).locked);
  const cls = passed === COURSES_CATALOG.length ? 'ok' : locked ? 'bad' : 'amb';
  return `<span class="b ${cls}">${passed}/${COURSES_CATALOG.length} aprobadas${locked ? ' · bloqueado' : ''}</span>`;
}

export function renderRespRouter() {
  const user = store.currentUser;
  const page = store.currentPage;

  if (page === 'alta') {
    const okCount = respState.importPreview ? respState.importPreview.filter((x) => !x.error).length : 0;
    return `
      <h1>Registrar trabajador</h1>
      <p class="sub">El sistema crea el acceso con usuario y contraseña = DNI.</p>
      <div class="card">
        <h2>Registro individual</h2>
        <form id="single-worker-form">
          <div class="row">
            <div><label>Apellidos y nombres</label><input id="sw-name" required></div>
            <div><label>N° DNI</label><input id="sw-dni" maxlength="8" inputmode="numeric" required></div>
            <div><label>Cargo</label><input id="sw-cargo"></div>
          </div>
          <button type="submit" class="p">Guardar y generar acceso</button>
        </form>
      </div>
      <div class="card">
        <h2>Carga masiva desde Excel</h2>
        <p class="sub">Usa la plantilla de personal tercero (.xlsx). Columnas: DNI, nombres, apellidos, género, celular, correo y puesto.</p>
        <button type="button" id="btn-dl-template">⬇ Descargar plantilla</button>
        <label class="btn y" style="display:inline-block;">
          Seleccionar Excel
          <input type="file" id="inp-bulk-excel" hidden accept=".xlsx,.xls">
        </label>
        ${respState.importPreview ? `
          <p style="margin-top:14px"><b>${okCount}</b> válidos · <b>${respState.importPreview.length - okCount}</b> con error</p>
          <div class="tw">
            <table>
              <tr><th>DNI</th><th>Nombres y apellidos</th><th>Género</th><th>Celular</th><th>Correo</th><th>Puesto</th><th>Validación</th></tr>
              ${respState.importPreview.map((x) => `
                <tr>
                  <td>${escapeHTML(x.dni)}</td>
                  <td>${escapeHTML(`${x.nombres} ${x.paterno} ${x.materno}`)}</td>
                  <td>${escapeHTML(x.genero)}</td>
                  <td>${escapeHTML(x.celular)}</td>
                  <td>${escapeHTML(x.correo)}</td>
                  <td>${escapeHTML(x.puesto)}</td>
                  <td>${x.error ? `<span class="b bad">${escapeHTML(x.error)}</span>` : '<span class="b ok">OK</span>'}</td>
                </tr>
              `).join('')}
            </table>
          </div>
          <br>
          <button class="p" id="btn-confirm-bulk" ${okCount ? '' : 'disabled'}>Importar ${okCount} válidos y generar accesos</button>
          <button id="btn-cancel-bulk">Cancelar</button>
        ` : ''}
      </div>
    `;
  }

  if (page === 'eva') {
    if (respState.activeEval?.result) {
      const r = respState.activeEval.result;
      return `
        <h1>${escapeHTML(respState.activeEval.topic.name)}</h1>
        <div class="card">
          <h2>Resultado: ${r.score}% <span class="b ${r.score >= 70 ? 'ok' : 'bad'}">${r.score >= 70 ? 'Aprobado' : 'No aprobado'}</span></h2>
          <p class="sub">${r.ok} de 10 correctas · mínimo 70%</p>
          ${r.wrong.map((w) => `
            <p><b>${escapeHTML(w.q)}</b><br>Tu respuesta: ${escapeHTML(w.chosen)}<br><span style="color:var(--ok)">Correcta: ${escapeHTML(w.correct)}</span></p>
          `).join('') || '<p>¡Todas las respuestas fueron correctas!</p>'}
          <button class="y" id="btn-back-evals">Volver a las evaluaciones</button>
        </div>
      `;
    }

    if (respState.activeEval) {
      const ev = respState.activeEval;
      return `
        <h1>${escapeHTML(ev.topic.name)}</h1>
        <p class="sub">10 preguntas elegidas al azar del banco de ${ev.topic.bank.length}. Aprobación: 70%.</p>
        <form id="resp-eval-form">
          ${ev.questions.map((item, i) => `
            <div class="card q">
              <p>${i + 1}. ${escapeHTML(item.q)}</p>
              ${item.options.map((opt, j) => `
                <label><input type="radio" name="e${i}" value="${j}"> ${escapeHTML(opt[0])}</label>
              `).join('')}
            </div>
          `).join('')}
          <button type="submit" class="p">Enviar evaluación</button>
          <button type="button" id="btn-back-evals">Cancelar</button>
        </form>
      `;
    }

    return `
      <h1>Evaluaciones de SST</h1>
      <p class="sub">Para responsables de seguridad. Cada evaluación toma 10 preguntas al azar del banco del tema.</p>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
        ${RESP_EVAL_TOPICS.map((t) => {
          const mine = store.db.ev.filter((e) => e.id === user.id && e.t === t.id);
          const best = mine.length ? Math.max(...mine.map((e) => e.score)) : null;
          return `
            <div class="card">
              <h2>${escapeHTML(t.name)}</h2>
              <p class="sub">
                ${best === null ? 'Sin rendir' : `Mejor: ${best}% · ${mine.length} intento(s)`}
                ${best >= 70 ? '<span class="b ok">Aprobado</span>' : ''}
              </p>
              <button class="y" data-start-eval="${t.id}">Rendir evaluación</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  if (page === 'doc') {
    const companyDocs = store.db.docs.filter((d) => d.co === user.company);
    const countBy = (st) => companyDocs.filter((d) => getDocEffectiveStatus(d) === st).length;
    const missing = REQUIREMENTS_2026.filter((t) => !companyDocs.some((d) => d.tipo === t)).length;

    return `
      <h1>Requisitos básicos 2026 — ${escapeHTML(user.company)}</h1>
      <p class="sub">Sube tu documentación SSTMA (PDF, Excel, Word o imagen). SSOMA la revisa y define su vigencia.</p>
      <div class="grid">
        <div class="card stat"><b>${countBy('Aprobado')}</b><span>Aprobados</span></div>
        <div class="card stat"><b>${countBy('Cargado')}</b><span>Cargados (en revisión)</span></div>
        <div class="card stat"><b>${countBy('Rechazado')}</b><span>Rechazados</span></div>
        <div class="card stat"><b>${countBy('Vencido')}</b><span>Vencidos</span></div>
        <div class="card stat"><b>${missing}</b><span>Sin subir</span></div>
      </div>
      <div class="card tw">
        <table>
          <tr><th>Tipo de documento / archivo</th><th>F. carga</th><th>Inic. vigencia</th><th>Fin vigencia</th><th>Estado</th><th>Acciones</th></tr>
          ${REQUIREMENTS_2026.map((reqName, idx) => {
            const list = companyDocs.filter((d) => d.tipo === reqName).reverse();
            return `
              <tr style="background:var(--bg)">
                <td colspan="5"><b>📁 ${escapeHTML(reqName)}</b></td>
                <td>
                  <label class="btn y" style="display:inline-block;">
                    Subir
                    <input type="file" hidden accept=".pdf,.xlsx,.docx,.jpg,.jpeg,.png" data-upload-req="${idx}">
                  </label>
                </td>
              </tr>
              ${list.map((d) => {
                const eff = getDocEffectiveStatus(d);
                const badgeCls = eff === 'Aprobado' ? 'ok' : eff === 'Cargado' ? 'amb' : 'bad';
                return `
                  <tr>
                    <td><small>📄 ${escapeHTML(d.file)}</small></td>
                    <td>${formatDatePe(d.fcarga)}</td>
                    <td>${formatDatePe(d.ini)}</td>
                    <td>${formatDatePe(d.fin)}</td>
                    <td>
                      <span class="b ${badgeCls}">${eff}</span>
                      ${d.estado === 'Rechazado' && d.obs ? `<br><small>Motivo: ${escapeHTML(d.obs)}</small>` : ''}
                    </td>
                    <td><button data-view-doc="${d.id}">Ver</button></td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="6" class="sub">Sin documento cargado.</td></tr>'}
            `;
          }).join('')}
        </table>
      </div>
    `;
  }

  // Default: Mi cuadrilla ('cuad')
  const allWorkers = store.db.users.filter((u) => u.role === 'worker' && u.company === user.company);
  const activeWorkers = allWorkers.filter((u) => !u.inactive);
  const q = respState.searchQuery.toLowerCase();
  const filteredWorkers = allWorkers.filter(
    (u) => !q || u.name.toLowerCase().includes(q) || u.id.includes(q) || (u.cargo || '').toLowerCase().includes(q)
  );

  return `
    <h1>Mi cuadrilla — ${escapeHTML(user.company)}</h1>
    <p class="sub">Estado de tus trabajadores en el catálogo de ${COURSES_CATALOG.length} cursos.</p>
    <div class="grid">
      <div class="card stat"><b>${activeWorkers.length}</b><span>Trabajadores activos</span></div>
      <div class="card stat"><b>${activeWorkers.filter((u) => COURSES_CATALOG.every((c) => store.getAttempt(u.id, c.id).passed)).length}</b><span>Con todo aprobado</span></div>
      <div class="card stat"><b>${activeWorkers.filter((u) => COURSES_CATALOG.some((c) => store.getAttempt(u.id, c.id).locked)).length}</b><span>Bloqueados</span></div>
      <div class="card stat"><b>${allWorkers.length - activeWorkers.length}</b><span>Dados de baja</span></div>
    </div>
    <div class="card tw">
      <div class="toolbar">
        <h2 style="margin:0">Trabajadores</h2>
        <input class="search-box" id="crew-search" placeholder="Buscar por DNI, nombre o cargo..." value="${escapeHTML(respState.searchQuery)}">
      </div>
      <table>
        <tr><th>Nombre</th><th>DNI</th><th>Cargo</th><th>Capacitaciones</th><th>Alta por</th><th>Acciones</th></tr>
        ${filteredWorkers.map((w) => `
          <tr>
            <td>${escapeHTML(w.name)}${w.inactive ? ' <span class="b bad">De baja</span>' : ''}</td>
            <td>${escapeHTML(w.id)}</td>
            <td>${escapeHTML(w.cargo || '')}</td>
            <td>${getWorkerBadge(w)}</td>
            <td>${escapeHTML(w.by || '')}</td>
            <td>
              ${w.inactive
                ? `<small>${w.baja ? escapeHTML(`${w.baja.fecha} · ${w.baja.motivo}`) : ''}</small> <button data-reactivate-w="${w.id}">Reactivar</button>`
                : `<button style="color:var(--bad)" data-deactivate-w="${w.id}">Dar de baja</button>`}
            </td>
          </tr>
        `).join('') || '<tr><td colspan="6">Sin resultados.</td></tr>'}
      </table>
    </div>
  `;
}

export function bindRespEvents() {
  const user = store.currentUser;

  // Buscador de cuadrilla
  const searchInp = document.getElementById('crew-search');
  searchInp?.addEventListener('input', (e) => {
    respState.searchQuery = e.target.value;
    store.notify(false);
    const newInp = document.getElementById('crew-search');
    if (newInp) {
      newInp.focus();
      newInp.setSelectionRange(newInp.value.length, newInp.value.length);
    }
  });

  // Dar de baja trabajador con Modal
  document.querySelectorAll('[data-deactivate-w]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = store.db.users.find((u) => u.id === btn.dataset.deactivateW);
      openModal({
        title: `Dar de baja a ${target.name}`,
        description: 'El acceso del trabajador quedará desactivado hasta que sea reactivado.',
        fields: [{ name: 'motivo', label: 'Motivo de la baja (obligatorio)', required: true }],
        confirmText: 'Confirmar baja',
        onConfirm: ({ motivo }) => {
          target.inactive = true;
          target.baja = { fecha: new Date().toLocaleDateString('es-PE'), motivo, by: user.name };
          store.notify();
          showToast('Trabajador dado de baja');
        }
      });
    });
  });

  // Reactivar trabajador
  document.querySelectorAll('[data-reactivate-w]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = store.db.users.find((u) => u.id === btn.dataset.reactivateW);
      if (store.db.co.some((c) => c.name === target.company && c.baja)) {
        return showToast('La empresa está de baja. Contacta a SSOMA.');
      }
      target.inactive = false;
      delete target.baja;
      store.notify();
      showToast('Trabajador reactivado');
    });
  });

  // Alta individual
  document.getElementById('single-worker-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('sw-name').value.trim();
    const dni = document.getElementById('sw-dni').value.trim();
    const cargo = document.getElementById('sw-cargo').value.trim();

    if (!name || !validators.isDNI(dni)) return showToast('Completa el nombre y un DNI de 8 dígitos.');
    if (store.db.users.some((u) => u.id === dni)) return showToast('Ese DNI ya está registrado.');

    store.db.users.push({
      id: dni,
      name,
      pass: dni,
      role: 'worker',
      company: user.company,
      cargo,
      by: user.name
    });
    store.navigate('cuad');
    store.notify();
    showToast(`Acceso creado: usuario y contraseña = ${dni}`);
  });

  // Carga masiva Excel
  document.getElementById('btn-dl-template')?.addEventListener('click', downloadWorkerTemplate);
  document.getElementById('inp-bulk-excel')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      respState.importPreview = await parseWorkersExcel(file, store.db.users);
      store.notify(false);
    } catch (err) {
      showToast('No se pudo leer el archivo Excel.');
    }
  });

  document.getElementById('btn-confirm-bulk')?.addEventListener('click', () => {
    const valid = (respState.importPreview || []).filter((x) => !x.error);
    valid.forEach((x) => {
      store.db.users.push({
        id: x.dni,
        name: `${x.nombres} ${x.paterno} ${x.materno}`,
        pass: x.dni,
        role: 'worker',
        company: user.company,
        cargo: x.puesto,
        gen: x.genero,
        cel: x.celular,
        mail: x.correo,
        by: user.name
      });
    });
    respState.importPreview = null;
    store.navigate('cuad');
    store.notify();
    showToast(`${valid.length} trabajadores creados: usuario y contraseña = DNI`);
  });

  document.getElementById('btn-cancel-bulk')?.addEventListener('click', () => {
    respState.importPreview = null;
    store.notify(false);
  });

  // Evaluaciones de responsables
  document.querySelectorAll('[data-start-eval]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = RESP_EVAL_TOPICS.find((t) => t.id === btn.dataset.startEval);
      const questions = shuffle(topic.bank).slice(0, 10).map((q) => ({
        q: q[0],
        options: shuffle(q.slice(1).map((opt, idx) => [opt, idx === 0]))
      }));
      respState.activeEval = { topic, questions };
      store.notify(false);
    });
  });

  document.getElementById('btn-back-evals')?.addEventListener('click', () => {
    respState.activeEval = null;
    store.notify(false);
  });

  document.getElementById('resp-eval-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const ev = respState.activeEval;
    const wrong = [];
    let ok = 0;

    for (let i = 0; i < 10; i++) {
      const checked = e.target.querySelector(`input[name="e${i}"]:checked`);
      if (!checked) return showToast('Responde las 10 preguntas antes de enviar.');
      const item = ev.questions[i];
      const chosen = item.options[Number(checked.value)];
      if (chosen[1]) ok++;
      else wrong.push({ q: item.q, chosen: chosen[0], correct: item.options.find((o) => o[1])[0] });
    }

    const score = ok * 10;
    store.db.ev.push({
      id: user.id,
      name: user.name,
      company: user.company || '',
      t: ev.topic.id,
      tn: ev.topic.name,
      score,
      date: new Date().toLocaleString('es-PE')
    });
    ev.result = { score, ok, wrong };
    store.notify();
  });

  // Subir documentos Requisitos 2026
  document.querySelectorAll('[data-upload-req]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const file = inp.files[0];
      if (!file) return;
      if (!/\.(pdf|xlsx|docx|jpe?g|png)$/i.test(file.name)) {
        return showToast('Formato no permitido (solo PDF, XLSX, DOCX, JPG, PNG).');
      }
      const reqName = REQUIREMENTS_2026[Number(inp.dataset.uploadReq)];
      const saveDoc = (dataUrl) => {
        store.db.docs.push({
          id: `d${Date.now()}`,
          co: user.company,
          tipo: reqName,
          file: file.name,
          fcarga: todayISO(),
          estado: 'Cargado',
          ini: '',
          fin: '',
          obs: '',
          by: user.name,
          data: dataUrl
        });
        store.notify();
        showToast('Documento cargado: pendiente de revisión SSOMA');
      };

      if (file.size <= 350000) {
        const reader = new FileReader();
        reader.onload = () => saveDoc(reader.result);
        reader.readAsDataURL(file);
      } else {
        saveDoc('');
      }
    });
  });

  document.querySelectorAll('[data-view-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const doc = store.db.docs.find((d) => d.id === btn.dataset.viewDoc);
      if (!doc?.data) return showToast('En modo demo local solo se almacenan vistas previas < 350 KB (en producción se descarga desde SharePoint).');
      const a = document.createElement('a');
      a.href = doc.data;
      a.download = doc.file;
      a.click();
    });
  });
}
