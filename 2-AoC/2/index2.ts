const filePath = "./input";

const text = await Bun.file(filePath).text();
let results = new Set<number>();

for (let range of text.split(",")) {
  let [start, end] = range.split("-");
  start = Number(start);
  end = Number(end);

  for (let i = start; i <= end; i++) {
    let str = String(i);
    for (let j = 1; j <= str.length / 2; j++) {
      const chunk_size = str.length / j;
      const sub = str.slice(0, j);
      if (sub.repeat(chunk_size) === str) {
        results.add(i);
      }
    }
  }
}
console.log(Array.from(results.values()).reduce((sum, curr) => sum + curr));
