# Audit #4 — Post-Refonte V1/V2/V3 & Élagage des 30 % les moins bonnes

> [!IMPORTANT]
> Audit réalisé en mode **ultra-strict** sur les 3 planches de rendu WebGL2 réelles après la refonte en tournoi V1/V2/V3 des 27 tenues `< 12/20` + 4 bonus systémiques, suivi de la **suppression effective des 26 tenues les moins bien notées (30 %)** dans [habits-mode.js](file:///Users/armand/Desktop/Synapse/customisateur/habits-mode.js).

## 1. Évolution globale & Statistiques

| Indicateur | Audit #3 (88) | Audit #4 (88) | **Catalogue final élagué (62)** |
| :--- | :---: | :---: | :---: |
| **Moyenne globale /20** | `12,69` | **`14,21`** *(+1,52)* | **`14,89`** *(+2,20 vs Audit #3)* |
| **Note minimale /20** | `8,5` | `12,0` | **`13,5`** |
| **Note maximale /20** | `16,5` | `16,5` | **`16,5`** |
| **Tenues ≥ 16 /20** | 7 (8,0 %) | **13** (14,8 %) | **13** (21,0 %) |
| **Tenues 14 – 15,9 /20** | 14 (15,9 %) | **38** (43,2 %) | **38** (61,3 %) |
| **Tenues 12 – 13,9 /20** | 40 (45,5 %) | **37** (42,0 %) | **11** (17,7 %) *(toutes à 13,5)* |
| **Tenues < 12 /20** | 27 (30,7 %) | **0** (0 %) | **0** (0 %) |

### Moyenne par collection (62 tenues conservées)
| Collection | Audit #3 (88) | Audit #4 (88) | **Gardées (62)** | **Moyenne gardées** |
| :--- | :---: | :---: | :---: | :---: |
| **Haute Couture & Défilé** | 11,78 | 14,81 | **13** / 16 | **15,38 / 20** |
| **NANA & Punk-Chic** | 13,10 | 14,00 | **9** / 15 | **15,06 / 20** |
| **Harajuku & Avant-Garde** | 13,64 | 14,43 | **11** / 14 | **14,86 / 20** |
| **JoJo & Bizarre Couture** | 12,23 | 14,37 | **12** / 15 | **14,83 / 20** |
| **Editorial & Chic** | 12,50 | 13,86 | **8** / 14 | **14,75 / 20** |
| **Streetwear & Techwear** | 13,04 | 13,71 | **9** / 14 | **14,22 / 20** |

---

## 2. Les 62 tenues d'élite conservées (Rangs 1–62, toutes ≥ 13,5/20)

| Palier | IDs conservés |
| :--- | :--- |
| **16,5 / 20 (6)** | `hc_iris` *(+8,0)*, `hc_schiaparelli` *(+6,0)*, `hj_lolita`, `hj_sailor_dark`, `jj_stardust`, `na_osaki` |
| **16,0 / 20 (7)** | `ed_art_deco` *(+4,5)*, `hc_cdg` *(+5,5)*, `hc_mugler` *(+7,0)*, `hc_newlook`, `hj_kimono_mod`, `jj_rohan` *(+6,0)*, `na_hachi` |
| **15,5 / 20 (11)** | `hc_miyake`, `hc_tweed`, `hc_versace`, `hj_haori`, `hj_sukajan`, `jj_gucci`, `jj_velours`, `na_bondage`, `na_glam`, `na_parakiss`, `st_parka` |
| **15,0 / 20 (9)** | `ed_camel`, `ed_monochrome`, `ed_satin`, `hc_burberry`, `hc_mcqueen`, `hj_preppy`, `jj_diamond`, `jj_zebra` *(+6,0)*, `na_ren` |
| **14,5 / 20 (12)** | `ed_oldmoney`, `ed_safari`, `ed_ski`, `hc_balmain`, `hc_rick`, `hj_sweet`, `jj_emeraude`, `jj_stone`, `jj_vento`, `st_cargo_olive`, `st_oversize_tee`, `st_techwear` |
| **14,0 / 20 (6)** | `jj_zip`, `na_shin`, `na_tulle`, `st_anorak`, `st_denim_total`, `st_hoodie` |
| **13,5 / 20 (11)** | `ed_parisien`, `hc_yohji`, `hj_decora`, `hj_puffy`, `hj_velours_pastel`, `hj_visualkei`, `jj_dio`, `jj_killer`, `na_leopard`, `st_basket`, `st_varsity_noir` |

---

## 3. Les 26 tenues supprimées (30 % les moins bonnes, toutes ≤ 13,0/20)

| Note | IDs supprimés | Motif principal |
| :---: | :--- | :--- |
| **13,0** | `ed_bordeaux`, `ed_indie`, `ed_seoul`, `hc_lesmoking`, `hj_cyber`, `hj_shibuya`, `jj_gyro`, `na_goth`, `st_cyber_vest`, `st_moto_sport`, `st_workwear` | Clones `VESTE`/`LONG` redondants ou surclassés par les pièces refondues. |
| **12,5** | `ed_emeraude`, `ed_riviera`, `hj_denim_patch`, `jj_polka`, `na_rayures`, `na_tartan_coat`, `na_velours`, `st_skater`, `st_track_retro` | Recolors, tubes plats sans relief ou motifs trop bruités. |
| **12,0** | `ed_boho`, `hc_dior_bar`, `hc_valentino`, `jj_damier`, `na_grunge`, `na_westwood` | Doublons affaiblis ou lecture low-res confuse. |
