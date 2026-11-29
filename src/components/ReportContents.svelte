<script lang="ts">
  /**
   * What a compte rendu must contain (the note of Traitement du signal TP2),
   * and where each item is in this report. Each `where` links to an anchor
   * of the report.
   */
  import { NOTE } from '../content/tsTp2'

  interface Item {
    what: string
    where: string
    href: string
  }
  interface Props {
    items: Item[]
    /** true on the TP2 report (the note is that TP's own) */
    own?: boolean
  }
  let { items, own = false }: Props = $props()
</script>

<section class="contents" aria-labelledby="contenu-cr">
  <h2 id="contenu-cr">Contenu du compte rendu</h2>
  <blockquote class="statement">
    <q>{NOTE}</q>
    <footer class="muted">{own ? 'Note du fascicule, TP2' : 'Note du fascicule (TP2), appliquée à ce TP'}</footer>
  </blockquote>
  <table>
    <thead><tr><th>Élément demandé</th><th>Où dans ce compte rendu</th></tr></thead>
    <tbody>
      {#each items as it (it.what)}
        <tr><td>{it.what}</td><td><a href={it.href}>{it.where}</a></td></tr>
      {/each}
    </tbody>
  </table>
</section>

<style>
  table {
    width: 100%;
    display: block;
    overflow-x: auto;
  }
  footer {
    font-size: 0.82rem;
    margin-top: 0.2rem;
  }
</style>
