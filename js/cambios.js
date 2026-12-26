// Detector de cambios y máquina del tiempo. Envía números de juego a api.steamcmd.net (datos públicos de Steam), nunca tu cuenta.
// Apunta las versiones que ve en este equipo. No descarga nada: prepara la orden y la pegas tú en la consola de Steam.
export default function cambios({ S, el, boton, ir, portada, idioma, juegoAbierto }) {
  const es = idioma === 'es'; const t = (a, b) => (es ? a : b);
  const K = 'cristal-cambios'; const CADA = 6 * 3600e3; const CUANTOS = 20;
  const lee = () => { let d; try { d = JSON.parse(localStorage.getItem(K)); } catch { /* vacío */ } return { t: 0, visto: 0, j: {}, l: [], ...(d && typeof d === 'object' ? d : {}) }; };
  const graba = (d) => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) { console.warn('[Cristal] cambios', String(e)); } };
  const cuando = (s) => new Date(s * 1000).toLocaleDateString(idioma, { day: 'numeric', month: 'long', year: 'numeric' });
  const peso = (b) => (b >= 1e9 ? `${(b / 1e9).toLocaleString(idioma, { maximumFractionDigits: 1 })} GB` : `${Math.max(1, Math.round(b / 1e6))} MB`);
  const app = (id) => S.appStore?.GetAppOverviewByAppID?.(Number(id));
  const vigilados = () => (S.appStore?.allApps ?? []).filter((a) => a.app_type === 1 && a.appid < 2 ** 31 && a.visible_in_game_list && (a.installed || a.rt_last_time_played))
    .sort((a, b) => Number(!!b.installed) - Number(!!a.installed) || (b.rt_last_time_played || 0) - (a.rt_last_time_played || 0)).slice(0, CUANTOS);

  async function mira(id) {
    const r = await fetch(`https://api.steamcmd.net/v1/info/${id}`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`respondió ${r.status}`);
    const dep = (await r.json())?.data?.[id]?.depots; if (!dep?.branches?.public) throw new Error('sin versiones');
    const ramas = Object.fromEntries(Object.entries(dep.branches).map(([n, b]) => [n, { b: String(b.buildid ?? ''), t: Number(b.timeupdated) || 0, c: b.pwdrequired === '1' ? 1 : 0 }]));
    const piezas = Object.entries(dep).flatMap(([n, x]) => { const m = x?.manifests?.public; return /^\d+$/.test(n) && /^\d+$/.test(m?.gid) && !x.depotfromapp ? [{ d: n, g: m.gid, p: Number(m.size) || 0, so: x.config?.oslist ?? '', le: x.config?.language ?? '', ex: x.dlcappid ? 1 : 0 }] : []; });
    return { ramas, piezas };
  }
  function compara(d, id, n) {
    const v = d.j[id]; const ahora = Math.floor(Date.now() / 1000); const pub = n.ramas.public; const nota = (que, x) => d.l.unshift({ id: Number(id), que, x, t: ahora });
    if (v) {
      if (v.ramas.public?.b !== pub.b) nota('version', pub.b);
      for (const [r, x] of Object.entries(n.ramas)) if (r !== 'public') { if (!v.ramas[r]) nota('nueva', r); else if (v.ramas[r].b !== x.b) nota('prueba', r); }
    }
    const h = v?.h ?? []; if (h[0]?.b !== pub.b) h.unshift({ b: pub.b, t: pub.t, z: n.piezas });
    d.j[id] = { ramas: n.ramas, h: h.slice(0, 12), t: Date.now() }; d.l = d.l.slice(0, 80);
  }
  let encamino = null;
  function repasa(forzar) {
    if (!forzar && Date.now() - lee().t < CADA) return Promise.resolve(0);
    return encamino ??= (async () => {
      const cola = vigilados().map((a) => String(a.appid)); const total = cola.length; let mal = 0; const res = [];
      await Promise.all([0, 1, 2].map(async () => { for (let id; (id = cola.shift());) { try { res.push([id, await mira(id)]); } catch (e) { mal++; if (mal === 1) console.warn('[Cristal] cambios', id, String(e)); } } }));
      if (total && mal === total) throw new Error('nadie contesta');
      const d = lee(); for (const [id, n] of res) compara(d, id, n);
      if (total) d.t = Date.now(); graba(d); console.log('[Cristal] cambios', res.length, 'de', total); return mal;
    })().finally(() => { encamino = null; pintaNumero(); });
  }
  const sinVer = () => { const d = lee(); return d.l.filter((x) => x.t > d.visto).length; };
  function pintaNumero() {
    const n = sinVer();
    for (const b of document.querySelectorAll('.cr-cambios-b')) { let i = b.querySelector('i'); if (!n) { i?.remove(); continue; } if (!i) { i = el('i'); b.append(i); } if (i.textContent !== String(n)) i.textContent = n; }
  }
  function ventana(clase, titulo) {
    document.querySelector(`.${clase}`)?.remove(); const d = el('dialog', `cr-panel cr-hoy cr-logros ${clase}`); d.setAttribute('aria-label', titulo);
    d.append(el('h2', '', titulo)); d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); return d;
  }

  function abrir() {
    const d = ventana('cr-cambios', t('Cambios en tus juegos', 'Changes in your games')); const lista = el('div', 'cr-logros-lista'); const nota = el('small');
    const DICE = { version: () => t('Ha salido una versión nueva', 'A new version is out'), nueva: (r) => t(`Tiene una versión de prueba nueva: ${r}`, `Has a new beta version: ${r}`), prueba: (r) => t(`Ha cambiado la versión de prueba ${r}`, `Beta version ${r} was updated`) };
    let visto = lee().visto;
    const pinta = () => {
      const x = lee(); lista.replaceChildren(); const l = x.l.filter((c) => DICE[c.que]);
      if (!l.length) lista.append(el('p', 'cr-hoy-nada', x.t ? t('Todavía no ha cambiado nada. Ya he apuntado cómo están tus juegos y avisaré aquí cuando cambien.', 'Nothing has changed yet. Your games are noted down, and changes will show up here.') : t('Mirando tus juegos…', 'Checking your games…')));
      for (const c of l) {
        const a = app(c.id); const b = boton(`cr-logro cr-logro-j${c.t > visto ? ' cr-nuevo' : ''}`, null, () => { d.close(); maquina(c.id); });
        const im = el('img'); im.alt = ''; im.loading = 'lazy'; if (a) im.src = portada(a); const s = el('span'); s.append(el('b', '', a?.display_name ?? String(c.id)), el('small', '', DICE[c.que](c.x)));
        b.append(im, s, el('span', 'cr-logro-dato', new Date(c.t * 1000).toLocaleDateString(idioma, { day: 'numeric', month: 'short' }))); lista.append(b);
      }
      nota.textContent = x.t ? t(`Vigilo ${Object.keys(x.j).length} juegos. Mirado a las `, `Watching ${Object.keys(x.j).length} games. Checked at `) + new Date(x.t).toLocaleTimeString(idioma, { hour: '2-digit', minute: '2-digit' }) : '';
      if (x.t) { x.visto = Math.floor(Date.now() / 1000); graba(x); } pintaNumero();
    };
    const otra = boton('cr-boton', t('Mirar ahora', 'Check now'), () => ve(true));
    const ve = (f) => { otra.disabled = true; repasa(f).then(() => { if (d.isConnected) pinta(); }).catch(() => { if (d.isConnected) nota.textContent = t('No ha contestado. Prueba en un rato.', 'No answer. Try again in a while.'); }).finally(() => { otra.disabled = false; }); };
    const pie = el('div', 'cr-hoy-pie'); pie.append(nota, otra, boton('cr-boton cr-principal', t('Cerrar', 'Close'), () => d.close())); d.append(lista, pie); d.showModal(); pinta(); ve(false);
  }

  const SO = (p) => (!p.so ? t('Todos los sistemas', 'All systems') : p.so.split(',').map((x) => ({ windows: 'Windows', macos: 'Mac', linux: 'Linux' }[x] ?? x)).join(', '));
  function maquina(cual) {
    const a = cual ? app(cual) : juegoAbierto(); const d = ventana('cr-maquina', a ? t(`Versiones de ${a.display_name}`, `Versions of ${a.display_name}`) : t('Máquina del tiempo', 'Time machine'));
    const cuerpo = el('div', 'cr-maquina-lista'); const nota = el('small'); nota.setAttribute('role', 'status'); const pie = el('div', 'cr-hoy-pie'); d.append(cuerpo, pie);
    pie.append(nota, boton('cr-boton cr-principal', t('Cerrar', 'Close'), () => d.close()));
    const mal = !a || a.appid >= 2 ** 31 ? t('Abre primero la ficha de un juego de Steam.', 'Open a Steam game page first.') : a.owner_account_id ? t('Este juego es de otra persona. Solo funciona con los que has comprado tú.', 'This game belongs to someone else. It only works with games you own.') : '';
    if (mal) { cuerpo.append(el('p', 'cr-hoy-nada', mal)); d.showModal(); return; }
    const id = String(a.appid);
    const orden = async (z, g) => {
      const o = `download_depot ${id} ${z} ${g}`; let ok = false;
      try { await navigator.clipboard.writeText(o); ok = true; } catch { const x = el('textarea'); x.value = o; d.append(x); x.select(); ok = document.execCommand('copy'); x.remove(); }
      if (!ok) { nota.textContent = o; return; }
      nota.textContent = t('Orden copiada. Pégala en la consola y pulsa Intro.', 'Command copied. Paste it in the console and press Return.'); setTimeout(() => ir('steam://open/console'), 1200);
    };
    const pinta = () => {
      cuerpo.replaceChildren(el('p', '', t('Baja una versión antigua a una carpeta aparte. No cambia el juego que tienes instalado. Mira antes si te cabe en el disco.', 'Downloads an old version to a separate folder. It does not change your installed game. Check your free space first.')));
      const h = lee().j[id]?.h ?? []; const piezas = h[0]?.z ?? [];
      h.forEach((v, i) => {
        const s = el('section'); s.append(el('h3', '', `${v.t ? cuando(v.t) : t('Sin fecha', 'No date')}${i ? '' : t(' (la de ahora)', ' (current)')}`));
        for (const p of v.z) { const f = el('div', 'cr-pieza'); const x = el('span'); x.append(el('b', '', SO(p) + (p.le ? `, ${p.le}` : '') + (p.ex ? t(', contenido extra', ', extra content') : '')), el('small', '', `${peso(p.p)}, ${t('pieza', 'depot')} ${p.d}`)); f.append(x, boton('cr-suelto', t('Copiar orden', 'Copy command'), () => orden(p.d, p.g))); s.append(f); }
        if (!v.z.length) s.append(el('p', '', t('Steam no enseña los archivos de este juego.', 'Steam does not show the files of this game.'))); cuerpo.append(s);
      });
      if (!piezas.length) return;
      const s = el('section'); s.append(el('h3', '', t('Una más antigua', 'An older one')), el('p', '', t('Elige la pieza, busca la fecha en SteamDB y pega aquí su número (Manifest ID). SteamDB puede pedirte entrar con tu cuenta.', 'Pick the depot, find the date on SteamDB and paste its number (Manifest ID) here. SteamDB may ask you to sign in.')));
      const f = el('div', 'cr-pieza cr-pieza-mas'); const sel = el('select'); sel.setAttribute('aria-label', t('Pieza', 'Depot')); for (const p of piezas) { const o = el('option', '', `${SO(p)}${p.le ? `, ${p.le}` : ''} (${p.d})`); o.value = p.d; sel.append(o); }
      const num = el('input'); num.type = 'text'; num.inputMode = 'numeric'; num.placeholder = 'Manifest ID'; num.setAttribute('aria-label', 'Manifest ID');
      const va = boton('cr-suelto', t('Copiar orden', 'Copy command'), () => orden(sel.value, num.value.trim())); va.disabled = true; num.addEventListener('input', () => { va.disabled = !/^\d{10,20}$/.test(num.value.trim()); });
      f.append(sel, boton('cr-suelto', t('Buscar en SteamDB', 'Find on SteamDB'), () => ir(`steam://openurl_external/https://steamdb.info/depot/${sel.value}/manifests/`)), num, va); s.append(f); cuerpo.append(s);
    };
    cuerpo.append(el('p', 'cr-hoy-nada', t('Buscando versiones…', 'Looking for versions…'))); d.showModal();
    mira(id).then((n) => { const x = lee(); compara(x, id, n); graba(x); if (d.isConnected) pinta(); pintaNumero(); }).catch(() => {
      if (!d.isConnected) return; if (lee().j[id]) pinta(); else cuerpo.replaceChildren(el('p', 'cr-hoy-nada', t('No ha contestado. Prueba en un rato.', 'No answer. Try again in a while.'))); });
  }
  addEventListener('cristal-cambios', abrir); addEventListener('cristal-maquina', () => maquina());
  const callado = () => repasa(false).catch((e) => console.warn('[Cristal] cambios', String(e)));
  setTimeout(callado, 15000); setInterval(callado, 3600e3);
  return { abrir, maquina, pintaNumero };
}
