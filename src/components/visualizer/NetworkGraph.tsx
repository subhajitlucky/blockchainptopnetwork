import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3-force';
import type { NetworkState, Node } from '../../lib/simulation/types';
import { motion } from 'framer-motion';

interface Props {
  state: NetworkState;
  width: number;
  height: number;
  topicId?: string;
  onNodeClick?: (id: string) => void;
}

interface D3Node extends Node, d3.SimulationNodeDatum {}
interface D3Link extends d3.SimulationLinkDatum<D3Node> {
  id: string;
}

const NetworkGraph: React.FC<Props> = ({ state, width, height, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<D3Node, D3Link> | null>(null);
  
  const nodesRef = useRef<D3Node[]>([]);
  const [renderNodes, setRenderNodes] = useState<D3Node[]>([]);
  const [, setTick] = useState(0);

  // Sync state with refs
  useEffect(() => {
    const existingNodes = new Map(nodesRef.current.map(n => [n.id, n]));
    const prevNodeCount = nodesRef.current.length;
    const prevConnCount = state.connections.length;
    
    nodesRef.current = state.nodes.map(node => {
      const existing = existingNodes.get(node.id);
      if (existing) {
        return { 
          ...existing, 
          mempool: node.mempool, 
          chain: node.chain, 
          peers: node.peers,
          type: node.type,
          isMalicious: node.isMalicious,
          isDown: node.isDown,
          hopCount: node.hopCount,
          isReorging: node.isReorging
        };
      }
      return { 
        ...node, 
        x: node.x ?? width / 2, 
        y: node.y ?? (height / 2) - 40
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
      
      if (prevNodeCount !== state.nodes.length || prevConnCount !== state.connections.length) {
        simulationRef.current.alpha(0.3).restart();
      } else {
        simulationRef.current.alpha(0.01).restart();
      }
    }
    setRenderNodes([...nodesRef.current]);
  }, [state.nodes, state.connections, width, height]);

  // Initial physics setup
  useEffect(() => {
    if (!simulationRef.current) {
      simulationRef.current = d3.forceSimulation<D3Node>(nodesRef.current)
        .force("link", d3.forceLink<D3Node, D3Link>().id((d) => d.id).distance(140))
        .force("charge", d3.forceManyBody().strength(-700))
        .force("center", d3.forceCenter(width / 2, (height / 2) - 40))
        .force("collision", d3.forceCollide().radius(80));

      simulationRef.current.on("tick", () => {
        const margin = 60;
        const bottomMargin = 120; // Increased to keep clear of controls
        nodesRef.current.forEach(node => {
          if (node.x) node.x = Math.max(margin, Math.min(width - margin, node.x));
          if (node.y) node.y = Math.max(margin, Math.min(height - bottomMargin, node.y));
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
    <div className="w-full h-full relative overflow-hidden bg-bg-app transition-colors duration-500">
      <div className="absolute inset-0 noise opacity-[0.01] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.04] pointer-events-none" />

      <svg 
        ref={svgRef} 
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="block w-full h-full relative z-10"
      >
        <defs>
          <filter id="glow-p" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glitch" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>

        {/* Links */}
        <g>
          {state.connections.map((conn) => {
            const source = renderNodes.find(n => n.id === conn.from);
            const target = renderNodes.find(n => n.id === conn.to);
            if (!source?.x || !target?.x) return null;

            const isActive = state.packets.some(p => 
              (p.from === conn.from && p.to === conn.to) || 
              (p.from === conn.to && p.to === conn.from)
            );

            const isDeadLink = source.isDown || target.isDown;

            return (
              <line
                key={conn.id}
                x1={source.x} y1={source.y} x2={target.x} y2={target.y}
                stroke={isDeadLink ? "#ef4444" : "var(--primary)"}
                style={{ stroke: isDeadLink ? '#ef4444' : 'var(--primary)' }}
                strokeWidth={isActive ? 3 : 1.5}
                strokeOpacity={isDeadLink ? 0.4 : (isActive ? 0.8 : 0.2)}
                strokeDasharray={isDeadLink ? "4,4" : "none"}
                className="transition-all duration-500"
              />
            );
          })}
        </g>

        {/* Nodes */}
        <g>
          {renderNodes.map((node) => {
            const isReceiving = state.packets.some(p => p.to === node.id && p.progress > 0.8);
            const isSending = state.packets.some(p => p.from === node.id && p.progress < 0.2);
            const nodeColor = node.id === 'Server' || node.isMalicious ? '#ef4444' : "var(--primary)";
            
            return (
              <g 
                key={node.id} 
                transform={`translate(${node.x || 0},${node.y || 0})`}
                onClick={() => onNodeClick?.(node.id)}
                className={`cursor-pointer group ${node.isDown ? 'opacity-50' : ''}`}
              >
                {(isReceiving || isSending) && !node.isDown && (
                  <circle r="30" fill="none" stroke={nodeColor} style={{ stroke: nodeColor }} strokeWidth="1" opacity="0.4">
                    <animate attributeName="r" from="15" to="40" dur="1s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.4" to="0" dur="1s" repeatCount="indefinite" />
                  </circle>
                )}

                <circle
                  r="20"
                  style={{ fill: 'var(--surface)', stroke: node.isDown ? '#ef4444' : nodeColor }}
                  fillOpacity={node.isDown ? 0.9 : 0.8}
                  strokeWidth={node.isDown ? 4 : 2}
                  strokeOpacity={node.isDown ? 1 : (isReceiving ? 1 : 0.3)}
                  filter={node.isDown ? "url(#glitch)" : "none"}
                  className="backdrop-blur-md transition-all duration-300 group-hover:stroke-opacity-100"
                />
                
                <circle r={node.isDown ? 3 : 5} fill={node.isDown ? '#ef4444' : nodeColor} style={{ fill: node.isDown ? '#ef4444' : nodeColor, filter: !node.isDown && isReceiving ? 'url(#glow-p)' : 'none' }} />

                {/* Reorg Indicator */}
                {node.isReorging && (
                  <g>
                    <circle r="35" fill="none" stroke="#ef4444" strokeWidth="2" className="animate-ping" />
                    <text dy="-45" textAnchor="middle" fill="#ef4444" fontSize="10" fontWeight="bold" className="animate-pulse">REORG_IN_PROGRESS</text>
                  </g>
                )}

                {/* Hop Badge */}
                {!node.isDown && node.hopCount !== undefined && node.hopCount > 0 && (
                  <g transform="translate(15, -15)">
                    <circle r="8" fill="var(--primary)" />
                    <text dy="3" textAnchor="middle" fill="var(--bg-app)" fontSize="8" fontWeight="bold" fontFamily="var(--font-mono)">
                      {node.hopCount}
                    </text>
                  </g>
                )}

                {!node.isDown && (node.mempool.length > 0 || node.chain.length > 0) && (
                  <circle
                    r="28"
                    fill="none"
                    stroke={node.chain.length > 0 ? "#10b981" : "var(--accent)"}
                    style={{ stroke: node.chain.length > 0 ? "#10b981" : "var(--accent)" }}
                    strokeWidth="2"
                    strokeDasharray="3, 3"
                    className="animate-spin-slow"
                  />
                )}

                {node.isDown && (
                   <g>
                      <text dy="-35" textAnchor="middle" fill="#ef4444" fontSize="14" fontWeight="900" fontFamily="var(--font-display)" className="animate-pulse tracking-tighter">OFFLINE</text>
                      <line x1="-12" y1="-12" x2="12" y2="12" stroke="#ef4444" strokeWidth="3" />
                      <line x1="12" y1="-12" x2="-12" y2="12" stroke="#ef4444" strokeWidth="3" />
                   </g>
                )}

                <text
                  dy="45"
                  textAnchor="middle"
                  className="text-[11px] font-mono font-black uppercase tracking-widest pointer-events-none select-none"
                  style={{ fill: node.isDown ? '#ef4444' : 'var(--text-main)', textShadow: node.isDown ? '0 0 10px rgba(239, 68, 68, 0.5)' : 'none' }}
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

            // REAL-WORLD SIMULATION: Packet hits a wall at 0.8 progress if target is down
            const isTargetDown = target.isDown;
            const progress = isTargetDown ? Math.min(packet.progress, 0.8) : packet.progress;
            
            const x = (source.x || 0) + ((target.x || 0) - (source.x || 0)) * progress;
            const y = (source.y || 0) + ((target.y || 0) - (source.y || 0)) * progress;
            
            const color = isTargetDown ? "#ef4444" : (packet.type === 'transaction' ? "var(--accent)" : "var(--primary)");
            
            // Check if target node already has this payload (Loop prevention demo)
            const targetHasData = packet.type === 'transaction' 
              ? target.mempool.includes(packet.payloadId)
              : target.chain.includes(packet.payloadId);

            return (
              <g key={packet.id}>
                <line
                  x1={(source.x || 0) + ((target.x || 0) - (source.x || 0)) * Math.max(0, progress - 0.15)}
                  y1={(source.y || 0) + ((target.y || 0) - (source.y || 0)) * Math.max(0, progress - 0.15)}
                  x2={x} y2={y}
                  stroke={color} strokeWidth={isTargetDown ? 4 : 3} strokeOpacity="0.6" strokeLinecap="round"
                />
                <circle cx={x} cy={y} r={isTargetDown ? 6 : 4} fill={color} style={{ fill: color, filter: isTargetDown ? 'none' : 'url(#glow-p)' }} />
                {!isTargetDown && <circle cx={x} cy={y} r="1.5" fill="#fff" />}
                
                {isTargetDown && packet.progress > 0.4 && (
                   <g>
                      <circle cx={x} cy={y} r="12" fill="none" stroke="#ef4444" strokeWidth="1" className="animate-ping" />
                      <text 
                        x={x + 20} 
                        y={y - 10} 
                        fill="#ef4444" 
                        fontSize="10" 
                        fontWeight="900" 
                        fontFamily="var(--font-mono)" 
                        className="drop-shadow-lg uppercase"
                      >
                        Failed
                      </text>
                   </g>
                )}

                {/* Already Seen / Loop Prevention Feedback */}
                {!isTargetDown && targetHasData && packet.progress > 0.9 && (
                  <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <text 
                      x={x} 
                      y={y - 15} 
                      fill="var(--accent)" 
                      fontSize="8" 
                      fontWeight="900" 
                      fontFamily="var(--font-mono)" 
                      textAnchor="middle"
                      className="uppercase tracking-tighter"
                    >
                      ALREADY_SEEN
                    </text>
                    <path d={`M ${x-5} ${y-5} L ${x+5} ${y+5} M ${x+5} ${y-5} L ${x-5} ${y+5}`} stroke="var(--accent)" strokeWidth="2" />
                  </motion.g>
                )}

                {/* Spam Rejection Feedback */}
                {!isTargetDown && packet.isRejected && packet.progress > 0.9 && (
                   <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <text 
                      x={x} 
                      y={y - 15} 
                      fill="#ef4444" 
                      fontSize="8" 
                      fontWeight="900" 
                      fontFamily="var(--font-mono)" 
                      textAnchor="middle"
                      className="uppercase tracking-tighter"
                    >
                      SPAM_REJECTED
                    </text>
                    <path d={`M ${x-5} ${y-5} L ${x+5} ${y+5} M ${x+5} ${y-5} L ${x-5} ${y+5}`} stroke="#ef4444" strokeWidth="2" />
                  </motion.g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

export default NetworkGraph;