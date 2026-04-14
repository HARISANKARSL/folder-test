import React from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface ServiceProviderLayoutProps {
  children: React.ReactNode;
}

const ServiceProviderLayout = ({ children }: ServiceProviderLayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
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

export default ServiceProviderLayout;