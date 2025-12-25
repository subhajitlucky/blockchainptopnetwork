import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3-force';
import type { NetworkState, Node } from '../../lib/simulation/types';

interface Props {
  state: NetworkState;
  width: number;
  height: number;
  onNodeClick?: (id: string) => void;
}

interface D3Node extends Node, d3.SimulationNodeDatum {}
interface D3Link extends d3.SimulationLinkDatum<D3Node> {
  id: string;
}

const NetworkGraph: React.FC<Props> = ({ state, width, height, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<D3Node, D3Link> | null>(null);
  
  // Persistent node storage to maintain D3 coordinates across state updates
  const nodesRef = useRef<D3Node[]>([]);
  
  // State for rendering to satisfy React's preference for not using refs during render
  const [renderNodes, setRenderNodes] = useState<D3Node[]>([]);
  const [, setTick] = useState(0);

  // Sync internal nodesRef with incoming state.nodes
  useEffect(() => {
    const existingNodes = new Map(nodesRef.current.map(n => [n.id, n]));
    
    nodesRef.current = state.nodes.map(node => {
      const existing = existingNodes.get(node.id);
      if (existing) {
        return { ...existing, ...node };
      }
      return { 
        ...node, 
        x: node.x ?? width / 2, 
        y: node.y ?? height / 2 
      } as D3Node;
    });

    if (simulationRef.current) {
      simulationRef.current.nodes(nodesRef.current);
      const linkForce = simulationRef.current.force("link") as d3.ForceLink<D3Node, D3Link>;
      linkForce.links(state.connections.map(c => ({
        id: c.id,
        source: nodesRef.current.find(n => n.id === c.from)!,
        target: nodesRef.current.find(n => n.id === c.to)!
      })) as D3Link[]);
      
      // Only nudge the simulation if nodes or connections were added/removed
      // This prevents the 'shaking' when nodes just receive data (mempool changes)
      const prevNodeCount = simulationRef.current.nodes().length;
      if (prevNodeCount !== nodesRef.current.length) {
        simulationRef.current.alpha(0.3).restart();
      }
    }
    
    // Trigger render state sync
    setRenderNodes([...nodesRef.current]);
  }, [state.nodes, state.connections, width, height]);

  // Initial simulation setup
  useEffect(() => {
    if (!simulationRef.current) {
      simulationRef.current = d3.forceSimulation<D3Node>(nodesRef.current)
        .force("link", d3.forceLink<D3Node, D3Link>().id((d) => d.id).distance(180))
        .force("charge", d3.forceManyBody().strength(-600))
        .force("center", d3.forceCenter(width / 2, height / 2))
        .force("collision", d3.forceCollide().radius(65));

      simulationRef.current.on("tick", () => {
        // Bounding box logic
        const margin = 40;
        nodesRef.current.forEach(node => {
          if (node.x) node.x = Math.max(margin, Math.min(width - margin, node.x));
          if (node.y) node.y = Math.max(margin, Math.min(height - margin, node.y));
        });
        
        setTick(t => t + 1);
        setRenderNodes([...nodesRef.current]);
      });
    }

    return () => {
      simulationRef.current?.stop();
      simulationRef.current = null;
    };
  }, [width, height]);

  return (
    <div className="w-full h-full relative overflow-hidden bg-transparent">
      <svg 
        ref={svgRef} 
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="touch-none block w-full h-full"
      >
        {/* Connections */}
        <g>
          {state.connections.map((conn) => {
            const source = renderNodes.find(n => n.id === conn.from);
            const target = renderNodes.find(n => n.id === conn.to);
            if (!source?.x || !target?.x) return null;
            return (
              <line
                key={conn.id}
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                className="stroke-[var(--line-color)] transition-colors duration-500"
                strokeWidth="1.5"
              />
            );
          })}
        </g>

        {/* Nodes */}
        <g>
          {renderNodes.map((node) => {
            const isReceiving = state.packets.some((p) => p.to === node.id && p.progress > 0.8);
            
            return (
              <g 
                key={node.id} 
                transform={`translate(${node.x || 0},${node.y || 0})`}
                onClick={() => onNodeClick?.(node.id)}
                className="cursor-pointer group"
              >
                {isReceiving && (
                  <circle
                    r="30"
                    className="fill-brand-blue/20 animate-ping-slow"
                  />
                )}
                
                <circle
                  r="22"
                  className="fill-[var(--node-color)] stroke-[var(--bg-app)] transition-all duration-500 shadow-sm group-hover:r-[26px]"
                  strokeWidth="3"
                />
                
                {(node.mempool.length > 0 || node.chain.length > 0) && (
                  <circle
                    r="6"
                    cx="16"
                    cy="-16"
                    className={node.chain.length > 0 ? "fill-brand-green" : "fill-brand-amber"}
                  />
                )}

                <text
                  dy="42"
                  textAnchor="middle"
                  className="text-[12px] fill-[var(--text-primary)] font-black uppercase select-none tracking-widest pointer-events-none"
                >
                  {node.id}
                </text>
              </g>
            );
          })}
        </g>

        {/* Packets */}
        <g>
          {state.packets.map((packet) => {
            const source = renderNodes.find(n => n.id === packet.from);
            const target = renderNodes.find(n => n.id === packet.to);
            if (!source?.x || !target?.x) return null;

            const x = (source.x || 0) + ((target.x || 0) - (source.x || 0)) * packet.progress;
            const y = (source.y || 0) + ((target.y || 0) - (source.y || 0)) * packet.progress;

            return (
              <g key={packet.id}>
                <circle
                  cx={x}
                  cy={y}
                  r="12"
                  className={packet.type === 'transaction' ? 'fill-brand-amber shadow-[0_0_10px_rgba(245,158,11,0.5)] opacity-20' : 'fill-brand-green shadow-[0_0_10px_rgba(16,185,129,0.5)] opacity-20'}
                />
                <circle
                  cx={x}
                  cy={y}
                  r="6"
                  className={packet.type === 'transaction' ? 'fill-brand-amber' : 'fill-brand-green'}
                />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

export default NetworkGraph;