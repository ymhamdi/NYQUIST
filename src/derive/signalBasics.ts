/**
 * Hand derivations for Traitement du signal TP1 (operations on signals,
 * sampling, quantization) and TP2 (linear and circular convolution), in
 * French with live numbers. Every number is an argument: nothing is typed.
 */
import { fmt } from '../lib/format'
import { eq, frac, math, mi, mn, mo, row, sub, sup } from '../lib/mathml'
import type { Step } from './firstOrderLoop'

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** Prime factorization of an integer, as "2·3²" (for the PPCM step). */
function factors(n: number): string {
  if (n === 1) return '1'
  const out: string[] = []
  let m = n
  for (let p = 2; p * p <= m; p++) {
    let e = 0
    while (m % p === 0) {
      m /= p
      e++
    }
    if (e) out.push(e > 1 ? `${p}^${e}` : `${p}`)
  }
  if (m > 1) out.push(`${m}`)
  return out.join('·')
}

/** 1.1.3: the period of cos(2πt/T1) + carré(T2) is the PPCM of T1 and T2. */
export function periodOfSum(T1: number, T2: number, measured: number, ecartT1: number, ecartT2: number, tfin: number): Step[] {
  const P = (T1 * T2) / gcd(T1, T2)
  return [
    { text: `x₁ se répète tous les T₁ = ${fmt(T1)} s, x₂ tous les T₂ = ${fmt(T2)} s. La somme x₃ = x₁ + x₂ se répète après P si P ramène les deux signaux en même temps à leur départ : P doit être un multiple de T₁ et un multiple de T₂.` },
    {
      text: `Le plus petit multiple commun est le PPCM : ${fmt(T1)} = ${factors(T1)}, ${fmt(T2)} = ${factors(T2)}, donc PPCM = ${fmt(P)} s = ${fmt(P / T1)}·T₁ = ${fmt(P / T2)}·T₂.`,
      math: math(eq(row(mi('P')), row(mi('PPCM', true), mo('('), mn(T1), mo(','), mn(T2), mo(')')), mn(P)), { display: true }),
    },
    {
      text: Number.isFinite(measured)
        ? `Vérification numérique : le plus petit décalage qui superpose x₃ à elle-même (hors des instants de transition du carré) vaut ${fmt(measured)} s. Décalée de T₁ seulement, x₃ s'écarte encore de ${fmt(ecartT1, 3)} ; décalée de T₂, de ${fmt(ecartT2, 3)} : ni T₁ ni T₂ ne sont des périodes de la somme.`
        : `Vérification numérique impossible ici : avec une durée de ${fmt(tfin)} s, on ne voit pas deux fois la période ${fmt(P)} s. Allongez la durée observée.`,
    },
  ]
}

/** 1.1.2: what sign() does at the transitions of the square wave. */
export const signTransitions = (count: number, T2: number): Step[] => [
  {
    text: `Aux ${count} instants t = k·T₂/2 (tous les ${fmt(T2 / 2)} s), sin(2πt/T₂) devrait valoir 0 ; le calcul en virgule flottante donne un résidu de l'ordre de 10⁻¹⁶, de signe quelconque. sign renvoie donc 0 en t = 0 seulement, puis +1 ou −1 selon ce résidu. Ces instants sont mis de côté pour vérifier la période.`,
  },
]

/** 1.2.4: the frequency seen after sampling f0 at fe. */
export function aliasing(f0: number, fe: number, fSeen: number, phi: number): Step[] {
  const k = Math.round(f0 / fe)
  const regime =
    fe > 2 * f0
      ? `fe = ${fmt(fe)} Hz > 2f₀ = ${fmt(2 * f0)} Hz : Shannon est respecté, on voit f₀ elle-même.`
      : Math.abs(fe - 2 * f0) < 1e-9
        ? `fe = 2f₀ : cas limite. x[n] = sin(πn + φ) = (−1)ⁿ·sin φ, ici sin φ = ${fmt(Math.sin(phi), 3)} : ${Math.abs(Math.sin(phi)) < 1e-9 ? 'tous les échantillons sont nuls, le signal a disparu' : 'une alternance ±' + fmt(Math.abs(Math.sin(phi)), 3) + ' à fe/2, dont l’amplitude dépend de la phase'}. fe = 2f₀ ne suffit donc pas.`
        : `fe = ${fmt(fe)} Hz < 2f₀ = ${fmt(2 * f0)} Hz : repliement, f₀ se replie en ${fmt(fSeen)} Hz.`
  return [
    {
      text: `Les échantillons de sin(2πf₀t) et de sin(2π(f₀ − k·fe)t) sont identiques pour tout entier k : on voit la fréquence la plus proche de 0, |f₀ − k·fe| avec k = arrondi(f₀/fe) = ${k}.`,
      math: math(eq(sub(mi('f'), mi('vue', true)), row(mo('|'), mn(f0), mo('−'), mn(k), mo('×'), mn(fe), mo('|')), mn(fSeen)), { display: true }),
    },
    { text: regime },
  ]
}

