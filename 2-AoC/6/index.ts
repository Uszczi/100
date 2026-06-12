export function solve(text: string): number {
  const lines = text.split("\n").filter(Boolean);

  let sum = 0;

  let operation = lines.at(-1);
  let numbers = lines.slice(0, -1);

  operation = operation.split(/\s+/);
  console.log(numbers);
  numbers = numbers.map((line) => {
    return line.split(" ").filter(Boolean).map(Number);
  });
  console.log(numbers);

  for (let i = 0; i < operation.length; i++) {
    let subSum = numbers[0][i];
    for (let j = 1; j < numbers.length; j++) {
      if (operation[i] === "+") {
        subSum += numbers[j][i];
      } else {
        subSum *= numbers[j][i];
      }
    }
    console.log(subSum);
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
