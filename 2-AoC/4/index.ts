const DIRECTIONS_8: ReadonlyArray<[number, number]> = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

class Cell {
  x: number;
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
}

class Grid {
  grid: Cell[][] = [];

  constructor(lines: string[]) {
    for (const [y, line] of lines.entries()) {
      this.grid[y] = [];
      for (const [x, ch] of line.split("").entries()) {
        if (ch === "@") {
          this.grid[y][x] = new Cell(x, y);
        }
      }
    }
  }

  at(x: number, y: number): Cell | undefined {
    if (y < 0 || y >= this.grid.length) return undefined;
    if (x < 0 || x >= this.grid[y].length) return undefined;
    return this.grid[y][x];
  }

  neighbours(x: number, y: number): Cell[] {
    let result: Cell[] = [];
    for (const [dx, dy] of DIRECTIONS_8) {
      const c = this.at(x + dx, y + dy);
      if (c) result.push(c);
    }
    return result;
  }
}

export function solve(text: string): number {
  let sum = 0;
  const lines = text.split("\n").filter((v) => v);
  const grid = new Grid(lines);

  while (true) {
    const toRemove: Cell[] = [];
    for (const row of grid.grid) {
      if (!row) continue;
      for (const cell of row) {
        if (!cell) continue;
        if (grid.neighbours(cell.x, cell.y).length <= 3) {
          toRemove.push(cell);
        }
      }
    }
    if (toRemove.length === 0) break;
    for (const cell of toRemove) {
      delete grid.grid[cell.y][cell.x];
    }
    sum += toRemove.length;
  }

  return sum;
}

if (import.meta.main) {
  const path = "./4/input";
  // const path = "./4/input.test";
  const text = await Bun.file(path).text();
  console.log(solve(text));
}
