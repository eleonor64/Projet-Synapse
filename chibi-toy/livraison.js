/* ════ La livraison : le facteur arrive à vélo, prend un colis, le porte à la porte, le pose, et repart ════
   La même chorégraphie existe pour Godot (godot/livraison/livraison.gd), avec les mêmes temps et les mêmes places. */
window.ChibiLivraison = (() => {
  const { M } = ChibiMoteur, PI = Math.PI, DUREE = 14;
  const doux = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mele = (a, b, k) => a + (b - a) * k;

  /* à l'instant t : où sont le vélo, le facteur (x, z, cap), son geste, et le colis */
  function etat(t) {
    const velo = t < 3 ? -11 * (1 - doux(t, -1.2, 3)) : t > 11.6 ? 13 * doux(t, 11.6, DUREE + .6) : 0;
    const e = { velo, roule: velo / .68, geste: "pedale", tg: t, x: velo, z: 0, cap: PI / 2, colis: "velo" };
    if (t < 3) return e;
    if (t < 3.6) { const k = doux(t, 3, 3.6); return { ...e, geste: "repos", x: mele(0, -1.35, k), z: mele(0, 1.25, k), cap: mele(PI / 2, PI, k) }; }
    if (t < 4.2) return { ...e, geste: "porte", tg: 0, x: -1.35, z: 1.25, cap: PI, colis: "mains" };
    if (t < 6.4) { const k = doux(t, 4.2, 6.4); return { ...e, geste: "porte", x: mele(-1.35, .2, k), z: mele(1.25, -3.9, k), cap: PI - .29, colis: "mains" }; }
    if (t < 8.4) return { ...e, geste: "depose", tg: t - 6.4, x: .2, z: -3.9, cap: PI, colis: t < 7.4 ? "mains" : "porte" };
    if (t < 9) return { ...e, geste: "salut", tg: t - 8.4, x: .2, z: -3.9, cap: PI, colis: "porte" };
    if (t < 11) { const k = doux(t, 9, 11); return { ...e, geste: "marche", x: mele(.2, 0, k), z: mele(-3.9, 0, k), cap: 0, colis: "porte" }; }
    return { ...e, geste: "pedale", tg: t, x: velo, z: 0, colis: "porte" };
  }

  /* la figurine et tout le décor en un seul maillage : les os 10 et suivants portent le vélo, le colis et la porte */
  function figurine() {
    const cfg = ChibiRoles.config("facteur"), fig = ChibiAnim.figurine(cfg), F = fig.sculpture, jambe = Array.from(F.jambe);
    const ajoute = (id, os) => {
      const q = ChibiCafe.batir(id, { plat: true }), P = q.S, numeros = [];
      q.parties.forEach((_, k) => numeros.push(os + k));
      for (let i = 0; i < P.os.length; i++) {
        F.pos.push(P.pos[i * 3], P.pos[i * 3 + 1], P.pos[i * 3 + 2]); F.col.push(P.col[i * 3], P.col[i * 3 + 1], P.col[i * 3 + 2]); F.nor.push(P.nor[i * 3], P.nor[i * 3 + 1], P.nor[i * 3 + 2]);
        F.uv.push(-1, -1); F.os.push(numeros[P.os[i]]); jambe.push(0, 0);
      }
      return { q, os };
    };
    const velo = ajoute("sm_velo_postal_vide", 10), charge = ajoute("sm_colis", 16), autre = ajoute("sm_colis", 17), porte = ajoute("sm_porte_livraison", 20);
    F.jambe = new Float32Array(jambe);
    fig.anime = temps => {
      const t = temps % DUREE, e = etat(t), os = Array.from({ length: 24 }, () => M.s(0, 0, 0));
      const la = M.chaine(M.t(e.x, 0, e.z), M.ry(e.cap));
      fig.posee(e.tg, e.geste).forEach((m, k) => { os[k] = M.mul(la, m); });
      const auVelo = M.t(e.velo, 0, 0);
      velo.q.parties.forEach((p, k) => { const o = p.place ? p.place(0) : null; os[10 + k] = M.mul(auVelo, k ? M.mul(M.t(o.x, o.y, 0), M.rz(-e.roule)) : M.id()); });
      /* le second colis reste sur le porte-bagages */
      os[17] = M.chaine(auVelo, M.t(-1.35, 2.29, 0), M.s(.9, .9, .9));
      const seuil = M.t(.2, .02, -5.1);
      if (e.colis === "velo") os[16] = M.chaine(auVelo, M.t(-1.35, 2.86, 0), M.ry(.18), M.s(.7, .7, .7));
      else if (e.colis === "porte") os[16] = seuil;
      else {   /* dans les mains : il suit le buste, puis glisse jusqu'au seuil */
        const mains = M.chaine(os[6], M.t(0, 1.65, .95), M.s(.78, .78, .78)), k = doux(t, 6.9, 7.4);
        os[16] = k > 0 ? mains.map((v, i) => mele(v, seuil[i], k)) : mains;
      }
      porte.q.parties.forEach((p, k) => { os[20 + k] = M.t(0, 0, -6.0); });
      return { os, saut: 0, expr: t > 8.4 && t < 9 ? "clin" : (t + 1.3) % 3.6 < .13 ? "cligne" : "joyeux" };
    };
    return fig;
  }
  return { DUREE, etat, figurine };
})();
