// Cristal: ⌘K dentro de la Tienda y la Comunidad. La página avisa a la ventana de Steam con una marca momentánea
// en su propia dirección; el buscador se abre en la ventana, y la página no recibe nada de tu biblioteca.
if (location.hash === '#cristal-k') history.replaceState(history.state, '', location.pathname + location.search);
if (window === top) addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.repeat) return;
  e.preventDefault(); e.stopPropagation();
  const antes = location.href;
  history.replaceState(history.state, '', '#cristal-k');
  setTimeout(() => { if (location.hash === '#cristal-k') history.replaceState(history.state, '', antes); }, 400);
}, true);
if (window === top) console.log('[Cristal] teclas listas en la web');
if (window === top && location.hostname === 'store.steampowered.com' && /^\/app\/\d+/.test(location.pathname)) { import('./precio.js').catch((e) => console.warn('[Cristal] precio', String(e))); import('./mac.js').catch((e) => console.warn('[Cristal] ¿va en mi Mac?', String(e))); }
