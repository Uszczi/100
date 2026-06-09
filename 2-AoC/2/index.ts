// const filePath = "./input.head";
const filePath = "./input";

const text = await Bun.file(filePath).text();

let result = 0;
for (let range of text.split(",")) {
  let [start, end] = range.split("-");
  start = Number(start);
  end = Number(end);

  for (let i = start; i <= end; i++) {
    let str = String(i);
    if (str.length % 2 == 1) continue;
    const [start, end] = [
      str.slice(0, str.length / 2),
      str.slice(str.length / 2, str.length),
    ];
    if (start === end) {
      // console.log(str, i, start, end);
      result += i;
    }
  }
}
console.log(result);
