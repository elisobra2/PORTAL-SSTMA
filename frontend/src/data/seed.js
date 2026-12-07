export const COMPANY_NAME = 'América Telecom S.A.C.';
export const STORAGE_KEY = 'sstma_v4_modular';

export function createSeedData() {
  const G = 'Grupo Instalaciones S.A.';
  const F = 'Fibra Andina Contratistas E.I.R.L.';
  const T = 'Telecomunicaciones del Sur S.A.C.';

  return {
    seq: 1,
    att: {},
    rec: [],
    ev: [],
    docs: [],
    co: [
      { name: G, ruc: '20456123458', resp: '40000001', hist: [] },
      { name: F, ruc: '20512123453', resp: '40000002', hist: [] },
      { name: T, ruc: '20489123451', resp: '40000003', hist: [] }
    ],
    users: [
      { id: 'admin', name: 'Equipo SSOMA', pass: 'admin', role: 'admin' },
      { id: '40000001', name: 'Marco Torres Villar', pass: '40000001', role: 'resp', dual: true, company: G, cargo: 'Prevencionista' },
      { id: '40000002', name: 'Pedro Salazar Quiroz', pass: '40000002', role: 'resp', company: F, cargo: 'Prevencionista' },
      { id: '40000003', name: 'Rosa Mendoza Ríos', pass: '40000003', role: 'resp', company: T, cargo: 'Supervisor' },
      { id: '47000001', name: 'Jesús Ramírez Peña', pass: '47000001', role: 'worker', company: G, cargo: 'Técnico instalador', by: 'Marco Torres Villar' }
    ]
  };
}