/** 1.3.2: the handout's "fréquence de Nyquist". */
export const nyquistFrequency = (f0: number, feNyq: number): Step[] => [
  { text: `Pour échantillonner sans repliement un sinus de fréquence f₀ = ${fmt(f0)} Hz, il faut fe > 2f₀. Le fascicule appelle « fréquence de Nyquist » cette fréquence minimale : fe = 2f₀ = ${fmt(feNyq)} Hz.` },
  { text: `Au sens usuel, la fréquence de Nyquist est la moitié de la fréquence d'échantillonnage, fe/2 ; « 2f₀ » s'appelle plutôt la cadence de Nyquist. La question 3 échantillonne ensuite à 2 × fe = ${fmt(2 * feNyq)} Hz.` },
]

/** 1.3.5: theoretical SNR of a full-scale sine, and why the practical one differs. */
export interface SnrCase {
  N: number
  A: number
  theory: number
  practical: number
  distinct: number
  /** fe13/f0 */
  ratio: number
  continuous: number
  /** samples per period of the "continuous" grid, and its step in µs */
  perPeriod: number
  stepUs: number
  feTest: number
  testDuration: number
  testSnr: number
}
export function quantSnr(c: SnrCase): Step[] {
  const q = (2 * c.A) / c.N
  const b = Math.log2(c.N)
  const k3 = 10 * Math.log10(3) // q²/4 instead of q²/12
  const k2 = 10 * Math.log10(2)
  return [
    { text: `N = ${fmt(c.N)} niveaux sur [−A, A] : pas q = 2A/N = ${fmt(q, 4)}, soit b = log₂N = ${fmt(b)} bits.` },
    {
      text: `Si l'erreur e = x_q − x est répartie uniformément sur [−q/2, q/2], sa puissance vaut q²/12. Un sinus d'amplitude A a une puissance A²/2. Le rapport vaut 6A²/q² = 1,5·N², soit en dB :`,
      math: math(
        eq(
          row(mi('RSB', true)),
          row(mn(10), mo('·'), mi('log', true), sub(row(), mn(10)), mo('('), frac(row(sup(mi('A'), mn(2)), mo('/'), mn(2)), row(sup(mi('q'), mn(2)), mo('/'), mn(12))), mo(')')),
          row(mn(20 * Math.log10(2), 3), mo('·'), mi('b'), mo('+'), mn(10 * Math.log10(1.5), 3)),
          row(mn(c.theory, 4), mtextDb()),
        ),
        { display: true },
      ),
    },
    {
      text: `Pratique : ${fmt(c.practical, 4)} dB, soit ${fmt(c.practical - c.theory, 3)} dB d'écart. À fe = ${fmt(c.ratio)}·f₀, les échantillons ne prennent que ${c.distinct} valeurs distinctes : l'erreur n'a rien d'uniforme. ${
        c.distinct <= 3
          ? `Avec 0, 1 et −1, chaque erreur vaut ±q/2 : sa puissance est q²/4, trois fois q²/12, et le RSB perd 10·log₁₀3 = ${fmt(k3, 3)} dB : il vaut 20·log₁₀N − ${fmt(k2, 3)} dB.`
          : 'Le résultat dépend de ces quelques valeurs, donc de la phase : il peut tomber au-dessus ou au-dessous de la formule.'
      }`,
    },
    {
      text: `La formule suppose des échantillons qui balaient toutes les phases du sinus. C'est le cas sur le signal « continu » (pas de ${fmt(c.stepUs)} µs, ${fmt(c.perPeriod)} points par période) : ${fmt(c.continuous, 4)} dB ; et mieux encore avec fe = ${fmt(c.feTest)} Hz, qui n'est pas un multiple de f₀, pendant ${fmt(c.testDuration)} s : ${fmt(c.testSnr, 4)} dB, à ${fmt(Math.abs(c.testSnr - c.theory), 2)} dB de la théorie.`,
    },
  ]
}
const mtextDb = () => `<mtext> dB</mtext>`

/** A.3: the length of a linear convolution. */
export const convLength = (N: number, M: number): Step[] => [
  {
    text: `y(n) = Σ x(m)·g(n − m) n'est non nul que si x(m) et g(n − m) le sont en même temps : 0 ≤ m ≤ N − 1 et 0 ≤ n − m ≤ M − 1. Il faut donc 0 ≤ n ≤ (N − 1) + (M − 1).`,
    math: math(eq(row(mi('L')), row(mi('N'), mo('+'), mi('M'), mo('−'), mn(1)), row(mn(N), mo('+'), mn(M), mo('−'), mn(1)), mn(N + M - 1)), { display: true }),
  },
]

