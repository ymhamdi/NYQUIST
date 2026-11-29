<script lang="ts">
  /** Traitement du signal TP1, part 1.2: sampling a 1 ms sine at four rates, freqz spectra, aliasing. Every number comes from the engine. */
  import { PARTS, question } from '../../content/tsTp1'
  import { aliasing } from '../../derive/signalBasics'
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
  const c1 = $derived(r['1.2.1'])
  const c2 = $derived(r['1.2.2'])
  const c3 = $derived(r['1.2.3'])
  const c4 = $derived(r['1.2.4'])
  const part = PARTS[1]
  const ms = (t: number[]) => t.map((x) => x * 1e3)
  const kHz = (f: number) => `${fmt(f / 1000, 3)} kHz`
  const regime = (fe: number) => (fe > 2 * c1.f0 ? 'sans repliement' : Math.abs(fe - 2 * c1.f0) < 1e-9 ? 'cas limite fe = 2f₀' : 'repliement')
  /** index of the first rate below 2 f0 (for the prediction) */
  const iAlias = $derived(Math.max(0, c2.fe_liste.findIndex((fe) => fe < 2 * c1.f0)))
</script>

<section aria-labelledby="partie-1.2">
  <h2 id="partie-1.2">{part.id} {part.title}</h2>
  {#if !report}
    <div class="card params no-print" role="group" aria-label="Réglages de la partie 1.2">
      <div class="grid">
        <ParamSlider spec={spec('phi_pi')} values={v} label="Phase φ du sinus, en multiples de π" errata={`${errataBase}#E-TS1`} />
        <ParamSlider spec={spec('nfft')} values={v} label="Nombre de points de freqz" />
        <ParamSlider spec={spec('fe_essai')} values={v} label="Une autre fréquence fe à essayer (question 4)" />
      </div>
    </div>
  {:else}
    <p class="card">Valeurs utilisées : x(t) = sin(2πf₀t + φ), φ = {fmt(c1.phi_pi, 3)}·π ; freqz sur {c3.nfft} points ; fe essayée en plus : {kHz(c4.fe_essai)}.</p>
  {/if}
  <p class="note">
    L'énoncé dit « signal sinusoïdal » sans préciser sinus ou cosinus : on prend sin(2πf₀t + φ), φ réglable. Avec φ = 0, l'échantillonnage à 2f₀ donne des zéros ; avec
    φ = π/2, une alternance ±1 (<a href={`${errataBase}#E-TS1`}>errata E-TS1</a>).
  </p>

  <article>
    <QuestionHead q={question('1.2.1')} part={part.id} />
    <Predict always={report} id="ts1-1.2.1" kind="number" prompt={`Combien de points compte x(t) sur ${fmt(c1.tmax * 1e3)} ms avec un pas de ${fmt(c1.dt_c * 1e6)} µs ?`} expected={c1.t_c.length} tolerance={0}>
      <p>
        tmax/pas = {fmt(c1.tmax / c1.dt_c)} intervalles, donc {c1.t_c.length} points (0 et tmax compris), soit {fmt(c1.T0 / c1.dt_c)} points par période de
        {fmt(c1.T0 * 1e3)} ms : assez pour que la courbe paraisse continue.
      </p>
      <Plot series={[{ x: ms(c1.t_c), y: c1.x_c, label: 'x(t)', color: 1 }]} xLabel="t (ms)" yLabel="x(t)" summary={`Sinus de période ${fmt(c1.T0 * 1e3)} ms sur ${fmt(c1.tmax * 1e3)} ms.`} height={200} />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.2.1" filename={SCRIPT_NAME} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.2.2')} part={part.id} />
    <Predict always={report} id="ts1-1.2.2" kind="number" prompt={`Combien d'échantillons x[n] à fe = ${kHz(c2.fe_liste[0])} sur ${fmt(c1.tmax * 1e3)} ms ?`} expected={c2.nb_echantillons[0]} tolerance={0}>
      <p>
        x[n] = x(n/fe) = sin(2πf₀n/fe + φ) pour n/fe ≤ tmax : tmax·fe + 1 échantillons, soit {c2.nb_echantillons.join(', ')} pour fe = {c2.fe_liste.map(kHz).join(', ')}.
      </p>
      {#each c2.fe_liste as fe, k (k)}
        <Plot
          series={[
            { x: ms(c1.t_c), y: c1.x_c, label: 'x(t)', color: 6 },
            { x: c2.n_liste[k].map((n) => (n / fe) * 1e3), y: c2.xn_liste[k], kind: 'stem', label: `x[n], fe = ${kHz(fe)}`, color: 2 },
          ]}
          xLabel="t (ms)"
          yLabel={`fe = ${kHz(fe)}`}
          summary={`${c2.nb_echantillons[k]} échantillons à ${kHz(fe)}, sur la courbe x(t).`}
          height={170}
        />
      {/each}
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.2.2" filename={SCRIPT_NAME} needs={['1.2.1']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.2.3')} part={part.id} />
    <Predict
      always={report}
      id="ts1-1.2.3"
      kind="choice"
      prompt={`À fe = ${kHz(c2.fe_liste[iAlias])}, où se trouve le pic du spectre ?`}
      options={[`près de f₀ = ${kHz(c1.f0)}`, `près de ${fmt(c4.f_vue[iAlias])} Hz`, 'à fe/2']}
      correct={c4.f_vue[iAlias] === c1.f0 ? 0 : Math.abs(c4.f_vue[iAlias] - c2.fe_liste[iAlias] / 2) < 1e-9 ? 2 : 1}
    >
      <p>
        freqz(x, 1, nfft, fe) calcule X(f) = Σ x[n]·e^(−j2πfn/fe) sur {c3.nfft} fréquences de 0 à fe/2. Chaque spectre ne montre que la bande [0, fe/2] : au-delà, il se
        répète.
      </p>
      {#each c2.fe_liste as fe, k (k)}
        <Plot
          series={[{ x: c3.f_liste[k], y: c3.module_liste[k], label: `|X(f)|, fe = ${kHz(fe)}`, color: 3 }]}
          vRules={[{ at: c4.f_vue[k], label: `${fmt(c4.f_vue[k])} Hz`, color: 2 }]}
          xLabel="f (Hz)"
          yLabel={`fe = ${kHz(fe)}`}
          summary={Number.isFinite(c4.f_pic[k]) ? `Spectre à ${kHz(fe)} : pic vers ${fmt(c4.f_pic[k], 4)} Hz.` : `Spectre à ${kHz(fe)} : nul, les échantillons sont nuls.`}
          height={170}
        />
      {/each}
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.2.3" filename={SCRIPT_NAME} needs={['1.2.1', '1.2.2']} />
    </Predict>
  </article>

  <article>
    <QuestionHead q={question('1.2.4')} part={part.id} />
    <Predict always={report} id="ts1-1.2.4" kind="number" prompt={`Quelle fréquence voit-on après échantillonnage à fe = ${kHz(c2.fe_liste[c2.fe_liste.length - 1])} ?`} expected={c4.f_vue[c4.f_vue.length - 1]} tolerance={0.01} unit="Hz">
      {#each c2.fe_liste as fe, k (k)}
        <Derivation steps={aliasing(c1.f0, fe, c4.f_vue[k], c1.phi)} title={`fe = ${kHz(fe)}`} open={k === 0 || report} />
      {/each}
      <div class="table-wrap">
        <table class="num">
          <caption>Fréquence vue : règle et pic mesuré sur le spectre de freqz</caption>
          <thead><tr><th>fe</th><th>régime</th><th>f vue (règle)</th><th>pic de |X(f)|</th></tr></thead>
          <tbody>
            {#each c2.fe_liste as fe, k (k)}
              <tr>
                <td>{kHz(fe)}</td>
                <td>{regime(fe)}</td>
                <td>{fmt(c4.f_vue[k], 4)} Hz</td>
                <td>{Number.isFinite(c4.f_pic[k]) ? `${fmt(c4.f_pic[k], 4)} Hz` : 'aucun (signal nul)'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p>
        Le pic de freqz tombe près de la fréquence vue, sans l'atteindre exactement quand il y a peu d'échantillons : à {kHz(c2.fe_liste[2])}, {c2.nb_echantillons[2]}
        échantillons couvrent seulement {fmt((c4.f_vue[2] * c2.nb_echantillons[2]) / c2.fe_liste[2], 3)} périodes de la fréquence repliée, et le lobe est large.
      </p>
      <p>
        <strong>Conclusion.</strong> Échantillonner à fe ne distingue pas f₀ des fréquences f₀ − k·fe : seule fe > 2f₀ = {kHz(2 * c1.f0)} garde la vraie fréquence. À fe =
        2f₀, le résultat dépend de la phase (rien du tout si φ = 0) ; en dessous, f₀ se replie et l'on voit une fréquence fausse, ici {fmt(c4.f_vue[c4.f_vue.length - 1])} Hz.
      </p>
      <h4>À vous : fe = {kHz(c4.fe_essai)}</h4>
      <p>{regime(c4.fe_essai)} : la règle donne une fréquence vue de {fmt(c4.f_vue_essai, 4)} Hz.</p>
      <Plot
        series={[
          { x: ms(c1.t_c), y: c1.x_c, label: 'x(t)', color: 6 },
          { x: c4.n_essai.map((n) => (n / c4.fe_essai) * 1e3), y: c4.xn_essai, kind: 'stem', label: 'x[n]', color: 2 },
        ]}
        xLabel="t (ms)"
        yLabel="x[n]"
        summary={`${c4.n_essai.length} échantillons à ${kHz(c4.fe_essai)}.`}
        height={170}
      />
      <Plot
        series={[{ x: c4.f_essai, y: c4.module_essai, label: '|X(f)|', color: 3 }]}
        vRules={[{ at: c4.f_vue_essai, label: `${fmt(c4.f_vue_essai, 4)} Hz`, color: 2 }]}
        xLabel="f (Hz)"
        yLabel="|X(f)|"
        summary={`Spectre à ${kHz(c4.fe_essai)}, fréquence vue ${fmt(c4.f_vue_essai, 4)} Hz.`}
        height={170}
      />
      <CodeCell script={ts1.script} original={SCRIPT_SOURCE} cell="1.2.4" filename={SCRIPT_NAME} needs={['1.2.1', '1.2.2', '1.2.3']} />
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
    margin: 1.2rem 0 0.3rem;
  }
</style>
