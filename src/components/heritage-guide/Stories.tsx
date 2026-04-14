import React from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Plus, Award, Target, Eye, Edit3 } from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';
import { PermissionGate } from '@/components/common/PermissionGate';
import { FEATURES } from '@/config/permissionConfig';

const Stories = () => {
  const storyStats = {
    totalStories: 12,
    targetStories: 50,
    completionRate: 24,
    badgeLevel: "Initiated"
  };

  const recentStories = [
    {
      title: "Pitru Paksha at Dashashwamedh",
      yajman: "Raj Kumar Gupta",
      date: "2024-01-15",
      status: "Published",
      views: 45
    },
    {
      title: "Griha Pravesh Ceremony",
      yajman: "Anita Sharma",
      date: "2024-01-12",
      status: "Draft",
      views: 0
    },
    {
      title: "Mundan Ceremony Documentation",
      yajman: "Vikash Singh",
      date: "2024-01-10",
      status: "Published",
      views: 23
    }
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Story Progress Overview */}
      <ResponsiveGrid cols={{ default: 1, sm: 2, lg: 3 }} gap="md">
        <MIUICard variant="filled" interactive>
          <MIUICardContent>
            <div className="flex items-center gap-4">
              <MIUIIconContainer variant="primary">
                <BookOpen className="h-6 w-6" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-muted-foreground">Total Stories</p>
                <p className="text-2xl font-bold">{storyStats.totalStories}</p>
              </div>
            </div>
          </MIUICardContent>
        </MIUICard>

        <MIUICard variant="filled" interactive>
          <MIUICardContent>
            <div className="flex items-center gap-4">
              <MIUIIconContainer variant="accent">
                <Target className="h-6 w-6" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-muted-foreground">Progress to Goal</p>
                <Progress value={storyStats.completionRate} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {storyStats.totalStories} of {storyStats.targetStories} stories
                </p>
              </div>
            </div>
          </MIUICardContent>
        </MIUICard>

        <MIUICard variant="filled" interactive className="sm:col-span-2 lg:col-span-1">
          <MIUICardContent>
            <div className="flex items-center gap-4">
              <MIUIIconContainer variant="warning">
                <Award className="h-6 w-6" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-muted-foreground">Badge Level</p>
                <Badge variant="secondary" className="bg-warning/10 text-warning-foreground mt-1">
                  {storyStats.badgeLevel}
                </Badge>
              </div>
            </div>
          </MIUICardContent>
        </MIUICard>
      </ResponsiveGrid>

      {/* Recent Stories */}
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer variant="primary">
            <BookOpen className="h-5 w-5" />
          </MIUIIconContainer>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold">My Ritual Stories</h3>
            <p className="text-sm text-muted-foreground">Document and preserve ritual experiences</p>
          </div>
          <PermissionGate featureCode={FEATURES.HERITAGE_GUIDE} action="create">
            <Button className="flex-shrink-0">
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Add New Story</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </PermissionGate>
        </MIUICardHeader>
        <MIUICardContent>
          <div className="space-y-3">
            {recentStories.map((story, index) => (
              <MIUICard key={index} variant="outlined" interactive className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm sm:text-base truncate">{story.title}</h4>
                    <p className="text-sm text-muted-foreground truncate">Yajman: {story.yajman}</p>
                    <p className="text-xs text-muted-foreground">{story.date}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-center">
                      <p className="text-sm font-medium">{story.views}</p>
                      <p className="text-xs text-muted-foreground">views</p>
                    </div>
                    <Badge variant={story.status === 'Published' ? 'default' : 'secondary'}>
                      {story.status}
                    </Badge>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 sm:mr-2" />
                        <span className="hidden sm:inline">View</span>
                      </Button>
                      <PermissionGate featureCode={FEATURES.HERITAGE_GUIDE} action="update">
                        <Button size="sm" variant="outline">
                          <Edit3 className="h-4 w-4 sm:mr-2" />
                          <span className="hidden sm:inline">Edit</span>
                        </Button>
                      </PermissionGate>
                    </div>
                  </div>
                </div>
              </MIUICard>
            ))}
          </div>
        </MIUICardContent>
      </MIUICard>

      {/* Story Guidelines */}
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer variant="success">
            <Award className="h-5 w-5" />
          </MIUIIconContainer>
          <div>
            <h3 className="text-lg font-semibold">Story Writing Guidelines</h3>
            <p className="text-sm text-muted-foreground">Best practices for documentation</p>
          </div>
        </MIUICardHeader>
        <MIUICardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
              <p className="text-sm">Include the ritual type, date, and significance</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
              <p className="text-sm">Attach photos and voice notes from the ceremony</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
              <p className="text-sm">Link to relevant Bahi entries and family lineages</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
              <p className="text-sm">Share cultural significance and traditional practices</p>
            </div>
          </div>
        </MIUICardContent>
      </MIUICard>
    </div>
  );
};

export default Stories;