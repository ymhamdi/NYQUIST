<script lang="ts">
  /**
   * A handout programme as printed next to its corrected version, line by
   * line (longest-common-subsequence diff): lines removed from the printed
   * one and lines added in the corrected one are highlighted. Each file can
   * be copied or downloaded. In the report both listings are printed in full.
   */
  import { highlightLine } from '../lib/matlabHighlight'

  interface Props {
    printed: string
    fixed: string
    printedName: string
    fixedName: string
    /** accessible name of the comparison */
    label: string
  }
  let { printed, fixed, printedName, fixedName, label }: Props = $props()

  type Row = { text: string; no: number; mark: '' | 'del' | 'add' }

  /** marks each line of a and b that is not in their longest common subsequence */
  function diff(aText: string, bText: string): { a: Row[]; b: Row[] } {
    const a = aText.replace(/\r/g, '').replace(/\n$/, '').split('\n')
    const b = bText.replace(/\r/g, '').replace(/\n$/, '').split('\n')
    const L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
    const keepA = new Set<number>()
    const keepB = new Set<number>()
    for (let i = 0, j = 0; i < a.length && j < b.length; ) {
      if (a[i] === b[j]) {
        keepA.add(i++)
        keepB.add(j++)
      } else if (L[i + 1][j] >= L[i][j + 1]) i++
      else j++
    }
    return {
      a: a.map((text, i) => ({ text, no: i + 1, mark: keepA.has(i) ? '' : 'del' })),
      b: b.map((text, i) => ({ text, no: i + 1, mark: keepB.has(i) ? '' : 'add' })),
    }
  }
  const d = $derived(diff(printed, fixed))
  const SR = { del: 'ligne retirée : ', add: 'ligne ajoutée : ', '': '' }
  /** the whole listing as HTML, one string (one {@html} per listing hydrates much faster than one per line) */
  const listing = (rows: Row[]) =>
    rows.map((r) => `<span class="ln ${r.mark}"><span class="no" aria-hidden="true">${r.no}</span>${r.mark ? `<span class="sr-only">${SR[r.mark]}</span>` : ''}${highlightLine(r.text) || ' '}</span>`).join('')
  const removed = $derived(d.a.filter((r) => r.mark).length)
  const added = $derived(d.b.filter((r) => r.mark).length)
  let status = $state('')

  async function copy(text: string, name: string) {
    try {
      await navigator.clipboard.writeText(text)
      status = `${name} copié.`
    } catch {
      status = 'Copie impossible : sélectionnez le texte à la main.'
    }
    setTimeout(() => (status = ''), 2500)
  }
  function download(text: string, name: string) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
</script>

<div class="diff" role="group" aria-label={label}>
  <p class="legend">
    <span class="key del">{removed} ligne{removed > 1 ? 's' : ''} du fascicule remplacée{removed > 1 ? 's' : ''}</span>
    <span class="key add">{added} ligne{added > 1 ? 's' : ''} dans la version corrigée</span>
  </p>
  <div class="cols">
    {#each [{ title: 'Programme du fascicule', name: printedName, rows: d.a, text: printed }, { title: 'Version corrigée', name: fixedName, rows: d.b, text: fixed }] as side (side.name)}
      <figure>
        <figcaption><strong>{side.title}</strong> <code>{side.name}</code></figcaption>
        <pre aria-label={`${side.title} : ${side.name}`}><code>{@html listing(side.rows)}</code></pre>
        <div class="actions no-print">
          <button type="button" class="btn ghost" onclick={() => copy(side.text, side.name)}>Copier</button>
          <button type="button" class="btn ghost" onclick={() => download(side.text, side.name)}>Télécharger</button>
        </div>
      </figure>
    {/each}
  </div>
  <p class="status" role="status">{status}</p>
</div>

<style>
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
    margin: 0.4rem 0;
    font-size: 0.85rem;
  }
  .key::before {
    content: '';
    display: inline-block;
    width: 0.9rem;
    height: 0.9rem;
    margin-right: 0.35rem;
    vertical-align: -0.12rem;
    border-radius: 3px;
  }
  .key.del::before,
  .diff :global(.ln.del) {
    background: color-mix(in srgb, var(--c2) 16%, transparent);
  }
  .key.add::before,
  .diff :global(.ln.add) {
    background: color-mix(in srgb, var(--c3) 18%, transparent);
  }
  .diff :global(.ln.del) {
    box-shadow: inset 3px 0 0 var(--c2);
  }
  .diff :global(.ln.add) {
    box-shadow: inset 3px 0 0 var(--c3);
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
    gap: 1rem;
  }
  figure {
    margin: 0;
    min-width: 0;
  }
  figcaption {
    margin-bottom: 0.3rem;
    font-size: 0.9rem;
  }
  pre {
    margin: 0;
    font-size: 0.75rem;
    line-height: 1.45;
    background: var(--code-bg);
    border: 1px solid var(--rule);
    border-radius: var(--radius);
    padding: 0.5rem 0;
    overflow-x: auto;
  }
  .diff :global(.ln) {
    display: block;
    white-space: pre;
    padding-right: 0.8rem;
  }
  .diff :global(.no) {
    display: inline-block;
    width: 2.6em;
    padding-right: 0.8em;
    text-align: right;
    color: var(--ink-soft);
    user-select: none;
  }
  .actions {
    display: flex;
    gap: 0.5rem;
    margin-top: 0.4rem;
  }
  .status {
    min-height: 1.2em;
    margin: 0.2rem 0 0;
    font-size: 0.85rem;
  }
  .diff :global(.sr-only) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  @media print {
    pre {
      white-space: pre-wrap;
      overflow: visible;
      font-size: 7.5pt;
    }
    .diff :global(.ln) {
      white-space: pre-wrap;
    }
  }
</style>
