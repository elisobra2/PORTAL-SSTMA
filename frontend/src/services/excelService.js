import * as XLSX from 'xlsx';
import { COURSES_CATALOG } from '../data/catalog.js';
import { todayISO, formatDatePe, getDocEffectiveStatus } from '../utils/date.js';
import { validators } from '../utils/sanitize.js';
import { showToast } from '../components/Toast.js';

export function downloadWorkerTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([
    [
      'DNI (Obligatorio)',
      'NOMBRES (Obligatorio)',
      'APELLIDO PATERNO (Obligatorio)',
      'APELLIDO MATERNO (Obligatorio)',
      'GENERO (Obligatorio) (M/F)',
      'CELULAR PERSONAL (Obligatorio)',
      'CORREO PERSONAL (Obligatorio)',
      'PUESTO TRABAJO (Obligatorio)'
    ],
    ['10123400', 'AXEL DAVID', 'LOBATO', 'APAZA', 'M', '942950626', 'correo@ejemplo.com', 'DESARROLLO DE SOFTWARE']
  ]);
  ws['!cols'] = Array(8).fill({ wch: 28 });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Personal tercero');
  XLSX.writeFile(wb, 'PLANTILLA_PERSONAL_TERCERO.xlsx');
}

export async function parseWorkersExcel(file, existingUsers) {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' })
    .filter((r) => r.some((cell) => String(cell).trim()));

  const seen = {};
  return rows
    .filter((r, i) => !(i === 0 && !/^\s*\d+\s*$/.test(String(r[0]))))
    .map((r) => {
      const cols = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => String(r[k] ?? '').trim());
      let dni = cols[0];
      if (/^\d{6,7}$/.test(dni)) dni = dni.padStart(8, '0');

      const errors = [];
      if (!validators.isDNI(dni)) errors.push('DNI inválido');
      else if (existingUsers.some((u) => u.id === dni)) errors.push('DNI ya registrado');
      else if (seen[dni]) errors.push('DNI repetido en el archivo');
      seen[dni] = true;

      if (!cols[1]) errors.push('Falta nombres');
      if (!cols[2]) errors.push('Falta apellido paterno');
      if (!cols[3]) errors.push('Falta apellido materno');
      const gen = cols[4].toUpperCase();
      if (!validators.isGender(gen)) errors.push('Género debe ser M o F');
      if (!cols[5]) errors.push('Falta celular');
      if (!validators.isEmail(cols[6])) errors.push('Correo inválido');
      if (!cols[7]) errors.push('Falta puesto');

      return {
        dni,
        nombres: cols[1],
        paterno: cols[2],
        materno: cols[3],
        genero: gen,
        celular: cols[5],
        correo: cols[6],
        puesto: cols[7],
        error: errors.join(', ')
      };
    });
}

