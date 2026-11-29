/**
 * Word (.docx) export of a compte rendu, with no dependency: the report's DOM
 * (as it prints) becomes WordprocessingML. Headings, paragraphs, lists,
 * tables, quotes and code keep their structure; MathML formulas become Word
 * equations (OMML); every SVG figure is rendered to a PNG, in the light theme.
 * Loaded on demand (dynamic import) when the student clicks the button.
 */

const W_NS =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"'
const enc = new TextEncoder()
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// ---------- zip (stored, no compression) ----------
const CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
export function crc32(b: Uint8Array): number {
  let c = 0xffffffff
  for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
/** A zip archive of the given files, stored without compression (valid for Word). */
export function zip(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const parts: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  for (const f of files) {
    const name = enc.encode(f.name)
    const crc = crc32(f.data)
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(12, 0x21, true) // 1980-01-01
    local.setUint32(14, crc, true)
    local.setUint32(18, f.data.length, true)
    local.setUint32(22, f.data.length, true)
    local.setUint16(26, name.length, true)
    const cd = new DataView(new ArrayBuffer(46))
    cd.setUint32(0, 0x02014b50, true)
    cd.setUint16(4, 20, true)
    cd.setUint16(6, 20, true)
    cd.setUint16(14, 0x21, true)
    cd.setUint32(16, crc, true)
    cd.setUint32(20, f.data.length, true)
    cd.setUint32(24, f.data.length, true)
    cd.setUint16(28, name.length, true)
    cd.setUint32(42, offset, true)
    parts.push(new Uint8Array(local.buffer), name, f.data)
    central.push(new Uint8Array(cd.buffer), name)
    offset += 30 + name.length + f.data.length
  }
  const cdSize = central.reduce((s, p) => s + p.length, 0)
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, cdSize, true)
  end.setUint32(16, offset, true)
  const all = [...parts, ...central, new Uint8Array(end.buffer)]
  const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0))
  let i = 0
  for (const p of all) {
    out.set(p, i)
    i += p.length
  }
  return out
}

