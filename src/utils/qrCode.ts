/**
 * Pure TypeScript Byte-mode QR Code Generator (ECC Level L, Versions 1..20).
 * Produces an exact boolean matrix suitable for SVG rendering with zero external dependencies.
 */

// GF(256) with primitive polynomial 0x11D (285)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data: Uint8Array, eccLen: number): Uint8Array {
  const gen = rsGeneratorPoly(eccLen);
  const res = new Uint8Array(data.length + eccLen);
  res.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

interface VersionSpec {
  totalCodewords: number;
  eccPerBlock: number;
  g1Blocks: number;
  g1Data: number;
  g2Blocks: number;
  g2Data: number;
  alignments: number[];
}

// ECC Level L specs for QR Versions 1..20 (supports up to 858 bytes in Byte mode)
const VERSION_SPECS: Record<number, VersionSpec> = {
  1: { totalCodewords: 26, eccPerBlock: 7, g1Blocks: 1, g1Data: 19, g2Blocks: 0, g2Data: 0, alignments: [] },
  2: { totalCodewords: 44, eccPerBlock: 10, g1Blocks: 1, g1Data: 34, g2Blocks: 0, g2Data: 0, alignments: [6, 18] },
  3: { totalCodewords: 70, eccPerBlock: 15, g1Blocks: 1, g1Data: 55, g2Blocks: 0, g2Data: 0, alignments: [6, 22] },
  4: { totalCodewords: 100, eccPerBlock: 20, g1Blocks: 1, g1Data: 80, g2Blocks: 0, g2Data: 0, alignments: [6, 26] },
  5: { totalCodewords: 134, eccPerBlock: 26, g1Blocks: 1, g1Data: 108, g2Blocks: 0, g2Data: 0, alignments: [6, 30] },
  6: { totalCodewords: 172, eccPerBlock: 18, g1Blocks: 2, g1Data: 68, g2Blocks: 0, g2Data: 0, alignments: [6, 34] },
  7: { totalCodewords: 196, eccPerBlock: 20, g1Blocks: 2, g1Data: 78, g2Blocks: 0, g2Data: 0, alignments: [6, 22, 38] },
  8: { totalCodewords: 242, eccPerBlock: 24, g1Blocks: 2, g1Data: 97, g2Blocks: 0, g2Data: 0, alignments: [6, 24, 42] },
  9: { totalCodewords: 292, eccPerBlock: 30, g1Blocks: 2, g1Data: 116, g2Blocks: 0, g2Data: 0, alignments: [6, 26, 46] },
  10: { totalCodewords: 346, eccPerBlock: 18, g1Blocks: 2, g1Data: 68, g2Blocks: 2, g2Data: 69, alignments: [6, 28, 50] },
  11: { totalCodewords: 404, eccPerBlock: 20, g1Blocks: 4, g1Data: 81, g2Blocks: 0, g2Data: 0, alignments: [6, 30, 54] },
  12: { totalCodewords: 466, eccPerBlock: 24, g1Blocks: 2, g1Data: 92, g2Blocks: 2, g2Data: 93, alignments: [6, 32, 58] },
  13: { totalCodewords: 532, eccPerBlock: 26, g1Blocks: 4, g1Data: 107, g2Blocks: 0, g2Data: 0, alignments: [6, 34, 62] },
  14: { totalCodewords: 581, eccPerBlock: 30, g1Blocks: 3, g1Data: 115, g2Blocks: 1, g2Data: 116, alignments: [6, 26, 46, 66] },
  15: { totalCodewords: 655, eccPerBlock: 22, g1Blocks: 5, g1Data: 87, g2Blocks: 1, g2Data: 88, alignments: [6, 26, 48, 70] },
  16: { totalCodewords: 733, eccPerBlock: 24, g1Blocks: 5, g1Data: 98, g2Blocks: 1, g2Data: 99, alignments: [6, 26, 50, 74] },
  17: { totalCodewords: 815, eccPerBlock: 28, g1Blocks: 1, g1Data: 107, g2Blocks: 5, g2Data: 108, alignments: [6, 30, 54, 78] },
  18: { totalCodewords: 901, eccPerBlock: 30, g1Blocks: 5, g1Data: 120, g2Blocks: 1, g2Data: 121, alignments: [6, 30, 56, 82] },
  19: { totalCodewords: 991, eccPerBlock: 28, g1Blocks: 3, g1Data: 113, g2Blocks: 4, g2Data: 114, alignments: [6, 30, 58, 86] },
  20: { totalCodewords: 1085, eccPerBlock: 28, g1Blocks: 3, g1Data: 107, g2Blocks: 5, g2Data: 108, alignments: [6, 34, 62, 90] }
};

function chooseVersion(byteLen: number): number {
  for (let v = 1; v <= 20; v++) {
    const spec = VERSION_SPECS[v];
    const dataCodewords = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
    const countBits = v <= 9 ? 8 : 16;
    const overheadBits = 4 + countBits;
    const totalBits = overheadBits + byteLen * 8;
    if (Math.ceil(totalBits / 8) <= dataCodewords) return v;
  }
  throw new Error('Paylaşım bağlantısı QR kod kapasitesini aşıyor (en fazla ~850 bayt).');
}

