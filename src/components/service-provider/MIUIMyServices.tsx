import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MIUICard, MIUICardContent, MIUICardHeader, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import { BarChart3 } from 'lucide-react';

const MIUIMyServices = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4 sm:space-y-6">
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer>
            <BarChart3 className="h-6 w-6" />
          </MIUIIconContainer>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold">My Services</h2>
            <p className="text-sm text-muted-foreground">
              Manage your service offerings and requests
            </p>
          </div>
        </MIUICardHeader>
      </MIUICard>

      <MIUICard variant="filled">
        <MIUICardContent className="py-12 text-center">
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
        </MIUICardContent>
      </MIUICard>
    </div>
  );
};

export default MIUIMyServices;
