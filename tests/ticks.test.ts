import { describe, it, expect } from "vitest";
import { generateTicks } from "../src/lib/ticks";

describe("generateTicks", () => {
  it("returns the same bars for the same inputs", () => {
    expect(generateTicks(84, 61)).toEqual(generateTicks(84, 61));
  });
  it("returns one bar per requested count", () => {
    expect(generateTicks(84, 61)).toHaveLength(84);
  });
  it("flags exactly one bar, at full height", () => {
    const ticks = generateTicks(84, 61);
    expect(ticks.filter((t) => t.flagged)).toHaveLength(1);
    expect(ticks[61]).toEqual({ height: 100, flagged: true });
  });
  it("keeps every normal bar between 12 and 45 percent", () => {
    for (const t of generateTicks(84, 61).filter((t) => !t.flagged)) {
      expect(t.height).toBeGreaterThanOrEqual(12);
      expect(t.height).toBeLessThanOrEqual(45);
    }
  });
  it("varies with the seed", () => {
    expect(generateTicks(84, 61, 1)).not.toEqual(generateTicks(84, 61, 2));
  });
  it("rejects a flagged index outside the range", () => {
    expect(() => generateTicks(10, 10)).toThrow(RangeError);
    expect(() => generateTicks(10, -1)).toThrow(RangeError);
  });
});