// ---------- MathML -> OMML ----------
function mrun(text: string, plain: boolean): string {
  return `<m:r>${plain ? '<m:rPr><m:sty m:val="p"/></m:rPr>' : ''}<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr><m:t xml:space="preserve">${esc(text)}</m:t></m:r>`
}
/** OMML of a MathML element (the subset the site's MathML builder writes). */
export function omml(el: Element): string {
  const c = [...el.children]
  const kids = () => c.map(omml).join('')
  const at = (i: number) => (c[i] ? omml(c[i]) : '')
  switch (el.localName) {
    case 'mi': {
      const t = el.textContent ?? ''
      return mrun(t, t.length > 1 || el.getAttribute('mathvariant') === 'normal')
    }
    case 'mn':
    case 'mo':
    case 'mtext':
    case 'ms':
      return mrun(el.textContent ?? '', true)
    case 'mfrac':
      return `<m:f><m:num>${at(0)}</m:num><m:den>${at(1)}</m:den></m:f>`
    case 'msub':
      return `<m:sSub><m:e>${at(0)}</m:e><m:sub>${at(1)}</m:sub></m:sSub>`
    case 'msup':
      return `<m:sSup><m:e>${at(0)}</m:e><m:sup>${at(1)}</m:sup></m:sSup>`
    case 'msubsup':
      return `<m:sSubSup><m:e>${at(0)}</m:e><m:sub>${at(1)}</m:sub><m:sup>${at(2)}</m:sup></m:sSubSup>`
    case 'msqrt':
      return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${kids()}</m:e></m:rad>`
    case 'munder':
      return `<m:limLow><m:e>${at(0)}</m:e><m:lim>${at(1)}</m:lim></m:limLow>`
    case 'mover':
      return `<m:limUpp><m:e>${at(0)}</m:e><m:lim>${at(1)}</m:lim></m:limUpp>`
    case 'munderover':
      return `<m:limUpp><m:e><m:limLow><m:e>${at(0)}</m:e><m:lim>${at(1)}</m:lim></m:limLow></m:e><m:lim>${at(2)}</m:lim></m:limUpp>`
    case 'semantics':
      return at(0)
    case 'annotation':
    case 'annotation-xml':
      return ''
    default:
      return c.length ? kids() : el.textContent ? mrun(el.textContent, true) : ''
  }
}

// ---------- SVG -> PNG ----------
const STYLE_PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'fill-opacity', 'stroke-opacity', 'font-size', 'font-family', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'visibility']

async function svgToPng(svg: SVGSVGElement): Promise<{ data: Uint8Array; w: number; h: number } | null> {
  const box = svg.getBoundingClientRect()
  if (box.width < 2 || box.height < 2) return null
  const clone = svg.cloneNode(true) as SVGSVGElement
  const src = [svg, ...svg.querySelectorAll('*')]
  const dst = [clone, ...clone.querySelectorAll('*')]
  src.forEach((el, i) => {
    const cs = getComputedStyle(el)
    const style = STYLE_PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';')
    ;(dst[i] as Element).setAttribute('style', style)
  })
  const scale = 2
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(box.width * scale))
  clone.setAttribute('height', String(box.height * scale))
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    await new Promise<void>((ok, ko) => {
      img.onload = () => ok()
      img.onerror = () => ko(new Error('svg'))
      img.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(box.width * scale)
    canvas.height = Math.round(box.height * scale)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/png'))
    if (!blob) return null
    return { data: new Uint8Array(await blob.arrayBuffer()), w: box.width, h: box.height }
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

// ---------- the document ----------
interface RunFmt {
  b?: boolean
  i?: boolean
  mono?: boolean
  sub?: boolean
  sup?: boolean
  color?: string
}
const INLINE = new Set(['a', 'abbr', 'b', 'br', 'code', 'em', 'i', 'kbd', 'mark', 'q', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'label', 'var', 'samp', 'u', 's'])
const SKIP = new Set(['button', 'input', 'textarea', 'select', 'script', 'style', 'nav', 'template', 'noscript'])

function run(text: string, f: RunFmt = {}): string {
  if (!text) return ''
  const pr = [
    f.b ? '<w:b/>' : '',
    f.i ? '<w:i/>' : '',
    f.mono ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="18"/>' : '',
    f.color ? `<w:color w:val="${f.color}"/>` : '',
    f.sub ? '<w:vertAlign w:val="subscript"/>' : f.sup ? '<w:vertAlign w:val="superscript"/>' : '',
  ].join('')
  return `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`
}
const para = (runs: string, style?: string, extra = '') => `<w:p>${style || extra ? `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${extra}</w:pPr>` : ''}${runs}</w:p>`
const pageBreak = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'

const skipped = (el: Element) =>
  SKIP.has(el.localName) || el.classList.contains('no-print') || el.classList.contains('sr-only') || el.getAttribute('aria-hidden') === 'true' && el.localName !== 'svg'

function isBlockMath(el: Element) {
  return el.localName === 'math' && el.getAttribute('display') === 'block'
}

/** Word runs for an inline subtree. */
function inline(node: Node, f: RunFmt): string {
  if (node.nodeType === Node.TEXT_NODE) return run((node.textContent ?? '').replace(/\s+/g, ' '), f)
  if (node.nodeType !== Node.ELEMENT_NODE) return ''
  const el = node as Element
  if (skipped(el)) return ''
  const kids = (g: RunFmt) => [...el.childNodes].map((n) => inline(n, g)).join('')
  switch (el.localName) {
    case 'br':
      return '<w:r><w:br/></w:r>'
    case 'strong':
    case 'b':
      return kids({ ...f, b: true })
    case 'em':
    case 'i':
    case 'var':
      return kids({ ...f, i: true })
    case 'code':
    case 'kbd':
    case 'samp':
      return kids({ ...f, mono: true })
    case 'sub':
      return kids({ ...f, sub: true })
    case 'sup':
      return kids({ ...f, sup: true })
    case 'q':
      return run('« ', f) + kids(f) + run(' »', f)
    case 'math':
      return `<m:oMath>${omml(el)}</m:oMath>`
    case 'svg':
      return ''
    default:
      return kids(f)
  }
}

class Doc {
  body: string[] = []
  media: { name: string; data: Uint8Array }[] = []
  rels: string[] = []

  async image(svg: SVGSVGElement, maxCm = 16) {
    const png = await svgToPng(svg)
    if (!png) return
    const n = this.media.length + 1
    this.media.push({ name: `word/media/figure${n}.png`, data: png.data })
    this.rels.push(`<Relationship Id="rIdImg${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/figure${n}.png"/>`)
    const maxEmu = maxCm * 360000
    const cx = Math.min(maxEmu, Math.round(png.w * 9525))
    const cy = Math.round((cx * png.h) / png.w)
    this.body.push(
      `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Figure ${n}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="figure${n}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdImg${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`,
    )
  }

  table(t: HTMLTableElement) {
    const cap = t.querySelector('caption')
    if (cap) this.body.push(para(inline(cap, { b: true }), 'Caption'))
    const rows = [...t.rows].map((tr) =>
      `<w:tr>${[...tr.cells].map((td) => `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr>${para(inline(td, { b: td.localName === 'th' }), 'Table')}</w:tc>`).join('')}</w:tr>`,
    )
    const border = (s: string) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="A0A7B4"/>`
    this.body.push(
      `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(border).join('')}</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr>${rows.join('')}</w:tbl>`,
      para(''),
    )
  }

  code(pre: Element) {
    const lines = pre.querySelectorAll('.ln')
    const items = lines.length
      ? [...lines].map((ln) => {
          const c = ln.cloneNode(true) as Element
          c.querySelectorAll('.no, .sr-only').forEach((e) => e.remove())
          const mark = ln.classList.contains('del') ? 'FBE3E3' : ln.classList.contains('add') ? 'E2F4E4' : ln.classList.contains('changed') ? 'FFF4D6' : ''
          return { text: (c.textContent ?? '').replace(/\n$/, ''), mark }
        })
      : (pre.textContent ?? '').replace(/\n$/, '').split('\n').map((text) => ({ text, mark: '' }))
    for (const l of items) this.body.push(para(run(l.text || ' ', { mono: true }), 'Code', l.mark ? `<w:shd w:val="clear" w:color="auto" w:fill="${l.mark}"/>` : ''))
  }

  async block(el: Element, quote = false): Promise<void> {
    if (skipped(el)) return
    const tag = el.localName
    if (el.classList.contains('cover')) {
      for (const k of el.children) await this.block(k)
      this.body.push(pageBreak)
      return
    }
    if (el.classList.contains('annex')) this.body.push(pageBreak)
    if (/^h[1-6]$/.test(tag)) {
      const level = Number(tag[1])
      this.body.push(para(inline(el, {}), level === 1 ? 'Title' : `Heading${Math.min(3, level - 1)}`))
      return
    }
    if (tag === 'table') return this.table(el as HTMLTableElement)
    if (tag === 'pre') return this.code(el)
    if (tag === 'svg') return this.image(el as SVGSVGElement)
    if (isBlockMath(el)) {
      this.body.push(`<w:p><m:oMathPara><m:oMath>${omml(el)}</m:oMath></m:oMathPara></w:p>`)
      return
    }
    if (tag === 'figure' && el.classList.contains('plot')) {
      const title = el.querySelector('figcaption.title')
      if (title) this.body.push(para(inline(title, { b: true }), 'Caption'))
      const svg = el.querySelector('.frame svg') as SVGSVGElement | null
      if (svg) await this.image(svg)
      const legend = [...el.querySelectorAll('.legend li')].map((li) => {
        const line = li.querySelector('line')
        const col = line ? getComputedStyle(line).stroke.match(/\d+/g)?.slice(0, 3).map((x) => Number(x).toString(16).padStart(2, '0')).join('') : undefined
        return run('■ ', { color: col }) + run((li.textContent ?? '').trim() + '   ')
      })
      if (legend.length) this.body.push(para(legend.join(''), 'Caption'))
      return
    }
    if (tag === 'ul' || tag === 'ol') {
      let n = 0
      for (const li of el.children) {
        if (li.localName !== 'li' || skipped(li)) continue
        n++
        await this.mixed(li, tag === 'ol' ? `${n}. ` : '• ', quote ? 'Quote' : 'List')
      }
      return
    }
    if (tag === 'blockquote') {
      for (const k of el.childNodes) {
        if (k.nodeType === Node.ELEMENT_NODE && !INLINE.has((k as Element).localName)) await this.block(k as Element, true)
      }
      const direct = [...el.childNodes].filter((k) => k.nodeType === Node.TEXT_NODE || INLINE.has((k as Element).localName))
      if (direct.some((k) => (k.textContent ?? '').trim())) this.body.push(para(direct.map((k) => inline(k, {})).join(''), 'Quote'))
      return
    }
    if (tag === 'details') {
      const sum = el.querySelector(':scope > summary')
      if (sum) this.body.push(para(inline(sum, { b: true })))
      for (const k of el.children) if (k.localName !== 'summary') await this.block(k, quote)
      return
    }
    await this.mixed(el, '', quote ? 'Quote' : undefined)
  }

  /** A container that may mix text, inline elements and blocks. */
  async mixed(el: Element, prefix: string, style?: string) {
    let buf = prefix ? run(prefix) : ''
    const flush = () => {
      if (buf.replace(/<[^>]+>/g, '').trim() || buf.includes('<m:oMath>')) this.body.push(para(buf, style))
      buf = ''
    }
    for (const k of el.childNodes) {
      if (k.nodeType === Node.TEXT_NODE) buf += inline(k, {})
      else if (k.nodeType === Node.ELEMENT_NODE) {
        const e = k as Element
        if (skipped(e)) continue
        if ((INLINE.has(e.localName) && !e.querySelector('svg.glyph, figure, table, pre, p, div')) || (e.localName === 'math' && !isBlockMath(e))) buf += inline(e, {})
        else {
          flush()
          await this.block(e, style === 'Quote')
        }
      }
    }
    flush()
  }
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${W_NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/><w:spacing w:before="240" w:after="240"/></w:pPr><w:rPr><w:b/><w:sz w:val="40"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/><w:color w:val="0A3D62"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="0A3D62"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="60"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="23"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:pPr><w:ind w:left="400"/><w:pBdr><w:left w:val="single" w:sz="12" w:space="8" w:color="0A5A8C"/></w:pBdr></w:pPr><w:rPr><w:i/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="List"><w:name w:val="List"/><w:basedOn w:val="Normal"/><w:pPr><w:ind w:left="360" w:hanging="280"/><w:spacing w:after="60"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="16"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:sz w:val="18"/><w:color w:val="4A5A78"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Table"><w:name w:val="Table text"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0"/></w:pPr><w:rPr><w:sz w:val="20"/></w:rPr></w:style>
</w:styles>`

/** The .docx bytes of a report element (rendered on the page). */
export async function reportDocx(root: Element): Promise<Uint8Array> {
  const doc = new Doc()
  await doc.mixed(root, '')
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document ${W_NS}><w:body>${doc.body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`
  const files = [
    {
      name: '[Content_Types].xml',
      data: enc.encode(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
      ),
    },
    {
      name: '_rels/.rels',
      data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
    },
    {
      name: 'word/_rels/document.xml.rels',
      data: enc.encode(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${doc.rels.join('')}</Relationships>`,
      ),
    },
    { name: 'word/styles.xml', data: enc.encode(STYLES) },
    { name: 'word/document.xml', data: enc.encode(documentXml) },
    ...doc.media,
  ]
  return zip(files)
}

/** Builds the .docx of the report (figures drawn in the light theme) and saves it. */
export async function downloadDocx(root: Element, filename: string): Promise<void> {
  const html = document.documentElement
  const before = html.dataset.theme
  html.dataset.theme = 'light'
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  try {
    const bytes = await reportDocx(root)
    const url = URL.createObjectURL(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }))
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  } finally {
    if (before === undefined) delete html.dataset.theme
    else html.dataset.theme = before
  }
}
