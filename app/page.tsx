"use client";

import { useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Node,
  Edge,
  ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { buildJsonTree } from "@/utils/buildJsonTree";
import { calculateNodePositions } from "@/utils/nodeLayout";
import { convertPathToNodeId } from "@/utils/pathConverter";
import { HIGHLIGHT_STYLE } from "@/utils/constants";

export default function HomePage() {
  const [jsonInput, setJsonInput] = useState("");
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [flowInstance, setFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [baseNodes, setBaseNodes] = useState<Node[]>([]);


  const handleVisualize = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const { nodes: nodeData, edges: edgeData } = buildJsonTree(parsed);

      const positionedNodes = calculateNodePositions(nodeData, edgeData);
      const flowEdges = edgeData.map(edge => ({
        id: `${edge.source}-${edge.target}`,
        source: edge.source,
        target: edge.target,
        type: "smoothstep",
        animated: false,
      }));

      setBaseNodes(positionedNodes);
      setNodes(positionedNodes);
      setEdges(flowEdges);
      setError(null);
      setSearchMessage(null);
    } catch (err: any) {
      setError("Invalid JSON: " + err.message);
      setBaseNodes([]);
      setNodes([]);
      setEdges([]);
    }
  };

  const handleSearch = () => {
    if (!searchQuery) {
      setSearchMessage("Please enter a search path.");
      return;
    }
    if (!flowInstance) {
      setSearchMessage("Flow not initialized. Please wait.");
      return;
    }

    const targetNodeId = convertPathToNodeId(searchQuery);
    const targetNode = baseNodes.find(n => n.id === targetNodeId);

    if (targetNode) {
      const newNodes = baseNodes.map(n => {
        if (n.id === targetNodeId) {
          return {
            ...n,
            style: {
              ...n.style,
              ...HIGHLIGHT_STYLE,
            }
          };
        }
        return n;
      });

      setNodes(newNodes);
      const { x, y } = targetNode.position;
      flowInstance.setCenter(x, y, { zoom: 1, duration: 800 });
      setSearchMessage(`Match found: ${targetNode.data.label}`);
    } else {
      setNodes(baseNodes);
      setSearchMessage("No match found.");
    }
  };

  return (
    <main className="flex h-screen w-full bg-slate-50">
      <section className="w-1/3 border-r border-slate-200 p-4 flex flex-col bg-white overflow-hidden">
        <Card className="flex-1 flex flex-col shadow-sm min-h-0">
          <CardContent className="flex flex-col gap-4 p-6 flex-1 min-h-0 overflow-hidden">
            <h2 className="font-semibold text-xl text-slate-800">JSON Input</h2>

            <div className="flex-1 min-h-0 overflow-hidden">
              <Textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='Paste your JSON here... e.g. {"name": "TechCorp", "employees": [...]}'
                className="h-full font-mono text-sm resize-none overflow-auto"
              />
            </div>

            <Button onClick={handleVisualize} className="w-full" size="lg">
              Visualize Tree
            </Button>

            <div className="flex w-full items-center space-x-2 pt-4 border-t border-slate-200">
              <input
                type="text"
                placeholder="Search path (e.g., user.address or items[0])"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 font-mono text-sm p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <Button onClick={handleSearch} variant="outline" size="icon" aria-label="Search">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </Button>
            </div>

            {searchMessage && (
              <p className={`text-sm font-medium p-3 rounded-md ${searchMessage.startsWith("Match found")
                  ? "text-green-700 bg-green-50 border border-green-200"
                  : "text-amber-700 bg-amber-50 border border-amber-200"
                }`}>
                {searchMessage}
              </p>
            )}

            {error && (
              <p className="text-sm text-red-600 font-medium bg-red-50 p-3 rounded-md border border-red-200 mt-4">
                {error}
              </p>
            )}

          </CardContent>
        </Card>
      </section>

      <section className="flex-1 relative bg-slate-50">
        <div className="h-full w-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
            minZoom={0.1}
            maxZoom={2}
            onInit={setFlowInstance}
          >
            <Background color="#cbd5e1" gap={16} />
            <Controls />
          </ReactFlow>
        </div>
      </section>
    </main>
  );
}
