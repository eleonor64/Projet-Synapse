/* Commandes communes au mannequin et au studio : vues, zoom, rotation, et l'ombre douce au sol */
const Scene = (() => {
  function ombre(x, X, Y, r) {
    x.save(); x.translate(X, Y); x.scale(1, .22);
    const d = x.createRadialGradient(0, 0, 0, 0, 0, r);
    d.addColorStop(0, "rgba(34,26,52,.34)"); d.addColorStop(.6, "rgba(34,26,52,.22)"); d.addColorStop(1, "rgba(34,26,52,0)");
    x.fillStyle = d; x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.fill(); x.restore();
  }
  function commandes(perso) {
    const cv = document.getElementById("scene"), barre = document.getElementById("vues");
    let tourne = false;
    const bouton = (nom, titre, action) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = nom; b.title = titre;
      b.onclick = () => action(b);
      barre.appendChild(b); return b;
    };
    const arret = () => { tourne = false; auto.setAttribute("aria-pressed", "false"); };
    for (const [nom, a] of [["Face", 0], ["3/4", -.7], ["Profil", -Math.PI / 2], ["Dos", Math.PI]])
      bouton(nom, "Vue : " + nom.toLowerCase(), () => { arret(); perso.vue(a); });
    const auto = bouton("Tourner", "Rotation continue", b => { tourne = !tourne; b.setAttribute("aria-pressed", String(tourne)); perso.tourne(tourne); });
    auto.setAttribute("aria-pressed", "false");
    bouton("−", "Reculer", () => perso.zoom(perso.loupe() / 1.25));
    bouton("+", "Approcher", () => perso.zoom(perso.loupe() * 1.25));
    cv.addEventListener("wheel", e => { e.preventDefault(); perso.zoom(perso.loupe() * (e.deltaY > 0 ? .9 : 1.11)); }, { passive: false });
  }
  return { ombre, commandes };
})();
