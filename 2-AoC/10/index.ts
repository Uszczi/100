interface Puzzle {
  bits: string[];
  tuples: number[][];
  nums: number[];
}

function hashToBits(value: string[]) {
  let result = 0b0;
  for (let i = value.length - 1; i >= 0; i--) {
    if (value[i] === "#") {
      result |= 0b1 << i;
    }
  }
  return result;
}

function mask(value: number[]) {
  let sum = 0b0;

  for (let v of value) {
    sum |= 0b1 << v;
  }
  return sum;
}

export function solve(text: string): number {
  const puzzles: Puzzle[] = text
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/\[([.#]+)\]\s+(.*?)\s+\{([\d,]+)\}/);
      if (!m) throw new Error(`bad line: ${line}`);

      const [, bits, mid, numsStr] = m;

      const tuples = [...mid.matchAll(/\(([\d,]+)\)/g)].map(([, t]) =>
        t.split(",").map(Number),
      );

      const nums = numsStr.split(",").map(Number);

      return { bits, tuples, nums };
    });

  let result = 0;
  for (let puzzle of puzzles) {
    let results = [];

    const tuples = puzzle.tuples;
    const n = tuples.length;
    const expectedMask = hashToBits(puzzle.bits);

    for (let bits = 1; bits < 1 << n; bits++) {
      let m = bits,
        count = 0;
      while (m) {
        count += m & 1;
        m >>>= 1;
      }
      const subset = tuples.filter((_, i) => (bits >> i) & 1);

      let res = 0;
      for (let set of subset) {
        res ^= mask(set);
      }
      if (res === expectedMask) {
        results.push(subset.length);
      }

      // console.log(subset, hashToBits(puzzle.bits).toString(2));
    }
    result += Math.min(...results);
  }
  return result;
}

import { join } from "node:path";

if (import.meta.main) {
  const results = [];
  const files = [
    "input.test", //
    "input", //
  ];
  for (const file of files) {
    const path = join(import.meta.dir, file);
    const text = await Bun.file(path).text();
    results.push(solve(text));
  }
  console.log("Solving input.test: ", results[0]);
  console.log("Solving input     : ", results[1]);
}
