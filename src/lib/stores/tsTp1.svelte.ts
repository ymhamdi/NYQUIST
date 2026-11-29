/** The Traitement du signal TP1 page store: the submitted script + the engine model, one part per section. */
import source from '../../../matlab/signal/tp1_signaux_discrets.m?raw'
import { tsTp1Operations, tsTp1Quantization, tsTp1Sampling } from '../../engine/tp/tsTp1'
import { createTpStore } from '../tpStore.svelte'

export const SCRIPT_NAME = 'tp1_signaux_discrets.m'
export const SCRIPT_SOURCE = source

type R = ReturnType<typeof tsTp1Operations> & ReturnType<typeof tsTp1Sampling> & ReturnType<typeof tsTp1Quantization>

export const ts1 = createTpStore<R>('ts-tp1', source, {
  operations: { keys: ['tfin', 'T1', 'T2'], outputs: ['1.1.1', '1.1.2', '1.1.3', '1.1.4'], fn: tsTp1Operations },
  sampling: { keys: ['phi_pi', 'fe_liste', 'nfft', 'fe_essai'], outputs: ['1.2.1', '1.2.2', '1.2.3', '1.2.4'], fn: tsTp1Sampling },
  quantization: { keys: ['phi13_pi', 'N_liste', 'fe_test', 'N_essai'], outputs: ['1.3.1', '1.3.2', '1.3.3', '1.3.4', '1.3.5'], fn: tsTp1Quantization },
})
