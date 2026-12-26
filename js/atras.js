// Cristal: ⌥← va atrás y ⌥→ adelante. Sirve para los botones laterales de ratones que en Mac envían un gesto que Steam no entiende.
// En la ventana de Steam pulsa sus propias flechas; en la Tienda y la Comunidad usa el historial de la página.
const escribiendo = (n) => (n?.isContentEditable ? n.textContent : /^(INPUT|TEXTAREA)$/.test(n?.tagName ?? '') ? n.value : '') !== '' || n?.tagName === 'SELECT';
addEventListener('keydown', (e) => {
  if (!e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.repeat || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  if (escribiendo(e.composedPath()[0])) return;
  const atras = e.key === 'ArrowLeft';
  console.log('[Cristal] tecla', atras ? 'atrás' : 'adelante');
  if (/^https:\/\/(store\.steampowered|steamcommunity)\.com\//.test(location.href)) {
    if (atras) history.back(); else history.forward();
  } else {
    const flecha = document.querySelectorAll('.TeJUR2Ktcfk->svg.qMSrq2IijdQ-')[atras ? 0 : 1];
    if (!flecha) return;
    flecha.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
  }
  e.preventDefault();
  e.stopPropagation();
}, true);
