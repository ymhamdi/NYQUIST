/** The Traitement du signal TP2 page store: the submitted script + the engine model, and the handout's programmes. */
import source from '../../../matlab/signal/tp2_convolution.m?raw'
import p01c from '../../../matlab/signal/tp2_programme01_corrige.m?raw'
import p01f from '../../../matlab/signal/tp2_programme01_fascicule.m?raw'
import p02c from '../../../matlab/signal/tp2_programme02_corrige.m?raw'
import p02f from '../../../matlab/signal/tp2_programme02_fascicule.m?raw'
import { tsTp2PartA, tsTp2PartB } from '../../engine/tp/tsTp2'
import { createTpStore } from '../tpStore.svelte'

export const SCRIPT_NAME = 'tp2_convolution.m'
export const SCRIPT_SOURCE = source

/** the title on a programme's first comment line, as printed ("Programme 01 - Convolution linéaire" → "Programme 01") */
export const titleOf = (src: string) => src.split('\n')[0].replace(/^%\s*/, '').split(' - ')[0]

/** the handout's programmes, as printed and corrected (shown side by side) */
export const PROGRAMMES = {
  p01: { printed: p01f, fixed: p01c, printedName: 'tp2_programme01_fascicule.m', fixedName: 'tp2_programme01_corrige.m' },
  p02: { printed: p02f, fixed: p02c, printedName: 'tp2_programme02_fascicule.m', fixedName: 'tp2_programme02_corrige.m' },
}

type R = ReturnType<typeof tsTp2PartA> & ReturnType<typeof tsTp2PartB>

export const ts2 = createTpStore<R>('ts-tp2', source, {
  a: { keys: ['N', 'M', 'Nf', 'Mh'], outputs: ['A.1', 'A.2', 'A.3', 'A.4', 'A.5', 'A.6'], fn: tsTp2PartA },
  b: { keys: ['Nc', 'Nb'], outputs: ['B.1', 'B.2', 'B.3', 'B.4', 'B.6'], fn: tsTp2PartB },
})
