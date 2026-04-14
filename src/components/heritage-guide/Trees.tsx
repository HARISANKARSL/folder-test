import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TreePine, Plus, Users, Eye, Share2, Download, Activity } from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';
import { Progress } from '@/components/ui/progress';

const Trees = () => {
  const [viewMode, setViewMode] = useState('grid'); // grid, list

  const familyTrees = [
    {
      id: 1,
      name: "Gupta Vamshavali",
      rootAncestor: "Pt. Ramnarayan Gupta",
      totalMembers: 45,
      generations: 6,
      linkedRituals: 12,
      lastUpdated: "2024-01-20",
      status: "Active",
      completeness: 85
    },
    {
      id: 2,
      name: "Sharma Lineage",
      rootAncestor: "Pt. Krishnanand Sharma",
      totalMembers: 32,
      generations: 5,
      linkedRituals: 8,
      lastUpdated: "2024-01-18",
      status: "Active",
      completeness: 72
    },
    {
      id: 3,
      name: "Singh Family Tree",
      rootAncestor: "Vikash Singh",
      totalMembers: 18,
      generations: 3,
      linkedRituals: 5,
      lastUpdated: "2024-01-15",
      status: "In Progress",
      completeness: 45
    }
  ];

  const recentActivities = [
    {
      action: "Added new member",
      tree: "Gupta Vamshavali",
      details: "Added Raj Kumar Gupta as son of Ramesh Gupta",
      date: "2 hours ago"
    },
    {
      action: "Linked ritual",
      tree: "Sharma Lineage",
      details: "Connected Pitru Paksha ceremony to Anita Sharma",
      date: "1 day ago"
    },
    {
      action: "Updated lineage",
      tree: "Singh Family Tree",
      details: "Added marriage details for Vikash Singh",
      date: "3 days ago"
    }
  ];

  const TreeCard = ({ tree }: any) => (
    <MIUICard variant="filled" interactive>
      <MIUICardHeader>
        <MIUIIconContainer variant="primary">
          <TreePine className="h-5 w-5" />
        </MIUIIconContainer>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base sm:text-lg truncate">{tree.name}</h3>
          <p className="text-sm text-muted-foreground truncate">Root: {tree.rootAncestor}</p>
        </div>
        <Badge variant={tree.status === 'Active' ? 'default' : 'secondary'}>
          {tree.status}
        </Badge>
      </MIUICardHeader>

      <MIUICardContent>
        <div className="space-y-3 mb-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Members:</span>
              <span className="font-medium">{tree.totalMembers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Generations:</span>
              <span className="font-medium">{tree.generations}</span>
            </div>
            <div className="flex justify-between col-span-2">
              <span className="text-muted-foreground">Linked Rituals:</span>
              <span className="font-medium">{tree.linkedRituals}</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Completeness:</span>
              <span className="font-medium">{tree.completeness}%</span>
            </div>
            <Progress value={tree.completeness} className="h-2" />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Last updated: {tree.lastUpdated}
        </p>
      </MIUICardContent>

      <MIUICardActions>
        <Button size="sm" className="flex-1">
          <Eye className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">View Tree</span>
          <span className="sm:hidden">View</span>
        </Button>
        <Button size="sm" variant="outline" className="flex-1">
          <Plus className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">Add Member</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </MIUICardActions>
    </MIUICard>
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer>
            <TreePine className="h-6 w-6" />
          </MIUIIconContainer>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold">Family Trees & Vamshavalis</h2>
            <p className="text-sm text-muted-foreground">Manage family lineages and ancestral records</p>
          </div>
          <Button className="flex-shrink-0">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Create New Tree</span>
            <span className="sm:hidden">Create</span>
          </Button>
        </MIUICardHeader>
      </MIUICard>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-4 sm:space-y-6">
          {/* View Mode Selector */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              onClick={() => setViewMode('grid')}
            >
              Grid View
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'list' ? 'default' : 'outline'}
              onClick={() => setViewMode('list')}
            >
              List View
            </Button>
          </div>

          {/* Family Trees */}
          <ResponsiveGrid 
            cols={viewMode === 'grid' ? { default: 1, md: 2, xl: 2 } : { default: 1 }} 
            gap="md"
          >
            {familyTrees.map((tree) => (
              <TreeCard key={tree.id} tree={tree} />
            ))}
          </ResponsiveGrid>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Quick Stats */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="primary">
                <TreePine className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Overview</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Trees</span>
                  <Badge variant="secondary">{familyTrees.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Members</span>
                  <Badge variant="secondary">
                    {familyTrees.reduce((sum, tree) => sum + tree.totalMembers, 0)}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Linked Rituals</span>
                  <Badge variant="secondary">
                    {familyTrees.reduce((sum, tree) => sum + tree.linkedRituals, 0)}
                  </Badge>
                </div>
              </div>
            </MIUICardContent>
          </MIUICard>

          {/* Recent Activities */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="accent">
                <Activity className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Recent Activities</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-3">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="border-l-2 border-primary/20 pl-3">
                    <h4 className="font-medium text-sm">{activity.action}</h4>
                    <p className="text-xs text-muted-foreground">{activity.tree}</p>
                    <p className="text-xs text-muted-foreground">{activity.details}</p>
                    <p className="text-xs text-muted-foreground mt-1">{activity.date}</p>
                  </div>
                ))}
              </div>
            </MIUICardContent>
          </MIUICard>

          {/* Quick Actions */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="success">
                <Users className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Quick Actions</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-2">
                <Button size="sm" variant="ghost" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Merge Trees
                </Button>
                <Button size="sm" variant="ghost" className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Export All
                </Button>
                <Button size="sm" variant="ghost" className="w-full justify-start">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </MIUICardContent>
          </MIUICard>
        </div>
      </div>
    </div>
  );
};

export default Trees;