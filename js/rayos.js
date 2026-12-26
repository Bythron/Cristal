// Rayos X: lo que Steam sabe de un juego y no enseña junto. Solo lee. La única consulta fuera es a Augmented Steam, con el número del juego: cuánta gente juega.
export default function rayos({ S, el, boton, ir, jugado, idioma, juegoAbierto }) {
  const es = idioma === 'es'; const t = (a, b) => (es ? a : b);
  const num = (n) => Number(n).toLocaleString(idioma); const fecha = (s) => new Date(s * 1000).toLocaleDateString(idioma, { day: 'numeric', month: 'long', year: 'numeric' });
  const peso = (b) => { const g = Number(b) / 1e9; return g >= 1 ? `${g.toLocaleString(idioma, { maximumFractionDigits: 1 })} GB` : `${Math.max(1, Math.round(g * 1000))} MB`; };
  const espera = (p, ms) => Promise.race([Promise.resolve(p), new Promise((_, no) => setTimeout(() => no(new Error('tarda demasiado')), ms))]);
  async function gente(id) {
    const r = await fetch(`https://api.augmentedsteam.com/app/${id}/v2`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error(`respondió ${r.status}`);
    const p = (await r.json())?.players; if (typeof p?.recent !== 'number') throw new Error('sin dato'); return p;
  }
  function filas(a, d) {
    const f = []; const pon = (g, n, v) => { if (v !== '' && v != null) f.push([g, n, v]); };
    const [tu, juego, dentro] = [t('Tú y este juego', 'You and this game'), t('El juego', 'The game'), t('Por dentro', 'Under the hood')];
    const min = jugado(a);
    pon(tu, t('En tu cuenta desde', 'On your account since'), a.rt_purchased_time ? fecha(a.rt_purchased_time) : '');
    pon(tu, t('Has jugado', 'You have played'), min ? (min < 60 ? `${num(min)} min` : `${num(Math.round(min / 6) / 10)} h`) : t('Nada todavía', 'Not yet'));
    pon(tu, t('Última vez', 'Last time'), a.rt_last_time_played ? fecha(a.rt_last_time_played) : '');
    let am = []; try { am = (S.friendStore?.allFriends ?? []).filter((x) => S.friendStore.GetOwnedGames?.(x.accountid)?.has?.(a.appid)).map((x) => x.display_name || x.persona?.m_strPlayerName); } catch { /* sin amigos */ }
    pon(tu, t('Amigos que lo tienen', 'Friends who own it'), am.length ? (am.length > 4 ? `${am.slice(0, 4).join(', ')} +${am.length - 4}` : am.join(', ')) : '');
    pon(juego, t('Gusta a', 'Liked by'), a.review_percentage ? `${a.review_percentage} %` : '');
    pon(juego, t('Nota de la prensa', 'Press score'), a.metacritic_score ? `${a.metacritic_score} / 100` : '');
    const sale = a.rt_original_release_date || a.rt_steam_release_date; pon(juego, t('Salió el', 'Released'), sale ? fecha(sale) : '');
    if (!d) return f;
    const dlc = d.vecDLC ?? []; const mios = dlc.filter((x) => x.rtPurchaseDate > 0).length;
    pon(juego, t('Contenido extra', 'Extra content'), dlc.length ? t(`Tienes ${mios} de ${dlc.length}`, `You own ${mios} of ${dlc.length}`) : '');
    pon(juego, t('Idiomas', 'Languages'), d.vecLanguages?.length ? num(d.vecLanguages.length) : '');
    pon(dentro, t('Ocupa', 'Size'), d.lDiskUsageBytes > 0 ? peso(d.lDiskUsageBytes) : d.lDiskSpaceRequiredBytes > 0 ? t(`${peso(d.lDiskSpaceRequiredBytes)} si lo instalas`, `${peso(d.lDiskSpaceRequiredBytes)} if installed`) : '');
    pon(dentro, t('Actualizado el', 'Updated'), d.rtLastUpdated > 0 ? fecha(d.rtLastUpdated) : '');
    pon(dentro, t('Partidas en la nube', 'Cloud saves'), d.bCloudAvailable == null ? '' : d.bCloudAvailable ? t('Sí', 'Yes') : t('No, solo en el disco', 'No, only on disk'));
    const b = (d.vecBetas ?? []).map((x) => x.strName).filter(Boolean); pon(dentro, t('Versiones de prueba', 'Beta versions'), b.length ? (b.length > 4 ? `${b.slice(0, 4).join(', ')} +${b.length - 4}` : b.join(', ')) : '');
    pon(dentro, t('Orden de arranque', 'Launch options'), d.strLaunchOptions || '');
    pon(dentro, t('Número de versión', 'Build number'), d.nBuildID > 0 ? String(d.nBuildID) : '');
    return f;
  }
  function abrir() {
    document.querySelector('.cr-rayos')?.remove();
    const a = juegoAbierto(); const d = el('dialog', 'cr-panel cr-hoy cr-rayos'); d.setAttribute('aria-label', t('Rayos X', 'X-ray'));
    const cuerpo = el('div', 'cr-rayos-lista'); const pie = el('div', 'cr-hoy-pie'); const cierra = (u) => { d.close(); ir(u); };
    d.append(el('h2', '', a ? a.display_name : t('Rayos X', 'X-ray')), cuerpo, pie);
    const deSteam = a && a.appid < 2 ** 31;
    const pinta = (det, n) => {
      cuerpo.replaceChildren();
      if (deSteam) { const g = el('p', 'cr-rayos-gente'); g.append(el('b', '', n == null ? '…' : n === '' ? '?' : num(n.recent)), el('small', '', n === '' ? t('No hay datos de cuánta gente juega ahora', 'No data on how many people are playing') : t('personas jugando ahora', 'people playing now') + (n?.peak_today > 0 ? t(`. Hoy, hasta ${num(n.peak_today)}`, `. Today, up to ${num(n.peak_today)}`) : '') + (n?.peak_all > 0 ? t(`. Récord, ${num(n.peak_all)}`, `. Record, ${num(n.peak_all)}`) : ''))); cuerpo.append(g); }
      const grupos = new Map(); for (const [g, k, v] of filas(a, det)) { if (!grupos.has(g)) grupos.set(g, el('dl')); grupos.get(g).append(el('dt', '', k), el('dd', '', v)); }
      for (const [g, dl] of grupos) { const s = el('section'); s.append(el('h3', '', g), dl); cuerpo.append(s); }
    };
    if (!a) cuerpo.append(el('p', 'cr-hoy-nada', t('Abre primero la ficha de un juego.', 'Open a game page first.')));
    else {
      let det = null; let n = null; pinta(det, n);
      const botones = () => {
        pie.replaceChildren(el('small', '', deSteam ? t(`Número en Steam: ${a.appid}`, `Steam number: ${a.appid}`) : ''));
        if (det?.strInstallFolder) pie.append(boton('cr-boton', t('Abrir carpeta', 'Open folder'), () => S.SteamClient.System.OpenLocalDirectoryInSystemExplorer(det.strInstallFolder)));
        if (deSteam && det?.bCloudAvailable) pie.append(boton('cr-boton', t('Descargar partidas', 'Download saves'), () => cierra(`steam://openurl/https://store.steampowered.com/account/remotestorageapp?appid=${a.appid}`)));
        if (deSteam && !a.owner_account_id) pie.append(boton('cr-boton', t('Versiones', 'Versions'), () => { d.close(); dispatchEvent(new Event('cristal-maquina')); }));
        if (deSteam) pie.append(boton('cr-boton', 'SteamDB', () => cierra(`steam://openurl_external/https://steamdb.info/app/${a.appid}/`)));
        pie.append(boton('cr-boton cr-principal', t('Cerrar', 'Close'), () => d.close()));
      };
      botones();
      espera(S.appDetailsStore?.RequestAppDetails?.(a.appid), 10000).then((x) => { det = x || S.appDetailsStore?.GetAppDetails?.(a.appid) || null; if (d.isConnected) { pinta(det, n); botones(); } }).catch((e) => console.warn('[Cristal] rayos X', String(e)));
      if (deSteam) gente(a.appid).then((x) => { n = x; }, (e) => { n = ''; console.warn('[Cristal] jugadores', String(e)); }).then(() => { if (d.isConnected) pinta(det, n); });
    }
    if (!pie.childElementCount) pie.append(boton('cr-boton cr-principal', t('Cerrar', 'Close'), () => d.close()));
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal();
  }
  addEventListener('cristal-rayos', abrir);
  return { abrir };
}
