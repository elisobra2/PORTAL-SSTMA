import { storageService } from '../services/storageService.js';
import { createSeedData } from '../data/seed.js';

class AppStore {
  constructor() {
    this.db = storageService.loadLocal();
    this.currentUser = null;
    this.activeRole = null;
    this.currentPage = '';
    this.theme = localStorage.getItem('sstma_theme') || 'light';
    this.listeners = [];
  }

  subscribe(fn) {
    this.listeners.push(fn);
  }

  notify(persist = true) {
    if (persist) {
      storageService.saveLocal(this.db);
    }
    this.listeners.forEach((fn) => fn(this));
  }

  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', this.theme);
    localStorage.setItem('sstma_theme', this.theme);
    this.notify(false);
  }

  login(dni, password) {
    const cleanDni = dni.trim();
    const user = this.db.users.find((u) => u.id === cleanDni && u.pass === password);
    if (!user) throw new Error('Usuario o contraseña incorrectos.');
    if (user.inactive) throw new Error('Cuenta desactivada. Contacta a SSOMA.');

    this.currentUser = user;
    this.activeRole = user.role;
    this.currentPage = user.role === 'admin' ? 'res' : user.role === 'resp' ? 'cuad' : 'cap';
    this.notify(false);
  }

  logout() {
    this.currentUser = null;
    this.activeRole = null;
    this.currentPage = '';
    this.notify(false);
  }

  switchDualRole() {
    if (!this.currentUser?.dual) return;
    this.activeRole = this.activeRole === 'resp' ? 'worker' : 'resp';
    this.currentPage = this.activeRole === 'resp' ? 'cuad' : 'cap';
    this.notify(false);
  }

  navigate(page) {
    this.currentPage = page;
    this.notify(false);
  }

  resetDemoDatabase() {
    this.db = createSeedData();
    storageService.saveLocal(this.db);
    this.logout();
  }

  getAttempt(userId, courseId) {
    const key = `${userId}|${courseId}`;
    if (!this.db.att[key]) {
      this.db.att[key] = {
        n: 0,
        passed: false,
        locked: false,
        done: false,
        best: 0,
        hist: [],
        resets: []
      };
    }
    return this.db.att[key];
  }
}

export const store = new AppStore();
