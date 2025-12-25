import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Shield, Share2, ArrowRight, Network, Code2 } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Optimized Hero - Centered */}
      <section className="relative py-24 md:py-32 overflow-hidden border-b">
        <div className="absolute inset-0 bg-pattern opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent)]" />
        
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col items-center text-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-8 border border-primary/20 shadow-sm">
              <Code2 className="w-3 h-3" />
              <span>Protocol Visualizer v2.4</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-[1.1] dark:text-white max-w-4xl">
              Understand the <br />
              <span className="text-primary italic">Mechanics</span> of P2P.
            </h1>
            
            <p className="text-lg text-app-text-muted max-w-2xl mb-10 leading-relaxed font-medium">
              A high-fidelity simulation engine for blockchain peer-to-peer networking. 
              Visualize gossip protocols, propagation latency, and network resilience in real-time.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/playground" className="btn btn-primary px-10 py-3 rounded-xl text-sm transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20">
                Launch Sandbox <Zap className="ml-2 w-4 h-4 fill-current" />
              </Link>
              <Link to="/learn" className="btn btn-secondary px-10 py-3 rounded-xl text-sm border-app-border">
                Core Concepts <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 bg-app-surface/30">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Share2 className="w-5 h-5 text-primary" />}
              title="Gossip Fan-out"
              description="Observe the exponential spread of data as nodes randomly pick peers to inform, ensuring global reach in milliseconds."
            />
            <FeatureCard 
              icon={<Shield className="w-5 h-5 text-success" />}
              title="Self-Healing Mesh"
              description="Stress-test network partitions. See how decentralized overlay networks maintain consistency without central coordination."
            />
            <FeatureCard 
              icon={<Network className="w-5 h-5 text-warning" />}
              title="Latency Modeling"
              description="Adjust connection quality to see how physical distance and packet loss affect the speed of transaction confirmation."
            />
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className="p-6 rounded-2xl bg-app-bg border border-app-border shadow-sm hover:shadow-md hover:border-primary/20 transition-all"
  >
    <div className="w-12 h-12 rounded-xl bg-app-surface border border-app-border flex items-center justify-center mb-5">
      {icon}
    </div>
    <h3 className="text-base font-black mb-3 uppercase tracking-tight">{title}</h3>
    <p className="text-app-text-muted leading-relaxed text-xs font-medium">{description}</p>
  </motion.div>
);

export default Home;