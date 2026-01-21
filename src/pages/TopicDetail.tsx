import { useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { topics } from '../lib/topics';
import { ArrowLeft, ArrowRight, Lightbulb, Info, Activity } from 'lucide-react';
import NetworkGraph from '../components/visualizer/NetworkGraph';
import { useNetwork } from '../hooks/useNetwork';

const TopicDetail = () => {
  const { topicId } = useParams();
  const topic = topics.find(t => t.id === topicId);

  const { state, broadcast, connectNodes, reset } = useNetwork(
    topic?.initialState || { nodes: [], connections: [], packets: [] }
  );

  useEffect(() => {
    if (topic) {
      reset(topic.initialState);
    }
  }, [topicId, reset, topic]);

  if (!topic) return <Navigate to="/learn" replace />;

  const currentIndex = topics.findIndex(t => t.id === topicId);
  const prevTopic = currentIndex > 0 ? topics[currentIndex - 1] : null;
  const nextTopic = currentIndex < topics.length - 1 ? topics[currentIndex + 1] : null;

  const handleInteractiveAction = () => {
    switch (topic.id) {
      case 'why-p2p':
        broadcast('Server', 'transaction', `server-update-${Math.random().toString(36).substr(2, 5)}`);
        break;
      case 'nodes-peers':
        topic.initialState.nodes.forEach(n => {
          if (n.id.startsWith('Peer')) {
            connectNodes('Node-A', n.id);
          }
        });
        break;
      case 'gossip-basics':
        broadcast('A', 'transaction', `ripple-tx-${Math.random().toString(36).substr(2, 5)}`);
        break;
      case 'duplicate-handling':
        broadcast('Origin', 'transaction', `path-tx-${Math.random().toString(36).substr(2, 5)}`);
        break;
      case 'latency-partitions':
        broadcast('West-1', 'block', `inter-regional-block-${Math.random().toString(36).substr(2, 5)}`);
        break;
      case 'peer-discovery':
        connectNodes('New-Node', 'Bootstrap');
        setTimeout(() => {
          connectNodes('New-Node', 'P1');
          connectNodes('New-Node', 'P2');
          connectNodes('New-Node', 'P3');
        }, 1500);
        break;
      case 'sybil-attack':
        broadcast('Attacker', 'transaction', `spam-tx-${Math.random().toString(36).substr(2, 5)}`);
        break;
      case 'overlay-networks':
        broadcast('A', 'transaction', `logical-tx-${Math.random().toString(36).substr(2, 5)}`);
        break;
      case 'transaction-propagation':
        broadcast('User', 'transaction', `user-tx-${Math.random().toString(36).substr(2, 5)}`);
        break;
      case 'block-propagation':
        broadcast('Miner', 'block', `new-block-${Math.random().toString(36).substr(2, 5)}`);
        break;
      case 'resilience-fault-tolerance':
        // Here we could simulate node failure but for simplicity we show how broadcast still works
        broadcast('N1', 'transaction', `resilient-tx-${Math.random().toString(36).substr(2, 5)}`);
        break;
      default:
        break;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <Link 
          to="/learn" 
          className="inline-flex items-center text-[11px] font-black uppercase tracking-widest text-app-text-muted hover:text-primary transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-2 group-hover:-translate-x-1 transition-transform" /> 
          Back to Curriculum
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-black mb-6 tracking-tight dark:text-white leading-tight">{topic.title}</h1>
            <div className="p-6 rounded-2xl bg-primary/5 border border-brand-blue/10 flex gap-5">
              <Info className="w-5 h-5 text-brand-blue shrink-0 mt-1" />
              <p className="text-[var(--text-primary)] leading-relaxed text-sm md:text-base font-medium italic">
                {topic.content}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              <Lightbulb className="w-4 h-4 text-brand-amber fill-brand-amber/20" /> 
              Conceptual Analogy
            </h3>
            <div className="p-6 rounded-2xl bg-app-surface border border-app-border italic text-app-text-muted text-sm leading-relaxed shadow-inner">
              "{topic.analogy}"
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-[var(--bg-card)] border border-[var(--border-ui)] rounded-3xl shadow-xl p-5 md:p-8">
            <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-app-text-muted mb-6 flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-green" /> Concept Simulation
            </h3>
            
            <div className="h-[300px] md:h-[400px] rounded-xl overflow-hidden border border-app-border bg-app-bg mb-6 relative">
              <NetworkGraph state={state} width={650} height={400} />
            </div>

            <div className="flex flex-col items-center gap-4">
              <button 
                onClick={handleInteractiveAction}
                className="btn btn-primary w-full sm:w-auto px-12 py-3 rounded-xl shadow-lg shadow-brand-blue/20 uppercase tracking-widest text-xs font-black"
              >
                {topic.interactiveLabel}
              </button>
              <p className="text-[10px] text-app-text-muted font-bold text-center uppercase tracking-widest leading-relaxed opacity-75 max-w-xs">
                Observe the propagation ripples across the network topology.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="mt-16 pt-8 border-t border-app-border flex flex-col sm:flex-row justify-between items-center gap-6">
        {prevTopic ? (
          <Link
            to={`/learn/${prevTopic.id}`}
            className="flex flex-col items-start group w-full sm:w-auto"
          >
            <span className="text-[10px] font-black uppercase tracking-widest text-app-text-muted mb-2 flex items-center gap-2">
              <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" /> 
              Previous Topic
            </span>
            <span className="text-sm font-bold dark:text-white group-hover:text-primary transition-colors">
              {prevTopic.title}
            </span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextTopic ? (
          <Link
            to={`/learn/${nextTopic.id}`}
            className="flex flex-col items-end group text-right w-full sm:w-auto"
          >
            <span className="text-[10px] font-black uppercase tracking-widest text-app-text-muted mb-2 flex items-center gap-2">
              Next Topic
              <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
            <span className="text-sm font-bold dark:text-white group-hover:text-primary transition-colors">
              {nextTopic.title}
            </span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}
      </div>
    </div>
  );
};

export default TopicDetail;