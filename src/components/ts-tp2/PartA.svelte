<script lang="ts">
  /** Traitement du signal TP2, part A: linear convolution (routine, length, fft, closed form). Every number comes from the engine. */
  import { INTRO_A, question } from '../../content/tsTp2'
  import { convLength, fftPadding, linearGeometric } from '../../derive/signalBasics'
  import { programme01 } from '../../engine/tp/tsTp2'
  import { fmt } from '../../lib/format'
  import { eq, math, mi, mo, row, underover } from '../../lib/mathml'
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
  const a1 = $derived(r['A.1'])
  const a2 = $derived(r['A.2'])
  const a3 = $derived(r['A.3'])
  const a4 = $derived(r['A.4'])
  const a5 = $derived(r['A.5'])
  const a6 = $derived(r['A.6'])
  const printed = programme01(false).entete
  const fixed = programme01(true).entete
  const idx = (n: number) => Array.from({ length: n }, (_, k) => k)
  const yMax = $derived(Math.max(...a2.y))
  /** the sample asked in the A.5 prediction */
  const n5 = $derived(Math.min(2, a5.y_analytique.length - 1))
  const formula = math(eq(row(mi('y'), mo('('), mi('n'), mo(')')), row(mi('x'), mo('('), mi('n'), mo(')'), mo('*'), mi('g'), mo('('), mi('n'), mo(')')), row(underover(mo('∑'), row(mi('m'), mo('='), mo('−'), mi('∞')), row(mo('+'), mi('∞'))), mi('x'), mo('('), mi('m'), mo(')'), mi('g'), mo('('), mi('n'), mo('−'), mi('m'), mo(')'))), { display: true })
</script>

