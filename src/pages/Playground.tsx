import { useState, useRef, useEffect, useMemo } from 'react';
import { useNetwork } from '../hooks/useNetwork';
import NetworkGraph from '../components/visualizer/NetworkGraph';
import { Plus, Send, RefreshCw, Zap, Database, Terminal, BookOpen, BarChart3, Trash2, Link as LinkIcon, Unlink } from 'lucide-react';
import type { NetworkState, Node } from '../lib/simulation/types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const INITIAL_STATE: NetworkState = {
  nodes: [
    { id: 'Node-1', type: 'full', x: 200, y: 200, peers: ['Node-2'], mempool: [], chain: [], latency: 200 },
    { id: 'Node-2', type: 'full', x: 400, y: 200, peers: ['Node-1', 'Node-3'], mempool: [], chain: [], latency: 200 },
    { id: 'Node-3', type: 'full', x: 300, y: 400, peers: ['Node-2'], mempool: [], chain: [], latency: 200 },
  ],
  connections: [
    { id: '1-2', from: 'Node-1', to: 'Node-2', latency: 1500 },
    { id: '2-3', from: 'Node-2', to: 'Node-3', latency: 1200 },
  ],
  packets: []
};

const Playground = () => {
  const { state, logs, addNode, removeNode, connectNodes, disconnectNodes, broadcast, reset } = useNetwork(INITIAL_STATE);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [logs]);

  const handleAddNode = () => {
    const id = `Node-${Math.floor(Math.random() * 1000)}`;
    addNode({
      id,
      type: 'full',
      x: 200 + Math.random() * 400,
      y: 200 + Math.random() * 200,
      peers: [],
      mempool: [],
      chain: [],
      latency: 200
    });
  };

  const handleRemoveNode = () => {
    if (selectedNode) {
      removeNode(selectedNode);
      setSelectedNode(null);
    }
  };

  const handleConnect = () => {
    if (selectedNode && state.nodes.length > 1) {
      const node = state.nodes.find(sn => sn.id === selectedNode);
      const otherNodes = state.nodes.filter((n: Node) => n.id !== selectedNode && !node?.peers.includes(n.id));
      if (otherNodes.length > 0) {
        const target = otherNodes[Math.floor(Math.random() * otherNodes.length)];
        connectNodes(selectedNode, target.id);
      }
    }
  };

  const handleDisconnect = () => {
    if (selectedNode) {
      const node = state.nodes.find(sn => sn.id === selectedNode);
      if (node && node.peers.length > 0) {
        const targetId = node.peers[Math.floor(Math.random() * node.peers.length)];
        disconnectNodes(selectedNode, targetId);
      }
    }
  };

  const handleBroadcastTX = () => {
    if (selectedNode) {
      broadcast(selectedNode, 'transaction', `tx-${Math.random().toString(36).substr(2, 5)}`);
    }
  };

  const handleBroadcastBlock = () => {
    if (selectedNode) {
      broadcast(selectedNode, 'block', `blk-${Math.random().toString(36).substr(2, 5)}`);
    }
  };

  const currentNode = state.nodes.find(n => n.id === selectedNode);

  const stats = useMemo(() => {
    const totalNodes = state.nodes.length;
    const nodesWithData = state.nodes.filter(n => n.mempool.length > 0 || n.chain.length > 0).length;
    const coverage = totalNodes > 0 ? (nodesWithData / totalNodes) * 100 : 0;
    return { nodesWithData, coverage };
  }, [state.nodes]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight">Playground</h1>
          <p className="text-[10px] text-app-text-muted font-black uppercase tracking-[0.2em]">P2P Network Simulation</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={() => setShowGuide(!showGuide)}
            className={cn(
              "flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all cursor-pointer",
              showGuide ? "bg-primary/10 text-primary border-primary/20" : "bg-app-surface text-app-text-muted border-app-border hover:text-primary"
            )}
          >
            {showGuide ? "Hide Guide" : "Help"}
          </button>
          <button 
            onClick={() => reset(INITIAL_STATE)}
            className="flex-1 sm:flex-none btn btn-secondary px-4 py-1.5 flex items-center gap-2 rounded-lg text-[10px] uppercase tracking-widest font-black"
          >
            <RefreshCw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar */}
        <div className="xl:col-span-3 space-y-4 order-2 xl:order-1">
          {showGuide && (
            <div className="card border-primary/20 bg-primary/5 p-4 animate-in fade-in slide-in-from-top-2">
              <h3 className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2 mb-3">
                <BookOpen className="w-3 h-3" /> Quick Guide
              </h3>
              <ul className="space-y-2.5 text-[11px] font-medium text-app-text leading-tight">
                <li>1. <b>Add Nodes</b> to expand the network.</li>
                <li>2. Select a node & <b>Connect</b> to peers.</li>
                <li>3. <b>Broadcast</b> a message ripple.</li>
                <li>4. Watch <b>Event Stream</b> for logs.</li>
              </ul>
            </div>
          )}

          <div className="card space-y-3 shadow-sm">
            <h3 className="text-[10px] font-black uppercase text-app-text-muted tracking-widest flex items-center gap-2 border-b pb-2">
              <Zap className="w-3 h-3 text-primary" /> Topology
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={handleAddNode} className="btn btn-primary w-full py-2 text-xs">
                <Plus className="w-3.5 h-3.5 mr-2" /> Node
              </button>
              <button 
                onClick={handleRemoveNode} 
                disabled={!selectedNode}
                className="btn border-red-500/50 text-red-600 hover:bg-red-500/10 w-full py-2 text-xs disabled:opacity-20"
              >
                <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove
              </button>
              <button 
                onClick={handleConnect} 
                disabled={!selectedNode}
                className="btn btn-secondary w-full py-2 text-xs disabled:opacity-20"
              >
                <LinkIcon className="w-3.5 h-3.5 mr-2" /> Link
              </button>
              <button 
                onClick={handleDisconnect} 
                disabled={!selectedNode || (currentNode?.peers.length === 0)}
                className="btn btn-secondary w-full py-2 text-xs disabled:opacity-20"
              >
                <Unlink className="w-3.5 h-3.5 mr-2" /> Unlink
              </button>
            </div>
          </div>

          <div className="card border-emerald-500/10 bg-emerald-500/[0.02] p-4">
            <h3 className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-widest flex items-center gap-2 mb-3">
              <BarChart3 className="w-3 h-3" /> Coverage
            </h3>
            <div className="flex justify-between text-[10px] font-black mb-1.5 uppercase tracking-tighter">
              <span>Convergence</span>
              <span>{stats.coverage.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 w-full bg-app-border rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 transition-all duration-1000 shadow-[0_0_8px_rgba(16,185,129,0.4)]" 
                style={{ width: `${stats.coverage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Graph */}
        <div className="xl:col-span-6 flex flex-col order-1 xl:order-2">
          <div className="rounded-2xl border border-app-border bg-app-bg overflow-hidden relative shadow-inner h-[400px] md:h-[500px] xl:h-[600px]">
            <div className="absolute inset-0 bg-pattern opacity-[0.03] pointer-events-none" />
            <NetworkGraph 
              state={state} 
              width={800} 
              height={600} 
              onNodeClick={setSelectedNode} 
            />
            
            <div className="absolute bottom-4 left-4 glass px-3 py-1.5 rounded-lg flex items-center gap-3 md:gap-4 border shadow-sm scale-75 md:scale-90 origin-bottom-left">
               <LegendItem color="bg-warning" label="TX" />
               <LegendItem color="bg-success" label="Block" />
               <div className="w-px h-3 bg-app-border" />
               <LegendItem color="bg-primary" label="Peer" />
            </div>
          </div>
        </div>

        {/* Right Sidebar: Interaction & Logs */}
        <div className="xl:col-span-3 space-y-4 order-3">
          <div className="min-h-fit xl:min-h-[180px]">
            {selectedNode ? (
              <div className="card border-primary/20 bg-primary/5 space-y-4 animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-sm text-primary uppercase tracking-tight">{selectedNode}</h3>
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                </div>
                
                <div className="grid grid-cols-2 xl:grid-cols-1 gap-2">
                  <button onClick={handleBroadcastTX} className="btn bg-brand-amber text-slate-950 py-1.5 text-[11px] font-black shadow-sm active:scale-95">
                    <Send className="w-3 h-3 mr-2" /> Gossip TX
                  </button>
                  <button onClick={handleBroadcastBlock} className="btn bg-brand-green text-slate-950 py-1.5 text-[11px] font-black shadow-sm active:scale-95">
                    <Database className="w-3 h-3 mr-2" /> Gossip Block
                  </button>
                </div>

                <div className="pt-3 border-t border-primary/10 grid grid-cols-2 gap-2 text-center">
                  <div className="bg-app-bg p-1.5 rounded-lg border border-app-border">
                    <p className="text-[8px] text-app-text-muted uppercase font-black tracking-tighter">Mempool</p>
                    <p className="text-base font-mono font-black">{currentNode?.mempool.length}</p>
                  </div>
                  <div className="bg-app-bg p-1.5 rounded-lg border border-app-border">
                    <p className="text-[8px] text-app-text-muted uppercase font-black tracking-tighter">Chain</p>
                    <p className="text-base font-mono font-black">{currentNode?.chain.length}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card border-2 border-dashed border-app-border text-center flex flex-col items-center justify-center gap-2 h-[120px] xl:h-[180px]">
                <Terminal className="w-5 h-5 text-app-text-muted" />
                <p className="text-[9px] font-black text-app-text-muted uppercase tracking-widest">Select node</p>
              </div>
            )}
          </div>

          <div className="card h-[250px] md:h-[300px] flex flex-col p-0 overflow-hidden bg-app-surface/30">
            <h3 className="p-3 font-black text-[9px] border-b uppercase tracking-[0.2em] text-app-text-muted flex justify-between bg-app-surface/50">
              <span>Event Stream</span>
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </h3>
            <div ref={scrollRef} className="flex-grow overflow-y-auto p-3 space-y-2 custom-scrollbar">
              {logs.length === 0 && (
                <div className="h-full flex items-center justify-center italic text-app-text-muted opacity-50 text-[10px]">
                  Idle...
                </div>
              )}
              {logs.map(log => (
                <div key={log.id} className={cn(
                  "p-2 rounded-lg border-l-2 shadow-sm bg-app-bg border-slate-200 dark:border-slate-800",
                  log.type === 'success' && "border-l-success",
                  log.type === 'warning' && "border-l-warning",
                  log.type === 'info' && "border-l-primary"
                )}>
                  <div className="opacity-40 font-bold mb-0.5 uppercase text-[7px] flex justify-between">
                    <span>{log.type}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  </div>
                  <div className="font-bold leading-tight text-[10px] tracking-tight text-app-text dark:text-slate-300">
                    {log.message}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center gap-2">
    <div className={cn("w-2 h-2 rounded-full", color)} />
    <span className="text-[9px] font-black uppercase tracking-widest text-app-text-muted">{label}</span>
  </div>
);

export default Playground;
