import { Heart, Terminal, Cpu, Network } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="border-t border-[var(--border-ui)] bg-[var(--bg-surface)] mt-auto relative overflow-hidden">
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 py-8 md:py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
          <div className="md:col-span-7">
            <div className="flex items-center gap-2 mb-4 text-primary font-black tracking-tight text-lg">
              <Terminal className="w-5 h-5" /> P2P Viz
            </div>
            <p className="text-app-text-muted text-sm leading-relaxed max-w-md font-medium">
              An interactive educational tool built to demonstrate decentralized networking. 
              Observe how gossip protocols and peer-to-peer discovery create resilient blockchain systems.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
               <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-app-bg border border-app-border text-[10px] font-bold uppercase tracking-wider text-app-text-muted">
                 <Cpu className="w-3 h-3 text-primary" /> Simulation v1.0
               </div>
               <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-app-bg border border-app-border text-[10px] font-bold uppercase tracking-wider text-app-text-muted">
                 <Network className="w-3 h-3 text-success" /> Logic Engine Active
               </div>
            </div>
          </div>
          
          <div className="md:col-span-5">
            <h4 className="font-black text-[10px] uppercase tracking-[0.2em] text-app-text mb-4">Quick Navigation</h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-app-text-muted font-bold">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link to="/learn" className="hover:text-primary transition-colors">Learning Path</Link></li>
              <li><Link to="/playground" className="hover:text-primary transition-colors">Playground</Link></li>
              <li><Link to="/learn/gossip-basics" className="hover:text-primary transition-colors">Gossip Basics</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[var(--border-ui)] flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-app-text-muted font-black uppercase tracking-[0.2em]">
          <p>© {new Date().getFullYear()} P2P Network Visualizer.</p>
          
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2 hover:text-primary cursor-default transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Status: Operational
            </span>
            <span className="flex items-center gap-1.5 group cursor-default">
              Built with <Heart className="w-3 h-3 fill-current text-red-500 group-hover:scale-110 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
