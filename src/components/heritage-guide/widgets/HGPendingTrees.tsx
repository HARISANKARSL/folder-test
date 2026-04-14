import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Users, Calendar, AlertCircle, CheckCircle, X } from 'lucide-react';

interface PendingTree {
  id: string;
  familyName: string;
  submitter: string;
  generations: number;
  members: number;
  submissionDate: string;
  status: 'pending' | 'under-review' | 'needs-revision';
  gotra: string;
  region: string;
  priority: 'high' | 'medium' | 'low';
}

const HGPendingTrees: React.FC = () => {
  const pendingTrees: PendingTree[] = [
    {
      id: '1',
      familyName: 'Agarwal Vansh',
      submitter: 'Rohit Agarwal',
      generations: 7,
      members: 123,
      submissionDate: '2 days ago',
      status: 'pending',
      gotra: 'Garg',
      region: 'Rajasthan',
      priority: 'high'
    },
    {
      id: '2',
      familyName: 'Joshi Parivar',
      submitter: 'Kavita Joshi',
      generations: 5,
      members: 67,
      submissionDate: '1 week ago',
      status: 'under-review',
      gotra: 'Bharadwaj',
      region: 'Uttarakhand',
      priority: 'medium'
    },
    {
      id: '3',
      familyName: 'Tiwari Kul',
      submitter: 'Amit Tiwari',
      generations: 6,
      members: 89,
      submissionDate: '3 days ago',
      status: 'needs-revision',
      gotra: 'Sandilya',
      region: 'Bihar',
      priority: 'medium'
    }
  ];

  const getStatusColor = (status: PendingTree['status']) => {
    switch (status) {
      case 'pending':
        return 'destructive';
      case 'under-review':
        return 'secondary';
      case 'needs-revision':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getPriorityColor = (priority: PendingTree['priority']) => {
    switch (priority) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-yellow-600" />
          Pending Verification ({pendingTrees.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {pendingTrees.map((tree) => (
            <div key={tree.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">{tree.familyName}</h4>
                  <p className="text-xs text-muted-foreground">
                    Submitted by {tree.submitter} • {tree.gotra} Gotra • {tree.region}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Badge variant={getPriorityColor(tree.priority)} className="text-xs">
                    {tree.priority}
                  </Badge>
                  <Badge variant={getStatusColor(tree.status)} className="text-xs">
                    {tree.status}
                  </Badge>
                </div>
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
                Submitted {tree.submissionDate}
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  Review Tree
                </Button>
                <Button size="sm" variant="outline">
                  <CheckCircle className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="outline">
                  <AlertCircle className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="outline">
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button variant="outline" className="w-full">
            View All Pending ({pendingTrees.length + 15} more)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGPendingTrees;