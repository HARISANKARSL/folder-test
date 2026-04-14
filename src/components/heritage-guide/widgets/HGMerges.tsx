import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GitMerge, Users, AlertTriangle, CheckCircle } from 'lucide-react';

interface MergeRequest {
  id: string;
  primaryTree: string;
  secondaryTree: string;
  requester: string;
  commonAncestor: string;
  conflictCount: number;
  matchAccuracy: number;
  status: 'pending' | 'approved' | 'rejected' | 'in-progress';
  submissionDate: string;
  priority: 'high' | 'medium' | 'low';
}

const HGMerges: React.FC = () => {
  const mergeRequests: MergeRequest[] = [
    {
      id: '1',
      primaryTree: 'Sharma Main Branch',
      secondaryTree: 'Sharma Sub-branch (Delhi)',
      requester: 'Vikash Sharma',
      commonAncestor: 'Pt. Govind Sharma (1850)',
      conflictCount: 3,
      matchAccuracy: 92,
      status: 'pending',
      submissionDate: '1 day ago',
      priority: 'high'
    },
    {
      id: '2',
      primaryTree: 'Gupta Lineage',
      secondaryTree: 'Gupta Extended Family',
      requester: 'Raj Gupta',
      commonAncestor: 'Shri Ram Gupta (1820)',
      conflictCount: 7,
      matchAccuracy: 85,
      status: 'in-progress',
      submissionDate: '3 days ago',
      priority: 'medium'
    },
    {
      id: '3',
      primaryTree: 'Singh Rajput Clan',
      secondaryTree: 'Singh Royal Heritage',
      requester: 'Maharaj Singh',
      commonAncestor: 'Raja Har Singh (1780)',
      conflictCount: 12,
      matchAccuracy: 78,
      status: 'pending',
      submissionDate: '1 week ago',
      priority: 'low'
    }
  ];

  const getStatusColor = (status: MergeRequest['status']) => {
    switch (status) {
      case 'pending':
        return 'destructive';
      case 'approved':
        return 'default';
      case 'rejected':
        return 'outline';
      case 'in-progress':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 90) return 'text-green-600';
    if (accuracy >= 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitMerge className="h-5 w-5" />
          Tree Merge Requests ({mergeRequests.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mergeRequests.map((merge) => (
            <div key={merge.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">
                    {merge.primaryTree} ← {merge.secondaryTree}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Requested by {merge.requester}
                  </p>
                </div>
                <Badge variant={getStatusColor(merge.status)} className="text-xs">
                  {merge.status}
                </Badge>
              </div>

              <div className="space-y-2 text-xs text-muted-foreground mb-3">
                <div>Common ancestor: {merge.commonAncestor}</div>
                <div className="flex items-center justify-between">
                  <span className={getAccuracyColor(merge.matchAccuracy)}>
                    Match accuracy: {merge.matchAccuracy}%
                  </span>
                  {merge.conflictCount > 0 && (
                    <div className="flex items-center gap-1 text-yellow-600">
                      <AlertTriangle className="h-3 w-3" />
                      <span>{merge.conflictCount} conflicts</span>
                    </div>
                  )}
                </div>
                <div>Submitted {merge.submissionDate}</div>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  Review Merge
                </Button>
                <Button size="sm" variant="outline">
                  <CheckCircle className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="outline">
                  Conflicts
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button variant="outline" className="w-full">
            View All Merges ({mergeRequests.length + 8} more)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGMerges;