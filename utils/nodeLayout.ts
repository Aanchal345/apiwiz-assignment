// utils/nodeLayout.ts

import { Node } from "@xyflow/react";
import { NodeData, EdgeData } from "./buildJsonTree";
import { COLORS, LAYOUT_CONSTANTS, NODE_STYLE } from "./constants";

/**
 * Calculates positions for nodes in a hierarchical tree layout
 */
export function calculateNodePositions(
  nodesList: NodeData[],
  edgesList: EdgeData[]
): Node[] {
  // Build parent-child map
  const childrenMap = new Map<string, string[]>();
  edgesList.forEach(edge => {
    if (!childrenMap.has(edge.source)) {
      childrenMap.set(edge.source, []);
    }
    childrenMap.get(edge.source)!.push(edge.target);
  });

  // Calculate depth for each node
  const depthMap = new Map<string, number>();
  const calculateDepth = (nodeId: string, depth = 0) => {
    depthMap.set(nodeId, depth);
    const children = childrenMap.get(nodeId) || [];
    children.forEach(childId => calculateDepth(childId, depth + 1));
  };
  calculateDepth("root");

  // Group nodes by depth
  const levelMap = new Map<number, string[]>();
  depthMap.forEach((depth, nodeId) => {
    if (!levelMap.has(depth)) {
      levelMap.set(depth, []);
    }
    levelMap.get(depth)!.push(nodeId);
  });

  // Position nodes
  const { Y_SPACING, X_SPACING } = LAYOUT_CONSTANTS;
  const positionedNodes: Node[] = [];

  levelMap.forEach((nodeIds, depth) => {
    nodeIds.forEach((nodeId, index) => {
      const nodeData = nodesList.find(n => n.id === nodeId)!;
      const totalAtLevel = nodeIds.length;
      const xOffset = (index - (totalAtLevel - 1) / 2) * X_SPACING;

      positionedNodes.push({
        id: nodeId,
        position: { x: xOffset, y: depth * Y_SPACING },
        data: { label: nodeData.label },
        style: {
          background: nodeData.color,
          ...NODE_STYLE,
        },
      });
    });
  });

  return positionedNodes;
}

