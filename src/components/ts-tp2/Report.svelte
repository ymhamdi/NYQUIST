<script lang="ts">
  /** Compte rendu of Traitement du signal TP2 (shared shell, the contents the handout requires, parts A and B, the conclusions). */
  import { TP } from '../../content/tsTp2'
  import { programme01, programme02 } from '../../engine/tp/tsTp2'
  import { fmt } from '../../lib/format'
  import { SCRIPT_NAME, ts2 } from '../../lib/stores/tsTp2.svelte'
  import ReportContents from '../ReportContents.svelte'
  import ReportShell from '../ReportShell.svelte'
  import PartA from './PartA.svelte'
  import PartB from './PartB.svelte'

  interface Props {
    errataBase: string
    tpHref: string
  }
  let { errataBase, tpHref }: Props = $props()
  const LABELS: Record<string, string> = {
    N: 'Longueur N de x (A.2 à A.4)',
    M: 'Longueur M de g (A.2 à A.4)',
    Nf: 'Longueur de f (A.5, A.6)',
    Mh: 'Longueur de h (A.5, A.6)',
    Nc: 'Longueur commune N = M (B.1 à B.3)',
    Nb: 'Longueur commune de f et h (B.4, B.6)',
  }
  const r = $derived(ts2.result)
  const A2 = $derived(r['A.2'])
  const A4 = $derived(r['A.4'])
  const B1 = $derived(r['B.1'])
  const p1 = programme01(false).entete
  const p2 = programme02(false)
  const CONTENTS = [
    { what: 'Toutes les figures', where: 'sous chaque question, aux valeurs choisies (le .docx les copie dans un document Word)', href: '#partie-A' },
    { what: 'Tous les programmes', where: 'les programmes 01 et 02, tels qu’imprimés et corrigés, les routines et le script complet en annexe', href: '#q-A.1' },
    { what: 'Le calcul analytique', where: 'A.5 et B.4, et le calcul à la main sous chaque question', href: '#q-A.5' },
    { what: 'Les commentaires', where: 'les explications des questions et vos observations', href: '#observations' },
    { what: 'Les démonstrations', where: 'longueur N + M − 1 (A.3), zéros de la fft (A.4), y(m) constant (B.1), repliement (B.2)', href: '#q-A.3' },
    { what: 'Les résultats', where: 'valeurs, tableaux et écarts de chaque question', href: '#q-A.6' },
    { what: 'Les conclusions', where: 'la section Conclusions', href: '#conclusions' },
  ]
</script>

<ReportShell store={ts2} tp={TP} scriptName={SCRIPT_NAME} labels={LABELS} valuesNote="Les longueurs sont celles du fascicule par défaut ; f et h de la question A.5 sont lues avec les longueurs N et M = 2N" {errataBase} {tpHref}>
  <ReportContents items={CONTENTS} own />
  <PartA report {errataBase} />
  <PartB report {errataBase} />
  <section aria-labelledby="conclusions">
    <h2 id="conclusions">Conclusions</h2>
    <ul>
      <li>
        La convolution linéaire de suites de longueurs N = {A2.N} et M = {A2.M} a N + M − 1 = {A2.y.length} échantillons. La routine avec fliplr, conv et la fft donnent le même
        résultat, à condition de compléter par des zéros jusqu'à N + M − 1 : sans eux, la fft replie la fin sur le début (écart {fmt(A4.ecart_sans_zeros, 4)}).
      </li>
      <li>
        La convolution circulaire de deux suites de longueur N a N échantillons ; c'est la convolution linéaire repliée modulo N, et la fft la calcule sans zéros. Avec x constant,
        chaque échantillon vaut la somme des g : {fmt(B1.somme_g, 6)}.
      </li>
      <li>Les formules fermées de A.5 et B.4, des sommes géométriques, retrouvent les résultats des routines aux arrondis près.</li>
      <li>
        Programmes du fascicule : le premier (convolution linéaire) calcule {p1.y.length} valeurs au lieu de {p1.rg + p1.rx - 1} avec un g de {p1.g.length} échantillons ; le second (convolution circulaire) tourne une fois de trop mais
        donne le bon résultat ({p2.entete.y.length} valeurs). Les versions corrigées figurent ci-dessus.
      </li>
    </ul>
  </section>
</ReportShell>
