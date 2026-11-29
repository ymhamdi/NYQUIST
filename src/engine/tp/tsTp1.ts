/**
 * Traitement du signal TP1: discrete signals (operations, sampling, quantization).
 * Mirrors matlab/signal/tp1_signaux_discrets.m cell by cell, with the same
 * variable names. Statement: photos of the handout, transcribed word for word.
 */
import { freqz } from '../dsp'

export interface TsTp1Params {
  tfin: number
  T1: number
  T2: number
  phi_pi: number
  fe_liste: number[]
  nfft: number
  phi13_pi: number
  N_liste: number[]
  fe_test: number
  fe_essai: number
  N_essai: number
}

/** Octave's base:inc:limit (elements base + k·inc, the last one clipped to the limit). */
export function colon(base: number, inc: number, limit: number): number[] {
  const n = Math.floor((limit - base) / inc + 1e-10) + 1
  return Array.from({ length: Math.max(0, n) }, (_, k) => (k === n - 1 ? Math.min(base + k * inc, limit) : base + k * inc))
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k)
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export const lcm = (a: number, b: number) => (a * b) / gcd(a, b)

/** true when x(t + i·dt) = x(t) within tol at every kept instant (stops at the first difference). */
function repeatsAfter(x: readonly number[], exclus: readonly boolean[], i: number, tol: number): boolean {
  for (let k = 0; k + i < x.length; k++) if (!exclus[k] && !exclus[k + i] && Math.abs(x[k + i] - x[k]) >= tol) return false
  return true
}

/** Largest |x(t + i·dt) − x(t)| outside the excluded instants (the script's ecart_decalage). */
export function ecartDecalage(x: readonly number[], exclus: readonly boolean[], i: number): number {
  let e = 0
  for (let k = 0; k + i < x.length; k++) {
    const ok = !exclus[k] && !exclus[k + i]
    const d = ok ? Math.abs(x[k + i] - x[k]) : 0
    if (d > e) e = d
  }
  return e
}

/** Linear quantizer with N levels on [−A, A], mid-interval levels (the script's quantifier). */
export function quantifier(x: readonly number[], A: number, N: number): number[] {
  const q = (2 * A) / N
  return x.map((v) => Math.min(Math.max(q * (Math.floor(v / q) + 0.5), -A + q / 2), A - q / 2))
}

/** Signal-to-quantization-noise ratio in dB (the script's rsb). */
export function rsb(x: readonly number[], xq: readonly number[]): number {
  let s = 0
  let b = 0
  x.forEach((v, i) => {
    s += v * v
    b += (xq[i] - v) ** 2
  })
  return 10 * Math.log10(s / b)
}

/** MATLAB [m, i] = max(v): first index of the maximum (0-based). */
function argmax(v: readonly number[]): number {
  let best = 0
  for (let i = 1; i < v.length; i++) if (v[i] > v[best]) best = i
  return best
}

/** 1.1: the cosine, the square wave, their sum and its period. */
export function tsTp1Operations(p: Pick<TsTp1Params, 'tfin' | 'T1' | 'T2'>) {
  const { tfin, T1, T2 } = p
  const dt = 0.01
  const t = colon(0, dt, tfin)
  const x1 = t.map((v) => Math.cos((2 * Math.PI * v) / T1))
  const s2 = t.map((v) => Math.sin((2 * Math.PI * v) / T2))
  const x2 = s2.map(Math.sign).map((v) => v + 0) // +0: sign(-0) is 0 in MATLAB
  const transition = s2.map((v) => Math.abs(v) < 1e-9)
  const x3 = x1.map((v, i) => v + x2[i])
  const P_ppcm = lcm(T1, T2)
  let P_mesuree = NaN
  let iFound = Math.floor((t.length - 1) / 2)
  for (let i = 1; i <= Math.floor((t.length - 1) / 2); i++) {
    if (repeatsAfter(x3, transition, i, 1e-9)) {
      P_mesuree = i * dt
      iFound = i
      break
    }
  }
  return {
    '1.1.1': { dt, tfin, T1, t, x1 },
    '1.1.2': { T2, x2, transition, nb_transitions: transition.filter(Boolean).length },
    '1.1.3': {
      x3,
      P_ppcm,
      i: iFound,
      P_mesuree,
      ecart_T1: ecartDecalage(x3, transition, Math.round(T1 / dt)),
      ecart_T2: ecartDecalage(x3, transition, Math.round(T2 / dt)),
    },
    '1.1.4': {},
  }
}

