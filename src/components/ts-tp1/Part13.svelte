<script lang="ts">
  /** Traitement du signal TP1, part 1.3: Nyquist frequency, sampling, linear quantization, practical vs theoretical SNR. Every number comes from the engine. */
  import { PARTS, question } from '../../content/tsTp1'
  import { nyquistFrequency, quantSnr } from '../../derive/signalBasics'
  import { fmt } from '../../lib/format'
  import { SCRIPT_NAME, SCRIPT_SOURCE, ts1 } from '../../lib/stores/tsTp1.svelte'
  import CodeCell from '../CodeCell.svelte'
  import Derivation from '../Derivation.svelte'
  import ParamSlider from '../ParamSlider.svelte'
  import Plot from '../Plot.svelte'
  import Predict from '../Predict.svelte'
  import QuestionHead from '../QuestionHead.svelte'

  interface Props {
    report?: boolean
    errataBase: string
  }
  let { report = false, errataBase }: Props = $props()
  const v = ts1.values
  $effect(() => ts1.restore())
  const spec = (n: string) => ts1.specs.find((s) => s.name === n)!
  const r = $derived(ts1.result)
  const c1 = $derived(r['1.3.1'])
  const c2 = $derived(r['1.3.2'])
  const c3 = $derived(r['1.3.3'])
  const c4 = $derived(r['1.3.4'])
  const c5 = $derived(r['1.3.5'])
  const part = PARTS[2]
  const f0 = $derived(c2.fe_nyquist / 2)
  const T0 = $derived(1 / f0)
  const tn = $derived(c3.n13.map((n) => (n / c3.fe13) * 1e3))
  const tc = $derived(c1.t_c.map((t) => t * 1e3))
  /** step of the "continuous" grid, in µs */
  const stepUs = $derived((c1.t_c[1] - c1.t_c[0]) * 1e6)
  const theoryLabel = `théorie ${fmt(20 * Math.log10(2), 3)}·b + ${fmt(10 * Math.log10(1.5), 3)}`
  const snrCase = (k: number) => ({
    N: c4.N_liste[k],
    A: c4.A,
    theory: c5.rsb_theorique[k],
    practical: c5.rsb_pratique[k],
    distinct: c3.valeurs_distinctes,
    ratio: c3.fe13 / f0,
    continuous: c5.rsb_continu[k],
    perPeriod: Math.round(T0 / (c1.t_c[1] - c1.t_c[0])),
    stepUs: (c1.t_c[1] - c1.t_c[0]) * 1e6,
    feTest: c5.fe_test,
    testDuration: (c5.n_test.length - 1) / c5.fe_test,
    testSnr: c5.rsb_fe_test[k],
  })
</script>