export function exportAdminExcel(store, scope) {
  const db = store.db;
  const getAtt = (uid, cid) => store.getAttempt(uid, cid);

  const datasets = {
    emp: () =>
      db.co.map((c) => {
        const resp = db.users.find((u) => u.id === c.resp);
        const workers = db.users.filter((u) => u.role === 'worker' && !u.inactive && u.company === c.name);
        const total = workers.length * COURSES_CATALOG.length;
        const passed = workers.reduce(
          (sum, u) => sum + COURSES_CATALOG.filter((course) => getAtt(u.id, course.id).passed).length,
          0
        );
        return {
          Empresa: c.name,
          RUC: c.ruc,
          Responsable: resp ? resp.name : '',
          'DNI responsable': resp ? resp.id : '',
          Cargo: resp ? resp.cargo || '' : '',
          Estado: c.baja ? 'De baja' : 'Activa',
          'Motivo de baja': c.baja ? c.baja.motivo : '',
          Trabajadores: workers.length,
          'Cumplimiento %': total ? Math.round((passed / total) * 100) : 0
        };
      }),
    cam: () => {
      const out = [];
      db.co.forEach((c) =>
        c.hist.forEach((h) =>
          out.push({
            Empresa: c.name,
            Fecha: h.fecha,
            'Responsable anterior': h.de,
            'Responsable nuevo': h.a,
            Motivo: h.motivo,
            'Registrado por': h.by
          })
        )
      );
      return out;
    },
    usr: () =>
      db.users
        .filter((u) => u.role !== 'admin')
        .map((u) => ({
          DNI: u.id,
          Nombre: u.name,
          Rol: u.role === 'resp' ? 'Responsable' : 'Trabajador',
          Empresa: u.company || '',
          Cargo: u.cargo || '',
          Estado: u.inactive ? 'Inactivo' : 'Activo',
          'Motivo de baja': (u.baja && u.baja.motivo) || '',
          'Contraseña cambiada': u.pwChanged ? 'Sí' : 'No',
          'Alta por': u.by || '',
          Aprobadas: `${COURSES_CATALOG.filter((c) => getAtt(u.id, c.id).passed).length}/${COURSES_CATALOG.length}`
        })),
    int: () => {
      const out = [];
      db.users.forEach((u) =>
        COURSES_CATALOG.forEach((c) =>
          getAtt(u.id, c.id).hist.forEach((h) =>
            out.push({
              DNI: u.id,
              Trabajador: u.name,
              Empresa: u.company || '',
              Tipo: c.tipo,
              Curso: c.tema,
              Intento: h.n,
              Fecha: h.date,
              'Puntaje %': h.score,
              Resultado: h.score >= 70 ? 'Aprobado' : 'Desaprobado'
            })
          )
        )
      );
      return out;
    },
    blq: () => {
      const out = [];
      db.users.forEach((u) =>
        COURSES_CATALOG.forEach((c) => {
          const a = getAtt(u.id, c.id);
          if (a.locked) {
            out.push({
              DNI: u.id,
              Trabajador: u.name,
              Empresa: u.company || '',
              Curso: c.tema,
              Puntajes: a.hist.map((h) => `${h.score}%`).join(' · ')
            });
          }
        })
      );
      return out;
    },
    rst: () => {
      const out = [];
      db.users.forEach((u) =>
        COURSES_CATALOG.forEach((c) =>
          getAtt(u.id, c.id).resets.forEach((r) =>
            out.push({
              DNI: u.id,
              Trabajador: u.name,
              Curso: c.tema,
              Fecha: r.date,
              Motivo: r.motivo,
              'Reseteado por': r.by
            })
          )
        )
      );
      return out;
    },
    reg: () =>
      db.rec.map((r) => ({
        'N° registro': r.no,
        Fecha: r.fecha,
        DNI: r.id,
        Trabajador: r.name,
        Empresa: r.company,
        Tipo: r.tipo || '',
        Tema: r.tema,
        Horas: r.horas || 1,
        Intento: r.intento,
        'Puntaje %': r.puntaje,
        'SHA-256': r.sha256 || ''
      })),
    evr: () =>
      db.ev.map((e) => ({
        Fecha: e.date,
        DNI: e.id,
        Responsable: e.name,
        Empresa: e.company,
        Tema: e.tn,
        'Puntaje %': e.score,
        Resultado: e.score >= 70 ? 'Aprobado' : 'No aprobado'
      })),
    doc: () =>
      db.docs.map((d) => ({
        Empresa: d.co,
        'Tipo de documento': d.tipo,
        Archivo: d.file,
        'F. carga': formatDatePe(d.fcarga),
        'Inicio vigencia': formatDatePe(d.ini),
        'Fin vigencia': formatDatePe(d.fin),
        Estado: getDocEffectiveStatus(d),
        Observación: d.obs || '',
        'Subido por': d.by,
        'Revisado por': d.rev || ''
      }))
  };

  const sheetsConfig = {
    res: [['Usuarios', 'usr'], ['Intentos de examen', 'int']],
    blq: [['Bloqueados', 'blq'], ['Reseteos', 'rst']],
    emp: [['Empresas', 'emp'], ['Cambios de responsable', 'cam']],
    reg: [['Registros FM-SGSST-07', 'reg']],
    evr: [['Evaluaciones responsables', 'evr']],
    doc: [['Requisitos básicos 2026', 'doc']],
    all: [
      ['Empresas', 'emp'],
      ['Usuarios', 'usr'],
      ['Intentos de examen', 'int'],
      ['Bloqueados', 'blq'],
      ['Reseteos', 'rst'],
      ['Registros FM-SGSST-07', 'reg'],
      ['Cambios de responsable', 'cam'],
      ['Evaluaciones responsables', 'evr'],
      ['Requisitos básicos 2026', 'doc']
    ]
  };

  const wb = XLSX.utils.book_new();
  (sheetsConfig[scope] || sheetsConfig.all).forEach(([sheetName, key]) => {
    const rows = datasets[key]();
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Info: 'Sin datos' }]);
    ws['!cols'] = Object.keys(rows[0] || { Info: 1 }).map((h) => ({ wch: Math.max(14, h.length + 4) }));
    XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  });

  XLSX.writeFile(wb, `SSTMA_${scope === 'all' ? 'base_de_datos' : scope}_${todayISO()}.xlsx`);
  showToast('Excel exportado correctamente');
}
