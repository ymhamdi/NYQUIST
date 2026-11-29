/**
 * Traitement du signal TP2, statements transcribed word for word from photos
 * of the handout pages (source [TS-photo], no page numbers), typos included.
 * Numbering as printed: A.1-A.6, B.1-B.4 and B.6 (there is no B.5).
 * The handout's Programme 01 and 02 are in matlab/signal/tp2_programme0*.m.
 */
import { findQuestion, type Question, type TpMeta } from './types'

export const TP: TpMeta = {
  course: 'Traitement du signal',
  number: 2,
  title: 'Convolution des signaux numériques',
  pages: null,
  verified: true,
  photo: true,
  sourceNote: 'Énoncé transcrit mot à mot depuis des photos du fascicule.',
}

/** the note printed at the top of the TP (what a compte rendu must contain) */
export const NOTE =
  'Chaque groupe doit rédiger un compte rendu. Pour se faire, chaque groupe doit copier toutes les figures dans un document word. De plus, un compte rendu doit contenir tous les programmes, le calcul analytique, les commentaires, les démonstrations, les résultats, ainsi que les conclusions. Les comptes rendus doivent être dressé à l’enseignent lors de la prochaine séance de TP.'

export const INTRO_A = [
  'Le produit de convolution est la base de tout le traitement linéaire des signaux. Son expression pour des signaux numériques est :',
  'Considérant un signal x(n) de longueur N et un signal g(n) de longueur M.',
]
export const INTRO_B = 'Le produit de convolution circulaire de deux suites de longueur N est donné par :'

const q = (id: string, text: string, types: Question['types']): Question => ({ id, number: id.split('.')[1], text, page: null, source: 'Fascicule (photo), transcrit mot à mot', types })

export const QUESTIONS: Question[] = [
  q('A.1', 'Proposer une routine Matlab qui met en œuvre la convolution discrète ; Pour faire le reversement temporel, utiliser la commande fliplr.', ['matlab']),
  q('A.2', 'Utiliser cette routine pour le calcul du produit de convolution des deux signaux x(n) et g(n) donnés par : x(n) = 1 pour 0 ≤ n ≤ N−1 ; 0 ailleurs, N=10 ; g(n) = 0,7^n 0 ≤ n ≤ M−1 ; 0 ailleurs, M=2N', ['matlab']),
  q('A.3', 'Vérifier que la longueur du signal y(n) = x(n) * g(n) est de « M+N-1 » ;', ['main', 'matlab']),
  q('A.4', 'Proposer une routine Matlab pour le calcul de la convolution linéaire en utilisant la fft.', ['matlab']),
  q('A.5', 'Calculer analytiquement la convolution discrète des séquences suivantes : f(n) = exp(0.1n) 0 ≤ n ≤ M−1 ; 0 ailleurs, N=3 ; h(n) = exp(−0.1n) 0 ≤ n ≤ M−1 ; 0 ailleurs, M=2N', ['main']),
  q('A.6', 'Répéter la partie A pour les deux séquences f(n) et h(n).', ['matlab']),
  q('B.1', 'Proposer une routine Matlab pour calculer la convolution circulaire y(n) des deux suites x(n), g(n) données par. x(n) = 1 pour 0 ≤ n ≤ M−1 ; 0 ailleurs ; g(n) = 0,7^n 0 ≤ n ≤ M−1 ; 0 ailleurs, M=N=10', ['matlab', 'main']),
  q('B.2', 'Proposer une routine Matlab pour le calcul de la convolution circulaire des suites précédentes en utilisant la fft.', ['matlab']),
  q('B.3', 'Vérifier que la longueur du signal résultant y(n) est N.', ['matlab']),
  q('B.4', 'Calculer analytiquement la convolution circulaire des séquences suivantes : f(n) = exp(0.1n) 0 ≤ n ≤ M−1 ; 0 ailleurs, N=3 ; h(n) = exp(−0.1n) 0 ≤ n ≤ M−1 ; 0 ailleurs, M=N', ['main']),
  q('B.6', 'Répéter la partie B pour les deux séquences f(n) et h(n).', ['matlab']),
]

export const question = (id: string): Question => findQuestion(QUESTIONS, id)
export const questionsOf = (part: 'A' | 'B'): Question[] => QUESTIONS.filter((x) => x.id.startsWith(`${part}.`))
