/**
 * Errata du fascicule: inconsistencies and missing values of the handouts,
 * with the choice made and why. Source of truth: COVERAGE.md (English);
 * this is the French text shown on the site. Automatique entries are checked
 * against the PDF; Traitement du signal entries rest on a transcription.
 * Every number that is a result or a default comes from the engine or from
 * the scripts' @param lines (tools/lint-numbers.mjs checks it).
 */
import aeTp2Source from '../../matlab/automatique/tp2_discretisation.m?raw'
import aeTp3Source from '../../matlab/automatique/tp3_stabilite_precision.m?raw'
import aeTp4Source from '../../matlab/automatique/tp4_regulation_pid.m?raw'
import tsTp1Source from '../../matlab/signal/tp1_signaux_discrets.m?raw'
import tsTp2Source from '../../matlab/signal/tp2_convolution.m?raw'
import tsTp3Source from '../../matlab/signal/tp3_tfd.m?raw'
import tsTp4Source from '../../matlab/signal/tp4_filtres_numeriques.m?raw'
import { dcgain, feedback, poles, tf } from '../engine/lti'
import { defaults, parseParams } from '../engine/matlabScript'
import { SETTLING_DIVISOR } from '../engine/mcu'
import { aeTp2, type AeTp2Params } from '../engine/tp/aeTp2'
import { tsTp1Quantization, tsTp1Sampling, type TsTp1Params } from '../engine/tp/tsTp1'
import { programme01, programme02, tsTp2PartA, type TsTp2Params } from '../engine/tp/tsTp2'
import { tsTp3, type TsTp3Params } from '../engine/tp/tsTp3'
import { tsTp4, type TsTp4Params } from '../engine/tp/tsTp4'
import { fmt, pct, polyText } from '../lib/format'
import { MCU_DEFAULTS } from './mcu'

const ae2 = defaults(aeTp2Source) as unknown as AeTp2Params
const ae3 = defaults(aeTp3Source) as Record<string, number>
const ae4 = defaults(aeTp4Source) as Record<string, number>
const ts1d = defaults(tsTp1Source) as unknown as TsTp1Params
const ts1s = tsTp1Sampling(ts1d)
const ts1q = tsTp1Quantization(ts1d)
const ts2a = tsTp2PartA(defaults(tsTp2Source) as unknown as TsTp2Params)
const p01 = programme01(false).entete
const p02 = programme02(false)
const ts3 = tsTp3(defaults(tsTp3Source) as unknown as TsTp3Params)
const ts4 = tsTp4(defaults(tsTp4Source) as unknown as TsTp4Params)
const sec = (v: number) => `${fmt(v, 4)} s`
/** figure 1.6: the loop closed around 9/(s+9) */
const F16 = feedback(tf(9, [1, 9]), 1)
/** the printed inductance of Tableau 4.1 (second choice of the L slider) */
const L_PRINTED = parseParams(aeTp2Source).find((p) => p.name === 'L')!.choices![1]
const motorPrinted = aeTp2({ ...ae2, L: L_PRINTED })['IV.1']
const fastPole = Math.min(...poles(motorPrinted.Gm).map((p) => p.re))
const f0 = ts3.Q1.f0
/** TS TP1: the sine's frequency, its "Nyquist frequency" and twice it */
const t1f0 = ts1s['1.2.1'].f0
const feNyq = ts1q['1.3.2'].fe_nyquist
const kHz = (v: number) => `${fmt(v / 1000, 3)} kHz`
const rii = ts4['II.1']
const mcu = MCU_DEFAULTS

export interface Erratum {
  id: string
  where: string
  says: string
  issue: string
  choice: string
}

