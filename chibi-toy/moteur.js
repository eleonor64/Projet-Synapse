/* ════ Chibi-Toy : la scène d'une figurine, rendue par le moteur de la galerie ════ */
window.ChibiMoteur = (() => {
  const POSE_NEUTRE = () => ({});

  function mount(canvas, opts = {}) {
    let cfg = { ...opts.config }, fig = null;
    const vue = DS.vue(canvas, {
      grain: opts.grain || .62, fov: .4, trait: 1.1, nuit: false, fixe: opts.interactive === false, mou: 9,
      jour: { clair: [1.08, 1.04, .98], sombre: [.66, .58, .82] },
      etat: { yaw: opts.yaw || 0, pitch: opts.pitch || .1, cx: 0, cy: 1.34, cz: 0, rh: .9, rv: 1.48 },
      vie: opts.static ? null : () => true
    });
    if (!vue) return null;
    canvas.style.imageRendering = "pixelated";

    function monte() {
      fig = ChibiPieces.figurine(cfg);
      const P = fig.pose, souffle = t => opts.static ? 0 : Math.sin(t * 2.1) * .018;
      vue.charge([
        { m: fig.corps, pose: (e, t) => ({ rz: P.inclin ? P.inclin * .35 : 0, y: souffle(t) * .4 }), trait: 1.1 },
        { m: fig.tete, pose: (e, t) => ({ y: 1.66 + (P.haut || 0) + souffle(t - .25), rz: (P.tete || 0) + (opts.static ? 0 : Math.sin(t * .9) * .025) }), trait: 1.1 },
        { m: fig.ombre, voile: .22, pose: POSE_NEUTRE }
      ], true);
    }
    monte();
    canvas.addEventListener("wheel", e => {
      if (!opts.allowZoom) return;
      e.preventDefault();
      vue.va({ zoom: Math.max(.6, Math.min(1.5, vue.but.zoom * (e.deltaY > 0 ? 1.08 : .93))) });
    }, { passive: false });

    return {
      setConfig(c) { cfg = { ...cfg, ...c }; monte(); },
      setYaw(y) { vue.va({ yaw: y }); },
      setSpin(v) { vue.regle({ tourne: v ? .6 : 0 }); vue.demande(); },
      renderNow() { vue.rendu(); },
      destroy() { vue.fin(); }
    };
  }

  /* export Wavefront .OBJ, avec la couleur de chaque sommet */
  function versOBJ(mod, nom = "chibi") {
    const d = mod.d, l = [`# Synapse Chibi-Toy - ${nom}`, `o ${nom}`], f = v => v.toFixed(4);
    for (let i = 0; i < mod.n; i++) { const o = i * 16; l.push(`v ${f(d[o])} ${f(d[o + 1])} ${f(d[o + 2])} ${f(d[o + 9])} ${f(d[o + 10])} ${f(d[o + 11])}`); }
    for (let i = 0; i < mod.n; i++) { const o = i * 16; l.push(`vn ${f(d[o + 3])} ${f(d[o + 4])} ${f(d[o + 5])}`); }
    for (let i = 1; i <= mod.n; i += 3) l.push(`f ${i}//${i} ${i + 1}//${i + 1} ${i + 2}//${i + 2}`);
    return l.join("\n");
  }

  return { mount, versOBJ };
})();
