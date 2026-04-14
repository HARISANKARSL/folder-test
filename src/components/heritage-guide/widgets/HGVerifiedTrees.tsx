import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Users, Calendar, Eye } from 'lucide-react';

interface VerifiedTree {
  id: string;
  familyName: string;
  generations: number;
  members: number;
  verifiedDate: string;
  verifier: string;
  accuracy: number;
  gotra: string;
  region: string;
}

const HGVerifiedTrees: React.FC = () => {
  const verifiedTrees: VerifiedTree[] = [
    {
      id: '1',
      familyName: 'Sharma Vansh',
      generations: 8,
      members: 156,
      verifiedDate: '1 week ago',
      verifier: 'Pandit Rajesh Kumar',
      accuracy: 98,
      gotra: 'Bharadwaj',
      region: 'Rajasthan'
    },
    {
      id: '2',
      familyName: 'Gupta Parivar',
      generations: 6,
      members: 89,
      verifiedDate: '2 weeks ago',
      verifier: 'Dr. Meera Shastri',
      accuracy: 95,
      gotra: 'Kashyap',
      region: 'Uttar Pradesh'
    },
    {
      id: '3',
      familyName: 'Singh Kul',
      generations: 10,
      members: 234,
      verifiedDate: '3 weeks ago',
      verifier: 'Acharya Vinod Sharma',
      accuracy: 97,
      gotra: 'Vasishtha',
      region: 'Punjab'
    }
  ];

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 95) return 'default';
    if (accuracy >= 90) return 'secondary';
    return 'outline';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-green-600" />
          Verified Trees ({verifiedTrees.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {verifiedTrees.map((tree) => (
            <div key={tree.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">{tree.familyName}</h4>
                  <p className="text-xs text-muted-foreground">{tree.gotra} Gotra • {tree.region}</p>
                </div>
                <Badge variant={getAccuracyColor(tree.accuracy)} className="text-xs">
                  {tree.accuracy}% verified
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground mb-3">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>{tree.generations} generations</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  <span>{tree.members} members</span>
                </div>
              </div>

              <div className="text-xs text-muted-foreground mb-3">
                <div>Verified by: {tree.verifier}</div>
                <div>Date: {tree.verifiedDate}</div>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  <Eye className="h-3 w-3 mr-1" />
                  View Tree
                </Button>
                <Button size="sm" variant="outline">
                  Export
                </Button>
                <Button size="sm" variant="outline">
                  Share
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button variant="outline" className="w-full">
            View All Verified ({verifiedTrees.length + 23} more)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGVerifiedTrees;