import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, Eye, Heart, Share2, TrendingUp } from 'lucide-react';

interface PublishedStory {
  id: string;
  title: string;
  author: string;
  family: string;
  publishDate: string;
  category: 'tradition' | 'ritual' | 'ancestry' | 'culture';
  views: number;
  likes: number;
  shares: number;
  featured: boolean;
}

const HGStoriesPublished: React.FC = () => {
  const publishedStories: PublishedStory[] = [
    {
      id: '1',
      title: 'The Sacred Thread Ceremony',
      author: 'Dr. Mukesh Sharma',
      family: 'Sharma',
      publishDate: '1 week ago',
      category: 'ritual',
      views: 1247,
      likes: 89,
      shares: 23,
      featured: true
    },
    {
      id: '2',
      title: 'Grandmothers Wisdom Tales',
      author: 'Sunita Gupta',
      family: 'Gupta',
      publishDate: '2 weeks ago',
      category: 'tradition',
      views: 856,
      likes: 67,
      shares: 15,
      featured: false
    },
    {
      id: '3',
      title: 'Migration Stories: 1947-1950',
      author: 'Vinod Singh',
      family: 'Singh',
      publishDate: '3 weeks ago',
      category: 'ancestry',
      views: 2134,
      likes: 156,
      shares: 45,
      featured: true
    }
  ];

  const getCategoryColor = (category: PublishedStory['category']) => {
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
          <BookOpen className="h-5 w-5" />
          Published Stories ({publishedStories.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {publishedStories.map((story) => (
            <div key={story.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-sm">{story.title}</h4>
                    {story.featured && (
                      <TrendingUp className="h-3 w-3 text-primary" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{story.author} • {story.family} Family</p>
                </div>
                <Badge variant={getCategoryColor(story.category)} className="text-xs">
                  {story.category}
                </Badge>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                <div className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  <span>{story.views.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  <span>{story.likes}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Share2 className="h-3 w-3" />
                  <span>{story.shares}</span>
                </div>
                <span>Published {story.publishDate}</span>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  View Story
                </Button>
                <Button size="sm" variant="outline">
                  Analytics
                </Button>
                <Button size="sm" variant="outline">
                  Edit
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button variant="outline" className="w-full">
            View All Published ({publishedStories.length + 34} more)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGStoriesPublished;