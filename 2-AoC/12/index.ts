export function solve(text: string): number {
  const lastIndex = text.lastIndexOf("\n\n");
  const puzzles = text
    .slice(lastIndex, -1)
    .split("\n")
    .filter(Boolean)
    .map((v) => {
      const values = v.split(" ");
      return {
        size: values[0]?.slice(0, -1).split("x").map(Number),
        presents: values.slice(1).map(Number),
      };
    })
    .map((puzzle) => {
      const size = puzzle.size[0] * puzzle.size[1];
      const totalPresentsSize = puzzle.presents.reduce(
        (prev, curr) => prev + curr,
      );
      return size >= totalPresentsSize * 9;
    })
    .filter(Boolean);

  return puzzles.length;
}

import { join } from "node:path";
import { ProgramUpdateLevel } from "typescript";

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
