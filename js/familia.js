// Biblioteca familiar: a qué juegos de tu familia de Steam puedes jugar sin comprarlos. Todo sale de tu Steam; no pide nada fuera.
export default function familia({ S, el, boton, ir, portada, jugado, idioma }) {
  const es = idioma === 'es'; const t = (a, b) => (es ? a : b); let filtro = 'nuevos';
  const prestados = () => (S.appStore?.allApps ?? []).filter((a) => a.app_type === 1 && a.owner_account_id && a.visible_in_game_list && a.display_name);
  const dueno = (n) => { try { const f = S.friendStore?.GetFriendState?.(n); return f?.display_name || f?.persona?.m_strPlayerName || ''; } catch { return ''; } };
  function abrir() {
    document.querySelector('.cr-familia')?.remove();
    const d = el('dialog', 'cr-panel cr-hoy cr-logros cr-familia'); d.setAttribute('aria-label', t('Juegos de tu familia', 'Family games'));
    const lista = el('div', 'cr-logros-lista'); const tabs = el('div', 'cr-tabs'); const nota = el('small'); const cierra = (u) => { d.close(); ir(u); };
    const todos = prestados().sort((a, b) => (b.review_percentage || 0) - (a.review_percentage || 0) || a.display_name.localeCompare(b.display_name));
    const FILTROS = { nuevos: [t('Sin probar', 'Not tried'), (a) => !jugado(a)], empezados: [t('Ya empezados', 'Started'), (a) => jugado(a) > 0], todos: [t('Todos', 'All'), () => true] };
    const pinta = () => {
      for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.v === filtro));
      const l = todos.filter(FILTROS[filtro][1]); lista.replaceChildren(); lista.scrollTop = 0;
      if (!l.length) lista.append(el('p', 'cr-hoy-nada', t('Aquí no hay ninguno.', 'Nothing here.')));
      for (const a of l.slice(0, 200)) {
        const b = boton('cr-logro cr-logro-j', null, () => cierra(`steam://nav/games/details/${a.appid}`));
        const im = el('img'); im.alt = ''; im.loading = 'lazy'; im.src = portada(a); im.onerror = () => { im.style.visibility = 'hidden'; };
        const q = dueno(a.owner_account_id); const x = el('span'); x.append(el('b', '', a.display_name), el('small', '', q ? t(`Lo tiene ${q}`, `Owned by ${q}`) : t('Lo tiene alguien de tu familia', 'Owned by someone in your family')));
        b.append(im, x, el('span', 'cr-logro-dato', a.review_percentage ? t(`Gusta al ${a.review_percentage} %`, `${a.review_percentage}% like it`) : '')); lista.append(b);
      }
      nota.textContent = l.length > 200 ? t(`Los 200 mejor valorados de ${l.length}`, `Top rated 200 of ${l.length}`) : l.length ? t(`${l.length} juegos, los mejor valorados primero`, `${l.length} games, best rated first`) : '';
    };
    const pie = el('div', 'cr-hoy-pie'); pie.append(nota);
    d.append(el('h2', '', t('Juegos de tu familia', 'Family games')));
    if (todos.length) { for (const [k, [n]] of Object.entries(FILTROS)) { const b = boton('', n, () => { filtro = k; pinta(); }); b.dataset.v = k; tabs.append(b); } d.append(tabs, lista); pinta(); }
    else {
      d.append(el('p', '', t('Ahora no te llega ningún juego de otra persona. Con Steam Families, hasta seis personas de la misma casa comparten sus juegos gratis. Cada una guarda sus propias partidas.', 'No one is sharing games with you right now. With Steam Families, up to six people in the same household share their games for free. Everyone keeps their own saves.')),
        el('p', '', t('Antes de unirte, piénsalo bien: para cambiar de familia tiene que pasar un año desde que entraste.', 'Think before you join: to change families, a year must have passed since you joined.')));
      pie.append(boton('cr-boton', t('Ver Steam Families', 'See Steam Families'), () => cierra('steam://openurl/https://store.steampowered.com/account/familymanagement')));
    }
    pie.append(boton('cr-boton cr-principal', t('Cerrar', 'Close'), () => d.close())); d.append(pie);
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal();
  }
  addEventListener('cristal-familia', abrir);
  return { abrir };
}
