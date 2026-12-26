// Cristal: aplica en cada ventana de Steam la apariencia y el color elegidos en el panel.
const COLORES = {
  azul: null,
  morado: ['#7d3bb0', '#9450c8'], rosa: ['#c42e63', '#d64a7b'], rojo: ['#c92f2a', '#d94a45'],
  naranja: ['#ad5400', '#c0640c'], verde: ['#247a3a', '#2f8f48'], grafito: ['#5f5f66', '#72727a'],
};
function aplicar() {
  let a = {};
  try { a = JSON.parse(localStorage.getItem('cristal') || '{}'); } catch { /* sin ajustes guardados */ }
  const s = document.documentElement.style;
  const pon = (k, v) => (v ? s.setProperty(k, v, 'important') : s.removeProperty(k));
  pon('color-scheme', { claro: 'only light', oscuro: 'only dark' }[a.modo]);
  const c = COLORES[a.color];
  pon('--cr-azul', c?.[0]); pon('--cr-azul-luz', c?.[1]); pon('--cr-azul-2', c?.[1]);
  pon('--cr-enlace', c && `light-dark(${c[0]},color-mix(in srgb,${c[1]} 50%,white))`);
}
aplicar();
addEventListener('storage', (e) => { if (e.key === 'cristal') aplicar(); });
addEventListener('cristal-ajustes', aplicar);
