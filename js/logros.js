// Cazador de logros. Pregunta solo a Steam por tus propios logros. Solo mira: no desbloquea ni cambia nada.
export default function logros({ S, el, boton, ir, abs, apaisada, portada, jugado, idioma }) {
  const es = idioma === 'es'; const t = (a, b) => (es ? a : b);
  const num = (n) => n.toLocaleString(idioma, { maximumFractionDigits: n < 10 ? 1 : 0 });
  const memo = new Map(); // appid -> { t, l }
  const resumen = (id) => S.appAchievementProgressCache?.m_achievementProgress?.mapCache?.get(id);

  function candidatos() {
    const ocultos = new Set((S.collectionStore?.userCollections ?? []).find((c) => c.id === 'hidden')?.allApps?.map((a) => a.appid) ?? []);
    const l = S.appStore.allApps.filter((a) => {
      if (a.app_type !== 1 || !a.visible_in_game_list || ocultos.has(a.appid) || jugado(a) < 30) return false;
      const r = resumen(a.appid); return !r || r.total > 0;
    });
    const recientes = [...l].sort((a, b) => b.rt_last_time_played - a.rt_last_time_played).slice(0, 15);
    const cerca = l.filter((a) => { const r = resumen(a.appid); return r && r.unlocked < r.total; }).sort((a, b) => resumen(b.appid).percentage - resumen(a.appid).percentage).slice(0, 15);
    return [...new Set([...recientes, ...cerca])];
  }
  async function pedir(a) {
    const m = memo.get(a.appid); if (m && Date.now() - m.t < 5 * 60000) return m.l;
    const r = await Promise.race([S.SteamClient.Apps.GetMyAchievementsForApp(String(a.appid)), new Promise((_, no) => setTimeout(() => no(new Error('tarda demasiado')), 12000))]);
    if (r?.result !== 1) throw new Error(`resultado ${r?.result}`);
    const l = (r.data?.rgAchievements ?? []).map((x) => ({
      a, id: x.strID, nombre: x.strName, txt: x.strDescription, img: x.strImage, hecho: !!x.bAchieved, cuando: x.rtUnlocked || 0, secreto: !!x.bHidden && !x.bAchieved,
      gente: typeof x.flAchieved === 'number' ? x.flAchieved : null, va: x.flCurrentProgress || 0, meta: x.flMaxProgress || 0,
    }));
    memo.set(a.appid, { t: Date.now(), l }); return l;
  }
  // De cuatro en cuatro, para no saturar a Steam.
  async function todos(apps, sigue) {
    const cola = [...apps]; const sale = []; let mal = 0;
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (cola.length && sigue()) { const a = cola.shift(); try { sale.push({ a, l: await pedir(a) }); } catch (e) { mal++; console.warn('[Cristal] logros', a.appid, String(e)); } }
    }));
    return { juegos: sale.filter((j) => j.l.length), mal };
  }
  const parte = (x) => (x.meta > 1 && x.va > 0 ? Math.min(1, x.va / x.meta) : 0);
  const facil = (x) => Math.max(x.gente ?? 0, parte(x) * 95);

  function fila(x, cierra) {
    const b = boton('cr-logro', null, () => cierra(`steam://nav/games/details/${x.a.appid}`)); const im = el('img'); im.alt = ''; im.loading = 'lazy'; im.onerror = () => { im.style.visibility = 'hidden'; }; im.src = abs(x.img);
    const s = el('span'); s.append(el('b', '', x.secreto ? t('Logro secreto', 'Secret achievement') : x.nombre), el('small', '', x.secreto ? t('Steam lo oculta para no destriparte el juego', 'Steam hides it to avoid spoilers') : x.txt || ''), el('small', 'cr-logro-juego', x.a.display_name));
    const d = el('span', 'cr-logro-dato'); const p = parte(x);
    if (!x.hecho && p) { d.append(el('b', '', `${num(x.va)} / ${num(x.meta)}`)); const i = el('i'); i.style.setProperty('--cr-lleno', `${Math.round(p * 100)}%`); d.append(i); }
    if (x.gente != null) d.append(el('small', '', t(`Lo tiene el ${num(x.gente)} %`, `${num(x.gente)}% have it`)));
    if (x.hecho && x.cuando) d.append(el('small', '', new Date(x.cuando * 1000).toLocaleDateString(idioma, { day: 'numeric', month: 'short', year: 'numeric' })));
    b.append(im, s, d); return b;
  }
  function abrir() {
    document.querySelector('.cr-logros')?.remove();
    const d = el('dialog', 'cr-panel cr-logros'); d.setAttribute('aria-label', t('Cazador de logros', 'Achievement hunter'));
    const cierra = (u) => { d.close(); ir(u); };
    const tabs = el('div', 'cr-tabs'); const cuerpo = el('div', 'cr-logros-lista'); const nota = el('small');
    let vista = 'facil'; let solo = 0; let datos = null;
    const VISTAS = [['facil', t('Más a tiro', 'Within reach')], ['cien', t('Casi al 100 %', 'Nearly 100%')], ['raros', t('Tus más raros', 'Your rarest')]];
    const vacio = (txt) => cuerpo.replaceChildren(el('p', 'cr-hoy-nada', txt));
    const pinta = () => {
      for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.v === vista));
      if (!datos) { vacio(t('Mirando tus logros…', 'Checking your achievements…')); return; }
      const { juegos, mal } = datos; const faltan = (j) => j.l.filter((x) => !x.hecho);
      nota.textContent = t(`${juegos.length} juegos mirados: los últimos que has jugado y los que tienes más completos`, `${juegos.length} games checked: your latest and most complete ones`) + (mal ? t(`. ${mal} sin respuesta`, `. ${mal} did not answer`) : '');
      cuerpo.scrollTop = 0;
      if (!juegos.length) { vacio(mal ? t('Steam no ha contestado. Prueba otra vez en un rato.', 'Steam did not answer. Try again in a while.') : t('Aún no hay juegos con logros que hayas jugado media hora.', 'No games with achievements played for half an hour yet.')); return; }
      if (vista === 'cien' && !solo) {
        const l = juegos.filter((j) => faltan(j).length).sort((x, y) => (faltan(x).length / x.l.length) - (faltan(y).length / y.l.length)).slice(0, 20);
        if (!l.length) { vacio(t('Los tienes todos al 100 %.', 'All of them are at 100%.')); return; }
        cuerpo.replaceChildren(...l.map((j) => {
          const n = faltan(j).length; const pct = Math.floor(100 * (1 - n / j.l.length));
          const b = boton('cr-logro cr-logro-j', null, () => { solo = j.a.appid; pinta(); }); const im = el('img'); im.alt = ''; im.src = apaisada(j.a); im.onerror = () => { im.onerror = null; im.src = portada(j.a); };
          const s = el('span'); s.append(el('b', '', j.a.display_name), el('small', '', n === 1 ? t('Te falta 1 logro', '1 achievement left') : t(`Te faltan ${n} logros`, `${n} achievements left`)));
          const dt = el('span', 'cr-logro-dato'); const i = el('i'); i.style.setProperty('--cr-lleno', `${pct}%`); dt.append(el('b', '', `${pct} %`), i); b.append(im, s, dt); return b;
        })); return;
      }
      const j = solo && juegos.find((x) => x.a.appid === solo);
      const l = vista === 'raros' ? juegos.flatMap((x) => x.l).filter((x) => x.hecho && x.gente != null).sort((x, y) => x.gente - y.gente).slice(0, 25)
        : j ? faltan(j).sort((x, y) => facil(y) - facil(x)) : juegos.flatMap(faltan).sort((x, y) => facil(y) - facil(x)).slice(0, 25);
      if (!l.length) { vacio(vista === 'raros' ? t('Aún no tienes logros en estos juegos.', 'No achievements in these games yet.') : t('No te falta ninguno en estos juegos.', 'None missing in these games.')); return; }
      cuerpo.replaceChildren(...(j ? [boton('cr-suelto', t('Volver a los juegos', 'Back to games'), () => { solo = 0; pinta(); })] : []), ...l.map((x) => fila(x, cierra)));
    };
    for (const [v, txt] of VISTAS) { const b = boton('', txt, () => { vista = v; solo = 0; pinta(); }); b.dataset.v = v; tabs.append(b); }
    const pie = el('div', 'cr-hoy-pie'); pie.append(nota, boton('cr-boton cr-principal', t('Cerrar', 'Close'), () => d.close()));
    d.append(el('h2', '', t('Cazador de logros', 'Achievement hunter')), tabs, cuerpo, pie);
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal(); pinta();
    todos(candidatos(), () => d.isConnected).then((r) => { if (d.isConnected) { datos = r; pinta(); } }).catch((e) => { console.warn('[Cristal] logros', String(e?.stack ?? e)); vacio(t('No he podido leer tus logros.', 'Could not read your achievements.')); });
  }
  addEventListener('cristal-logros', abrir);
  return { abrir };
}
