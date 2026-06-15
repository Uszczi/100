type Graph = Map<string, string[]>;

function parse(text: string): Graph {
  const graph: Graph = new Map();
  for (const line of text.split("\n").filter(Boolean)) {
    const [node, rest] = line.split(":");
    const children = rest ? rest.trim().split(/\s+/).filter(Boolean) : [];
    graph.set(node.trim(), children);
  }
  return graph;
}

function dfs(
  graph: Graph,
  current: string,
  target: string,
  visited: Set<string> = new Set(),
  path: string[] = [],
  allPaths: string[][] = [],
): string[][] {
  visited.add(current);
  path.push(current);

  if (current === target) {
    allPaths.push([...path]);
  } else {
    const neighbors = graph.get(current) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        dfs(graph, neighbor, target, visited, path, allPaths);
      }
    }
  }

  visited.delete(current);
  path.pop();
  return allPaths;
}

export function solve(text: string): number {
  const graph = parse(text);

  const nodes = Array.from(graph.keys());
  const startNode = nodes.find((v) => v === "you");
  const targetNode = "out";

  const paths = dfs(graph, startNode, targetNode);

  // for (const p of paths) {
  //   console.log(p.join(" -> "));
  // }

  return paths?.length;
}

import { join } from "node:path";

if (import.meta.main) {
  const results = [];
  const files = [
    "input.test", //
    "input", //
  ];
  for (const file of files) {
    try {
      const path = join(import.meta.dir, file);
      const text = await Bun.file(path).text();
      results.push(solve(text));
    } catch (error) {
      console.error(`Could not process ${file}:`, error);
      results.push(0);
    }
  }
  console.log("Solving input.test: ", results[0]);
  if (results.length > 1) {
    console.log("Solving input      : ", results[1]);
  }
}
