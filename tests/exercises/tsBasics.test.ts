/**
 * Mode DS, Traitement du signal TP1 and TP2: the toolbox-path answers
 * (samples compared with folded sines, quantizer, convolution routines)
 * agree with the closed forms, for many seeds.
 */
import { describe, expect, it } from 'vitest'
import { makeExercise, type ExerciseKind } from '../../src/exercises/tsExercises'

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b))
const SEEDS = 300

describe('Mode DS, Traitement du signal TP1 and TP2', () => {
  const kinds: ExerciseKind[] = ['echantillonnage', 'quantification', 'convolution']
  for (const kind of kinds) {
    it(`${kind}: ${SEEDS} seeds, finite, deterministic, toolbox = closed form`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const ex = makeExercise(seed, kind)
        expect(makeExercise(seed, kind)).toEqual(ex)
        for (const it of ex.items) expect(Number.isFinite(it.answer), `${kind} #${seed} ${it.id}`).toBe(true)
        const g = ex.given!
        const by = Object.fromEntries(ex.items.map((i) => [i.id, i.answer]))
        if (kind === 'echantillonnage') {
          // frequency seen = |f0 − fe·round(f0/fe)|
          expect(close(by.seen, Math.abs(g.f0 - g.fe * Math.round(g.f0 / g.fe)), 1e-9), `seen #${seed}`).toBe(true)
          expect(by.alias, `alias #${seed}`).toBe(g.fe > 2 * g.f0 ? 1 : 0)
        } else if (kind === 'quantification') {
          expect(close(by.q, (2 * g.A) / g.N), `q #${seed}`).toBe(true)
          expect(close(by.th, 10 * Math.log10(1.5) + 20 * Math.log10(2) * g.b, 1e-3), `theory #${seed}`).toBe(true)
          // a sine sweeping every phase follows the formula
          expect(Math.abs(g.measured - g.theory), `measured #${seed}`).toBeLessThan(1.5)
        } else {
          const geo = (from: number, to: number) => (g.a ** from - g.a ** (to + 1)) / (1 - g.a)
          expect(by.len, `len #${seed}`).toBe(g.N + g.M - 1)
          const k = Math.min(2, g.N + g.M - 2)
          expect(close(by.yk, geo(Math.max(0, k - g.N + 1), Math.min(k, g.M - 1))), `y(k) #${seed}`).toBe(true)
          expect(close(by.ymax, geo(0, Math.min(g.N, g.M) - 1)), `ymax #${seed}`).toBe(true)
          expect(close(by.yc, (1 - g.a ** g.L) / (1 - g.a)), `circular #${seed}`).toBe(true)
        }
      }
    })
  }
})
