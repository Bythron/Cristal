// Cristal: vista rápida. Con el ratón encima de un juego (o el juego elegido con el teclado), la barra espaciadora enseña su ficha en pequeño.
export default function vista({ S, el, boton, ir, abs, portada, apaisada, jugado, idioma, fibra, ajustes, duracion, fondo }) {
  const es = idioma === 'es'; const t = (a, b) => (es ? a : b);
  const num = (n) => n.toLocaleString(idioma); let encima = null; let raton = false;
  // Sube desde el elemento hasta dar con el juego. No busca dentro de la ficha abierta: allí todo es del mismo juego.
  function juegoDe(n) {
    if (!n || n === document.body || n.closest?.('.e7kJUePEtDg-,dialog')) return null;
    const mio = n.closest?.('[data-cr-app]'); if (mio) return S.appStore?.GetAppOverviewByAppID?.(Number(mio.dataset.crApp)) ?? null;
    for (let f = fibra(n), i = 0; f && i < 14; f = f.return, i++) {
      const p = f.memoizedProps; if (!p || typeof p !== 'object') continue;
      for (const k of ['app', 'overview', 'item', 'appOverview']) { const a = p[k]; if (a?.appid && a.display_name) return a; }
    }
    return null;
  }
  const peso = (b) => { const g = Number(b) / 1e9; return g >= 1 ? `${g.toLocaleString(idioma, { maximumFractionDigits: 1 })} GB` : `${Math.max(1, Math.round(g * 1000))} MB`; };
  function datos(a, d, horas) {
    const r = []; const min = jugado(a);
    r.push([t('Has jugado', 'You have played'), min ? (min < 60 ? `${num(min)} min` : `${num(Math.round(min / 60))} h`) : t('Nada todavía', 'Not yet')]);
    if (a.rt_last_time_played) r.push([t('Última vez', 'Last time'), new Date(a.rt_last_time_played * 1000).toLocaleDateString(idioma, { day: 'numeric', month: 'short', year: 'numeric' })]);
    const l = d?.achievements; if (l?.nTotal > 0) r.push([t('Logros', 'Achievements'), t(`${num(l.nAchieved)} de ${num(l.nTotal)}`, `${num(l.nAchieved)} of ${num(l.nTotal)}`)]);
    if (d?.lDiskUsageBytes > 0) r.push([t('Ocupa', 'Size'), peso(d.lDiskUsageBytes)]); else if (d?.lDiskSpaceRequiredBytes > 0) r.push([t('Ocupará', 'Will take'), peso(d.lDiskSpaceRequiredBytes)]);
    if (a.review_percentage) r.push([t('Gusta a', 'Liked by'), `${a.review_percentage} %`]);
    if (horas) r.push([t('La historia dura', 'Main story'), `${num(horas)} h`]);
    return r;
  }
  function abrir(a) {
    document.querySelector('.cr-vista')?.remove();
    const d = el('dialog', 'cr-panel cr-vista'); d.setAttribute('aria-label', t(`Vista rápida de ${a.display_name}`, `Quick look at ${a.display_name}`)); d.tabIndex = -1;
    const cab = el('div', 'cr-vista-arte'); const im = el('img'); im.alt = ''; im.src = apaisada(a); im.onerror = () => { im.onerror = null; im.src = portada(a); }; cab.append(im);
    const texto = el('p', 'cr-vista-texto'); const dl = el('dl'); const cierra = (u) => { d.close(); ir(u); };
    let horas = 0; let ultimo = null; const pinta = (det) => { ultimo = det; dl.replaceChildren(...datos(a, det, horas).map(([k, v]) => { const g = el('div'); g.append(el('dt', '', k), el('dd', '', v)); return g; })); };
    const pie = el('div', 'cr-hoy-pie'); const guardar = boton('cr-boton', t('Usar de fondo', 'Use as background'), () => { if (hero) { fondo(hero, a); guardar.textContent = t('Fondo puesto', 'Background set'); guardar.disabled = true; } }); let hero = ''; guardar.disabled = true;
    pie.append(el('small', '', t('Espacio o Esc para cerrar', 'Space or Esc to close')), guardar,
      boton('cr-boton', t('Ver ficha', 'View game'), () => cierra(`steam://nav/games/details/${a.appid}`)),
      boton('cr-boton cr-principal', a.installed ? t('Jugar', 'Play') : t('Instalar', 'Install'), () => cierra(a.installed ? `steam://rungameid/${a.gameid || a.appid}` : `steam://install/${a.appid}`)));
    pinta(null); d.append(cab, el('h2', '', a.display_name), texto, dl, pie);
    let vueltas = 0;
    const completa = (det) => {
      if (!d.isConnected) return;
      try {
        pinta(det); const h = abs(S.appDetailsStore?.GetHeroImage?.(a)?.strHeroURL); if (h && !hero) { hero = h; guardar.disabled = false; const g = new Image(); g.onload = () => { im.src = h; cab.classList.add('cr-hero'); }; g.src = h; }
        const s = S.appDetailsStore?.GetDescriptions?.(a.appid)?.strSnippet; if (s) texto.textContent = new DOMParser().parseFromString(s, 'text/html').body.textContent.trim();
        else if (++vueltas < 6) setTimeout(() => completa(S.appDetailsStore?.GetAppDetails?.(a.appid) ?? det), 500);
      } catch (e) { console.warn('[Cristal] vista rápida', String(e)); }
    };
    Promise.resolve(S.appDetailsStore?.RequestAppDetails?.(a.appid)).then((x) => completa(x || S.appDetailsStore?.GetAppDetails?.(a.appid) || null)).catch((e) => console.warn('[Cristal] vista rápida', String(e)));
    if (ajustes().duracion && a.app_type === 1) duracion(a.appid).then((h) => { if (h && d.isConnected) { horas = h; pinta(ultimo); } }).catch(() => {});
    d.addEventListener('keydown', (e) => { if (e.key === ' ' && e.target === d) { e.preventDefault(); d.close(); } e.stopPropagation(); });
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal(); d.focus();
  }
  addEventListener('pointermove', (e) => { encima = e.target; raton = true; }, { passive: true, capture: true });
  addEventListener('keydown', (e) => {
    if (e.key !== ' ') { if (/^(Arrow|Tab)/.test(e.key)) raton = false; return; }
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat || e.isComposing || document.querySelector('dialog[open]')) return;
    const n = document.activeElement;
    if (n?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(n?.tagName ?? '')) return;
    if (!raton && /^(BUTTON|A)$/.test(n?.tagName ?? '')) return;
    const a = juegoDe(raton && encima?.isConnected ? encima : n);
    if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation(); abrir(a);
  }, true);
  return { abrir, juegoDe };
}
