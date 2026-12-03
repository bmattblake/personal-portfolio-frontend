export interface Tick {
  height: number;
  flagged: boolean;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic "normal activity" bar heights (percent), with one flagged outlier. */
export function generateTicks(count: number, flaggedIndex: number, seed = 7): Tick[] {
  if (!Number.isInteger(flaggedIndex) || flaggedIndex < 0 || flaggedIndex >= count) {
    throw new RangeError(`flaggedIndex ${flaggedIndex} is outside 0..${count - 1}`);
  }
  const rand = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    if (i === flaggedIndex) return { height: 100, flagged: true };
    const wave = (Math.sin(i * 0.42) + 1) / 2;
    const noise = rand();
    const height = 12 + Math.round((wave * 0.45 + noise * 0.55) * 33);
    return { height, flagged: false };
  });
}
