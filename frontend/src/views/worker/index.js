import { store } from '../../store/state.js';
import { COURSES_CATALOG, getCourseById } from '../../data/catalog.js';
import { escapeHTML } from '../../utils/sanitize.js';
import { openModal } from '../../components/Modal.js';
import { showToast } from '../../components/Toast.js';
import { SignaturePad } from '../../components/SignaturePad.js';
import { downloadFM07PDF, computeSHA256 } from '../../services/pdfService.js';

const workerState = {
  selectedCourseId: null,
  viewedMap: {},
  errorMsg: '',
  bannerDismissed: false,
  timerActive: false,
  sigPad: null
};

function renderPasswordBanner() {
  const user = store.currentUser;
  if (user.pwChanged || workerState.bannerDismissed) return '';
  return `
    <div class="note">
      <span>💡 Te recomendamos cambiar tu contraseña inicial (opcional).</span>
      <button data-action="open-chpw">Cambiar ahora</button>
      <button data-action="dismiss-banner">Recordar más tarde</button>
    </div>
  `;
}

function renderSteps(attempt, viewed) {
  const labels = ['1 Contenido', '2 Examen', '3 Firma', '4 Registro'];
  const currentStep = attempt.done ? 4 : !viewed ? 0 : !attempt.passed ? 1 : 2;
  return `
    <div class="steps">
      ${labels.map((t, idx) => `
        <div class="st ${idx < currentStep ? 'dn' : idx === currentStep ? 'on' : ''}">${t}</div>
      `).join('')}
    </div>
  `;
}