export const ERRATA_AE: Erratum[] = [
  { id: 'E-AE1', where: 'TP3, parties II et III', says: "« un temps d'échantillonnage T »", issue: "La période d'échantillonnage n'est jamais donnée, alors que G(z), le pôle et la valeur limite du gain en dépendent.", choice: `Curseur, avec par défaut T = τ/10 (τ : constante de temps du procédé, soit ${sec(ae3.T)} puis ${sec(ae3.T_r)}). La courbe Kmax(T) est toujours affichée.` },
  { id: 'E-AE2', where: 'TP3, question II.6', says: '« voir la réponse de ce système »', issue: "Le gain K du contrôleur n'est pas donné.", choice: 'Curseur, K = 1 par défaut (contrôleur unitaire).' },
  { id: 'E-AE3', where: 'TP3, partie II', says: 'Les questions commencent à 3.', issue: "Il n'y a pas de questions 1 et 2 (vérifié dans le fascicule, p. 13).", choice: 'La numérotation du fascicule est conservée.' },
  { id: 'E-AE4', where: 'Figures 3.1 et 3.2', says: 'Contrôleur noté C(s), entre deux échantillonneurs.', issue: "Un contrôleur numérique est un calcul sur des échantillons : C(z), pas C(s).", choice: "On écrit C(z) = K. Comme c'est un gain pur, les deux échantillonneurs reviennent à un seul." },
  { id: 'E-AE5', where: 'Figures 3.2 et 4.2', says: 'Entrée notée Qₑ(S).', issue: "Qₑ est un débit (m³/s), alors que le comparateur le soustrait d'une hauteur H (m) ; « S » devrait être « s ».", choice: "L'entrée est une consigne de hauteur (2 m) ; c'est expliqué sur la page." },
  { id: 'E-AE6', where: 'TP3, question III.4', says: '« la valeur de K pour remplir 2m »', issue: "Avec un contrôleur proportionnel, H(∞) = 2·12,5K/(1 + 12,5K) reste sous 2 m : il faudrait K infini. Aucune tolérance n'est donnée.", choice: `Curseur de tolérance (${pct(ae3.eps_tol * 100)} par défaut) ; calcul du K minimal, comparé à Kmax(T), et de la période maximale.` },
  { id: 'E-AE7', where: 'Tableaux 2.1 et 4.1', says: 'L = 0,011 H (tableau 2.1) et L = 0,011 mH (tableau 4.1).', issue: `C'est le même moteur. Avec ${fmt(L_PRINTED * 1e3, 4)} mH, le pôle électrique est vers ${fmt(fastPole, 3)} rad/s (L/R ≈ ${fmt((L_PRINTED / motorPrinted.R) * 1e6, 2)} µs), invraisemblable pour J = ${fmt(motorPrinted.J, 4)} kg·m².`, choice: `Par défaut ${fmt(ae2.L)} H (tableau 2.1) ; un bouton donne la valeur imprimée. Le compte rendu cite les deux.` },
  { id: 'E-AE8', where: 'Tableaux 2.1 et 4.1', says: '« f = 1.10-2 N.m », « 1.91 SI ».', issue: "Unités incomplètes : f en N·m·s/rad, kem en V·s/rad, kc en N·m/A ; kem dans le tableau, ke sur la figure 4.3.", choice: 'Unités complètes affichées.' },
  { id: 'E-AE9', where: 'TP4, questions III.1 et IV.5', says: '« sans le régulateur PID »', issue: 'Deux lectures : boucle ouverte, ou retour unitaire avec C = 1.', choice: 'Les deux sont tracées et nommées.' },
  { id: 'E-AE10', where: 'TP4, questions III.2 et IV.6', says: '« une réponse désirée »', issue: "La réponse désirée n'est pas définie.", choice: "Cahier des charges explicite et modifiable : dépassement ≤ 5 %, erreur statique nulle, temps de réponse le plus court possible." },
  { id: 'E-AE11', where: 'TP4, questions III.4 et IV.8', says: '« la commande >>stepinfo »', issue: "Depuis MATLAB R2021a, stepinfo mesure le temps de réponse par rapport à |y∞ − y0| ; avant, par rapport à l'erreur maximale. GNU Octave n'a pas stepinfo.", choice: 'Les deux définitions sont calculées, avec la version de MATLAB indiquée.' },
  { id: 'E-AE12', where: 'Figure 4.3', says: 'Couple résistant cr.', issue: "Sa valeur n'est pas donnée.", choice: 'cr = 0 par défaut, curseur.' },
  { id: 'E-AE13', where: 'TP4, partie IV', says: '« 10 rad/s comme commande » et U = 10 V (tableau 4.1).', issue: 'U est comparée à Ω (rad/s) : c\'est une consigne de vitesse, pas une tension.', choice: `U = ${fmt(ae4.U)} rad/s de consigne.` },
  { id: 'E-AE14', where: 'Figure 4.1', says: 'Bloc PID Controller de Simulink.', issue: `Ce bloc filtre la dérivée (coefficient N = ${fmt(ae4.N_filtre)} par défaut) ; pid(kp, ki, kd) de MATLAB ne la filtre pas. Les courbes diffèrent dès que kd ≠ 0.`, choice: 'Les deux sont modélisés et comparés.' },
  { id: 'E-AE15', where: 'TP1, question III.1, figure 1.6', says: '« G(p) = 9/(s+9) »', issue: `Mélange des variables p et s. Et la figure 1.6 boucle la sortie sur le comparateur : le Scope montre ${fmt(F16.num.at(-1)!)}/(${polyText(F16.den, 's')}), qui se stabilise à ${fmt(dcgain(F16))}, et non G.`, choice: `Boucle ouverte et boucle de la figure 1.6 tracées ; valeur finale ${fmt(dcgain(F16))} démontrée.` },
  { id: 'E-AE16', where: 'TP2, question II.1', says: '« sinusoïdal de fréquence 1 rad/sec »', issue: `Le rad/s est une pulsation : ω = 1 rad/s, soit f = 1/(2π) ≈ ${fmt(1 / (2 * Math.PI), 3)} Hz. La période T n'est pas donnée.`, choice: 'ω = 1 rad/s (le champ « Frequency » du bloc Sine Wave est bien en rad/s) ; curseur pour T.' },
  { id: 'E-AE17', where: 'TP2, partie III', says: 'G(s) = 9/(S+9), bloqueur (1−e^(−sT))/S.', issue: 'T non donnée ; « S » en majuscule.', choice: `Curseur pour T, par défaut τ/10 arrondi : ${sec(ae2.T)}.` },
  { id: 'E-AE18', where: 'TP2, question III.2', says: '« les pôles et les zéros … en utilisant la commande >>rlocus »', issue: 'rlocus trace le lieu des racines ; les pôles et zéros de G en sont les points de départ et d\'arrivée.', choice: 'pole, zero et pzmap donnés en plus de rlocus.' },
  { id: 'E-AE19', where: 'TP2, question III.3', says: '« le bloc zéro-pole … déterminer le digramme des pôles et des zeros »', issue: 'Le bloc Zero-Pole définit un système par ses zéros, pôles et gain ; il ne trace rien.', choice: 'G saisie dans un bloc Zero-Pole (zéros [], pôle −9, gain 9), comparée à tf, et diagramme tracé par pzmap.' },
  { id: 'E-AE20', where: 'TP2, question III.6', says: "« la commande 'imp' »", issue: "Cette commande n'existe pas.", choice: "Lu comme c2d(G, T, 'impulse') : discrétisation sans bloqueur (invariance impulsionnelle), comparée à 'zoh'." },
  { id: 'E-AE21', where: 'TP2, partie IV, équation (2)', says: '« JsΩ(s) − kcI(s) − Cr − fΩ(s) = 0 »', issue: "Erreur de signe : cette équation contredit (2), Ω = (kcI − Cr)/(Js + f). L'équilibre correct est JsΩ = kcI − Cr − fΩ.", choice: "L'équation (2), cohérente avec la figure 4.3, est utilisée." },
  { id: 'E-AE22', where: 'TP2, partie IV', says: '« bobinage inducteur alimenté par une tension continue U »', issue: "Les équations décrivent le circuit d'induit, pas l'inducteur.", choice: 'Signalé (vocabulaire).' },
  { id: 'E-AE23', where: 'Tableaux 2.1 et 4.1', says: 'U = 200 V (TP2) et U = 10 (TP4).', issue: 'Rôles différents : tension d\'alimentation au TP2, consigne de vitesse au TP4.', choice: 'Chaque valeur gardée dans son TP, rôle expliqué.' },
  { id: 'E-AE24', where: 'TP2, partie IV', says: '« Déterminer la transformation en Z de ce système »', issue: 'T et Cr non donnés.', choice: `Curseurs ; par défaut Cr = ${fmt(ae2.Cr)} et T = τ/10 arrondi : ${fmt(ae2.T_m * 1e3, 4)} ms.` },
  { id: 'E-AE25', where: 'TP2, question IV.3', says: '« attaqué par un signal discrétisé par un bloqueur »', issue: "Le signal n'est pas précisé. Avec un échelon de U, le bloqueur ne change rien : un échelon est déjà constant entre deux échantillons.", choice: `Échelon de U = ${fmt(ae2.U)} V, avec cette remarque démontrée ; IV.4 compare à la discrétisation sans bloqueur.` },
  { id: 'E-AE26', where: 'TP2, question III.6', says: "c2d(G, T, 'impulse')", issue: "GNU Octave renvoie Z{g(kT)} ; la documentation de MATLAB ne dit pas s'il multiplie par T.", choice: 'Les deux conventions sont calculées ; une ligne à exécuter dans MATLAB tranchera.' },
  { id: 'E-AE27', where: 'TP4, « Vers le microcontrôleur » (hors fascicule)', says: 'Le fascicule ne parle pas de code embarqué.', issue: "Une carte a besoin d'une période d'échantillonnage et de bornes pour la commande, que le fascicule ne donne pas.", choice: `Te = constante de temps dominante/10 (temps de réponse à 2 % divisé par ${SETTLING_DIVISOR}), arrondie à la série 1–2–2,5–5 ; débit du réservoir entre ${fmt(mcu.reservoir.umin)} et ${fmt(mcu.reservoir.umax)} ; tension du moteur entre ${fmt(mcu.moteur.umin)} et ${fmt(mcu.moteur.umax)} V (tension d'alimentation du Tableau 2.1). Tout est réglable.` },
]

