<script lang="ts">
  /** Compte rendu of Traitement du signal TP1 (shared shell, the required contents, the three parts, the conclusions). */
  import { TP } from '../../content/tsTp1'
  import { fmt } from '../../lib/format'
  import { SCRIPT_NAME, ts1 } from '../../lib/stores/tsTp1.svelte'
  import ReportContents from '../ReportContents.svelte'
  import ReportShell from '../ReportShell.svelte'
  import Part11 from './Part11.svelte'
  import Part12 from './Part12.svelte'
  import Part13 from './Part13.svelte'

  interface Props {
    errataBase: string
    tpHref: string
  }
  let { errataBase, tpHref }: Props = $props()
  const LABELS: Record<string, string> = {
    tfin: 'Durée observée (partie 1.1)',
    T1: 'Période du cosinus (1.1)',
    T2: 'Période du carré (1.1)',
    phi_pi: 'Phase du sinus / π (1.2)',
    fe_liste: "Fréquences d'échantillonnage (1.2)",
    nfft: 'Points de freqz (1.2)',
    fe_essai: 'Fréquence essayée en plus (1.2)',
    phi13_pi: 'Phase du sinus / π (1.3)',
    N_liste: 'Nombres de niveaux (1.3)',
    fe_test: 'fe non multiple de f₀ (1.3)',
    N_essai: 'Nombre de niveaux essayé en plus (1.3)',
  }
  const r = $derived(ts1.result)
  const p = $derived(r['1.1.3'])
  const s = $derived(r['1.2.4'])
  const fe = $derived(r['1.2.2'].fe_liste)
  const f0 = $derived(r['1.2.1'].f0)
  const q = $derived(r['1.3.5'])
  const N = $derived(r['1.3.4'].N_liste)
  const CONTENTS = [
    { what: 'Les figures', where: 'sous chaque question, aux valeurs choisies', href: '#partie-1.1' },
    { what: 'Les programmes', where: 'le script MATLAB complet, en annexe', href: '#annexe' },
    { what: 'Le calcul analytique', where: 'le calcul à la main sous chaque question (PPCM, repliement, RSB)', href: '#q-1.3.5' },
    { what: 'Les commentaires', where: 'les explications des questions et vos observations', href: '#observations' },
    { what: 'Les démonstrations', where: 'période de la somme, fréquence vue, formule du RSB', href: '#q-1.1.3' },
    { what: 'Les résultats', where: 'valeurs et tableaux de chaque question', href: '#q-1.2.4' },
    { what: 'Les conclusions', where: 'la section Conclusions', href: '#conclusions' },
  ]
</script>

<ReportShell store={ts1} tp={TP} scriptName={SCRIPT_NAME} labels={LABELS} valuesNote="Le fascicule ne dit pas sinus ou cosinus, ni l'amplitude A ; la phase et les essais en plus sont des choix" {errataBase} {tpHref}>
  <ReportContents items={CONTENTS} />
  <Part11 report />
  <Part12 report {errataBase} />
  <Part13 report {errataBase} />
  <section aria-labelledby="conclusions">
    <h2 id="conclusions">Conclusions</h2>
    <ul>
      <li>
        La somme d'un cosinus de période {fmt(r['1.1.1'].T1)} s et d'un carré de période {fmt(r['1.1.2'].T2)} s a pour période leur PPCM, {fmt(p.P_ppcm)} s
        {Number.isFinite(p.P_mesuree) ? `: le décalage mesuré sur les échantillons le confirme (${fmt(p.P_mesuree)} s)` : ''}.
      </li>
      <li>
        Échantillonner à fe ne garde la fréquence f₀ = {fmt(f0)} Hz que si fe > 2f₀ : à {fe.map((x) => fmt(x)).join(', ')} Hz, on voit {s.f_vue.map((x) => fmt(x)).join(', ')}
        Hz. À fe = 2f₀, le résultat dépend de la phase ; en dessous, la fréquence se replie.
      </li>
      <li>
        Quantifier sur N = {N.join(' et ')} niveaux donne en théorie {q.rsb_theorique.map((x) => fmt(x, 4)).join(' et ')} dB ({fmt(20 * Math.log10(2), 3)}·b + {fmt(10 * Math.log10(1.5), 3)}). Sur les échantillons à {fmt(r['1.3.3'].fe13 / f0)}·f₀, on
        mesure {q.rsb_pratique.map((x) => fmt(x, 4)).join(' et ')} dB : trop peu de valeurs distinctes pour que l'erreur soit uniforme. La formule se vérifie quand les échantillons
        balaient toutes les phases ({q.rsb_fe_test.map((x) => fmt(x, 4)).join(' et ')} dB à fe = {fmt(q.fe_test)} Hz).
      </li>
    </ul>
  </section>
</ReportShell>
