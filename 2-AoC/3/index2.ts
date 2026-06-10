function maxDigits(digits: number[], count: number): number | null {
  if (count === 0) return 0;
  if (digits.length < count) return null;

  for (let target = 9; target >= 0; target--) {
    for (let index = 0; index < digits.length; index++) {
      if (digits[index] !== target) continue;

      const recur = maxDigits(digits.slice(index + 1), count - 1);
      if (recur !== null) {
        return digits[index] * Math.pow(10, count - 1) + recur;
      }
    }
  }

  return null;
}

export function solve(text: string): number {
  let sum = 0;
  for (const line of text.split("\n")) {
    if (!line) continue;

    const digits = line.split("").map((v) => Number(v));
    sum += maxDigits(digits, 12);
  }
  return sum;
}

if (import.meta.main) {
  const path = "./3/input";
  // const path = "./3/input.test";
  const text = await Bun.file(path).text();
  console.log(solve(text));
}
