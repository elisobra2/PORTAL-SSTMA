import { jsPDF } from 'jspdf';
import { COMPANY_NAME } from '../data/seed.js';
import { showToast } from '../components/Toast.js';

export async function computeSHA256(arrayBuffer) {
  if (!window.crypto?.subtle) return 'sha256-no-disponible';
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function downloadFM07PDF(record) {
  if (!record) return;
  try {
    const doc = new jsPDF();
    const box = (x, y, w, h) => doc.rect(x, y, w, h);

    doc.setFontSize(9);
    box(10, 10, 40, 12);
    doc.text('N° REGISTRO', 12, 15);
    doc.text(`FM-SGSST-07 · ${record.no}`, 12, 20);

    box(50, 10, 150, 12);
    doc.setFont(undefined, 'bold');
    doc.text('REGISTRO DE INDUCCIÓN, CAPACITACIÓN, ENTRENAMIENTO Y SIMULACRO DE EMERGENCIAS', 52, 17);
    doc.setFont(undefined, 'normal');

    box(10, 26, 190, 7);
    doc.text('DATOS DEL EMPLEADOR', 12, 31);
    box(10, 33, 190, 12);
    doc.text(`Razón social: ${COMPANY_NAME}   Actividad: Telecomunicaciones alámbricas`, 12, 38);
    doc.text('Domicilio: Av. Nicolás Arriola, La Victoria, Lima', 12, 43);

    const tipos = ['Inducción', 'Capacitación', 'Entrenamiento', 'Simulacro']
      .map((t) => `${record.tipo === t ? '[X]' : '[ ]'} ${t}`)
      .join('   ');
    box(10, 48, 190, 7);
    doc.text(`MARCAR (X):  ${tipos}`, 12, 53);

    box(10, 58, 190, 22);
    doc.text(`TEMA: ${record.tema}`, 12, 64);
    doc.text(`FECHA: ${record.fecha}`, 12, 70);
    doc.text(`CAPACITADOR: No aplica      N° HORAS: ${(record.horas || 1).toFixed(2)}`, 12, 76);

    box(10, 84, 190, 7);
    doc.text('APELLIDOS Y NOMBRES · DNI · EMPRESA · INTENTO · PUNTAJE · FIRMA', 12, 89);
    box(10, 91, 190, 28);
    doc.text(record.name, 12, 98);
    doc.text(`DNI ${record.id}`, 12, 104);
    doc.text(record.company, 12, 110);
    doc.text(`Intento ${record.intento} · Puntaje ${record.puntaje}%`, 90, 98);

    if (record.firma) {
      try {
        doc.addImage(record.firma, 'PNG', 150, 92, 45, 20);
      } catch (e) {
        console.warn('No se pudo incrustar imagen de firma:', e);
      }
    }

    box(10, 124, 190, 7);
    doc.text('RESPONSABLE DEL REGISTRO Y TRAZABILIDAD LEGAL', 12, 129);
    box(10, 131, 190, 22);
    doc.text(`Cargo: Analista de Seguridad y Salud en el Trabajo   Fecha: ${record.fecha}`, 12, 137);
    doc.text(`Generado por Portal SSTMA · ${record.ts}`, 12, 143);
    if (record.sha256) {
      doc.setFontSize(7.5);
      doc.text(`Huella SHA-256: ${record.sha256}`, 12, 149);
    }

    doc.save(`FM-SGSST-07_${record.no}.pdf`);
  } catch (err) {
    console.error(err);
    showToast('Error al generar el PDF.');
  }
}
