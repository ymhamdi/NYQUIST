/** The .docx export's container: CRC-32 and the stored zip that Word reads. */
import { describe, expect, it } from 'vitest'
import { crc32, zip } from '../../src/lib/docx'

const enc = new TextEncoder()

describe('docx container', () => {
  it('crc32 gives the standard check value', () => {
    expect(crc32(enc.encode('123456789'))).toBe(0xcbf43926)
    expect(crc32(new Uint8Array())).toBe(0)
  })

  it('zip writes local headers, a central directory and the end record', () => {
    const files = [
      { name: '[Content_Types].xml', data: enc.encode('<Types/>') },
      { name: 'word/document.xml', data: enc.encode('<w:document/>') },
    ]
    const z = zip(files)
    const v = new DataView(z.buffer, z.byteOffset, z.byteLength)
    // first local header, then each file's bytes stored as is
    expect(v.getUint32(0, true)).toBe(0x04034b50)
    let i = 0
    for (const f of files) {
      expect(v.getUint32(i, true)).toBe(0x04034b50)
      expect(v.getUint32(i + 14, true)).toBe(crc32(f.data))
      const n = v.getUint16(i + 26, true)
      expect(new TextDecoder().decode(z.subarray(i + 30, i + 30 + n))).toBe(f.name)
      expect([...z.subarray(i + 30 + n, i + 30 + n + f.data.length)]).toEqual([...f.data])
      i += 30 + n + f.data.length
    }
    // end of central directory: 2 entries, directory right after the files
    const end = z.length - 22
    expect(v.getUint32(end, true)).toBe(0x06054b50)
    expect(v.getUint16(end + 10, true)).toBe(2)
    expect(v.getUint32(end + 16, true)).toBe(i)
    expect(v.getUint32(i, true)).toBe(0x02014b50)
  })
})
