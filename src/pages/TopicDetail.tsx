import { useEffect, useState, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { topics } from '../lib/topics';
import { ArrowLeft, ArrowRight, Lightbulb, Info, Activity, Play, Pause, Server, Share2, RefreshCw, Radio, BarChart3, ShieldAlert, Skull, Terminal, Zap, Cable, Link2 } from 'lucide-react';
import NetworkGraph from '../components/visualizer/NetworkGraph';
import { useNetwork } from '../hooks/useNetwork';
import { motion, AnimatePresence } from 'framer-motion';
import React from 'react';

const TopicDetail = () => {
  const { topicId } = useParams();
  const topic = topics.find(t => t.id === topicId);
  const [speed, setSpeedState] = useState(1);
  const [isPaused, setIsPausedState] = useState(false);
  const [isReconfiguring, setIsReconfiguring] = useState(false);

  const { state, broadcast, reset, setSpeed, setPaused, connectNodes, killNode } = useNetwork(
    topic?.initialState || { nodes: [], connections: [], packets: [] }
  );

  // Stats Logic
  const metrics = useMemo(() => {
    const totalNodes = state.nodes.length;
    const nodesWithData = state.nodes.filter(n => (n.mempool.length > 0 || n.chain.length > 0) && !n.isDown).length;
    const saturation = totalNodes > 0 ? (nodesWithData / totalNodes) * 100 : 0;
    return {
      saturation,
      duplicates: state.stats?.duplicatesPrevented || 0,
      total: state.stats?.totalTransmissions || 0
    };
  }, [state.nodes, state.stats]);

  useEffect(() => {
    if (topic) {
      reset(topic.initialState);
      setSpeedState(1);
      setIsPausedState(false);
      setSpeed(1);
      setPaused(false);
    }
  }, [topicId, reset, topic, setSpeed, setPaused]);

  const togglePause = () => {
    const newPaused = !isPaused;
    setIsPausedState(newPaused);
    setPaused(newPaused);
  };

  const changeSpeed = (newSpeed: number) => {
    setSpeedState(newSpeed);
    setSpeed(newSpeed);
  };

  if (!topic) return <Navigate to="/learn" replace />;

  const currentIndex = topics.findIndex(t => t.id === topicId);
  const prevTopic = currentIndex > 0 ? topics[currentIndex - 1] : null;
  const nextTopic = currentIndex < topics.length - 1 ? topics[currentIndex + 1] : null;

  const handleInteractiveAction = () => {
    if (isPaused) togglePause();
    
    switch (topic.id) {
      case 'why-p2p': {
        const srv = state.nodes.find(n => n.id === 'Server');
        if (srv && !srv.isDown) {
          broadcast('Server', 'transaction', `srv-${Math.random().toString(36).substr(2, 3)}`);
        } else if (isCentralized) {
          // In centralized mode, if server is down, show ALL clients failing to connect
          state.nodes.filter(n => n.id !== 'Server' && !n.isDown).forEach((n, i) => {
            setTimeout(() => {
              broadcast(n.id, 'transaction', `fail-${n.id}`);
            }, i * 100);
          });
        } else {
          // In P2P mode, broadcast from a random active node to show the mesh still works
          const activeNodes = state.nodes.filter(n => !n.isDown);
          if (activeNodes.length > 0) {
            const randomNode = activeNodes[Math.floor(Math.random() * activeNodes.length)];
            broadcast(randomNode.id, 'transaction', `p2p-${Math.random().toString(36).substr(2, 3)}`);
          }
        }
        break;
      }
      case 'nodes-peers': {
        const remotes = state.nodes.filter(n => n.id.startsWith('Remote'));
        remotes.forEach((node, i) => {
          setTimeout(() => {
            connectNodes('Local-Host', node.id);
            if (i === remotes.length - 1) {
              setTimeout(() => {
                broadcast('Local-Host', 'block', `handshake-success-${Math.random().toString(36).substr(2, 4)}`);
              }, 1200);
            }
          }, i * 800);
        });
        break;
      }
      case 'gossip-basics': {
        broadcast('Source', 'transaction', `ripple-${Math.random().toString(36).substr(2, 4)}`, 2);
        break;
      }
      case 'duplicate-handling': {
        broadcast('Origin', 'transaction', `dup-${Math.random().toString(36).substr(2, 4)}`);
        break;
      }
      case 'network-latency': {
        // Broadcast a Block (heavy) and then Transactions (light) to show difference
        broadcast('Tokyo', 'block', `heavy-blk-${Math.random().toString(36).substr(2, 3)}`);
        setTimeout(() => {
          broadcast('Singapore', 'transaction', `tx-sg`);
        }, 400);
        setTimeout(() => {
          broadcast('London', 'transaction', `tx-ldn`);
        }, 800);
        setTimeout(() => {
          broadcast('NY', 'transaction', `tx-ny`);
        }, 1200);
        break;
      }
      case 'network-partitions': {
        const bridgeNode = state.nodes.find(n => n.id === 'Bridge-Node');
        if (bridgeNode && !bridgeNode.isDown) {
          killNode('Bridge-Node');
          setTimeout(() => {
            broadcast('EU-Host-1', 'transaction', `eu-${Math.random().toString(36).substr(2, 3)}`);
            broadcast('US-Host-1', 'block', `us-${Math.random().toString(36).substr(2, 3)}`);
          }, 800);
        } else {
          killNode('Bridge-Node');
        }
        break;
      }
      case 'peer-discovery': {
        // Stage 1: Connect to Bootstrap
        connectNodes('New-Node', 'Bootstrap');
        
        // Stage 2: Request Peers from Bootstrap
        setTimeout(() => {
          broadcast('New-Node', 'transaction', 'GET_ADDR');
        }, 800);

        // Stage 3: Bootstrap Responds
        setTimeout(() => {
          broadcast('Bootstrap', 'transaction', 'ADDR_LIST');
        }, 1600);

        // Stage 4: Connect to discovered peers
        setTimeout(() => {
          connectNodes('New-Node', 'P1');
          setTimeout(() => broadcast('New-Node', 'transaction', 'HELLO_P1'), 400);
        }, 2400);

        setTimeout(() => {
          connectNodes('New-Node', 'P2');
          setTimeout(() => broadcast('New-Node', 'transaction', 'HELLO_P2'), 400);
        }, 3200);

        setTimeout(() => {
          connectNodes('New-Node', 'P3');
          setTimeout(() => broadcast('New-Node', 'transaction', 'HELLO_P3'), 400);
        }, 4000);

        setTimeout(() => {
          connectNodes('New-Node', 'P4');
          setTimeout(() => broadcast('New-Node', 'transaction', 'HELLO_P4'), 400);
        }, 4800);

        setTimeout(() => {
          connectNodes('New-Node', 'P5');
          setTimeout(() => broadcast('New-Node', 'transaction', 'HELLO_P5'), 400);
        }, 5600);
        break;
      }
      case 'dos-spam-mitigation': {
        // Flood with 10 zero-fee transactions
        for(let i=0; i<10; i++) {
            setTimeout(() => broadcast('Attacker', 'transaction', `spam-${i}`, undefined, 0), i * 100);
        }
        // Send one legitimate high-fee transaction
        setTimeout(() => {
          broadcast('Honest-1', 'transaction', 'legit-tx', undefined, 0.5);
        }, 1200);
        break;
      }
      case 'overlay-networks': {
        broadcast('A', 'transaction', `ovl-${Math.random().toString(36).substr(2, 4)}`);
        break;
      }
      case 'transaction-propagation': {
        broadcast('User', 'transaction', `tx-${Math.random().toString(36).substr(2, 4)}`);
        break;
      }
      case 'block-propagation': {
        broadcast('Miner', 'block', `blk-${Math.random().toString(36).substr(2, 4)}`);
        break;
      }
      case 'resilience-fault-tolerance': {
        killNode('Hub');
        break;
      }
      default: break;
    }
  };

  const setArchitecture = (type: 'centralized' | 'decentralized') => {
    const isCurrentlyCentralized = state.nodes.some(n => n.id === 'Server');
    if ((type === 'centralized' && isCurrentlyCentralized) || (type === 'decentralized' && !isCurrentlyCentralized)) return;

    setIsReconfiguring(true);
    
    setTimeout(() => {
      if (type === 'decentralized') {
        reset({
          nodes: [
            { id: 'Alpha', type: 'full', x: 300, y: 150, peers: ['Beta', 'Gamma', 'Delta'], mempool: [], chain: [], latency: 100 },
            { id: 'Beta', type: 'full', x: 150, y: 250, peers: ['Alpha', 'Gamma', 'Epsilon'], mempool: [], chain: [], latency: 100 },
            { id: 'Gamma', type: 'full', x: 450, y: 250, peers: ['Alpha', 'Beta', 'Zeta'], mempool: [], chain: [], latency: 100 },
            { id: 'Delta', type: 'full', x: 200, y: 450, peers: ['Alpha', 'Epsilon', 'Zeta'], mempool: [], chain: [], latency: 100 },
            { id: 'Epsilon', type: 'full', x: 400, y: 450, peers: ['Beta', 'Delta', 'Zeta'], mempool: [], chain: [], latency: 100 },
            { id: 'Zeta', type: 'full', x: 300, y: 300, peers: ['Gamma', 'Delta', 'Epsilon'], mempool: [], chain: [], latency: 100 },
          ],
          connections: [
            { id: 'ab', from: 'Alpha', to: 'Beta', latency: 1000 },
            { id: 'ag', from: 'Alpha', to: 'Gamma', latency: 1000 },
            { id: 'ad', from: 'Alpha', to: 'Delta', latency: 1000 },
            { id: 'bg', from: 'Beta', to: 'Gamma', latency: 1000 },
            { id: 'be', from: 'Beta', to: 'Epsilon', latency: 1000 },
            { id: 'gz', from: 'Gamma', to: 'Zeta', latency: 1000 },
            { id: 'dz', from: 'Delta', to: 'Zeta', latency: 1000 },
            { id: 'ez', from: 'Epsilon', to: 'Zeta', latency: 1000 },
            { id: 'de', from: 'Delta', to: 'Epsilon', latency: 1000 },
          ],
          packets: []
        });
      } else {
        reset(topic.initialState);
      }
      setTimeout(() => setIsReconfiguring(false), 400);
    }, 300);
  };

  const isCentralized = state.nodes.some(n => n.id === 'Server');

  const renderContent = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-primary font-black">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const getBriefing = (): BriefingData => {
    if (topicId === 'gossip-basics') {
      return {
        arch: [
          { label: 'FAN_OUT', desc: 'The number of peers (k) each node forwards to. A small k ensures rapid reach with minimal network overhead.' },
          { label: 'HOP_COUNTER', desc: 'The small numeric badges indicate the "Distance" from the Source. Watch how it increases per ripple.' },
          { label: 'SOURCE_NODE', desc: 'The point of origin for the data packet. In a decentralized network, any node can be the source.' }
        ],
        logic: [
          { label: 'EXPONENTIAL_REACH', desc: 'Each hop multiplies the total number of reached nodes. Global reach is O(log N).' },
          { label: 'LOOP_PREVENTION', desc: 'Nodes remember what they have seen and never send data back to the person who gave it to them.' },
          { label: 'EPIDEMIC_MODEL', desc: 'This is based on how viruses spread. Information "infects" the network until saturation is 100%.' }
        ]
      };
    }
    if (topicId === 'nodes-peers') {
      return {
        arch: [
          { label: 'PEER_SLOTS', desc: 'Each node has 8 logical ports. These light up only after a successful handshake, representing the "Peer Table."' },
          { label: 'HANDSHAKE_PULSES', desc: 'Energy bursts indicating cryptographic negotiation. No link is formed until these reach the target.' },
          { label: 'LOCAL_HOST', desc: 'The reference node (you). Emits a constant radar sweep to visualize "Seeing everyone in the room."' }
        ],
        logic: [
          { label: 'LOGICAL_TOPOLOGY', desc: 'Seeing a node (physical) is different from talking to a node (logical). Links are built, not born.' },
          { label: 'REDUNDANCY', desc: 'Observe how filling the 8 slots creates multiple escape paths for data, protecting the node from isolation.' },
          { label: 'HANDSHAKE_REQ', desc: 'Data only flows once the "Neural Link" is confirmed. Notice how comets wait for the link to exist.' }
        ]
      };
    }
    if (topicId === 'network-partitions') {
      return {
        arch: [
          { label: 'BRIDGE_NODE', desc: 'A critical routing node that connects regional clusters. Its failure causes an immediate global partition.' },
          { label: 'REGIONAL_CLUSTERS', desc: 'Groups of nodes with low local latency but high dependency on the bridge for sync.' },
          { label: 'COMPETING_REALITIES', desc: 'When partitioned, nodes continue to process data, resulting in two ledger states existing simultaneously.' }
        ],
        logic: [
          { label: 'CAP_THEOREM', desc: 'Observe how the network chooses Availability over Consistency. Both sides stay active but disagree.' },
          { label: 'CHAIN_REORG', desc: 'When the bridge is restored, nodes identify the conflict and discard the shorter chain.' },
          { label: 'HEALING_PROTOCOL', desc: 'The Bridge-Node reconciles the two regions into a single global state.' }
        ]
      };
    }
    if (topicId === 'duplicate-handling') {
      return {
        arch: [
          { label: 'INVENTORY_CACHE', desc: 'A temporary memory buffer where nodes store the "Hashes" of recently processed packets.' },
          { label: 'MULTI_PATH_VECTORS', desc: 'In a mesh, data arrives from multiple peers. Redundant paths are shown as thinner link glows.' },
          { label: 'TARGET_NODE', desc: 'The destination node. Watch how it "Rejects" the second comet to save bandwidth.' }
        ],
        logic: [
          { label: 'HASH_COMPARISON', desc: 'Before processing, the node checks if the incoming ID exists in its Inventory. If yes, it "Drops" the packet.' },
          { label: 'BROADCAST_STORM', desc: 'Without this logic, a single transaction would bounce infinitely between nodes, crashing the internet.' },
          { label: 'BANDWIDTH_PRESERVATION', desc: 'This filter ensures the network only spends energy on "Unique" state updates.' }
        ]
      };
    }
    if (topicId === 'network-latency') {
      return {
        arch: [
          { label: 'PHYSICAL_VECTORS', desc: 'Connections representing undersea fiber optic cables. Tokyo to NY is ~11,000km.' },
          { label: 'PROPAGATION_DELAY', desc: 'The time taken for a bit to travel at 2/3 the speed of light through glass fibers.' },
          { label: 'TRANSMISSION_DELAY', desc: 'The "Processing Time" at each node. Large blocks take longer to "serialize" than small transactions.' }
        ],
        logic: [
          { label: 'SPEED_OF_LIGHT', desc: 'Information is physically capped at ~200,000 km/s. Global consensus can never be truly instantaneous.' },
          { label: 'NETWORK_DIAMETER', desc: 'The longest path between any two nodes. Optimizing this is critical for high-frequency blockchains.' },
          { label: 'STRESS_CONGESTION', desc: 'Observe how concurrent broadcasts create "Queues," increasing the total time to reach consensus.' }
        ]
      };
    }
    if (topicId === 'network-partitions') {
      return {
        arch: [
          { label: 'BRIDGE_NODE', desc: 'A critical routing node that connects regional clusters. Its failure causes an immediate global partition.' },
          { label: 'ISOLATED_REGIONS', desc: 'EU and US clusters that can no longer communicate. They are physically "Split" from the main state.' },
          { label: 'FORKED_LEDGERS', desc: 'During isolation, both sides continue mining, creating two "Competing Realities" (Chains).' }
        ],
        logic: [
          { label: 'CAP_THEOREM', desc: 'Blockchains choose Availability (staying active) over Consistency (staying in sync) during a split.' },
          { label: 'CHAIN_REORG', desc: 'When the partition heals, the "Longest Chain Rule" forces the shorter region to discard its history.' },
          { label: 'HEALING_PROTOCOL', desc: 'The Bridge-Node performs a cryptographic reconciliation to restore global agreement.' }
        ]
      };
    }
    if (topicId === 'peer-discovery') {
      return {
        arch: [
          { label: 'BOOTSTRAP_NODES', desc: 'Hardcoded entry points (DNS Seeds) that provide the first set of peer IP addresses.' },
          { label: 'NEW_PARTICIPANT', desc: 'A "Fresh" node with an empty Peer Table. It must perform discovery to join the overlay.' },
          { label: 'ADDR_PACKETS', desc: 'Special messages containing a list of known active nodes in the network.' }
        ],
        logic: [
          { label: 'RECURSIVE_QUERY', desc: 'The new node asks its first peer for more peers, who then provide even more, leading to exponential discovery.' },
          { label: 'NETWORK_CRAWLING', desc: 'Nodes continuously "Crawl" the network to maintain a fresh list of neighbors in case of failures.' },
          { label: 'HANDSHAKE_CHAIN', desc: 'Observe how a single connection to the Bootstrap node triggers a chain reaction of new links.' }
        ]
      };
    }
    if (topicId === 'dos-spam-mitigation') {
      return {
        arch: [
          { label: 'ATTACKER_NODE', desc: 'A malicious actor attempting to exhaust network resources by flooding the mesh with useless data.' },
          { label: 'HONEST_VALIDATORS', desc: 'Nodes that enforce strict "Admission Policies" before relaying any information to peers.' },
          { label: 'MEMPOOL_QUOTA', desc: 'The limited memory space for waiting transactions. High-fee packets "Evict" low-fee spam.' }
        ],
        logic: [
          { label: 'ECONOMIC_BARRIER', desc: 'By requiring a "Minimum Relay Fee," the network makes large-scale spamming prohibitively expensive.' },
          { label: 'SPAM_FILTER', desc: 'Observe how honest nodes identify and "Drop" zero-fee packets at the edge of the network.' },
          { label: 'TRANSACTION_PRIORITY', desc: 'Users who pay the "Market Rate" enjoy guaranteed propagation, while spam is discarded.' }
        ]
      };
    }
    return {
      arch: [
        { label: 'NODES', desc: 'Dynamic actors representing network participants. Green rings indicate a "Full" state where data is confirmed.' },
        { label: 'COMETS', desc: 'High-speed energy pulses representing data packets. Their speed is throttled by physical latency.' },
        { label: 'NEURAL_LINKS', desc: 'Path-finding vectors. They glow and thicken in real-time as data traverses the physical connection.' }
      ],
      logic: [
        { label: 'RESILIENCE', desc: 'Use the Skull icon to trigger failure. In P2P mode, the mesh self-heals by rerouting data.' },
        { label: 'SATURATION', desc: 'Watch the progress bar to verify global consensus. This measures gossiping reach.' },
        { label: 'OPTIMIZATION', desc: 'Monitor "Spam Mitigated" to see the duplicate suppression filter preventing network congestion.' }
      ]
    };
  };

  const briefing = getBriefing();

  return (
    <div className="min-h-screen bg-bg-app flex flex-col transition-colors duration-500">
      <section className="pt-20 pb-12 px-6 max-w-6xl mx-auto w-full text-glow">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Link to="/learn" className="inline-flex items-center gap-2 text-[9px] font-mono font-black uppercase tracking-[0.4em] text-primary/60 mb-6 hover:text-primary transition-colors">
            <ArrowLeft className="w-3 h-3" /> // INDEX_ARCHIVE
          </Link>
          
          <h1 className="text-4xl lg:text-6xl font-display font-black tracking-tight text-main mb-10 uppercase leading-none">
            {topic.title}
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <div className="premium-panel p-8 border-l-4 border-l-primary bg-primary/[0.01]">
                <div className="flex items-center gap-3 mb-6 text-primary/40">
                  <Info className="w-5 h-5" />
                  <span className="tech-label text-[9px]">Module_Briefing</span>
                </div>
                <p className="text-lg lg:text-xl text-main font-medium leading-relaxed tracking-tight opacity-90">
                  {renderContent(topic.content)}
                </p>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="premium-panel p-6 bg-surface/30">
                <div className="flex items-center gap-3 mb-4 text-accent/40">
                  <Lightbulb className="w-4 h-4" />
                  <span className="tech-label text-[9px]">Conceptual_Link</span>
                </div>
                <p className="text-sm lg:text-base text-text-muted leading-relaxed italic">
                  "{topic.analogy}"
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="px-6 pb-12 max-w-6xl mx-auto w-full h-[700px] lg:h-[850px]">
        <div className="w-full h-full premium-panel relative overflow-hidden shadow-2xl border-primary/10 bg-[#02040a]">
          
          <div className="absolute top-0 left-0 right-0 h-12 bg-surface/80 backdrop-blur border-b border-border-dim flex items-center justify-between px-6 z-20">
            <div className="flex items-center gap-3">
              <Activity className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-[10px] font-mono text-primary uppercase tracking-[0.3em]">Neural_Simulation_Core</span>
            </div>

            {topic.id === 'why-p2p' && (
              <div className="flex items-center bg-bg-app/50 p-1 rounded-lg border border-white/5 shadow-inner">
                <button onClick={() => setArchitecture('centralized')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md font-mono text-[9px] font-black uppercase tracking-widest transition-all ${isCentralized ? 'bg-primary/20 text-primary border border-primary/30' : 'text-text-muted hover:text-white'}`}>
                  <Server className="w-3 h-3" /> Centralized
                </button>
                <button onClick={() => setArchitecture('decentralized')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md font-mono text-[9px] font-black uppercase tracking-widest transition-all ${!isCentralized ? 'bg-primary/20 text-primary border border-primary/30' : 'text-text-muted hover:text-white'}`}>
                  <Share2 className="w-3 h-3" /> P2P_Mesh
                </button>
              </div>
            )}

            <div className="hidden sm:flex items-center gap-4">
               <span className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Topology: {isCentralized ? 'Star' : 'Mesh'}</span>
            </div>
          </div>

          <div className="absolute top-16 right-6 flex flex-col gap-3 z-30 pointer-events-none text-glow">
            <MetricPanel icon={<BarChart3 />} label="Net_Saturation" value={`${metrics.saturation.toFixed(0)}%`} />
            <MetricPanel icon={<ShieldAlert />} label="Spam_Mitigated" value={metrics.duplicates} />
            {topic.id === 'why-p2p' && (
              <MetricPanel icon={<Skull />} label="Requests_Failed" value={state.stats?.failedRequests || 0} />
            )}
          </div>

          <AnimatePresence>
            {topic.id === 'nodes-peers' && state.connections.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="absolute top-16 left-6 z-30 pointer-events-none space-y-2 w-48"
              >
                <div className="hud-panel-bg p-4 border border-primary/20 rounded-xl backdrop-blur-xl">
                  <h4 className="font-mono text-[8px] font-black text-primary/60 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                    <Link2 className="w-3 h-3" /> PEER_TABLE_V1
                  </h4>
                  <div className="space-y-2">
                    {state.connections.map((c, i) => (
                      <div key={c.id} className="flex items-center justify-between text-[9px] font-mono text-main">
                        <span className="text-primary/40">[{i}]</span>
                        <span>{c.to.replace('Remote-', 'NODE_')}</span>
                        <span className="text-emerald-500 font-bold">ACK</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isReconfiguring && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-40 bg-[#02040a]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                <RefreshCw className="w-10 h-10 text-primary animate-spin" />
                <span className="font-mono text-xs font-bold text-primary animate-pulse uppercase tracking-[0.4em]">Morphing_Topology...</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="w-full h-full">
            <NetworkGraph state={state} width={1152} height={850} topicId={topic.id} />
          </div>

          <div className="absolute bottom-6 right-6 flex flex-col gap-3 z-30">
            <button onClick={handleInteractiveAction} className="premium-btn py-4 px-10 shadow-lg group overflow-hidden">
              <span className="relative z-10 flex items-center gap-3 text-xs tracking-[0.2em] font-black">
                {topic.id === 'nodes-peers' ? <Cable className="w-4 h-4 fill-primary animate-pulse" /> : <Radio className="w-4 h-4 fill-primary animate-pulse" />}
                {topic.interactiveLabel.toUpperCase()}
              </span>
            </button>
            
            {topic.id === 'why-p2p' && (() => {
              const targetId = isCentralized ? 'Server' : 'Alpha';
              const isTargetDown = state.nodes.find(n => n.id === targetId)?.isDown;
              return (
                <button 
                  onClick={() => killNode(targetId)} 
                  className={`flex items-center justify-center gap-2 px-6 py-3 border rounded-xl font-mono text-[9px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
                    isTargetDown 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20 hover:border-emerald-500' 
                      : 'bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/20 hover:border-red-500'
                  }`}
                >
                  {isTargetDown ? <RefreshCw className="w-3.5 h-3.5" /> : <Skull className="w-3.5 h-3.5" />}
                  {isTargetDown ? 'REVIVE_NODE' : (isCentralized ? 'KILL_CENTRAL_SERVER' : 'KILL_RANDOM_NODE')}
                </button>
              );
            })()}
          </div>

          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-6 px-6 py-3 bg-surface/90 backdrop-blur-2xl border border-primary/20 rounded-xl shadow-xl z-20">
            <button onClick={togglePause} className="p-2.5 rounded-lg bg-primary/5 border border-primary/10 text-primary hover:bg-primary/10 transition-all active:scale-90">
              {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
            </button>
            <div className="h-6 w-px bg-border-dim" />
            <div className="flex items-center gap-2">
              {[0.5, 1, 2].map((s) => (
                <button key={s} onClick={() => changeSpeed(s)} className={`px-3 py-1.5 rounded-lg font-mono text-[9px] font-black transition-all border ${speed === s ? 'bg-primary/10 text-primary border-primary/30' : 'text-text-muted border-transparent hover:text-primary'}`}>{s}X</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="hud-panel-bg p-8 rounded-2xl border border-border-dim space-y-6">
            <div className="flex items-center gap-3">
              <Terminal className="w-5 h-5 text-primary" />
              <h3 className="font-display font-bold text-main tracking-tight uppercase">Simulation_Architecture</h3>
            </div>
            <div className="space-y-4 font-mono text-xs text-muted leading-relaxed">
              {briefing.arch.map((item, i) => (
                <p key={i}><span className="text-primary font-bold">:: {item.label}:</span> {item.desc}</p>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="hud-panel-bg p-8 rounded-2xl border border-border-dim space-y-6">
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-accent" />
              <h3 className="font-display font-bold text-main tracking-tight uppercase">Operational_Logic</h3>
            </div>
            <div className="space-y-4 font-mono text-xs text-muted leading-relaxed">
              {briefing.logic.map((item, i) => (
                <p key={i}><span className="text-accent font-bold">:: {item.label}:</span> {item.desc}</p>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 px-6 max-w-6xl mx-auto w-full border-t border-border-dim mt-auto">
        <div className="flex justify-between items-center gap-8 text-glow">
          {prevTopic ? (
            <Link to={`/learn/${prevTopic.id}`} className="group flex items-center gap-4 text-left">
              <div className="w-10 h-10 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-bg-app transition-all shadow-sm">
                <ArrowLeft className="w-4 h-4" />
              </div>
              <div className="hidden sm:block">
                <div className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Previous</div>
                <div className="text-xs font-display font-bold text-main group-hover:text-primary transition-colors uppercase tracking-tight">{prevTopic.title}</div>
              </div>
            </Link>
          ) : <div />}
          {nextTopic ? (
            <Link to={`/learn/${nextTopic.id}`} className="group flex items-center gap-4 text-right">
              <div className="hidden sm:block">
                <div className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Next</div>
                <div className="text-xs font-display font-bold text-main group-hover:text-primary transition-colors uppercase tracking-tight">{nextTopic.title}</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-bg-app transition-all shadow-sm">
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ) : <div />}
        </div>
      </footer>
    </div>
  );
};

interface MetricItem {
  label: string;
  desc: string;
}

interface BriefingData {
  arch: MetricItem[];
  logic: MetricItem[];
}

interface MetricPanelProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

const MetricPanel = ({ icon, label, value }: MetricPanelProps) => (
  <div className="hud-panel-bg backdrop-blur-xl border border-border-dim p-6 rounded-xl shadow-lg min-w-[220px]">
    <div className="flex items-center gap-2 mb-3 text-primary/60">
      {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'w-3 h-3' }) : icon}
      <span className="text-[10px] font-mono font-black uppercase tracking-[0.2em]">{label}</span>
    </div>
    <div className="text-2xl font-display font-black text-main tracking-tighter">{value}</div>
  </div>
);

export default TopicDetail;