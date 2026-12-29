// Cristal: el fondo de la ventana, el color sacado del juego y el modo concentración. Nada sale de este equipo.
const CIELO = {
  amanecer: 'radial-gradient(90% 70% at 15% 100%,#ffb27a,transparent 70%),radial-gradient(80% 80% at 90% 0,#9cc3f5,transparent 70%),linear-gradient(#6c86c9,#e8a08c)',
  dia: 'radial-gradient(90% 80% at 85% 0,#bfe3ff,transparent 65%),radial-gradient(80% 70% at 0 100%,#7fd0c8,transparent 70%),linear-gradient(#3f8fe0,#8cc4f0)',
  atardecer: 'radial-gradient(90% 70% at 80% 100%,#ff9d5c,transparent 70%),radial-gradient(80% 80% at 10% 10%,#7a5fc0,transparent 70%),linear-gradient(#5a4a9c,#e0708a)',
  noche: 'radial-gradient(70% 70% at 85% 0,#5a6fc4,transparent 70%),radial-gradient(80% 70% at 0 100%,#3b2f7a,transparent 70%),linear-gradient(#141b3c,#2a2450)',
};
export const momento = (h) => (h < 6 || h >= 21 ? 'noche' : h < 9 ? 'amanecer' : h < 18 ? 'dia' : 'atardecer');

const luz = ([r, g, b]) => { const f = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
export const contraBlanco = (c) => 1.05 / (luz(c) + 0.05);
function deHsl(h, s, l) { const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; }
const hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
// Devuelve dos tonos del color que más manda en la imagen, siempre legibles con texto blanco encima (4,5 o más).
export function tonos(px) {
  const cubo = Array.from({ length: 24 }, () => ({ p: 0, x: 0, y: 0, s: 0 })); let total = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 200) continue;
    const [r, g, b] = [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255]; const M = Math.max(r, g, b); const m = Math.min(r, g, b); const c = M - m; total++;
    if (c < 0.12 || M < 0.15) continue;
    const h = 60 * (M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4);
    const q = cubo[Math.floor(h / 15) % 24]; q.p += c; q.x += c * Math.cos(h * Math.PI / 180); q.y += c * Math.sin(h * Math.PI / 180); q.s += c * (c / M);
  }
  const mejor = cubo.reduce((a, b) => (b.p > a.p ? b : a));
  const gris = !total || mejor.p / total < 0.015;
  const h = (Math.atan2(mejor.y, mejor.x) * 180 / Math.PI + 360) % 360; const s = gris ? 0.04 : Math.min(0.78, Math.max(0.45, mejor.s / mejor.p));
  const hasta = (min) => { for (let l = 0.7; l > 0.1; l -= 0.01) { const c = deHsl(h, s, l); if (contraBlanco(c) >= min) return hex(c); } return '#333333'; };
  return [hasta(5.6), hasta(4.6)];
}

export default function ambiente({ S, ajustes, leer, guardar, abs }) {
  const raiz = document.documentElement; let arte = ''; let tintado = ''; let puesto = null;
  const guardado = () => leer('cristal-fondo', null);
  function pinta() {
    const f = ajustes().fondo; const g = guardado();
    const v = f === 'liso' ? 'none' : f === 'dia' ? CIELO[momento(new Date().getHours())] : f === 'guardado' && g?.url ? `url(${JSON.stringify(g.url)})` : arte ? `url(${JSON.stringify(arte)})` : 'none';
    if (v !== puesto) { puesto = v; raiz.style.setProperty('--cr-arte', v); }
  }
  async function tinta() {
    if (ajustes().color !== 'juego' || !arte || tintado === arte) return;
    const u = tintado = arte;
    try {
      const im = new Image(); im.crossOrigin = 'anonymous'; im.src = u; await im.decode();
      if (u !== arte) return;
      const c = document.createElement('canvas'); c.width = 48; c.height = 27;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 48, 27);
      const t = tonos(x.getImageData(0, 0, 48, 27).data);
      if (JSON.stringify(leer('cristal-color-juego', null)) !== JSON.stringify(t)) { guardar('cristal-color-juego', t); dispatchEvent(new Event('cristal-ajustes')); }
    } catch (e) { console.warn('[Cristal] color del juego', String(e)); }
  }
  function pon(u) { if (u) arte = u; pinta(); tinta(); }
  function guarda(u, nombre, appid) { guardar('cristal-fondo', { url: u, nombre, appid }); pinta(); }
  // Steam cambia a veces la dirección de sus dibujos: se vuelve a pedir la del juego guardado.
  async function refresca() {
    const g = guardado(); const a = g?.appid && S.appStore?.GetAppOverviewByAppID?.(g.appid); if (!a) return;
    await S.appDetailsStore?.RequestAppDetails?.(a.appid);
    const u = abs(S.appDetailsStore?.GetHeroImage?.(a)?.strHeroURL); if (u && u !== g.url) guarda(u, g.nombre, g.appid);
  }
  function repasa() { raiz.classList.toggle('cr-calma', !!ajustes().calma); pon(''); }
  setInterval(() => { if (!document.hidden && ajustes().fondo === 'dia') pinta(); }, 5 * 60000);
  refresca().catch((e) => console.warn('[Cristal] fondo guardado', String(e)));
  repasa();
  return { pon, guarda, guardado, repasa, arte: () => arte };
}
