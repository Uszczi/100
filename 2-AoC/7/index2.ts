interface Node {
  x: number;
  y: number;
  ch: string;
}

class Cache<V> {
  private map = new Map<string, V>();

  private key(node: Node): string {
    return `${node.x},${node.y}`;
  }

  has(node: Node): boolean {
    return this.map.has(this.key(node));
  }

  get(node: Node): V | undefined {
    return this.map.get(this.key(node));
  }

  set(node: Node, value: V): V {
    this.map.set(this.key(node), value);
    return value;
  }

  get_or_set(node: Node, compute: () => V): V {
    const k = this.key(node);
    let v = this.map.get(k);
    if (v === undefined) {
      v = compute();
      this.map.set(k, v);
    }
    return v;
  }
}

class Grid {
  grid: Node[] = [];
  width: number;
  height: number;
  private tickCache = new Cache<number>();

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

  tick(node: Node) {
    if (!node) return 0;

    let bottom = this.bottom_neighbour(node);
    if (!bottom) return 1;

    return this.tickCache.get_or_set(node, () => {
      if (bottom.ch === "^") {
        return this.tick(this.left(bottom)) + this.tick(this.right(bottom));
      }
      return this.tick(bottom);
    });
  }
}

export function solve(text: string): number {
  let grid = new Grid(text);
  let sum = grid.tick(grid.get(grid.startX, grid.startY));
  return sum;
}

import { join } from "node:path";

if (import.meta.main) {
  const results = [];
  for (const file of ["input.test", "input"]) {
    const path = join(import.meta.dir, file);
    const text = await Bun.file(path).text();
    results.push(solve(text));
    console.log(solve(text));
  }
  console.log("Solving input.test: ", results[0]);
  console.log("Solving input     : ", results[1]);
}