/** 1.2: x(t), its samples at each fe, their freqz spectra, the frequency seen. */
export function tsTp1Sampling(p: Pick<TsTp1Params, 'phi_pi' | 'fe_liste' | 'nfft' | 'fe_essai'>) {
  const { phi_pi, fe_liste, nfft, fe_essai } = p
  const T0 = 1e-3
  const f0 = 1 / T0
  const tmax = 20e-3
  const dt_c = 20e-6
  const phi = phi_pi * Math.PI
  const t_c = colon(0, dt_c, tmax)
  const x_c = t_c.map((v) => Math.sin(2 * Math.PI * f0 * v + phi))
  const n_liste = fe_liste.map((fe) => range(0, Math.floor(tmax * fe + 1e-9)))
  const xn_liste = n_liste.map((n, k) => n.map((v) => Math.sin((2 * Math.PI * f0 * v) / fe_liste[k] + phi)))
  const spectra = xn_liste.map((x, k) => freqz(x, [1], nfft, fe_liste[k]))
  const f_liste = spectra.map((s) => s.f)
  const module_liste = spectra.map((s) => s.H.map((h) => Math.hypot(h.re, h.im)))
  const amplitude_max = module_liste.map((m) => m[argmax(m)])
  const f_pic = module_liste.map((m, k) => (amplitude_max[k] > 1e-9 ? f_liste[k][argmax(m)] : NaN))
  const n_essai = range(0, Math.floor(tmax * fe_essai + 1e-9))
  const xn_essai = n_essai.map((v) => Math.sin((2 * Math.PI * f0 * v) / fe_essai + phi))
  const spEssai = freqz(xn_essai, [1], nfft, fe_essai)
  return {
    '1.2.1': { T0, f0, tmax, dt_c, phi_pi, phi, t_c, x_c },
    '1.2.2': { fe_liste, n_liste, xn_liste, nb_echantillons: xn_liste.map((x) => x.length) },
    '1.2.3': { nfft, f_liste, module_liste },
    '1.2.4': {
      f_vue: fe_liste.map((fe) => Math.abs(f0 - fe * Math.round(f0 / fe))),
      f_pic,
      amplitude_max,
      fe_essai,
      f_vue_essai: Math.abs(f0 - fe_essai * Math.round(f0 / fe_essai)),
      n_essai,
      xn_essai,
      f_essai: spEssai.f,
      module_essai: spEssai.H.map((h) => Math.hypot(h.re, h.im)),
    },
  }
}

/** 1.3: Nyquist frequency, sampling at twice it, quantization, practical vs theoretical SNR. */
export function tsTp1Quantization(p: Pick<TsTp1Params, 'phi13_pi' | 'N_liste' | 'fe_test' | 'N_essai'>) {
  const { phi13_pi, N_liste, fe_test, N_essai } = p
  const f0 = 1 / 1e-3
  const tmax = 20e-3
  const phi13 = phi13_pi * Math.PI
  const t_c = colon(0, 20e-6, tmax)
  const x13_c = t_c.map((v) => Math.sin(2 * Math.PI * f0 * v + phi13))
  const fe_nyquist = 2 * f0
  const fe13 = 2 * fe_nyquist
  const n13 = range(0, Math.floor(tmax * fe13 + 1e-9))
  const x13 = n13.map((v) => Math.sin((2 * Math.PI * f0 * v) / fe13 + phi13))
  const valeurs_distinctes = new Set(x13.map((v) => Math.round(v * 1e9))).size
  const A = 1
  const q_liste = N_liste.map((N) => (2 * A) / N)
  const x13q = N_liste.map((N) => quantifier(x13, A, N))
  const b_liste = N_liste.map(Math.log2)
  const rsb_theorique = b_liste.map((b) => 6.02 * b + 1.76)
  const rsb_pratique = x13q.map((xq) => rsb(x13, xq))
  const n_test = range(0, Math.floor(1 * fe_test + 1e-9))
  const x_test = n_test.map((v) => Math.sin((2 * Math.PI * f0 * v) / fe_test + phi13))
  const three = (N: number) => [rsb(x13, quantifier(x13, A, N)), rsb(x13_c, quantifier(x13_c, A, N)), rsb(x_test, quantifier(x_test, A, N))]
  const b_courbe = range(2, 12)
  const cols = b_courbe.map((b) => three(2 ** b))
  return {
    '1.3.1': { phi13_pi, phi13, x13_c, t_c },
    '1.3.2': { fe_nyquist },
    '1.3.3': { fe13, n13, x13, valeurs_distinctes },
    '1.3.4': { A, N_liste, q_liste, x13q },
    '1.3.5': {
      b_liste,
      rsb_theorique,
      rsb_pratique,
      ecart_rsb: rsb_pratique.map((v, k) => v - rsb_theorique[k]),
      rsb_continu: N_liste.map((N) => rsb(x13_c, quantifier(x13_c, A, N))),
      fe_test,
      n_test,
      x_test,
      rsb_fe_test: N_liste.map((N) => rsb(x_test, quantifier(x_test, A, N))),
      N_essai,
      rsb_essai: three(N_essai),
      rsb_theorique_essai: 6.02 * Math.log2(N_essai) + 1.76,
      b_courbe,
      rsb_courbe: [0, 1, 2].map((r) => cols.map((c) => c[r])),
    },
  }
}

export function tsTp1(p: TsTp1Params) {
  return { ...tsTp1Operations(p), ...tsTp1Sampling(p), ...tsTp1Quantization(p) }
}
