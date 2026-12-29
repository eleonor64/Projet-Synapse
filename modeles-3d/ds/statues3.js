/* ════ Série 3 : statues tirées de vrais scans libres (tailler-statues.mjs), et leurs schémas ════ */
Object.assign(DS_SOURCES, (S => ({
  aurige: ["Photogrammétrie « The Charioteer of Delphi », prise de face ; le dos est complété pour Agora", "Nick G. Gizelis", "CC BY 4.0", S + "the-charioteer-of-delphi-photogrammetry-test-79ed4dec4ce640ebaad5424e6ad887ef"],
  kore_peplos: ["Reproduction en plâtre de l'université de Grenade, « Kore del Peplo »", "Pablo Castro Aguilera", "CC BY 4.0", S + "kore-del-peplo-477c9318139f476aaac549c5ad5872ff"],
  kore_chiton: ["Moulage de la Royal Cast Collection, Copenhague", "SMK, musée national d'art du Danemark", "domaine public (CC0)", S + "kore-dressed-in-chiton-and-cape-epiblema-185f351f4d1249749b4c88b0d2c27511"] }))("https://sketchfab.com/3d-models/"));
(() => {
const { ajoute } = DS_MODELES.aide, { S } = DS_MODELES.aide4, G = "Art antique", BR = "#8FA394", PL = "#DAD3CC";
const socle = (m, l, p) => { m.peint(PL, "blocs", { e: 1.6 }).boite(0, -.4, 0, l + .16, .12, p + .16).boite(0, -.28, 0, l, .24, p); m.peint("#CFC7C6", "marbre").boite(0, -.05, 0, l + .08, .06, p + .08); };
/* le bas du socle est abîmé dans le scan : une dalle le reprend */
const dessous = (m, x, k, ry = 0) => m.peint("#CFC7C6", "marbre").dans({ x, ry }, w => w.boite(0, -.12, 0, 1.0 * k, .12, .8 * k));
const aurige = m => { socle(m, 1.2, 1.1); m.statue("aurige", { h: 3, y: -.012, c: BR }); };
ajoute("aurige", "L'Aurige de Delphes", "Statues", aurige, { yaw: .35, pitch: .08 });
ajoute("kore_peplos", "Koré au péplos", "Statues", m => { dessous(m, 0, 1); m.statue("kore_peplos", { h: 3, y: -.09, t: { plinthe: PL } }); }, { yaw: .3, pitch: .08 });
ajoute("kore_chiton", "Koré en chiton et manteau", "Statues", m => m.statue("kore_chiton", { h: 3, t: { plinthe: PL, etai: "#CFC6C2" } }), { yaw: .3, pitch: .08 });
S("aurige", "L'Aurige de Delphes, en légendes", G, aurige, [["Visage impassible", "tete", 1], ["Ceinture haute", [.06, 2.13, .16], 1], ["Il tenait les rênes", [-.41, 2.05, .56], -1], ["Plis serrés, en cannelures", [.1, 1.05, .2], 1]], { yaw: .3, pitch: .08 });
S("neuf-kores", "Deux koraï, deux vêtements", G, m => { dessous(m, -.6, .87, .15); m.statue("kore_peplos", { x: -.6, ry: .15, h: 2.62, y: -.08, t: { plinthe: PL } }).statue("kore_chiton", { x: .6, ry: -.15, h: 3, t: { plinthe: PL, etai: "#CFC6C2" } }); },
  [["Péplos de laine : il tombe droit", [-.6, .95, .16], -1], ["Mèches sur la poitrine", [-.47, 2.04, .15], -1], ["Sourire archaïque", [.58, 2.7, .27], 1], ["Chiton de lin : plis fins", [.57, 1.95, .24], 1], ["Manteau : longs plis", [.8, 1.35, .22], 1]], { schemaDe: null, nouveau: 1, yaw: 0, pitch: .06 });
})();
