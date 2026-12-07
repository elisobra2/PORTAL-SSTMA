import { STORAGE_KEY, createSeedData } from '../data/seed.js';

const API_URL = import.meta.env.VITE_API_URL || '';

export const storageService = {
  isApiMode() {
    return Boolean(API_URL);
  },

  loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.ev = parsed.ev || [];
        parsed.docs = parsed.docs || [];
        return parsed;
      }
    } catch (err) {
      console.warn('Error leyendo almacenamiento local:', err);
    }
    return createSeedData();
  },

  saveLocal(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Límite de almacenamiento local alcanzado:', err);
    }
  },

  /**
   * Método preparado para sincronizar con el Backend Node.js + SharePoint
   * cuando VITE_API_URL está configurado.
   */
  async apiRequest(endpoint, options = {}) {
    if (!API_URL) return null;
    const token = localStorage.getItem('sstma_jwt');
    const headers = {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    };

    const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error de comunicación con el servidor');
    return data;
  }
};