<section aria-labelledby="partie-1.3">
  <h2 id="partie-1.3">{part.id} {part.title}</h2>
  {#if !report}
    <div class="card params no-print" role="group" aria-label="Réglages de la partie 1.3">
      <div class="grid">
        <ParamSlider spec={spec('phi13_pi')} values={v} label="Phase du sinus, en multiples de π" />
        <ParamSlider spec={spec('fe_test')} values={v} label="fe non multiple de f₀ (essai sur 1 s)" />
        <ParamSlider spec={spec('N_essai')} values={v} label="Un autre nombre de niveaux à essayer" />
      </div>
    </div>
  {:else}
    <p class="card">
      Valeurs utilisées : phase {fmt(c1.phi13_pi, 3)}·π ; N = {c4.N_liste.join(' et ')} niveaux sur [−A, A], A = {fmt(c4.A)} (non donnée) ; essai à fe = {fmt(c5.fe_test)} Hz et
      N = {c5.N_essai}.
    </p>
  {/if}

  <article>
    <QuestionHead q={question('1.3.1')} part={part.id} />
    <Predict always={report} id="ts1-1.3.1" kind="number" prompt="Combien de points par période compte ce signal ?" expected={T0 / (c1.t_c[1] - c1.t_c[0])} tolerance={0.001}>
      <p>Même signal qu'en partie {PARTS[1].id} : période T₀ = {fmt(T0 * 1e3)} ms, pas de {fmt((c1.t_c[1] - c1.t_c[0]) * 1e6)} µs, soit {fmt(T0 / (c1.t_c[1] - c1.t_c[0]))} points par période.</p>
      <Plot series={[{ x: tc, y: c1.x13_c, label: 'x(t)', color: 1 }]} xLabel="t (ms)" yLabel="x(t)" summary={`Le sinus de période ${fmt(T0 * 1e3)} ms, pas de ${fmt(stepUs)} µs.`} height={200} />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.3.1" filename={SCRIPT_NAME} needs={['1.2.1']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.3.2')} part={part.id} />
    <p class="note">
      Le symbole est flou sur la photo ; c'est le même que le « fe » de la question 1.2.2 : lecture probable. Le fascicule nomme ainsi la fréquence d'échantillonnage minimale, alors
      qu'au sens usuel la fréquence de Nyquist vaut fe/2 (<a href={`${errataBase}#E-TS2`}>errata E-TS2</a>).
    </p>
    <Predict always={report} id="ts1-1.3.2" kind="number" prompt="Quelle est la « fréquence de Nyquist » fe de ce signal, au sens du fascicule ?" expected={c2.fe_nyquist} tolerance={0.001} unit="Hz">
      <Derivation steps={nyquistFrequency(f0, c2.fe_nyquist)} />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.3.2" filename={SCRIPT_NAME} needs={['1.2.1']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.3.3')} part={part.id} />
    <Predict always={report} id="ts1-1.3.3" kind="number" prompt={`À ${fmt(c3.fe13)} Hz, combien de valeurs distinctes prennent les échantillons ?`} expected={c3.valeurs_distinctes} tolerance={0}>
      <p>
        2 × fe = {fmt(c3.fe13)} Hz = {fmt(c3.fe13 / f0)}·f₀ : {fmt(c3.fe13 / f0)} échantillons par période, toujours aux mêmes phases. Les {c3.x13.length} échantillons ne prennent
        que {c3.valeurs_distinctes} valeurs distinctes. C'est ce qui décidera du bruit de quantification.
      </p>
      <Plot
        series={[
          { x: tc, y: c1.x13_c, label: 'x(t)', color: 6 },
          { x: tn, y: c3.x13, kind: 'stem', label: 'x[n]', color: 2 },
        ]}
        xLabel="t (ms)"
        yLabel="x[n]"
        summary={`${c3.x13.length} échantillons à ${fmt(c3.fe13)} Hz, ${c3.valeurs_distinctes} valeurs distinctes.`}
        height={200}
      />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.3.3" filename={SCRIPT_NAME} needs={['1.2.1', '1.3.1', '1.3.2']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.3.4')} part={part.id} />
    <Predict always={report} id="ts1-1.3.4" kind="number" prompt={`Quel est le pas de quantification q pour N = ${c4.N_liste[0]} niveaux ?`} expected={c4.q_liste[0]} tolerance={0.001}>
      <p>
        Quantificateur linéaire à N niveaux sur [−A, A] (A = {fmt(c4.A)}, non donnée) : q = 2A/N = {c4.q_liste.map((q) => fmt(q, 4)).join(' et ')} pour N =
        {c4.N_liste.join(' et ')}. Chaque échantillon est remplacé par le milieu de son intervalle ; « sans bruit de saturation » : |x| ≤ A, rien ne déborde.
      </p>
      <Plot
        series={[
          { x: tn, y: c3.x13, kind: 'points', label: 'x[n]', color: 2 },
          { x: tn, y: c4.x13q[0], kind: 'stairs', label: `x_q, N = ${c4.N_liste[0]}`, color: 3 },
        ]}
        xLabel="t (ms)"
        yLabel="x"
        summary={`Échantillons et leur valeur quantifiée sur ${c4.N_liste[0]} niveaux.`}
        height={200}
      />
      <Plot
        series={c4.N_liste.map((N, k) => ({ x: tn, y: c4.x13q[k].map((q, i) => q - c3.x13[i]), kind: 'stem' as const, label: `erreur, N = ${N}`, color: k + 4 }))}
        xLabel="t (ms)"
        yLabel="e = x_q − x"
        summary="Erreur de quantification de chaque échantillon : toujours la même amplitude, plus ou moins un demi-pas."
        height={200}
      />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.3.4" filename={SCRIPT_NAME} needs={['1.3.3']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.3.5')} part={part.id} />
    <Predict always={report} id="ts1-1.3.5" kind="number" prompt={`Que donne la formule théorique pour N = ${c4.N_liste[0]} niveaux (en dB) ?`} expected={c5.rsb_theorique[0]} tolerance={0.01} unit="dB">
      <Derivation steps={quantSnr(snrCase(0))} title={`Calcul à la main, N = ${c4.N_liste[0]}`} />
      <div class="table-wrap">
        <table class="num">
          <caption>Rapport signal-à-bruit de quantification (dB)</caption>
          <thead><tr><th>N</th><th>b (bits)</th><th>théorique</th><th>pratique, fe = {fmt(c3.fe13)} Hz</th><th>écart</th><th>pas de {fmt(stepUs)} µs</th><th>fe = {fmt(c5.fe_test)} Hz, {fmt((c5.n_test.length - 1) / c5.fe_test)} s</th></tr></thead>
          <tbody>
            {#each c4.N_liste as N, k (N)}
              <tr>
                <td>{N}</td>
                <td>{fmt(c5.b_liste[k])}</td>
                <td>{fmt(c5.rsb_theorique[k], 4)}</td>
                <td>{fmt(c5.rsb_pratique[k], 4)}</td>
                <td>{fmt(c5.ecart_rsb[k], 3)}</td>
                <td>{fmt(c5.rsb_continu[k], 4)}</td>
                <td>{fmt(c5.rsb_fe_test[k], 4)}</td>
              </tr>
            {/each}
            <tr class="essai">
              <td>{c5.N_essai}</td>
              <td>{fmt(Math.log2(c5.N_essai))}</td>
              <td>{fmt(c5.rsb_theorique_essai, 4)}</td>
              <td>{fmt(c5.rsb_essai[0], 4)}</td>
              <td>{fmt(c5.rsb_essai[0] - c5.rsb_theorique_essai, 3)}</td>
              <td>{fmt(c5.rsb_essai[1], 4)}</td>
              <td>{fmt(c5.rsb_essai[2], 4)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Plot
        series={[
          { x: c5.b_courbe, y: c5.b_courbe.map((b) => 6.02 * b + 1.76), label: theoryLabel, color: 6, dashed: true },
          { x: c5.b_courbe, y: c5.rsb_courbe[0], kind: 'points', label: `fe = ${fmt(c3.fe13)} Hz`, color: 2 },
          { x: c5.b_courbe, y: c5.rsb_courbe[1], label: `pas de ${fmt(stepUs)} µs`, color: 1 },
          { x: c5.b_courbe, y: c5.rsb_courbe[2], label: `fe = ${fmt(c5.fe_test)} Hz`, color: 3 },
        ]}
        xLabel="b = log₂N (bits)"
        yLabel="RSB (dB)"
        summary="Rapport signal-à-bruit en fonction du nombre de bits : la formule suit le signal qui balaie toutes les phases, pas les échantillons à 4f₀."
        height={260}
      />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.3.5" filename={SCRIPT_NAME} needs={['1.3.1', '1.3.3', '1.3.4']} />
    </Predict>
  </article>
</section>

<style>
  .params {
    margin: 1rem 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: 0.8rem 1.4rem;
  }
  article {
    margin-top: 2rem;
  }
  .table-wrap {
    overflow-x: auto;
  }
  caption {
    text-align: left;
    font-weight: 600;
    margin-bottom: 0.3rem;
  }
  .essai td {
    font-style: italic;
  }
</style>
