import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-300">
      <Navbar />
      <main className="flex-grow pt-14">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default AppLayout;