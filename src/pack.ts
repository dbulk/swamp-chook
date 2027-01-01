/*
 * A model's bytes, in an order that downloads at about a quarter of the size, as like is kept with like.
 * Each corner has 16 bytes: three positions of two bytes each, and then ten single ones. After them all come the triangles, as two-byte numbers.
 * Packed, each of those is a row of its own, holding only how much it changes from one to the next.
 */
const CORNER = 16;
const WIDE = 6; // how many of those bytes are in pairs

const fold = (change: number): number => (change << 1 ^ change >> 31) & 0xffff; // so that small changes either way are small numbers
const unfold = (folded: number): number => folded >> 1 ^ -(folded & 1);

/** Where each row's numbers are, and how many bytes they take */
function rows (corners: number, size: number): { from: number, step: number, count: number, pairs: boolean }[] {
  return [
    ...[0, 2, 4].map(from => ({ from, step: CORNER, count: corners, pairs: true })),
    ...Array.from({ length: CORNER - WIDE }, (_, i) => ({ from: WIDE + i, step: CORNER, count: corners, pairs: false })),
    { from: corners * CORNER, step: 2, count: (size - corners * CORNER) / 2, pairs: true }
  ];
}

export function pack (bytes: Uint8Array, corners: number): Uint8Array {
  const packed = new Uint8Array(bytes.length);
  let to = 0;
  for (const { from, step, count, pairs } of rows(corners, bytes.length)) {
    let last = 0;
    for (let i = 0; i < count; i++) {
      const at = from + i * step;
      if (pairs) {
        const value = bytes[at] | bytes[at + 1] << 8;
        const folded = fold(value - last << 16 >> 16);
        packed[to + i] = folded & 0xff;
        packed[to + count + i] = folded >> 8;
        last = value;
      } else {
        packed[to + i] = bytes[at] - last;
        last = bytes[at];
      }
    }
    to += pairs ? count * 2 : count;
  }
  return packed;
}

export function unpack (packed: Uint8Array, corners: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(packed.length);
  let start = 0;
  for (const { from, step, count, pairs } of rows(corners, packed.length)) {
    let last = 0;
    for (let i = 0; i < count; i++) {
      const at = from + i * step;
      if (pairs) {
        last = last + unfold(packed[start + i] | packed[start + count + i] << 8) & 0xffff;
        bytes[at + 1] = last >> 8;
      } else {
        last = last + packed[start + i] & 0xff;
      }
      bytes[at] = last;
    }
    start += pairs ? count * 2 : count;
  }
  return bytes;
}
