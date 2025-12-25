import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { topics } from '../lib/topics';
import { ChevronRight } from 'lucide-react';

const LearningPath = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-24">
      <header className="mb-12">
        <h1 className="text-3xl md:text-4xl font-black mb-3 tracking-tight">Curriculum</h1>
        <p className="text-base md:text-lg text-app-text-muted font-medium">A step-by-step guide to decentralized networking.</p>
      </header>

      <div className="space-y-4">
        {topics.map((topic, index) => (
          <motion.div
            key={topic.id}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link 
              to={`/learn/${topic.id}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-2xl bg-app-surface border border-app-border hover:border-primary/50 hover:bg-app-bg transition-all shadow-sm gap-4"
            >
              <div className="flex items-center space-x-4 md:space-x-6">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg bg-primary/10 flex shrink-0 items-center justify-center text-primary font-black text-sm md:text-lg">
                  {index + 1}
                </div>
                <div>
                  <h2 className="text-sm md:text-base font-bold group-hover:text-primary transition-colors leading-tight">
                    {topic.title}
                  </h2>
                  <p className="text-[11px] md:text-xs text-app-text-muted mt-1 leading-tight">{topic.shortDescription}</p>
                </div>
              </div>
              <div className="flex items-center justify-end sm:justify-start">
                <div className="p-2 rounded-full bg-app-bg sm:bg-app-border text-app-text-muted group-hover:bg-primary group-hover:text-white transition-all">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default LearningPath;
