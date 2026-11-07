import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3-force';
import { GraphData, GraphNode } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Network, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

interface KnowledgeGraphViewProps {
  graph?: GraphData;
  onSelectNode?: (node: GraphNode | null) => void;
  className?: string;
}

interface SimNode extends d3.SimulationNodeDatum, GraphNode {
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  source: SimNode | string;
  target: SimNode | string;
  label?: string;
}

// Pastel node color palette specified by editorial direction:
// sage (#DDE8D5), butter (#F6E7B4), dusty blue (#D6E4EE), oat (#FBF6EE)
const PASTEL_PALETTE = {
  sage: { fill: '#DDE8D5', text: '#3F5A36', border: '#C6D8BE' },
  butter: { fill: '#F6E7B4', text: '#7A5C0E', border: '#E7D599' },
  dustyBlue: { fill: '#D6E4EE', text: '#2F5670', border: '#BDD3E4' },
  oat: { fill: '#FBF6EE', text: '#2B2622', border: '#E6DBC9' },
};

export const KnowledgeGraphView: React.FC<KnowledgeGraphViewProps> = ({
  graph,
  onSelectNode,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [nodes, setNodes] = useState<SimNode[]>([]);
  const [links, setLinks] = useState<SimLink[]>([]);
  const [zoom, setZoom] = useState(1);
  const [draggedNode, setDraggedNode] = useState<SimNode | null>(null);

  const simulationRef = useRef<d3.Simulation<SimNode, SimLink> | null>(null);

  // Derive pastel color according to node type or index
  const getNodeColor = (node: GraphNode, isSelected: boolean) => {
    if (isSelected) {
      return { fill: '#D9683B', text: '#FFFDF9', border: '#C2562B' }; // Terracotta for selected node
    }
    const typeLower = (node.type || '').toLowerCase();
    if (typeLower.includes('vector') || typeLower.includes('dense')) return PASTEL_PALETTE.sage;
    if (typeLower.includes('concept') || typeLower.includes('keyword')) return PASTEL_PALETTE.butter;
    if (typeLower.includes('system') || typeLower.includes('graph')) return PASTEL_PALETTE.dustyBlue;
    return PASTEL_PALETTE.oat;
  };

  useEffect(() => {
    if (!graph || graph.nodes.length === 0) {
      setNodes([]);
      setLinks([]);
      return;
    }

    const width = containerRef.current?.clientWidth || 360;
    const height = 320;

    const simNodes: SimNode[] = graph.nodes.map((n) => ({
      ...n,
      x: width / 2 + (Math.random() - 0.5) * 80,
      y: height / 2 + (Math.random() - 0.5) * 80,
    }));

    const nodeById = new Map<string, SimNode>(simNodes.map((n) => [n.id, n]));

    const simLinks: SimLink[] = graph.edges
      .filter((e) => nodeById.has(e.source) && nodeById.has(e.target))
      .map((e) => ({
        source: nodeById.get(e.source)!,
        target: nodeById.get(e.target)!,
        label: e.label,
      }));

    if (simulationRef.current) {
      simulationRef.current.stop();
    }

    const sim = d3
      .forceSimulation<SimNode, SimLink>(simNodes)
      .force(
        'link',
        d3
          .forceLink<SimNode, SimLink>(simLinks)
          .id((d) => d.id)
          .distance(70)
      )
      .force('charge', d3.forceManyBody().strength(-150))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(26))
      .alphaDecay(0.04);

    sim.on('tick', () => {
      setNodes([...simNodes]);
      setLinks([...simLinks]);
    });

    simulationRef.current = sim;

    return () => {
      sim.stop();
    };
  }, [graph]);

  const handleNodeClick = (node: SimNode) => {
    const nextId = selectedNodeId === node.id ? null : node.id;
    setSelectedNodeId(nextId);
    onSelectNode?.(nextId ? node : null);
  };

  const handleResetSimulation = () => {
    if (simulationRef.current) {
      simulationRef.current.alpha(0.8).restart();
    }
    setZoom(1);
  };

  // Node Drag handlers (SVG Mouse events)
  const handleMouseDown = (node: SimNode, e: React.MouseEvent) => {
    e.stopPropagation();
    node.fx = node.x;
    node.fy = node.y;
    setDraggedNode(node);
    if (simulationRef.current) {
      simulationRef.current.alphaTarget(0.3).restart();
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedNode || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;
    draggedNode.fx = x;
    draggedNode.fy = y;
  };

  const handleMouseUp = () => {
    if (draggedNode) {
      draggedNode.fx = null;
      draggedNode.fy = null;
      setDraggedNode(null);
      if (simulationRef.current) {
        simulationRef.current.alphaTarget(0);
      }
    }
  };

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  if (!graph || graph.nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-muted text-xs min-h-[260px] bg-sunken/40 rounded-card border border-border">
        <Network className="h-6 w-6 mb-2 opacity-40 text-muted" />
        <p className="font-serif text-sm text-text">No Knowledge Graph Traversals</p>
        <p className="mt-1 text-[11px] text-muted max-w-xs">
          This answer was synthesized purely through vector and keyword passages without entity hop expansions.
        </p>
      </div>
    );
  }

  return (
    <div className={cn('relative flex flex-col h-full select-none', className)}>
      {/* Graph Toolbar */}
      <div className="flex items-center justify-between pb-2 border-b border-border/80 text-[11px] text-muted">
        <span className="font-mono text-[10px]">
          {graph.nodes.length} nodes &bull; {graph.edges.length} hops
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.min(z + 0.15, 1.8))}
            className="p-1 rounded hover:bg-sunken text-muted hover:text-text transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(z - 0.15, 0.6))}
            className="p-1 rounded hover:bg-sunken text-muted hover:text-text transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={handleResetSimulation}
            className="p-1 rounded hover:bg-sunken text-muted hover:text-text transition-colors"
            title="Reset layout"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="relative flex-1 w-full min-h-[300px] overflow-hidden bg-sunken/30 rounded-card border border-border mt-2 cursor-grab active:cursor-grabbing"
      >
        <svg
          className="w-full h-full"
          viewBox={`0 0 ${containerRef.current?.clientWidth || 360} 320`}
        >
          <defs>
            <marker
              id="graph-arrowhead"
              markerWidth="7"
              markerHeight="7"
              refX="18"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#C2B8A6" />
            </marker>
          </defs>

          <g transform={`scale(${zoom})`}>
            {/* Links / Edges */}
            {links.map((link, idx) => {
              const src = typeof link.source === 'object' ? link.source : null;
              const tgt = typeof link.target === 'object' ? link.target : null;
              if (
                !src ||
                !tgt ||
                src.x === undefined ||
                tgt.x === undefined ||
                src.y === undefined ||
                tgt.y === undefined
              ) {
                return null;
              }

              const midX = (src.x + tgt.x) / 2;
              const midY = (src.y + tgt.y) / 2;

              return (
                <g key={`edge-${idx}`}>
                  <line
                    x1={src.x}
                    y1={src.y}
                    x2={tgt.x}
                    y2={tgt.y}
                    stroke="#D6CBBA"
                    strokeWidth="1.2"
                    markerEnd="url(#graph-arrowhead)"
                  />
                  {link.label && (
                    <text
                      x={midX}
                      y={midY - 4}
                      textAnchor="middle"
                      className="fill-muted font-mono text-[9px] pointer-events-none select-none bg-surface"
                    >
                      {link.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              if (node.x === undefined || node.y === undefined) return null;
              const isSelected = selectedNodeId === node.id;
              const palette = getNodeColor(node, isSelected);

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x},${node.y})`}
                  onClick={() => handleNodeClick(node)}
                  onMouseDown={(e) => handleMouseDown(node, e)}
                  className="cursor-pointer group"
                >
                  {/* Halo when selected */}
                  {isSelected && (
                    <circle
                      r="26"
                      fill="#F9DFD0"
                      opacity="0.8"
                      className="animate-pulse"
                    />
                  )}

                  {/* Node Circle */}
                  <circle
                    r="20"
                    fill={palette.fill}
                    stroke={isSelected ? '#D9683B' : palette.border}
                    strokeWidth={isSelected ? '2.5' : '1.2'}
                    className="transition-all duration-150"
                  />

                  {/* Label (truncated) */}
                  <text
                    textAnchor="middle"
                    dy=".3em"
                    fontSize="9.5"
                    fontFamily="DM Sans, sans-serif"
                    fontWeight={isSelected ? '700' : '500'}
                    fill={palette.text}
                    className="pointer-events-none select-none"
                  >
                    {node.label.length > 10 ? `${node.label.slice(0, 9)}…` : node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Selected Node Details Card */}
      {selectedNode && (
        <div className="mt-2.5 rounded-card border border-border bg-surface p-3 text-xs fade-transition">
          <div className="flex items-center justify-between">
            <span className="font-serif font-semibold text-text text-sm">
              {selectedNode.label}
            </span>
            <span className="font-mono text-[10px] text-accent font-semibold px-1.5 py-0.5 rounded bg-accent-soft">
              {selectedNode.type || 'Entity'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            Knowledge graph entity active in multi-hop context compilation.
          </p>
        </div>
      )}
    </div>
  );
};
