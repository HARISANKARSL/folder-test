import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, User, Eye, CheckCircle, X } from 'lucide-react';

interface PendingStory {
  id: string;
  title: string;
  author: string;
  family: string;
  submissionDate: string;
  category: 'tradition' | 'ritual' | 'ancestry' | 'culture';
  status: 'pending' | 'under-review' | 'needs-revision';
  wordCount: number;
  priority: 'high' | 'medium' | 'low';
}

const HGStoriesPending: React.FC = () => {
  const pendingStories: PendingStory[] = [
    {
      id: '1',
      title: 'The Great Pilgrimage of 1947',
      author: 'Rajesh Sharma',
      family: 'Sharma',
      submissionDate: '2 days ago',
      category: 'tradition',
      status: 'pending',
      wordCount: 1200,
      priority: 'high'
    },
    {
      id: '2',
      title: 'Wedding Rituals of Our Ancestors',
      author: 'Priya Gupta',
      family: 'Gupta',
      submissionDate: '1 week ago',
      category: 'ritual',
      status: 'under-review',
      wordCount: 850,
      priority: 'medium'
    },
    {
      id: '3',
      title: 'The Lost Recipe Chronicles',
      author: 'Amit Verma',
      family: 'Verma',
      submissionDate: '3 days ago',
      category: 'culture',
      status: 'needs-revision',
      wordCount: 600,
      priority: 'low'
    }
  ];

  const getStatusColor = (status: PendingStory['status']) => {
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

  const getCategoryColor = (category: PendingStory['category']) => {
    switch (category) {
      case 'tradition':
        return 'default';
      case 'ritual':
        return 'secondary';
      case 'ancestry':
        return 'outline';
      case 'culture':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Pending Stories ({pendingStories.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {pendingStories.map((story) => (
            <div key={story.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">{story.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    <span>{story.author} • {story.family} Family</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Badge variant={getCategoryColor(story.category)} className="text-xs">
                    {story.category}
                  </Badge>
                  <Badge variant={getStatusColor(story.status)} className="text-xs">
                    {story.status}
                  </Badge>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-muted-foreground mb-3">
                <span>{story.wordCount} words</span>
                <span>Submitted {story.submissionDate}</span>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  <Eye className="h-3 w-3 mr-1" />
                  Review
                </Button>
                <Button size="sm" variant="outline">
                  <CheckCircle className="h-3 w-3" />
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
            View All Pending ({pendingStories.length + 12} more)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGStoriesPending;