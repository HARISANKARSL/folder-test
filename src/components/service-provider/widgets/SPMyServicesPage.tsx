import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface SPMyServicesPageProps {
  className?: string;
}

const SPMyServicesPage: React.FC<SPMyServicesPageProps> = ({ className }) => {
  const navigate = useNavigate();

  return (
    <div className={`space-y-6 ${className || ''}`}>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Add-on Services</h1>
          <p className="text-muted-foreground mt-1">
            Manage your service offerings and requests
          </p>
        </div>
      </div>

      <Card className="border-[#468b78]/20">
        <CardContent className="p-8 text-center">
          <Package className="h-16 w-16 text-[#468b78] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Manage Your Service Requests</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            View, create, and manage your add-on service requests. Track approval status and update your offerings.
          </p>
          <Button
            onClick={() => navigate('/service-provider/add-on-services/requests')}
            className="bg-[#468b78] hover:bg-[#468b78]/90"
          >
            Go to Service Requests
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SPMyServicesPage;