<section aria-labelledby="partie-A">
  <h2 id="partie-A">A. Produit de convolution normal.</h2>
  <div class="statement">
    <p><q>{INTRO_A[0]}</q></p>
    {@html formula}
    <p><q>{INTRO_A[1]}</q></p>
  </div>
  {#if !report}
    <div class="card params no-print" role="group" aria-label="Réglages de la partie A">
      <div class="grid">
        <ParamSlider spec={spec('N')} values={v} label="Longueur N de x (questions 2 à 4)" />
        <ParamSlider spec={spec('M')} values={v} label="Longueur M de g (M = 2N dans l'énoncé)" />
        <ParamSlider spec={spec('Nf')} values={v} label="Longueur de f (questions 5 et 6)" errata={`${errataBase}#E-TS12`} />
        <ParamSlider spec={spec('Mh')} values={v} label="Longueur de h (questions 5 et 6)" errata={`${errataBase}#E-TS12`} />
      </div>
    </div>
  {:else}
    <p class="card">Valeurs utilisées : N = {a2.N}, M = {a2.M} ; f de longueur {a5.Nf}, h de longueur {a5.Mh}.</p>
  {/if}

  <article>
    <QuestionHead q={question('A.1')} part="A" />
    <Predict always={report} id="ts2-A.1" kind="number" prompt="Avec x = [1 2 3] et g = [1 1 1], combien vaut y(1), le deuxième échantillon ?" expected={a1.y_test[1]} tolerance={0}>
      <p>
        On retourne g (fliplr), on le fait glisser le long de x complété par des zéros, et l'on somme les produits terme à terme : y(1) = x(0)·g(1) + x(1)·g(0) =
        {fmt(a1.y_test[1])}. La routine <code>conv_directe</code> donne [{a1.y_test.map((x) => fmt(x)).join(' ')}], comme <code>conv</code> (écart {fmt(a1.ecart_test, 3)}).
      </p>
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="A.1" filename={SCRIPT_NAME} needs={['Routines']} />
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="Routines" filename={SCRIPT_NAME} />
      <h4>{titleOf(PROGRAMMES.p01.printed)} du fascicule</h4>
      <p class="note">
        Tel qu'imprimé, il prend <code>n=0:20</code>, soit {printed.g.length} échantillons de g au lieu de M = 2N = {printed.x.length * 2}, et sa boucle calcule une valeur de trop : y a
        {printed.y.length} échantillons au lieu de {printed.rg + printed.rx - 1}, le dernier toujours nul ({fmt(printed.y[printed.y.length - 1])}). Les commentaires écrivent « y »
        pour « g » et « fx1y1 » pour « fx1g1 », et annoncent la figure 2 pour la figure 3. Version corrigée : {fixed.y.length} échantillons, la longueur M + N − 1 (<a
          href={`${errataBase}#E-TS13`}>errata E-TS13</a
        >).
      </p>
      <CodeDiff {...PROGRAMMES.p01} label={`${titleOf(PROGRAMMES.p01.printed)} : tel qu'imprimé et corrigé`} />
      <Plot
        series={[
          { x: idx(printed.y.length), y: printed.y, kind: 'stem', label: `fascicule (${printed.y.length} valeurs)`, color: 2 },
          { x: idx(fixed.y.length), y: fixed.y, kind: 'points', label: `corrigé (${fixed.y.length} valeurs)`, color: 3 },
        ]}
        xLabel="indice k (y(k+1))"
        yLabel="y"
        summary={`Résultat du programme 01 : ${printed.y.length} valeurs tel qu'imprimé, ${fixed.y.length} une fois corrigé.`}
        height={220}
      />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('A.2')} part="A" />
    <Predict always={report} id="ts2-A.2" kind="number" prompt="Quelle est la plus grande valeur de y(n) ?" expected={yMax} tolerance={0.01}>
      <p>
        y(n) additionne les g(k) recouverts par x : la somme grandit tant que x recouvre de plus en plus de g, plafonne à Σ des {Math.min(a2.N, a2.M)} premiers g =
        {fmt(yMax, 5)}, puis redescend.
      </p>
      <Plot series={[{ x: idx(a2.N), y: a2.x, kind: 'stem', label: 'x(n)', color: 1 }]} xLabel="n" yLabel="x(n)" summary={`x(n) = 1 sur ${a2.N} points.`} height={150} />
      <Plot series={[{ x: idx(a2.M), y: a2.g, kind: 'stem', label: 'g(n)', color: 2 }]} xLabel="n" yLabel="g(n)" summary={`g(n) = 0,7ⁿ sur ${a2.M} points.`} height={150} />
      <Plot series={[{ x: a2.n_y, y: a2.y, kind: 'stem', label: 'y(n) = x * g', color: 3 }]} xLabel="n" yLabel="y(n)" summary={`y = x * g : ${a2.y.length} échantillons, maximum ${fmt(yMax, 4)}.`} height={200} />
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="A.2" filename={SCRIPT_NAME} needs={['Routines']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('A.3')} part="A" />
    <Predict always={report} id="ts2-A.3" kind="number" prompt={`Quelle est la longueur de y pour N = ${a2.N} et M = ${a2.M} ?`} expected={a3.longueur_attendue} tolerance={0}>
      <Derivation steps={convLength(a2.N, a2.M)} />
      <p>La routine en donne {a3.longueur_y}.</p>
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="A.3" filename={SCRIPT_NAME} needs={['A.2']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('A.4')} part="A" />
    <Predict always={report} id="ts2-A.4" kind="choice" prompt={`Sans ajouter de zéros (fft de longueur ${a4.L_court}), retrouve-t-on y ?`} options={['oui', 'non, le début est faux']} correct={a4.ecart_sans_zeros > 1e-9 ? 1 : 0}>
      <Derivation steps={fftPadding(a2.N, a2.M, a4.L_court, a4.ecart_sans_zeros)} />
      <p>Avec les zéros, l'écart avec la routine directe est de {fmt(a4.ecart_fft, 3)} (arrondis).</p>
      <Plot
        series={[
          { x: a2.n_y, y: a2.y, kind: 'stem', label: 'y (routine directe)', color: 3 },
          { x: a2.n_y, y: a4.y_fft, kind: 'points', label: 'fft avec zéros', color: 1 },
          { x: idx(a4.L_court), y: a4.y_sans_zeros, kind: 'points', label: `fft sans zéros (L = ${a4.L_court})`, color: 2 },
        ]}
        xLabel="n"
        yLabel="y(n)"
        summary="Convolution par la fft : juste avec les zéros, repliée sans eux."
        height={220}
      />
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="A.4" filename={SCRIPT_NAME} needs={['A.2', 'Routines']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('A.5')} part="A" />
    <p class="note">
      f est écrit sur 0 ≤ n ≤ M − 1 mais marqué N = 3 : on lit f de longueur N et h de longueur M = 2N (<a href={`${errataBase}#E-TS12`}>errata E-TS12</a>).
    </p>
    <Predict always={report} id="ts2-A.5" kind="number" prompt={`Combien vaut y(${n5}) ?`} expected={a5.y_analytique[n5]} tolerance={0.01}>
      <Derivation steps={linearGeometric(a5.Nf, a5.Mh, a5.a5, a5.r)} />
      <div class="table-wrap">
        <table class="num">
          <caption>Les bornes de la somme et y(n), échantillon par échantillon</caption>
          <thead><tr><th>n</th><th>k₁</th><th>k₂</th><th>y(n)</th></tr></thead>
          <tbody>
            {#each a5.n5 as n, i (n)}
              <tr><td>{n}</td><td>{a5.k1[i]}</td><td>{a5.k2[i]}</td><td>{fmt(a5.y_analytique[i], 6)}</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="A.5" filename={SCRIPT_NAME} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('A.6')} part="A" />
    <Predict always={report} id="ts2-A.6" kind="number" prompt="Quelle est la longueur de f * h ?" expected={a6.longueur_fh} tolerance={0}>
      <p>
        Les trois chemins donnent le même résultat : la routine directe ({a6.longueur_fh} échantillons = {a5.Nf} + {a5.Mh} − 1), la formule (écart {fmt(a6.ecart_analytique, 3)}) et
        la fft avec zéros (écart {fmt(a6.ecart_fh_fft, 3)}).
      </p>
      <Plot
        series={[
          { x: idx(a6.y_fh.length), y: a6.y_fh, kind: 'stem', label: 'conv_directe(f, h)', color: 3 },
          { x: a5.n5, y: a5.y_analytique, kind: 'points', label: 'formule', color: 2 },
        ]}
        xLabel="n"
        yLabel="(f * h)(n)"
        summary={`f * h sur ${a6.longueur_fh} échantillons, routine et formule confondues.`}
        height={220}
      />
      <CodeCell script={ts2.script} original={SCRIPT_SOURCE} cell="A.6" filename={SCRIPT_NAME} needs={['A.5', 'Routines']} />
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
