export function solve(text: string): number {
  let sum = 0;
  for (const line of text.split("\n")) {
    if (!line) continue;

    const digits = line.split("").map((v) => Number(v));
    const max = Math.max(...digits);
    const maxIndex = digits.indexOf(max);
    const leftSide = [...digits.slice(0, maxIndex)];
    const rightSide = [...digits.slice(maxIndex + 1, digits.length)];

    if (rightSide.length === 0) {
      const subMax = Math.max(...leftSide);
      sum += subMax * 10 + max;
    } else if (rightSide.length > 0) {
      const subMax = Math.max(...rightSide);
      sum += max * 10 + subMax;
    }
  }
  return sum;
}

if (import.meta.main) {
  const path = "./3/input";
  // const path = "./3/input.test";
  const text = await Bun.file(path).text();
  console.log(solve(text));
}