export function renderWorkerRouter() {
  const user = store.currentUser;
  const page = store.currentPage;

  if (page === 'hist') {
    const records = store.db.rec.filter((r) => r.id === user.id);
    return `
      <h1>Mi historial</h1>
      <p class="sub">Registros FM-SGSST-07 generados y firmados.</p>
      <div class="card tw">
        <table>
          <tr><th>N°</th><th>Fecha</th><th>Tipo</th><th>Tema</th><th>Intento</th><th>Puntaje</th><th></th></tr>
          ${records.map((r) => `
            <tr>
              <td>${escapeHTML(r.no)}</td>
              <td>${escapeHTML(r.fecha)}</td>
              <td>${escapeHTML(r.tipo)}</td>
              <td>${escapeHTML(r.tema)}</td>
              <td>${r.intento}</td>
              <td>${r.puntaje}%</td>
              <td><button data-pdf="${escapeHTML(r.no)}">Descargar PDF</button></td>
            </tr>
          `).join('') || '<tr><td colspan="7">Aún sin registros.</td></tr>'}
        </table>
      </div>
    `;
  }

  if (page === 'perf') {
    return `
      <h1>Mi perfil</h1>
      <div class="card">
        <p>
          <b>${escapeHTML(user.name)}</b><br>
          DNI ${escapeHTML(user.id)} · ${escapeHTML(user.cargo || '')}<br>
          ${escapeHTML(user.company || '')}
        </p>
        <button data-action="open-chpw">Cambiar contraseña</button>
      </div>
    `;
  }

  if (!workerState.selectedCourseId) {
    return `
      <h1>Hola, ${escapeHTML(user.name.split(' ')[0])}</h1>
      <p class="sub">Elige una inducción o capacitación. Cada una tiene su examen (70% · máx. 3 intentos).</p>
      ${renderPasswordBanner()}
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
        ${COURSES_CATALOG.map((c) => {
          const att = store.getAttempt(user.id, c.id);
          const statusText = att.done
            ? '<b style="color:var(--ok)">✔ Finalizado</b>'
            : att.passed
            ? `Aprobado ${att.best}% · falta firmar`
            : att.locked
            ? 'Bloqueado (3/3)'
            : att.n
            ? `Intento ${att.n}/3`
            : 'Pendiente';

          return `
            <div class="card">
              <span class="b ${c.tipo === 'Inducción' ? 'amb' : 'ok'}">${escapeHTML(c.tipo)}</span>
              <h2 style="margin-top:8px">${escapeHTML(c.tema)}</h2>
              <p class="sub">${c.horas} h · ${statusText}</p>
              <button class="y" data-open-course="${c.id}">
                ${att.done ? 'Ver registro' : att.n || att.passed ? 'Continuar' : 'Iniciar'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  const course = getCourseById(workerState.selectedCourseId);
  const att = store.getAttempt(user.id, course.id);
  const viewed = Boolean(workerState.viewedMap[course.id]);

  let html = `
    <button data-action="back-catalog">← Volver al catálogo</button>
    <h1 style="margin-top:12px">${escapeHTML(course.tema)}</h1>
    <p class="sub">${escapeHTML(course.tipo)} · ${course.horas} h · Ley 29783</p>
    ${renderPasswordBanner()}
    ${renderSteps(att, viewed)}
    <div class="card">
      <h2>1 · Contenido</h2>
      <ul>${course.puntos.map((p) => `<li>${escapeHTML(p)}</li>`).join('')}</ul>
      ${viewed
        ? '<span class="b ok">Contenido completado</span>'
        : `<button id="btn-mark-viewed" class="y" disabled>Marcar como visto (<span id="countdown-sec">8</span> s)</button>`}
    </div>
    <div class="card">
      <h2>2 · Examen (aprobación 70% · máx. 3 intentos)</h2>
  `;

  if (!viewed) {
    html += '<p class="sub">Completa la lectura del contenido para habilitar el examen.</p>';
  } else if (att.passed) {
    html += `<span class="b ok">Aprobado con ${att.best}% (intento ${att.hist.length})</span>`;
  } else if (att.locked) {
    html += '<p><span class="b bad">Intentos agotados</span> Tu Responsable y SSOMA fueron notificados. Solo SSOMA puede reiniciar tus intentos.</p>';
  } else {
    html += `
      <p class="sub">Intento ${att.n + 1} de 3${att.n ? ` · último puntaje: ${att.hist[att.n - 1].score}%` : ''}</p>
      <form id="worker-exam-form">
        ${course.preguntas.map((q, idx) => `
          <div class="q">
            <p>${idx + 1}. ${escapeHTML(q[0])}</p>
            ${q[1].map((opt, j) => `
              <label><input type="radio" name="q${idx}" value="${j}"> ${escapeHTML(opt)}</label>
            `).join('')}
          </div>
        `).join('')}
        ${workerState.errorMsg ? `<p class="err">${escapeHTML(workerState.errorMsg)}</p>` : ''}
        <button type="submit" class="p">Enviar examen</button>
      </form>
    `;
  }
  html += '</div>';

  html += `<div class="card"><h2>3 · Firma y registro FM-SGSST-07 — ${att.done ? 'Finalizado' : 'Pendiente'}</h2>`;
  if (att.done) {
    const rec = store.db.rec.filter((x) => x.id === user.id && x.courseId === course.id).pop();
    html += `
      <span class="b ok">✔ Finalizado</span> ${rec ? `Registro N° ${escapeHTML(rec.no)} · ${escapeHTML(rec.fecha)}` : ''}
      <p>
        <button class="y" data-pdf="${rec ? escapeHTML(rec.no) : ''}">Descargar PDF</button>
        <button data-action="back-catalog">Volver al catálogo</button>
      </p>
    `;
  } else if (att.passed) {
    html += `
      <p class="sub">Firma con el dedo o el mouse. Al confirmar, se calcula la huella digital SHA-256 y se genera el PDF.</p>
      <canvas id="signature-canvas" width="520" height="170"></canvas>
      <button type="button" id="btn-clear-sig">Limpiar</button>
      <button type="button" class="y" id="btn-submit-record">Confirmar y enviar</button>
    `;
  } else {
    html += '<p class="sub">Disponible al aprobar el examen.</p>';
  }
  html += '</div>';

  return html;
}

export function bindWorkerEvents() {
  const user = store.currentUser;

  document.querySelector('[data-action="open-chpw"]')?.addEventListener('click', () => {
    openModal({
      title: 'Cambiar contraseña',
      description: 'Ingresa una nueva contraseña de al menos 6 caracteres.',
      fields: [{ name: 'password', label: 'Nueva contraseña', type: 'password', minLength: 6, required: true }],
      confirmText: 'Actualizar',
      onConfirm: ({ password }) => {
        user.pass = password;
        user.pwChanged = true;
        store.notify();
        showToast('Contraseña actualizada');
      }
    });
  });

  document.querySelector('[data-action="dismiss-banner"]')?.addEventListener('click', () => {
    workerState.bannerDismissed = true;
    store.notify(false);
  });

  document.querySelectorAll('[data-open-course]').forEach((btn) => {
    btn.addEventListener('click', () => {
      workerState.selectedCourseId = btn.dataset.openCourse;
      workerState.errorMsg = '';
      store.notify(false);
    });
  });

  document.querySelectorAll('[data-action="back-catalog"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      workerState.selectedCourseId = null;
      workerState.errorMsg = '';
      store.notify(false);
    });
  });

  document.querySelectorAll('[data-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = store.db.rec.find((r) => r.no === btn.dataset.pdf);
      downloadFM07PDF(rec);
    });
  });

  // Temporizador de lectura de contenido
  const markBtn = document.getElementById('btn-mark-viewed');
  if (markBtn && !workerState.timerActive) {
    workerState.timerActive = true;
    let seconds = 8;
    const interval = setInterval(() => {
      const span = document.getElementById('countdown-sec');
      if (!span || workerState.viewedMap[workerState.selectedCourseId]) {
        clearInterval(interval);
        workerState.timerActive = false;
        return;
      }
      seconds--;
      span.textContent = seconds;
      if (seconds <= 0) {
        markBtn.disabled = false;
        markBtn.textContent = 'Marcar como visto';
        clearInterval(interval);
        workerState.timerActive = false;
      }
    }, 1000);
  }

  markBtn?.addEventListener('click', () => {
    workerState.viewedMap[workerState.selectedCourseId] = true;
    store.notify(false);
  });

  // Calificación de examen
  const examForm = document.getElementById('worker-exam-form');
  examForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const course = getCourseById(workerState.selectedCourseId);
    let correct = 0;
    for (let i = 0; i < course.preguntas.length; i++) {
      const checked = examForm.querySelector(`input[name="q${i}"]:checked`);
      if (!checked) {
        workerState.errorMsg = 'Responde todas las preguntas antes de enviar.';
        store.notify(false);
        return;
      }
      if (Number(checked.value) === course.preguntas[i][2]) correct++;
    }

    const att = store.getAttempt(user.id, course.id);
    const score = Math.round((correct / course.preguntas.length) * 100);
    att.n++;
    att.hist.push({ n: att.n, score, date: new Date().toLocaleString('es-PE') });

    if (score >= 70) {
      att.passed = true;
      att.best = score;
      workerState.errorMsg = '';
      showToast(`¡Aprobado con ${score}%!`);
    } else if (att.n >= 3) {
      att.locked = true;
      workerState.errorMsg = '';
      showToast('Intentos agotados: se notificó a tu Responsable y a SSOMA');
    } else {
      workerState.errorMsg = `Puntaje ${score}%: no aprobado. Te quedan ${3 - att.n} intento(s).`;
    }
    store.notify();
  });

  // Canvas de firma
  const canvas = document.getElementById('signature-canvas');
  if (canvas) {
    workerState.sigPad = new SignaturePad(canvas);
    document.getElementById('btn-clear-sig')?.addEventListener('click', () => workerState.sigPad.clear());
    document.getElementById('btn-submit-record')?.addEventListener('click', async () => {
      const signature = workerState.sigPad.toDataURL();
      if (!signature) return showToast('Por favor, firma en el recuadro antes de continuar.');

      const course = getCourseById(workerState.selectedCourseId);
      const att = store.getAttempt(user.id, course.id);
      const no = String(store.db.seq++).padStart(4, '0');
      const ts = new Date().toISOString();
      const encoder = new TextEncoder();
      const sha256 = await computeSHA256(encoder.encode(`${no}|${user.id}|${course.id}|${att.best}|${ts}`));

      const record = {
        no,
        id: user.id,
        name: user.name,
        company: user.company || '',
        courseId: course.id,
        tipo: course.tipo,
        horas: course.horas,
        tema: course.tema,
        fecha: new Date().toLocaleDateString('es-PE'),
        intento: att.hist.length,
        puntaje: att.best,
        firma: signature,
        sha256,
        ts
      };

      store.db.rec.push(record);
      att.done = true;
      store.notify();
      downloadFM07PDF(record);
      showToast(`Registro N° ${record.no} generado y firmado`);
    });
  }
}
