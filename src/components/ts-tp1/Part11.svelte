<script lang="ts">
  /** Traitement du signal TP1, part 1.1: cosine, square wave, their sum and its period. Every number comes from the engine. */
  import { PARTS, question } from '../../content/tsTp1'
  import { periodOfSum, signTransitions } from '../../derive/signalBasics'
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
  }
  let { report = false }: Props = $props()
  const v = ts1.values
  $effect(() => ts1.restore())
  const spec = (n: string) => ts1.specs.find((s) => s.name === n)!
  const r = $derived(ts1.result)
  const c1 = $derived(r['1.1.1'])
  const c2 = $derived(r['1.1.2'])
  const c3 = $derived(r['1.1.3'])
  const part = PARTS[0]
  /** the multiples of the period inside the window, as vertical rules */
  const periods = $derived(Array.from({ length: Math.floor(c1.tfin / c3.P_ppcm) }, (_, k) => ({ at: (k + 1) * c3.P_ppcm, label: `${fmt((k + 1) * c3.P_ppcm)} s`, color: 4 })))
</script>

<section aria-labelledby="partie-1.1">
  <h2 id="partie-1.1">{part.id} {part.title}</h2>
  {#if !report}
    <div class="card params no-print" role="group" aria-label="Réglages de la partie 1.1">
      <div class="grid">
        <ParamSlider spec={spec('T1')} values={v} label="Période du cosinus T₁" />
        <ParamSlider spec={spec('T2')} values={v} label="Période du carré T₂" />
        <ParamSlider spec={spec('tfin')} values={v} label="Durée observée" />
      </div>
    </div>
  {:else}
    <p class="card">Valeurs utilisées : T₁ = {fmt(c1.T1)} s, T₂ = {fmt(c2.T2)} s, t de 0 à {fmt(c1.tfin)} s par pas de {fmt(c1.dt)} s.</p>
  {/if}

  <article>
    <QuestionHead q={question('1.1.1')} part={part.id} />
    <Predict always={report} id="ts1-1.1.1" kind="number" prompt={`Combien de périodes entières du cosinus voit-on entre 0 et ${fmt(c1.tfin)} s ?`} expected={Math.floor(c1.tfin / c1.T1)} tolerance={0}>
      <p>
        cos(2πt/T₁) reprend la même valeur chaque fois que t augmente de T₁ = {fmt(c1.T1)} s : sur {fmt(c1.tfin)} s, on voit {fmt(Math.floor(c1.tfin / c1.T1))} périodes
        ({c1.t.length} points, pas de {fmt(c1.dt)} s).
      </p>
      <Plot series={[{ x: c1.t, y: c1.x1, label: 'x₁(t)', color: 1 }]} xLabel="t (s)" yLabel="x₁(t)" summary={`Cosinus de période ${fmt(c1.T1)} s sur ${fmt(c1.tfin)} s.`} height={220} />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.1.1" filename={SCRIPT_NAME} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.1.2')} part={part.id} />
    <Predict always={report} id="ts1-1.1.2" kind="choice" prompt="Que renvoie sign(sin(2πt/T₂)) en t = 0 ?" options={['+1', '0', '−1']} correct={c2.x2[0] > 0 ? 0 : c2.x2[0] < 0 ? 2 : 1}>
      <p>
        sign(sin(2πt/T₂)) vaut +1 sur la première moitié de chaque période et −1 sur la seconde : un carré d'amplitude 1 et de période {fmt(c2.T2)} s. axis fixe l'échelle
        verticale <q>entre -1.5 et 1.5</q> pour voir les paliers.
      </p>
      <Derivation steps={signTransitions(c2.nb_transitions, c2.T2)} title="Ce que fait sign aux transitions" />
      <Plot series={[{ x: c1.t, y: c2.x2, label: 'x₂(t)', color: 2 }]} xLabel="t (s)" yLabel="x₂(t)" yDomain={[-1.5, 1.5]} summary={`Carré de période ${fmt(c2.T2)} s, entre −1 et 1.`} height={220} />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.1.2" filename={SCRIPT_NAME} needs={['1.1.1']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.1.3')} part={part.id} />
    <Predict always={report} id="ts1-1.1.3" kind="number" prompt="Quelle est la période de la somme x₃ = x₁ + x₂, en secondes ?" expected={c3.P_ppcm} tolerance={0} unit="s">
      <Derivation steps={periodOfSum(c1.T1, c2.T2, c3.P_mesuree, c3.ecart_T1, c3.ecart_T2, c1.tfin)} />
      <Plot series={[{ x: c1.t, y: c3.x3, label: 'x₃(t)', color: 3 }]} vRules={periods} xLabel="t (s)" yLabel="x₃(t)" summary={`Somme du cosinus et du carré : motif qui se répète toutes les ${fmt(c3.P_ppcm)} s.`} height={240} />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.1.3" filename={SCRIPT_NAME} needs={['1.1.1', '1.1.2']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.1.4')} part={part.id} />
    <Predict always={report} id="ts1-1.1.4" kind="choice" prompt="Des trois courbes, laquelle a la plus longue période ?" options={['le cosinus x₁', 'le carré x₂', 'la somme x₃']} correct={2}>
      <p>
        subplot(3, 1, k) découpe la fenêtre en trois lignes : la somme a la période {fmt(c3.P_ppcm)} s, plus longue que celles du cosinus ({fmt(c1.T1)} s) et du carré
        ({fmt(c2.T2)} s), sauf si l'une est un multiple de l'autre.
      </p>
      <Plot series={[{ x: c1.t, y: c1.x1, label: 'x₁(t)', color: 1 }]} xLabel="t (s)" yLabel="x₁" summary="Cosinus." height={150} />
      <Plot series={[{ x: c1.t, y: c2.x2, label: 'x₂(t)', color: 2 }]} xLabel="t (s)" yLabel="x₂" yDomain={[-1.5, 1.5]} summary="Carré." height={150} />
      <Plot series={[{ x: c1.t, y: c3.x3, label: 'x₃(t)', color: 3 }]} xLabel="t (s)" yLabel="x₃" summary="Somme." height={150} />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.1.4" filename={SCRIPT_NAME} needs={['1.1.1', '1.1.2', '1.1.3']} />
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
</style>
