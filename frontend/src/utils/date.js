export const todayISO = () => new Date().toISOString().slice(0, 10);

export const formatDatePe = (isoDate) => {
  if (!isoDate) return '';
  return isoDate.split('-').reverse().join('/');
};

export const getDocEffectiveStatus = (doc) => {
  if (doc.estado === 'Aprobado' && doc.fin && doc.fin < todayISO()) {
    return 'Vencido';
  }
  return doc.estado;
};
