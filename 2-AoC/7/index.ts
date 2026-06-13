interface Node {
  x: number;
  y: number;
  ch: string;
}

class Grid {
  grid: Node[] = [];
  width: number;
  height: number;

  constructor(text: string) {
    const lines = text.split("\n").filter(Boolean);

    this.height = lines.length;
    this.width = lines[0]!.length;

    for (const [y, row] of lines.entries()) {
      for (const [x, ch] of row.split("").entries()) {
        this.set(x, y, ch);
      }
    }

    const [startX, startY] = this.findStart(lines);
    this.startY = startY;
    this.startX = startX;
  }

  print() {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        process.stdout.write(this.get(x, y).ch);
      }
      console.log();
    }
  }

  get(x: number, y: number) {
    return this.grid[y * this.width + x];
  }

  set(x: number, y: number, ch: string) {
    this.grid[y * this.width + x] = { x, y, ch };
  }

  findStart(lines: string[]): [number, number] | undefined {
    for (const [y, row] of lines.entries()) {
      for (const [x, ch] of row.split("").entries()) {
        if (this.get(x, y).ch === "S") {
          return [x, y];
        }
      }
    }
  }

  left(node: Node) {
    return this.get(node.x - 1, node.y);
  }
  right(node: Node) {
    return this.get(node.x + 1, node.y);
  }
  bottom_neighbour(node: Node) {
    return this.get(node.x, node.y + 1);
  }

  *iter() {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        yield this.get(x, y);
      }
    }
  }

  tick() {
    let sum = 0;
    for (const node of this.iter()) {
      if (node.ch === "|" || node.ch === "S") {
        let bottom = this.bottom_neighbour(node);
        if (!bottom) break;

        if (bottom.ch === "^") {
          this.left(bottom).ch = "|";
          this.right(bottom).ch = "|";
          sum += 1;
        } else {
          this.bottom_neighbour(node).ch = "|";
        }
      }
    }
    return sum;
  }
}

export function solve(text: string): number {
  let grid = new Grid(text);
  console.log(grid.startX);
  console.log(grid.startY);
  let sum = grid.tick();
  grid.print();
  return sum;
  // console.log(grid.grid);
}

import { join } from "node:path";

if (import.meta.main) {
  const results = [];
  for (const file of ["input", "input.test"]) {
    const path = join(import.meta.dir, file);
    const text = await Bun.file(path).text();
    results.push(solve(text));
  }
  console.log("Solving input.test: ", results[0]);
  console.log("Solving input     : ", results[1]);
}
