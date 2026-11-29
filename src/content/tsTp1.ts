/**
 * Traitement du signal TP1, statements transcribed word for word from photos
 * of the handout pages (source [TS-photo], no page numbers), typos included.
 * Numbering: parts 1.1, 1.2, 1.3; the cell id 1.2.3 is part 1.2, question 3.
 */
import { findQuestion, type Question, type TpMeta } from './types'

export const TP: TpMeta = {
  course: 'Traitement du signal',
  number: 1,
  title: 'Signaux discrets',
  pages: null,
  verified: true,
  photo: true,
  sourceNote: 'Énoncé transcrit mot à mot depuis des photos du fascicule.',
}

export const PARTS = [
  { id: '1.1', title: 'Opérations sur les signaux discrets' },
  { id: '1.2', title: 'Échantillonnage' },
  { id: '1.3', title: 'Quantification' },
] as const

const q = (id: string, text: string, types: Question['types'], readingNote?: string): Question => ({
  id,
  number: id.split('.')[2],
  text,
  page: null,
  source: 'Fascicule (photo), transcrit mot à mot',
  types,
  ...(readingNote ? { readingNote } : {}),
})

export const QUESTIONS: Question[] = [
  q('1.1.1', 'En utilisant la fonction "cos", générez un signal cosinus de période 5, pour les valeurs de temps t=0:0.01:30. En utilisant "plot", "xlabel" et "title", affichez le résultat avec la bonne échelle et un titre.', ['matlab']),
  q('1.1.2', 'En utilisant la fonction "sign", générez un signal carré de période 3. Affichez le résultat avec la bonne échelle, les unités (axe des abscisses) et un titre. Utilisez la fonction "axis" pour visualiser le signal entre -1.5 et 1.5 (amplitude).', ['matlab']),
  q('1.1.3', 'Additionnez les deux signaux générés auparavant (signal cosinus et onde carrée), et vérifiez que la période résultante de l’addition de ces deux signaux est égale au PPCM des deux périodes originales. Affichez le résultat, avec la bonne échelle, les unités (axe des abscisses) et un titre.', ['matlab', 'main']),
  q('1.1.4', 'Maintenant, utilisez la fonction "subplot" combinée avec "plot, de façon à pouvoir afficher les trois courbes sur la même fenêtre Matlab (encore une fois avec la bonne échelle, les unités (axe des abscisses) et un titre pour chaque courbe).', ['matlab']),
  q('1.2.1', 'Générer un signal sinusoïdal x(t) de période T0 = 1 ms et de durée tmax = 20 ms avec un incrément temporel de 20 µs. Tracer ce signal dans une fenêtre subplot(5,1,1).', ['matlab']),
  q('1.2.2', 'Échantillonner ce signal avec les fréquences d’échantillonnage fe valant 4kHz, 2kHz, 1.1kHz et 0.9kHz et tracer les signaux x[n] dans les fenêtres (5,1,k).', ['matlab']),
  q('1.2.3', 'Tracer les spectres des signaux générés à l’aide de l’instruction \'freqz\'.', ['matlab']),
  q('1.2.4', 'Observer et conclure.', ['interp', 'main']),
  q('1.3.1', 'Générer un signal sinusoïdal x(t) de période T0 = 1 ms et de durée tmax = 20 ms avec un incrément temporel de 20 µs.', ['matlab']),
  q('1.3.2', 'Déterminer fe la fréquence de Nyquist de ce signal.', ['main'], 'symbole flou sur la photo, lu « fe » (lecture probable)'),
  q('1.3.3', 'Échantillonner ce signal avec la fréquence d’échantillonnage 2 × fe.', ['matlab']),
  q('1.3.4', 'Quantifier les échantillons trouvés à la question précédente par un quantificateur linéaire (sans bruit de saturation) ayant N = 64 et 256 niveaux.', ['matlab']),
  q('1.3.5', 'Pour chaque valeur de N, déterminer le rapport signal-à-bruit de quantification. Exprimer les valeurs trouvées en dB et comparer le résultat pratique au résultat théorique.', ['main', 'matlab', 'interp']),
]

export const question = (id: string): Question => findQuestion(QUESTIONS, id)
export const questionsOf = (part: string): Question[] => QUESTIONS.filter((x) => x.id.startsWith(`${part}.`))
