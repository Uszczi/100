let pos = 50;
let count = 0;

const path = "./input";

const text = await Bun.file(path).text();
for (const line of text.split("\n")) {
  if (!line) continue;
  const direction = line[0];
  const value = Number(line.slice(1));

  let first: number;
  if (direction === "R") {
    first = (100 - (pos % 100)) % 100;
  } else {
    first = pos % 100;
  }
  if (first === 0) first = 100;

  if (value >= first) {
    count += Math.floor((value - first) / 100) + 1;
  }

  if (direction === "R") {
    pos = (((pos + value) % 100) + 100) % 100;
  } else {
    pos = (((pos - value) % 100) + 100) % 100;
  }
}

console.log(count);

export {};
