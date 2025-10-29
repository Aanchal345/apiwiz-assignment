// utils/buildJsonTree.ts

import { COLORS } from "./constants";

export interface NodeData {
  id: string;        // Unique internal ID
  label: string;     // What's displayed on screen
  type: "object" | "array" | "primitive";
  color: string;     // Color based on node type
}

export interface EdgeData {
  source: string;
  target: string;
}

/**
 * Recursively builds node + edge lists from a JSON object
 */
export function buildJsonTree(
  data: any,
  parentId = "root",
  key = "Root",
  nodes: NodeData[] = [],
  edges: EdgeData[] = [],
  memo = new Map<string, NodeData>() // optional memoization
) {
  // Step 1: Determine the node type
  let type: NodeData["type"];
  if (Array.isArray(data)) type = "array";
  else if (data !== null && typeof data === "object") type = "object";
  else type = "primitive";

  // Step 2: Create a readable label
  const label = type === "primitive" ? `${key}: ${String(data)}` : key;

  // Step 3: Create unique ID (for edges)
  // Special handling for root node
  const id = parentId === "root" && key === "Root" ? "root" : `${parentId}-${key}`;

  // Step 4: Skip duplicate processing using memoization (Dynamic Programming)
  if (memo.has(id)) return { nodes, edges };
  memo.set(id, { id, label, type, color: COLORS[type] });

  // Step 5: Push node
  nodes.push({ id, label, type, color: COLORS[type] });

  // Step 6: Link with parent (except root)
  if (id !== "root") {
    edges.push({ source: parentId, target: id });
  }

  // Step 7: Recurse through children if object/array
  if (type === "object") {
    for (const [childKey, value] of Object.entries(data)) {
      buildJsonTree(value, id, childKey, nodes, edges, memo);
    }
  } else if (type === "array") {
    data.forEach((item: any, index: number) => {
      buildJsonTree(item, id, `[${index}]`, nodes, edges, memo);
    });
  }

  return { nodes, edges };
}
