// Cristal: el menú (MainMenu) y el panel rápido (QuickAccess) de Big Picture son ventanas internas
// que Millennium no ve. Se localizan desde la ventana principal y se les pone la misma hoja de estilo.
const HOJAS = { 'cristal-paleta': 'paleta', 'cristal-bp': 'bigpicture' };
const fibra = (n) => { const k = Object.keys(n).find((x) => x.startsWith('__reactFiber$')); return k ? n[k] : null; };
function vista(hueco) {
  // Steam dibuja el hueco y, a su lado, el contenido con la ventana interna en «ownerWindow»
  for (let f = fibra(hueco), i = 0; f && i < 6; f = f.return, i++) {
    for (let h = f.sibling, j = 0; h && j < 4; h = h.sibling, j++) {
      const v = h.memoizedProps?.ownerWindow;
      if (v && v !== window && /^(MainMenu|QuickAccess)/.test(v.document?.title ?? '')) return v;
    }
  }
  return null;
}
function repasar() {
  for (const hueco of document.querySelectorAll('.mV0XPo884B8-,.vAH3wKorak0-')) {
    try {
      const d = vista(hueco)?.document;
      if (!d?.head) continue;
      // el color elegido lo pone ajustes.js en la ventana principal; se copia aquí
      for (const k of ['--cr-azul', '--cr-azul-luz', '--cr-azul-2', '--cr-enlace']) {
        const v = document.documentElement.style.getPropertyValue(k);
        if (d.documentElement.style.getPropertyValue(k) !== v) d.documentElement.style.setProperty(k, v, 'important');
      }
      if (d.getElementById('cristal-bp')) continue;
      for (const [id, n] of Object.entries(HOJAS)) {
        const l = d.createElement('link');
        l.id = id; l.rel = 'stylesheet'; l.href = new URL('../css/' + n + '.css', import.meta.url).href;
        d.head.append(l);
      }
      console.log('[Cristal] Big Picture: estilo en', d.title);
    } catch (e) { console.warn('[Cristal] Big Picture', String(e)); }
  }
}
repasar();
setInterval(() => { if (!document.hidden) repasar(); }, 1000);
console.log('[Cristal] Big Picture listo');
// página del juego y pestañas de abajo al estilo PS5
for (const n of ['ps5-juego', 'ps5-pestanas']) {
  if (document.getElementById('cristal-' + n)) continue;
  const l = document.createElement('link');
  l.id = 'cristal-' + n; l.rel = 'stylesheet'; l.href = new URL('../css/' + n + '.css', import.meta.url).href;
  l.onload = () => console.log('[Cristal] estilo', n, 'listo');
  l.onerror = () => console.warn('[Cristal] estilo', n, 'no carga');
  document.head.append(l);
}
import('./ps5.js').catch((e) => console.warn('[Cristal] inicio PS5', String(e)));