export const ERRATA_TS: Erratum[] = [
  { id: 'E-TS1', where: 'TP1, partie 1.2', says: '« Générer un signal sinusoïdal x(t) de période T0 = 1 ms »', issue: `Sinus ou cosinus ? Le fascicule ne le dit pas. À fe = 2f₀ = ${kHz(2 * t1f0)}, un sinus donne x[n] = 0 et un cosinus ±1 : conclusions opposées.`, choice: "x(t) = sin(2πf₀t + φ), φ = 0 par défaut, avec un curseur φ. À fe = 2f₀, φ = 0 donne des échantillons nuls et φ = π/2 une alternance ±1 : la question « Observer et conclure » s'en sert." },
  { id: 'E-TS2', where: 'TP1, question 1.3.2', says: '« Déterminer fe la fréquence de Nyquist de ce signal. »', issue: "Le symbole est flou sur la photo ; c'est le même que le « fe » de la question 1.2.2 (lecture probable). Le fascicule appelle donc « fréquence de Nyquist » la fréquence d'échantillonnage minimale 2f₀, alors qu'au sens usuel la fréquence de Nyquist est fe/2.", choice: `fe = 2f₀ = ${kHz(feNyq)}, et l'échantillonnage de la question 1.3.3 à 2 × fe = ${kHz(ts1q['1.3.3'].fe13)}. Le sens usuel est rappelé sur la page.` },
  { id: 'E-TS3', where: 'TP3, question 8', says: '« effet du retard »', issue: `Le −π/3 est un déphasage, équivalent à un retard de 1/${fmt(1 / ts3.Q8.tau_retard, 4)} s à ${fmt(f0)} Hz.`, choice: 'Les deux points de vue sont expliqués.' },
  { id: 'E-TS4', where: 'TP3, question 12', says: '« x5[n] = x4[n] si n ≤ N ; 0 si N ≤ n ≤ 2^p »', issue: 'Les deux intervalles se chevauchent en n = N, et la longueur serait 2^p + 1.', choice: 'Longueur 2^p.' },
  { id: 'E-TS5', where: 'TP3, question 1', says: '« sur une durée tmax = 0.1 s »', issue: `N = ${ts3.Q1.N} (n = 0 … N−1) ou ${ts3.Q1.N + 1} (t = 0:Te:tmax). Avec ${ts3.Q1.N + 1} points, ${fmt(f0)} Hz tombe entre deux raies.`, choice: `N = ${ts3.Q1.N} par défaut, bouton pour ${ts3.Q1.N + 1}.` },
  { id: 'E-TS6', where: 'TP3, question 11', says: '« 2^p est la première valeur qui dépasse N »', issue: '« Dépasse » : strictement supérieur, contrairement à nextpow2 quand N est une puissance de 2.', choice: 'Strictement supérieur.' },
  { id: 'E-TS7', where: 'TP4, programme fourni', says: 'dfilt.df1, « %H=ft(…) », freqz(Num, Den, 1/Te).', issue: `dfilt.df1 est ancien ; ft se lit tf ; le 3e argument de freqz est un nombre de points (1/Te = ${fmt(1 / ts4['I.1'].Te)}), pas Fe. Un numérateur en puissances de z doit être complété à gauche pour impz et freqz.`, choice: 'Programme corrigé et expliqué.' },
  { id: 'E-TS8', where: 'TP4, partie II', says: 'Dénominateur 0.516z² − 1.2z + 1.', issue: `Pôles de module ${fmt(rii.module_poles_imprime[0], 4)} : filtre instable, qu'on lise en z ou en z⁻¹. C'est ${polyText(rii.a_corrige)} écrit à l'envers ; inverser l'ordre inverse les pôles (module ${fmt(rii.module_poles_corrige[0], 3)}).`, choice: 'Version stable par défaut, version imprimée en option.' },
  { id: 'E-TS9', where: 'TP4, question II.1', says: "« l'ordre du filtre N = 32 »", issue: `${rii.N} est le nombre d'échantillons de h[n] ; le filtre est d'ordre ${rii.a.length - 1}.`, choice: 'Signalé.' },
  { id: 'E-TS10', where: 'TP3, question 8', says: '« comparées à X2(f) »', issue: 'x3 a une amplitude 1 et x2 une amplitude 3 : la comparaison mélange le retard et un facteur 1/3.', choice: `Comparaison ajoutée avec 5 + cos(2π·${fmt(f0)}·nTe), qui isole le retard.` },
  { id: 'E-TS11', where: 'TP4, partie II, « Vers le microcontrôleur » (hors fascicule)', says: 'Le filtre RII est donné en fréquence normalisée.', issue: "Pour programmer une carte, il faut une fréquence d'échantillonnage Fe, non donnée.", choice: `Fe = ${fmt(mcu.filtreFe)} Hz par défaut, réglable ; la réponse est tracée de 0 à Fe/2.` },
  { id: 'E-TS12', where: 'TP2, question A.5', says: '« f(n) = exp(0.1n) 0 ≤ n ≤ M−1 ; 0 ailleurs N=3 »', issue: "f est écrit sur 0 ≤ n ≤ M−1 mais marqué N=3, alors que h, sur la même plage, est marqué M=2N.", choice: `Coquille : f a la longueur N = ${ts2a['A.5'].Nf} et h la longueur M = 2N = ${ts2a['A.5'].Mh}. Les deux longueurs restent réglables.` },
  { id: 'E-TS13', where: 'TP2, programme 01 (convolution linéaire)', says: '« n=0:20; » ; « for k=0:rg+rx-1; » ; « Ajouter des zéros à x et des zéros à y » ; « fx1y1 » ; « Représenter sur la figure 2 »', issue: `g a ${p01.g.length} échantillons au lieu de M = 2N = ${2 * p01.x.length}. La boucle calcule ${p01.y.length} valeurs de y au lieu de ${p01.rg + p01.rx - 1} : la dernière est toujours nulle (${fmt(p01.y[p01.y.length - 1])}). Les commentaires écrivent y pour g et fx1y1 pour fx1g1, et annoncent la figure 2 pour la figure (3). Vérifié en exécutant le programme dans Octave.`, choice: `Version corrigée au plus près du texte : n=0:${programme01(true).entete.n.length - 1}, boucle jusqu'à rg+rx−2, zéros rx−1 et rg−1 pour la fft, commentaires et figure corrigés : ${programme01(true).entete.y.length} valeurs, comme conv. Les deux versions sont affichées côte à côte.` },
  { id: 'E-TS14', where: 'TP2, programme 02 (convolution circulaire)', says: '« for k=0:length(x); » ; « les deux séquences, x et y, soient de même taille »', issue: `La boucle tourne N + 1 = ${p02.entete.x.length + 1} fois. Au passage k = 0, elle écrit dans y(1) la valeur de y(N − 1) (${fmt(p02.premier, 6)}), aussitôt écrasée au passage k = 1 ; le résultat final reste juste, pour tout x (vérifié dans Octave avec un x non constant). Le commentaire écrit y pour g, et la figure 2 annoncée est la figure (3).`, choice: 'Version corrigée au plus près du texte : N passages, y(k+1) = y(m) pour m = k, commentaire corrigé. Les deux versions sont affichées côte à côte.' },
  { id: 'E-TS15', where: 'TP1 et TP2, coquilles', says: '« TP 0 2 » ; « combinée avec "plot, de façon » ; « Pour se faire » ; « dressé à l’enseignent » ; « reversement temporel » ; « données par. » ; pas de question B.5', issue: 'Fautes de frappe ; la partie B passe de la question 4 à la question 6.', choice: 'Citées telles quelles ; la numérotation du fascicule est gardée (B.6 sans B.5).' },
  { id: 'E-TS16', where: 'TP1, question 1.3.4', says: '« quantificateur linéaire (sans bruit de saturation) ayant N = 64 et 256 niveaux »', issue: "L'amplitude du sinus, donc la plage du quantificateur, n'est pas donnée.", choice: `Amplitude A = ${fmt(ts1q['1.3.4'].A)}, quantificateur à N niveaux sur [−A, A], niveaux au milieu de chaque intervalle (pas q = 2A/N). Le rapport signal-à-bruit n'en dépend pas.` },
]
