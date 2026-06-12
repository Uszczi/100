export function solve(text: string): number {
  const lines = text.split("\n").filter(Boolean);
  const opLine = lines.at(-1)!;
  const numberLines = lines.slice(0, -1);

  // Each operator anchors a puzzle. Its column position marks where the
  // puzzle's block of digits starts; the block extends until the next operator.
  const ops: { pos: number; op: string }[] = [];
  for (let i = 0; i < opLine.length; i++) {
    if (opLine[i] === "+" || opLine[i] === "*") {
      ops.push({ pos: i, op: opLine[i] });
    }
  }

  // Pad number rows so character indexing is always safe.
  const width = Math.max(opLine.length, ...numberLines.map((l) => l.length));
  const rows = numberLines.map((l) => l.padEnd(width, " "));

  let sum = 0;

  for (let i = 0; i < ops.length; i++) {
    const start = ops[i].pos;
    const end = i + 1 < ops.length ? ops[i + 1].pos : width;

    // Read each character column in the block top-to-bottom as a number.
    const numbers: number[] = [];
    for (let c = start; c < end; c++) {
      const digits = rows.map((row) => row[c]).join("").trim();
      if (digits) numbers.push(Number(digits));
    }

    let subSum = numbers[0];
    for (let j = 1; j < numbers.length; j++) {
      if (ops[i].op === "+") {
        subSum += numbers[j];
      } else {
        subSum *= numbers[j];
      }
    }
    sum += subSum;
  }

  return sum;
}

import { join } from "node:path";

if (import.meta.main) {
  const results = [];
  for (const file of ["input", "input.test"]) {
    const path = join(import.meta.dir, file);
    const text = await Bun.file(path).text();
    results.push(solve(text));
  }
  console.log("Solving input     : ", results[0]);
  console.log("Solving input.text: ", results[1]);
}
