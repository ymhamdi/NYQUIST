<script lang="ts">
  /** Traitement du signal TP2, part B: circular convolution (constant x, fft, folding, closed form). Every number comes from the engine. */
  import { INTRO_B, question } from '../../content/tsTp2'
  import { circularConstant, circularFolding, circularGeometric } from '../../derive/signalBasics'
  import { programme02 } from '../../engine/tp/tsTp2'
  import { fmt } from '../../lib/format'
  import { eq, math, mi, mn, mo, row, sub, underover } from '../../lib/mathml'
  import { PROGRAMMES, SCRIPT_NAME, SCRIPT_SOURCE, titleOf, ts2 } from '../../lib/stores/tsTp2.svelte'
  import CodeCell from '../CodeCell.svelte'
  import CodeDiff from '../CodeDiff.svelte'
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
  const v = ts2.values
  $effect(() => ts2.restore())
  const spec = (n: string) => ts2.specs.find((s) => s.name === n)!
  const r = $derived(ts2.result)
  const b1 = $derived(r['B.1'])
  const b2 = $derived(r['B.2'])
  const b3 = $derived(r['B.3'])
  const b4 = $derived(r['B.4'])
  const b6 = $derived(r['B.6'])
  const printed = programme02(false)
  const fixed = programme02(true).entete
  const N02 = printed.entete.x.length
  const idx = (n: number) => Array.from({ length: n }, (_, k) => k)
  const formula = math(
    eq(
      row(mi('y'), mo('('), mi('m'), mo(')')),
      row(mi('x'), mo('('), mi('n'), mo(')'), mo('⊗'), mi('g'), mo('('), mi('n'), mo(')')),
      row(underover(mo('∑'), row(mi('n'), mo('='), mn(0)), row(mi('N'), mo('−'), mn(1))), mi('x'), mo('('), mi('n'), mo(')'), mi('g'), mo('('), sub(row(mo('⟨'), mi('m'), mo('−'), mi('n'), mo('⟩')), mi('N')), mo(')')),
    ),
    { display: true },
  )
</script>

