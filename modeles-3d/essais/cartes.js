// SEULS=id,id… pour ne photographier que ces pièces (les reprises)
// node cartes.js <dossier monté> <port qui le sert> <sortie> <rayons> <préfixe> [depuis] [première planche] : photographie chaque pièce, en planches de 16 cartes
const { chromium } = require("playwright"), fs = require("fs"), [, , ou, port, sortie, rayons, pre, depuis = 0, plus = 0] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] }), p = await (await b.newContext({ viewport: { width: 390, height: 700 }, serviceWorkers: "block" })).newPage();
  p.on("pageerror", e => console.log("ERR", e.message));
  const t = fs.readFileSync(ou + "/index.html", "utf8").replace("return { monte, vignette, vignettes,", "return { VUES, monte, vignette, vignettes,"); await p.route("**/index.html", r => r.fulfill({ contentType: "text/html", body: t }));
  await p.goto(`http://localhost:${port}/index.html`, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(1200);
  const data = [];
  for (const c of rayons.split(",")) {
    const r = await p.evaluate(async ([c, depuis, seuls]) => {
      const N = (ESSAIS[c] || []).map(([i, n]) => [i, n, 1]), A = GARDE_ROBE[c] ? GARDE_ROBE[c][1].filter(x => x[0] !== "rien").map(x => [x[0], x[1], 0]) : [], L = seuls ? seuls.map(i => N.concat(A).find(x => x[0] === i)).filter(Boolean) : depuis ? N.slice(depuis) : N.concat(A), W = 440, H = 560, out = [], Y = EncreTete.Y, V = Perso.VUES;
      const BASE = { poil: 2, peau: 1, tissu: 8, iris: 0, regard: "doux", habit: "petitpull", corps: "court" }, tissus = [8, 2, 4, 0, 3, 18, 15, 12], vide = [];
      const vue = (type, u, yaw, l, cadre) => { V[type].yaw = yaw; if (cadre) V[type].c = cadre; return Perso.vignette(type, "x", u, l, true); };
      for (let q = 0; q < L.length; q += 16) {
        const l = L.slice(q, q + 16), cv = document.createElement("canvas"); cv.width = W * 4; cv.height = H * Math.ceil(l.length / 4); const x = cv.getContext("2d");
        l.forEach(([id], i) => {
          const X = i % 4 * W, Z = (i >> 2) * H, u = { ...BASE, [c]: id }; x.fillStyle = "#F0EEE9"; x.fillRect(X, Z, W, H); x.save(); x.beginPath(); x.rect(X, Z, W, H); x.clip();
          const met = (k, a, b, w, h) => { if (!k) return vide.push(id); const f = w / h, sw = Math.min(k.width, k.height * f), sh = sw / f; x.drawImage(k, (k.width - sw) / 2, 0, sw, sh, X + a, Z + b, w, h); };
          if (c === "habit" || c === "dos") { if (c === "habit") { u.tissu = tissus[(q + i) % 8]; u.corps = "basse"; } else { u.tissu = 2; } if (c === "dos") { met(vue("tenue", u, 2.9, 1000), 0, 0, 440, 400); met(vue("tenue", u, .3, 600), 140, 396, 160, 160); } else { met(vue("tenue", u, .24, 1000), 0, 20, 270, 520); met(vue("tenue", u, 2.7, 800), 262, 150, 178, 356); } }
          else if (c === "main") { met(vue("tenue", u, .24, 1000), 0, 20, 270, 520); V.main.yaw = .5; met(Perso.vignette("main", id, u, 340, true), 262, 220, 170, 170); }
          else {
            const gros = /regard|bouche|nez/.test(c), cad = gros ? [0, Y - .06, 1.16] : c === "forme" ? [0, Y - .02, 1.5] : c === "cou" ? [0, 2.42, 1.7] : c === "corps" ? [0, Y - .16, 2.3] : c === "barbe" ? [0, Y - .16, 1.7] : c === "visage" ? [0, Y - .04, 1.4] : [0, Y + .16, 2.3];
            if (c === "bouche" || c === "nez" || c === "forme") u.regard = "franc"; if (c === "corps" && L.indexOf(l[i]) >= 0) u.poil = [2, 1, 3, 14, 8, 11][(q + i) % 6]; if (c === "forme") u.habit = "petitpull";
            met(vue("portrait", u, .16, 880, cad), 20, 0, 400, 390); met(vue("portrait", u, -.75, 420, cad), 30, 380, 180, 180); met(vue("portrait", u, c === "corps" || c === "tete" ? 2.6 : c === "cou" ? 2.8 : 1.2, 420, cad), 230, 380, 180, 180);
          }
          x.restore();
        });
        out.push(cv.toDataURL("image/webp", .84)); await new Promise(r => setTimeout(r, 0));
      }
      return { L, out, vide };
    }, [c, +depuis, process.env.SEULS && process.env.SEULS.split(",")]);
    r.out.forEach((d, i) => fs.writeFileSync(`${sortie}/${c}-${i + +plus}.webp`, Buffer.from(d.split(",")[1], "base64")));
    r.L.forEach(([i, n, v], k) => data.push({ r: c, i, n, v, f: (k >> 4) + +plus, p: k % 16, h: Math.ceil(Math.min(16, r.L.length - (k >> 4) * 16) / 4) })); console.log(c, r.L.length, "vides", r.vide.join());
  }
  fs.writeFileSync(`${sortie}/${pre}.part.json`, JSON.stringify(data)); await b.close();
})();
