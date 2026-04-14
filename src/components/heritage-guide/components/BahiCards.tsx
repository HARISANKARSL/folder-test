import React from 'react';

interface BahiRecord {
  id: number;
  title: string;
  status: 'completed' | 'partial';
  year: string;
  location: string;
  village: string;
  caste: string;
  details: string;
  pages: number;
}

const BahiCards: React.FC = () => {
  // Component is deprecated - use BahiBooks with API integration instead
  // This component shows a placeholder message
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Bahi Records Archive</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Historical records from various regions of India, digitized for preservation and access
          </p>
        </div>

        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Please use the Bahi Books section to view records from the API.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BahiCards;
