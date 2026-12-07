export function escapeHTML(str) {
  return String(str ?? '').replace(/[&<>"]/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
  }[char]));
}

export const validators = {
  isDNI: (dni) => /^\d{8}$/.test(String(dni).trim()),
  isRUC: (ruc) => /^\d{11}$/.test(String(ruc).trim()),
  isEmail: (email) => /^\S+@\S+\.\S+$/.test(String(email).trim()),
  isGender: (g) => /^[MF]$/i.test(String(g).trim())
};
