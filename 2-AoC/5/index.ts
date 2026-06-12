export function solve(text: string): number {
  let sum = 0;
  const ranges = [];
  const numbers = [];
  const lines = text.split("\n");

  let foundSpace = false;
  for (const line of lines) {
    if (!line) {
      foundSpace = true;
      continue;
    }

    if (!foundSpace) {
      let [start, end] = line.split("-");
      start = Number(start);
      end = Number(end);

      ranges.push([start, end]);
    } else {
      numbers.push(Number(line));
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);

  let chain = [ranges[0]];
  for (const [start, end] of ranges.slice(1, ranges.length)) {
    const last = chain[chain.length - 1];
    if (start >= last[1]) {
      chain.push([start, end]);
    } else {
      if (end > chain[chain.length - 1][1]) {
        chain[chain.length - 1][1] = end;
      }
    }
  }

  let filteredNumbers = numbers.filter((v) => {
    for (const range of chain) {
      if (v >= range[0] && v <= range[1]) {
        return true;
      }
    }
    return false;
  });

  return filteredNumbers.length;
}

import { join } from "node:path";

if (import.meta.main) {
  const path = join(import.meta.dir, "input");
  // const path = join(import.meta.dir, "input.test");
  const text = await Bun.file(path).text();
  console.log(solve(text));
}
