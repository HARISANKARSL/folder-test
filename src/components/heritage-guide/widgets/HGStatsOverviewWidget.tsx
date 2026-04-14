import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, BookOpen, Calendar, Star, TrendingUp, Eye } from 'lucide-react';

const HGStatsOverviewWidget: React.FC = () => {
  const stats = [
    {
      title: 'Total Devotees',
      value: '2,847',
      change: '+12%',
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Stories Documented',
      value: '143',
      change: '+5',
      icon: BookOpen,
      color: 'text-green-600'
    },
    {
      title: 'Events This Month',
      value: '28',
      change: '+3',
      icon: Calendar,
      color: 'text-purple-600'
    },
    {
      title: 'Community Rating',
      value: '4.9',
      change: '+0.1',
      icon: Star,
      color: 'text-yellow-600'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center gap-2">
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                <span className="text-sm text-muted-foreground">{stat.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{stat.value}</span>
                <Badge variant="outline" className="text-xs">
                  {stat.change}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default HGStatsOverviewWidget;