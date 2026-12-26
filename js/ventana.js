// Cristal: agarres para estirar la ventana desde el borde derecho, el de abajo y la esquina.
// En la Tienda, la página encajada se estrecha 8 píxeles (vidrio.css) para no tapar el de la derecha.
const V = window.SteamClient?.Window;
document.querySelectorAll('.cr-agarre').forEach((n) => n.remove());
if (V?.ResizeTo && navigator.platform.startsWith('Mac')) {
  for (const lado of ['dcha', 'abajo', 'esquina']) {
    const g = document.createElement('div'); g.className = `cr-agarre cr-${lado}`; g.setAttribute('aria-hidden', 'true');
    g.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault(); e.stopPropagation();
      try { g.setPointerCapture(e.pointerId); } catch { /* sin captura también funciona dentro de la ventana */ }
      // El tamaño se aplica al soltar: si la ventana cambia durante el arrastre, macOS puede cortarlo.
      const x = e.screenX, y = e.screenY, w = innerWidth, h = innerHeight; let nw = w; let nh = h; let hecho = false;
      const nota = document.createElement('div'); nota.className = 'cr-medida'; nota.textContent = `${w} × ${h}`; document.body.append(nota);
      const mueve = (m) => {
        if (m.isTrusted && m.buttons === 0) { fin({ type: 'sin botón' }); return; }
        nw = lado === 'abajo' ? w : Math.max(1010, Math.round(w + m.screenX - x));
        nh = lado === 'dcha' ? h : Math.max(600, Math.round(h + m.screenY - y));
        nota.textContent = `${nw} × ${nh}`;
      };
      const fin = (f) => {
        if (hecho) return; hecho = true;
        removeEventListener('pointermove', mueve, true); removeEventListener('pointerup', fin, true); g.removeEventListener('lostpointercapture', fin);
        nota.remove(); if (nw !== w || nh !== h) V.ResizeTo(nw, nh, false);
        console.log('[Cristal] ventana', lado, `${w}x${h} a ${nw}x${nh}`, f?.type ?? '');
      };
      addEventListener('pointermove', mueve, true); addEventListener('pointerup', fin, true); g.addEventListener('lostpointercapture', fin);
    });
    document.body.append(g);
  }
  // La página de la Tienda deja libre el borde solo si conserva su altura.
  const raiz = document.documentElement; raiz.classList.add('cr-borde'); let dicho = '';
  setInterval(() => {
    const n = document.querySelector('.AG1LMhd36Ls->.oQXl-179fS8-'), b = n?.getBoundingClientRect();
    if (!b || !b.width) return;
    if (b.height < 200 && raiz.classList.contains('cr-borde')) { raiz.classList.remove('cr-borde'); console.warn('[Cristal] borde de la Tienda quitado, altura', b.height); return; }
    const t = `${Math.round(b.width)}x${Math.round(b.height)}`; if (!dicho) { dicho = t; console.log('[Cristal] Tienda', t); }
  }, 1000);
}
