export {};

const path = "./3/input";
// const path = "./3/input.test";

let sum = 0;

const text = await Bun.file(path).text();
for (const line of text.split("\n")) {
  if (!line) continue;

  let digits = line.split("").map((v) => Number(v));
  const max = Math.max(...digits);
  const maxIndex = digits.indexOf(max);
  const leftSide = [...digits.slice(0, maxIndex)];
  const rightSide = [...digits.slice(maxIndex + 1, digits.length)];

  if (rightSide.length === 0) {
    const subMax = Math.max(...leftSide);
    sum += Number(`${subMax}${max}`);
  } else if (rightSide.length > 0) {
    const subMax = Math.max(...rightSide);
    sum += Number(`${max}${subMax}`);
  }
}

console.log(sum);
