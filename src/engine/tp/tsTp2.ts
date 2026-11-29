/**
 * Traitement du signal TP2: linear and circular convolution.
 * Mirrors matlab/signal/tp2_convolution.m cell by cell, with the same
 * variable names, and the handout's two programmes as printed and corrected
 * (matlab/signal/tp2_programme0{1,2}_{fascicule,corrige}.m) statement by
 * statement. Statement: photos of the handout, transcribed word for word.
 */
import { conv, fft, ifft, type Spectrum } from '../dsp'

export interface TsTp2Params {
  N: number
  M: number
  Nf: number
  Mh: number
  Nc: number
  Nb: number
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k)
const sum = (v: readonly number[]) => v.reduce((s, x) => s + x, 0)
const maxAbsDiff = (a: readonly number[], b: readonly number[]) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0)
const zeros = (n: number) => new Array<number>(Math.max(0, n)).fill(0)
const pow = (b: number, e: readonly number[]) => e.map((k) => b ** k)

function times(X: Spectrum, Y: Spectrum): Spectrum {
  return { re: X.re.map((a, i) => a * Y.re[i] - X.im[i] * Y.im[i]), im: X.re.map((a, i) => a * Y.im[i] + X.im[i] * Y.re[i]) }
}
/** real(ifft(fft(x, L) .* fft(g, L))) */
const fftConv = (x: readonly number[], g: readonly number[], L: number) => ifft(times(fft(x, L), fft(g, L))).re

/** Linear convolution by flipping g and sliding it along x (the script's conv_directe). */
export function convDirecte(x: readonly number[], g: readonly number[]): number[] {
  const N = x.length
  const M = g.length
  const gr = [...g].reverse()
  const xz = [...zeros(M - 1), ...x, ...zeros(M - 1)]
  return range(0, N + M - 2).map((n) => sum(gr.map((v, j) => xz[n + j] * v)))
}
/** Linear convolution by the fft, zero-padded to N + M − 1 (conv_fft). */
export const convFft = (x: readonly number[], g: readonly number[]) => fftConv(x, g, x.length + g.length - 1)
/** Circular convolution y(m) = Σ x(n) g(<m − n>_N) (conv_circulaire). */
export function convCirculaire(x: readonly number[], g: readonly number[]): number[] {
  const N = x.length
  return range(0, N - 1).map((m) => sum(x.map((v, n) => v * g[(((m - n) % N) + N) % N])))
}
/** Circular convolution by the fft, without zeros (conv_circulaire_fft). */
export const convCirculaireFft = (x: readonly number[], g: readonly number[]) => fftConv(x, g, x.length)

/** Closed form of f(n) = e^(αn) (length Nf) * h(n) = e^(−αn) (length Mh): geometric sums. */
export function linearClosedForm(Nf: number, Mh: number, a5 = 0.1) {
  const r = Math.exp(2 * a5)
  const n5 = range(0, Nf + Mh - 2)
  const k1 = n5.map((n) => Math.max(0, n - Mh + 1))
  const k2 = n5.map((n) => Math.min(n, Nf - 1))
  const y_analytique = n5.map((n, i) => (Math.exp(-a5 * n) * (r ** k1[i] - r ** (k2[i] + 1))) / (1 - r))
  return { r, n5, k1, k2, y_analytique }
}
/** Closed form of the circular convolution of e^(αn) and e^(−αn), both of length Nb. */
export function circularClosedForm(Nb: number, a5 = 0.1) {
  const r = Math.exp(2 * a5)
  const m4 = range(0, Nb - 1)
  const yb_analytique = m4.map((m) => (Math.exp(-a5 * m) * (1 - r ** (m + 1) + Math.exp(-a5 * Nb) * (r ** (m + 1) - r ** Nb))) / (1 - r))
  return { m4, yb_analytique }
}

/** Part A: linear convolution (routine, lengths, fft, closed form of f*h). */
export function tsTp2PartA(p: Pick<TsTp2Params, 'N' | 'M' | 'Nf' | 'Mh'>) {
  const { N, M, Nf, Mh } = p
  const y_test = convDirecte([1, 2, 3], [1, 1, 1])
  const x = new Array<number>(N).fill(1)
  const g = pow(0.7, range(0, M - 1))
  const y = convDirecte(x, g)
  const y_fft = convFft(x, g)
  const L_court = Math.max(N, M)
  const y_sans_zeros = fftConv(x, g, L_court)
  const a5 = 0.1
  const cf = linearClosedForm(Nf, Mh, a5)
  const f = range(0, Nf - 1).map((n) => Math.exp(a5 * n))
  const h = range(0, Mh - 1).map((n) => Math.exp(-a5 * n))
  const y_fh = convDirecte(f, h)
  const y_fh_fft = convFft(f, h)
  return {
    'A.1': { y_test, ecart_test: maxAbsDiff(y_test, conv([1, 2, 3], [1, 1, 1])) },
    'A.2': { N, M, x, g, y, n_y: range(0, y.length - 1) },
    'A.3': { longueur_y: y.length, longueur_attendue: M + N - 1 },
    'A.4': { y_fft, ecart_fft: maxAbsDiff(y_fft, y), L_court, y_sans_zeros, ecart_sans_zeros: maxAbsDiff(y_sans_zeros, y.slice(0, L_court)) },
    'A.5': { Nf, Mh, a5, ...cf },
    'A.6': {
      f,
      h,
      y_fh,
      longueur_fh: y_fh.length,
      ecart_analytique: maxAbsDiff(y_fh, cf.y_analytique),
      y_fh_fft,
      ecart_fh_fft: maxAbsDiff(y_fh_fft, y_fh),
    },
  }
}

