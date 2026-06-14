interface Box {
  x: number;
  y: number;
  z: number;
}
function calcDistance(a: Box, b: Box) {
  return Math.sqrt(
    Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2) + Math.pow(a.z - b.z, 2),
  );
}

function key(box: Box) {
  return `${x};${y};${z};`;
}

export function solve(text: string): number {
  const boxes: Box[] = text
    .split("\n")
    .filter(Boolean)
    .map((v) => {
      const [x, y, z] = v.split(",").map(Number);
      return { x, y, z };
    });

  let pairs = boxes.flatMap((a, i) => {
    return boxes.slice(i + 1).map((b) => [a, b]);
  });
  let distance = pairs.map((v) => ({
    distance: calcDistance(v[0], v[1]),
    a: v[0],
    b: v[1],
  }));
  distance.sort((a, b) => a.distance - b.distance);

  let connections: Set<Box>[] = [];

  for (let triangle of distance.slice(0, 1000)) {
    let matches = connections.filter(
      (conn) => conn.has(triangle.a) || conn.has(triangle.b),
    );

    if (matches.length === 0) {
      connections.push(new Set([triangle.a, triangle.b]));
    } else {
      // console.log(matches.length);
      const [first, ...rest] = matches;

      first.add(triangle.a);
      first.add(triangle.b);
      for (const r of rest) {
        for (const box of r) first.add(box);
        connections.splice(connections.indexOf(r), 1);
      }
    }
  }

  const result = connections.map((v) => v.keys().toArray().length);
  result.sort((a, b) => b - a);

  let sum = 1;
  for (let i = 0; i < 3; i++) {
    sum *= result[i];
  }
  return sum;
}

import { join } from "node:path";

if (import.meta.main) {
  const results = [];
  const files = [
    "input.test", //
    "input", //
  ];
  for (const file of files) {
    const path = join(import.meta.dir, file);
    const text = await Bun.file(path).text();
    results.push(solve(text));
  }
  console.log("Solving input.test: ", results[0]);
  console.log("Solving input     : ", results[1]);
}
