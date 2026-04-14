import React from 'react';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';

interface HeritageGuideLayoutProps {
  children: React.ReactNode;
}

const HeritageGuideLayout = ({ children }: HeritageGuideLayoutProps) => {
  return (
    <div className="min-h-screen bg-heritage-guide">
      {/* Header Navigation */}
      <Header />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default HeritageGuideLayout;