<section aria-labelledby="partie-B">
  <h2 id="partie-B">B. Produit de convolution circulaire</h2>
  <div class="statement">
    <p><q>{INTRO_B}</q></p>
    {@html formula}
    <p class="muted">pour 0 ≤ m ≤ N − 1. Le fascicule n'a pas de question B.5 : la numérotation est gardée telle quelle.</p>
  </div>
  {#if !report}
    <div class="card params no-print" role="group" aria-label="Réglages de la partie B">
      <div class="grid">
        <ParamSlider spec={spec('Nc')} values={v} label="Longueur commune N = M (questions 1 à 3)" />
        <ParamSlider spec={spec('Nb')} values={v} label="Longueur N de f et h (questions 4 et 6)" />
      </div>
    </div>
  {:else}
    <p class="card">Valeurs utilisées : N = M = {b1.Nc} pour x et g ; N = {b4.Nb} pour f et h.</p>
  {/if}

  <article>
    <QuestionHead q={question('B.1')} part="B" />
    <Predict always={report} id="ts2-B.1" kind="number" prompt={`Combien vaut y(m), pour N = ${b1.Nc} ?`} expected={b1.somme_g} tolerance={0.01}>
      <Derivation steps={circularConstant(b1.Nc, b1.somme_g)} />
      <p>La routine <code>conv_circulaire</code> donne bien {fmt(b1.yc[0], 6)} pour chaque m (écart à la formule : {fmt(b1.ecart_somme, 3)}).</p>
      <Plot series={[{ x: idx(b1.Nc), y: b1.yc, kind: 'stem', label: 'y(m)', color: 3 }]} xLabel="m" yLabel="y(m)" summary={`Convolution circulaire : ${b1.Nc} échantillons, tous égaux à ${fmt(b1.somme_g, 5)}.`} height={200} />
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="B.1" filename={SCRIPT_NAME} needs={['Routines']} />
      <h4>{titleOf(PROGRAMMES.p02.printed)} du fascicule</h4>
      <p class="note">
        Tel qu'imprimé, sa boucle tourne N + 1 = {N02 + 1} fois (<code>k=0:length(x)</code>). Le premier passage écrit dans y(1) la valeur de y(N − 1), {fmt(printed.premier, 6)},
        aussitôt écrasée au passage suivant : le résultat final est juste, pour tout x. Le commentaire écrit « x et y » pour « x et g ». Version corrigée : N passages, y(k+1) =
        y(m) pour m = k (<a href={`${errataBase}#E-TS14`}>errata E-TS14</a>).
      </p>
      <CodeDiff {...PROGRAMMES.p02} label={`${titleOf(PROGRAMMES.p02.printed)} : tel qu'imprimé et corrigé`} />
      <p>Résultat : {printed.entete.y.length} valeurs tel qu'imprimé, {fixed.y.length} une fois corrigé, identiques ({fmt(Math.max(...printed.entete.y.map((y, i) => Math.abs(y - fixed.y[i]))), 3)} d'écart).</p>
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('B.2')} part="B" />
    <Predict always={report} id="ts2-B.2" kind="choice" prompt="Pour la convolution circulaire par la fft, faut-il ajouter des zéros ?" options={['oui, jusqu’à 2N − 1', 'non']} correct={1}>
      <Derivation steps={circularFolding(b1.Nc, b2.ecart_circ_fft, b2.ecart_repliement)} />
      <Plot
        series={[
          { x: idx(b2.y_lin.length), y: b2.y_lin, kind: 'stem', label: 'convolution linéaire', color: 6 },
          { x: idx(b1.Nc), y: b2.y_replie, kind: 'points', label: 'linéaire repliée modulo N', color: 2 },
          { x: idx(b1.Nc), y: b2.yc_fft, kind: 'stem', label: 'fft sans zéros', color: 3 },
        ]}
        xLabel="n"
        yLabel="y(n)"
        summary="La convolution linéaire repliée modulo N donne la convolution circulaire, que la fft calcule sans zéros."
        height={220}
      />
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="B.2" filename={SCRIPT_NAME} needs={['B.1', 'Routines']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('B.3')} part="B" />
    <Predict always={report} id="ts2-B.3" kind="number" prompt="Quelle est la longueur du résultat de la convolution circulaire ?" expected={b3.longueur_yc} tolerance={0}>
      <p>m ne va que de 0 à N − 1 : {b3.longueur_yc} échantillons, la longueur commune des deux suites (contre 2N − 1 = {2 * b1.Nc - 1} pour la convolution linéaire).</p>
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="B.3" filename={SCRIPT_NAME} needs={['B.1']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('B.4')} part="B" />
    <Predict always={report} id="ts2-B.4" kind="number" prompt="Combien vaut y(0) ?" expected={b4.yb_analytique[0]} tolerance={0.01}>
      <Derivation steps={circularGeometric(b4.Nb, r['A.5'].a5)} />
      <div class="table-wrap">
        <table class="num">
          <caption>y(m), échantillon par échantillon</caption>
          <thead><tr><th>m</th><th>y(m), formule</th></tr></thead>
          <tbody>
            {#each b4.m4 as m, i (m)}<tr><td>{m}</td><td>{fmt(b4.yb_analytique[i], 6)}</td></tr>{/each}
          </tbody>
        </table>
      </div>
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="B.4" filename={SCRIPT_NAME} needs={['A.5']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('B.6')} part="B" />
    <Predict always={report} id="ts2-B.6" kind="number" prompt="Quelle est la longueur du résultat ?" expected={b6.longueur_yb} tolerance={0}>
      <p>
        Routine directe, formule et fft sans zéros concordent : {b6.longueur_yb} échantillons, écarts {fmt(b6.ecart_b_analytique, 3)} et {fmt(b6.ecart_b_fft, 3)}.
      </p>
      <Plot
        series={[
          { x: idx(b6.yb.length), y: b6.yb, kind: 'stem', label: 'conv_circulaire(f, h)', color: 3 },
          { x: b4.m4, y: b4.yb_analytique, kind: 'points', label: 'formule', color: 2 },
        ]}
        xLabel="m"
        yLabel="y(m)"
        summary={`Convolution circulaire de f et h sur ${b6.longueur_yb} échantillons.`}
        height={200}
      />
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="B.6" filename={SCRIPT_NAME} needs={['B.4', 'Routines']} />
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
  h4 {
    margin: 1.4rem 0 0.3rem;
  }
</style>