function buildCodewords(bytes: Uint8Array, version: number): Uint8Array {
  const spec = VERSION_SPECS[version];
  const dataCap = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Mode: Byte (0100)
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

  const maxBits = dataCap * 8;
  const termLen = Math.min(4, maxBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(dataCap);
  for (let i = 0; i < bits.length / 8; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
    dataBytes[i] = b;
  }
  const padBytes = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < dataCap; i++, p++) {
    dataBytes[i] = padBytes[p % 2];
  }

  // Split into blocks and compute ECC
  const dataBlocks: Uint8Array[] = [];
  const eccBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < spec.g1Blocks; i++) {
    const blk = dataBytes.slice(offset, offset + spec.g1Data);
    dataBlocks.push(blk);
    eccBlocks.push(rsComputeEcc(blk, spec.eccPerBlock));
    offset += spec.g1Data;
  }
  for (let i = 0; i < spec.g2Blocks; i++) {
    const blk = dataBytes.slice(offset, offset + spec.g2Data);
    dataBlocks.push(blk);
    eccBlocks.push(rsComputeEcc(blk, spec.eccPerBlock));
    offset += spec.g2Data;
  }

  const out: number[] = [];
  const maxDataLen = Math.max(spec.g1Data, spec.g2Data);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) out.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.eccPerBlock; i++) {
    for (const blk of eccBlocks) {
      out.push(blk[i]);
    }
  }
  return new Uint8Array(out);
}

function bchFormatInfo(mask: number): number {
  // ECC Level L = 01
  const data = (0b01 << 3) | mask;
  let d = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((d >>> i) & 1) d ^= poly << (i - 10);
  }
  return ((data << 10) | d) ^ 0x5412;
}

function bchVersionInfo(version: number): number {
  let d = version << 12;
  const poly = 0x1f25;
  for (let i = 17; i >= 12; i--) {
    if ((d >>> i) & 1) d ^= poly << (i - 12);
  }
  return (version << 12) | d;
}

export interface QrMatrixResult {
  size: number;
  modules: boolean[][];
  version: number;
}

export function generateQrMatrix(text: string): QrMatrixResult {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  const size = version * 4 + 17;
  const codewords = buildCodewords(bytes, version);

  const grid: number[][] = Array.from({ length: size }, () => Array(size).fill(-1));
  const isFn: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const setFn = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    grid[r][c] = dark ? 1 : 0;
    isFn[r][c] = true;
  };

  const drawFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark =
          inOuter &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFn(rr, cc, dark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  const pos = VERSION_SPECS[version].alignments;
  for (const r of pos) {
    for (const c of pos) {
      if (isFn[r]?.[c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFn(r + dr, c + dc, dark);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!isFn[6][i]) setFn(6, i, i % 2 === 0);
    if (!isFn[i][6]) setFn(i, 6, i % 2 === 0);
  }

  // Dark module
  setFn(size - 8, 8, true);

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (!isFn[8][i]) setFn(8, i, false);
    if (!isFn[i][8]) setFn(i, 8, false);
  }
  for (let i = 0; i < 8; i++) {
    if (!isFn[8][size - 1 - i]) setFn(8, size - 1 - i, false);
    if (!isFn[size - 1 - i][8]) setFn(size - 1 - i, 8, false);
  }

  // Version info (>= 7)
  if (version >= 7) {
    const vBits = bchVersionInfo(version);
    for (let i = 0; i < 18; i++) {
      const bit = Boolean((vBits >>> i) & 1);
      const r = Math.floor(i / 3);
      const c = (size - 11) + (i % 3);
      setFn(r, c, bit);
      setFn(c, r, bit);
    }
  }

  // Place data bits in zigzag
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - vert : vert;
        if (!isFn[r][c]) {
          let dark = false;
          if (bitIdx < totalBits) {
            dark = Boolean((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1);
            bitIdx++;
          }
          grid[r][c] = dark ? 1 : 0;
        }
      }
    }
  }

  // Evaluate 8 masks
  const maskFns = [
    (r: number, c: number) => (r + c) % 2 === 0,
    (r: number) => r % 2 === 0,
    (_r: number, c: number) => c % 3 === 0,
    (r: number, c: number) => (r + c) % 3 === 0,
    (r: number, c: number) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r: number, c: number) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r: number, c: number) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r: number, c: number) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  ];

  const applyMaskAndFormat = (maskIdx: number): boolean[][] => {
    const fn = maskFns[maskIdx];
    const m: boolean[][] = grid.map((row, r) =>
      row.map((val, c) => (isFn[r][c] ? val === 1 : (val === 1) !== fn(r, c)))
    );
    const fmt = bchFormatInfo(maskIdx);
    for (let i = 0; i < 6; i++) m[8][i] = Boolean((fmt >>> i) & 1);
    m[8][7] = Boolean((fmt >>> 6) & 1);
    m[8][8] = Boolean((fmt >>> 7) & 1);
    m[7][8] = Boolean((fmt >>> 8) & 1);
    for (let i = 9; i < 15; i++) m[14 - i][8] = Boolean((fmt >>> i) & 1);

    for (let i = 0; i < 8; i++) m[8][size - 1 - i] = Boolean((fmt >>> i) & 1);
    for (let i = 8; i < 15; i++) m[size - 15 + i][8] = Boolean((fmt >>> i) & 1);
    m[size - 8][8] = true;
    return m;
  };

  const penaltyScore = (m: boolean[][]): number => {
    let score = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (m[r][c] === m[r][c - 1]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else {
          run = 1;
        }
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (m[r][c] === m[r - 1][c]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else {
          run = 1;
        }
      }
    }
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = m[r][c];
        if (m[r][c + 1] === v && m[r + 1][c] === v && m[r + 1][c + 1] === v) score += 3;
      }
    }
    return score;
  };

  let bestMask = 0;
  let bestModules = applyMaskAndFormat(0);
  let bestPenalty = penaltyScore(bestModules);
  for (let i = 1; i < 8; i++) {
    const candidate = applyMaskAndFormat(i);
    const p = penaltyScore(candidate);
    if (p < bestPenalty) {
      bestPenalty = p;
      bestMask = i;
      bestModules = candidate;
    }
  }
  void bestMask;

  return { size, modules: bestModules, version };
}
