// Cristal: aplica en cada ventana de Steam la apariencia, el color y el contraste elegidos en el panel.
const COLORES = {
  azul: null,
  morado: ['#7d3bb0', '#9450c8'], rosa: ['#c42e63', '#c93f70'], rojo: ['#c92f2a', '#cf3d38'],
  naranja: ['#ad5400', '#b35a08'], verde: ['#247a3a', '#2a8542'], grafito: ['#5f5f66', '#72727a'],
};
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const masContraste = matchMedia('(prefers-contrast: more)');
// Big Picture va siempre en oscuro: solo recibe el color.
const enTele = () => !!document.querySelector('.kBIL-0iNhLM-');
function aplicar() {
  const a = leer('cristal') ?? {};
  const s = document.documentElement.style;
  const pon = (k, v) => (v ? s.setProperty(k, v, 'important') : s.removeProperty(k));
  const tele = enTele();
  pon('color-scheme', tele ? '' : { claro: 'only light', oscuro: 'only dark' }[a.modo]);
  const contraste = tele ? '' : ['alto', 'negro'].includes(a.contraste) ? a.contraste : masContraste.matches ? 'alto' : '';
  if (contraste) document.documentElement.dataset.crContraste = contraste; else delete document.documentElement.dataset.crContraste;
  const suyo = a.color === 'juego' ? leer('cristal-color-juego') : null;
  const c = Array.isArray(suyo) && suyo.every((x) => /^#[0-9a-f]{6}$/.test(x)) ? suyo : COLORES[a.color];
  pon('--cr-azul', c?.[0]); pon('--cr-azul-luz', c?.[1]); pon('--cr-azul-2', c?.[1]);
  pon('--cr-enlace', c && `light-dark(${c[0]},color-mix(in srgb,${c[1]} ${contraste === 'alto' ? 30 : 50}%,white))`);
}
aplicar();
addEventListener('storage', (e) => { if (e.key === 'cristal' || e.key === 'cristal-color-juego') aplicar(); });
addEventListener('cristal-ajustes', aplicar);
masContraste.addEventListener('change', aplicar);
