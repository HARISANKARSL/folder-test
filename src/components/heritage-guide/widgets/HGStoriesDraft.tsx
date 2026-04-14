import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Edit, Trash2, Send } from 'lucide-react';

interface DraftStory {
  id: string;
  title: string;
  author: string;
  family: string;
  lastModified: string;
  category: 'tradition' | 'ritual' | 'ancestry' | 'culture';
  wordCount: number;
  completionStatus: number;
}

const HGStoriesDraft: React.FC = () => {
  const draftStories: DraftStory[] = [
    {
      id: '1',
      title: 'Festival Preparations in Village',
      author: 'Meera Patel',
      family: 'Patel',
      lastModified: '2 hours ago',
      category: 'tradition',
      wordCount: 650,
      completionStatus: 75
    },
    {
      id: '2',
      title: 'Sacred Geometry in Temple Design',
      author: 'Ravi Kumar',
      family: 'Kumar',
      lastModified: '1 day ago',
      category: 'culture',
      wordCount: 420,
      completionStatus: 40
    },
    {
      id: '3',
      title: 'Ancestral Land Records',
      author: 'Lakshmi Devi',
      family: 'Agarwal',
      lastModified: '3 days ago',
      category: 'ancestry',
      wordCount: 890,
      completionStatus: 90
    }
  ];

  const getCategoryColor = (category: DraftStory['category']) => {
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

  const getCompletionColor = (status: number) => {
    if (status >= 80) return 'text-green-600';
    if (status >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Draft Stories ({draftStories.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {draftStories.map((story) => (
            <div key={story.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">{story.title}</h4>
                  <p className="text-xs text-muted-foreground">{story.author} • {story.family} Family</p>
                </div>
                <Badge variant={getCategoryColor(story.category)} className="text-xs">
                  {story.category}
                </Badge>
              </div>

              <div className="flex justify-between items-center text-xs text-muted-foreground mb-3">
                <span>{story.wordCount} words</span>
                <span className={getCompletionColor(story.completionStatus)}>
                  {story.completionStatus}% complete
                </span>
                <span>Modified {story.lastModified}</span>
              </div>

              <div className="w-full bg-muted rounded-full h-2 mb-3">
                <div 
                  className="bg-primary h-2 rounded-full transition-all" 
                  style={{ width: `${story.completionStatus}%` }}
                />
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  <Edit className="h-3 w-3 mr-1" />
                  Continue
                </Button>
                {story.completionStatus >= 80 && (
                  <Button size="sm" variant="outline">
                    <Send className="h-3 w-3" />
                  </Button>
                )}
                <Button size="sm" variant="outline">
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button className="w-full">
            <FileText className="h-4 w-4 mr-2" />
            Start New Story
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGStoriesDraft;