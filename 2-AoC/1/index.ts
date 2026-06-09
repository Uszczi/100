let result = 50
let result0 = 0

const text = await Bun.file("input").text();
for (const line of text.split("\n")) {
  const direction = line[0];
  const value = Number(line.slice(1));

  if (direction == "R") {
    result += value
  } else {
    result -= value
  }
  result = result % 100
  if (result == 0) {
    result0 += 1
  }
}

console.log(result0)

export {}
