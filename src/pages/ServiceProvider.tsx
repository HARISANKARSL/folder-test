import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Dashboard from '@/components/service-provider/Dashboard';
import MyServices from '@/components/service-provider/MyServices';
import Bookings from '@/components/service-provider/Bookings';
import Ratings from '@/components/service-provider/Ratings';
import Earnings from '@/components/service-provider/Earnings';

const ServiceProvider = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="w-full">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Navigation is now handled by the global Header component */}

        <TabsContent value="dashboard">
          <Dashboard />
        </TabsContent>

        <TabsContent value="my-services">
          <MyServices />
        </TabsContent>

        <TabsContent value="bookings">
          <Bookings />
        </TabsContent>

        <TabsContent value="ratings">
          <Ratings />
        </TabsContent>

        <TabsContent value="earnings">
          <Earnings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ServiceProvider;