/** A.4: why the fft method needs zeros. */
export const fftPadding = (N: number, M: number, short: number, err: number): Step[] => [
  { text: `Multiplier deux TFD de longueur L donne une convolution circulaire : les indices se comptent modulo L. Elle coïncide avec la convolution linéaire si L ≥ N + M − 1 = ${N + M - 1}, car rien ne déborde alors de la période.` },
  { text: `On complète donc x et g par des zéros jusqu'à L = ${N + M - 1} (fft(x, L)). Avec L = max(N, M) = ${short} seulement, les ${N + M - 1 - short} derniers échantillons se replient sur les premiers : écart de ${fmt(err, 4)} sur le début de y.` },
]

/** A.5: closed form of e^(αn) (length Nf) * e^(−αn) (length Mh). */
export function linearGeometric(Nf: number, Mh: number, a: number, r: number): Step[] {
  return [
    {
      text: `y(n) = Σₖ f(k)·h(n − k) = Σₖ e^(${fmt(a)}k)·e^(−${fmt(a)}(n − k)) = e^(−${fmt(a)}n)·Σₖ (e^(${fmt(2 * a)}))ᵏ, avec k entre k₁ = max(0, n − M + 1) et k₂ = min(n, N − 1) pour que f(k) et h(n − k) existent.`,
    },
    {
      text: `C'est une somme géométrique de raison r = e^(${fmt(2 * a)}) = ${fmt(r, 6)} :`,
      math: math(eq(row(mi('y'), mo('('), mi('n'), mo(')')), row(sup(mi('e', true), row(mo('−'), mn(a), mi('n'))), mo('·'), frac(row(sup(mi('r'), sub(mi('k'), mn(1))), mo('−'), sup(mi('r'), row(sub(mi('k'), mn(2)), mo('+'), mn(1)))), row(mn(1), mo('−'), mi('r'))))), { display: true }),
    },
    {
      text: `Par morceaux : tant que n < min(N, M) = ${Math.min(Nf, Mh)}, k₁ = 0 et k₂ = n (la somme grandit) ; ensuite l'une des bornes est fixée par la longueur ${Nf <= Mh ? 'N de f' : 'M de h'} ; à partir de n = M = ${Mh}, k₁ = n − M + 1 monte et la somme décroît jusqu'à n = N + M − 2 = ${Nf + Mh - 2}.`,
    },
  ]
}

/** B.1: a constant x makes every sample of the circular convolution equal Σ g. */
export const circularConstant = (N: number, s: number): Step[] => [
  { text: `y(m) = Σₙ x(n)·g(⟨m − n⟩_N). Quand n parcourt 0 … N − 1, ⟨m − n⟩_N parcourt aussi tous les indices 0 … N − 1, dans un autre ordre. Comme x(n) = 1 partout, chaque y(m) additionne donc tous les g(k), quel que soit m.` },
  {
    text: `Somme géométrique de raison 0,7 :`,
    math: math(eq(row(mi('y'), mo('('), mi('m'), mo(')')), row(mo('∑'), mn(0.7), sup(row(), mi('k'))), frac(row(mn(1), mo('−'), sup(mn(0.7), mn(N))), row(mn(1), mo('−'), mn(0.7))), mn(s, 6)), { display: true }),
  },
]

/** B.2: circular = linear convolution folded modulo N. */
export const circularFolding = (N: number, err: number, errFold: number): Step[] => [
  { text: `Le produit des TFD de longueur N donne exactement la convolution circulaire : aucun zéro n'est ajouté (écart avec la routine : ${fmt(err, 3)}).` },
  { text: `C'est la convolution linéaire (longueur 2N − 1 = ${2 * N - 1}) repliée modulo N : y(n) = y_lin(n) + y_lin(n + N), pour n = 0 … N − 2 (écart : ${fmt(errFold, 3)}).` },
]

/** B.4: closed form of the circular convolution of e^(αn) and e^(−αn), length N. */
export const circularGeometric = (N: number, a: number): Step[] => [
  { text: `y(m) = Σₙ e^(${fmt(a)}n)·e^(−${fmt(a)}⟨m − n⟩_N). Pour n ≤ m, ⟨m − n⟩_N = m − n ; pour n > m, ⟨m − n⟩_N = m − n + N = m − n + ${N}.` },
  {
    text: `Avec r = e^(${fmt(2 * a)}), les deux morceaux sont des sommes géométriques :`,
    math: math(
      eq(
        row(mi('y'), mo('('), mi('m'), mo(')')),
        row(sup(mi('e', true), row(mo('−'), mn(a), mi('m'))), mo('·'), mo('['), frac(row(mn(1), mo('−'), sup(mi('r'), row(mi('m'), mo('+'), mn(1)))), row(mn(1), mo('−'), mi('r'))), mo('+'), sup(mi('e', true), row(mo('−'), mn(a * N, 4))), frac(row(sup(mi('r'), row(mi('m'), mo('+'), mn(1))), mo('−'), sup(mi('r'), mn(N))), row(mn(1), mo('−'), mi('r'))), mo(']')),
      ),
      { display: true },
    ),
  },
]