/** Part B: circular convolution (constant x, fft, folding, closed form). */
export function tsTp2PartB(p: Pick<TsTp2Params, 'Nc' | 'Nb'>) {
  const { Nc, Nb } = p
  const xc = new Array<number>(Nc).fill(1)
  const gc = pow(0.7, range(0, Nc - 1))
  const yc = convCirculaire(xc, gc)
  const somme_g = (1 - 0.7 ** Nc) / (1 - 0.7)
  const yc_fft = convCirculaireFft(xc, gc)
  const y_lin = conv(xc, gc)
  const y_replie = y_lin.slice(0, Nc).map((v, i) => (i < Nc - 1 ? v + y_lin[Nc + i] : v))
  const a5 = 0.1
  const cf = circularClosedForm(Nb, a5)
  const fb = range(0, Nb - 1).map((n) => Math.exp(a5 * n))
  const hb = range(0, Nb - 1).map((n) => Math.exp(-a5 * n))
  const yb = convCirculaire(fb, hb)
  const yb_fft = convCirculaireFft(fb, hb)
  return {
    'B.1': { Nc, xc, gc, yc, somme_g, ecart_somme: Math.max(...yc.map((v) => Math.abs(v - somme_g))) },
    'B.2': { yc_fft, ecart_circ_fft: maxAbsDiff(yc_fft, yc), y_lin, y_replie, ecart_repliement: maxAbsDiff(y_replie, yc) },
    'B.3': { longueur_yc: yc.length },
    'B.4': { Nb, ...cf },
    'B.6': { fb, hb, yb, longueur_yb: yb.length, ecart_b_analytique: maxAbsDiff(yb, cf.yb_analytique), yb_fft, ecart_b_fft: maxAbsDiff(yb_fft, yb) },
  }
}

export function tsTp2(p: TsTp2Params) {
  return { ...tsTp2PartA(p), ...tsTp2PartB(p) }
}

/**
 * Programme 01 of the handout, statement by statement: as printed
 * (n = 0:20, loop up to rg+rx−1, fft padding rx and rg) or corrected
 * (n = 0:19, loop up to rg+rx−2, padding rx−1 and rg−1). Errata E-TS13.
 */
export function programme01(corrige: boolean) {
  const n = range(0, corrige ? 19 : 20)
  const x = new Array<number>(10).fill(1)
  const g = pow(0.7, n)
  const gg = [...g].reverse()
  const rg = g.length
  const rx = x.length
  const g1loop = [...gg, ...zeros(rx)]
  const x1loop = [...zeros(rg), ...x]
  const y: number[] = []
  let h: number[] = []
  const kEnd = corrige ? rg + rx - 2 : rg + rx - 1
  for (let k = 0; k <= kEnd; k++) {
    h = [...zeros(k + 1), ...g1loop.slice(0, g1loop.length - k - 1)]
    y[k] = sum(h.map((v, i) => v * x1loop[i]))
  }
  const g1 = [...g, ...zeros(corrige ? rx - 1 : rx)]
  const x1 = [...x, ...zeros(corrige ? rg - 1 : rg)]
  const fx1 = fft(x1)
  const fg1 = fft(g1)
  const fx1g1 = times(fx1, fg1)
  return {
    entete: { n, x, g, gg, rg, rx, g1, x1, k: kEnd, h, y, fx1, fg1, fx1g1, y1: ifft(fx1g1).re },
  }
}

/**
 * Programme 02 of the handout, statement by statement: as printed (k = 0
 * … N, the k = 0 value stored in y(1) and overwritten at k = 1) or
 * corrected (k = 0 … N−1, y(k+1) = y(m) for m = k). Errata E-TS14.
 */
export function programme02(corrige: boolean) {
  const n = range(0, 9)
  const x = new Array<number>(10).fill(1)
  const g = pow(0.7, n)
  const gg = [...g].reverse()
  const N = x.length
  const y: number[] = []
  let h: number[] = []
  /** y(1) after the k = 0 step of the printed loop (before it is overwritten) */
  let premier = NaN
  const kEnd = corrige ? N - 1 : N
  for (let k = 0; k <= kEnd; k++) {
    if (corrige) {
      h = [...gg.slice(N - k - 1), ...gg.slice(0, N - k - 1)]
      y[k] = sum(x.map((v, i) => v * h[i]))
    } else if (k === 0) {
      h = gg
      y[0] = sum(x.map((v, i) => v * gg[i]))
      premier = y[0]
    } else {
      h = [...gg.slice(N - k), ...gg.slice(0, N - k)]
      y[k - 1] = sum(x.map((v, i) => v * h[i]))
    }
  }
  const fx = fft(x)
  const fg = fft(g)
  const fxg = times(fx, fg)
  return {
    entete: { n, x, g, gg, k: kEnd, h, y, fx, fg, fxg, y1: ifft(fxg).re },
    /** engine only: the value the printed loop writes first into y(1) */
    premier,
  }
}
