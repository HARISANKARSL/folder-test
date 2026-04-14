import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GitCompare, Search, Users, Link, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CompareTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CompareTreeModal = ({ isOpen, onClose }: CompareTreeModalProps) => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCousin, setSelectedCousin] = useState<string | null>(null);

  const cousins = [
    {
      id: "1",
      name: "Amit Sharma",
      relation: "Cousin Brother",
      commonAncestor: "Grandfather - Ram Sharma",
      treeSize: 45,
      sharedMembers: 12,
      location: "Mumbai",
      lastUpdated: "2 days ago"
    },
    {
      id: "2", 
      name: "Priya Gupta",
      relation: "Second Cousin",
      commonAncestor: "Great Grandfather - Hari Sharma",
      treeSize: 38,
      sharedMembers: 8,
      location: "Delhi",
      lastUpdated: "1 week ago"
    },
    {
      id: "3",
      name: "Vikash Sharma",
      relation: "Cousin Brother",
      commonAncestor: "Grandfather - Ram Sharma", 
      treeSize: 52,
      sharedMembers: 15,
      location: "Pune",
      lastUpdated: "3 days ago"
    }
  ];

  const handleStartComparison = () => {
    if (!selectedCousin) {
      toast({
        title: "Please select a cousin",
        description: "Choose a family member to compare trees with",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Starting Tree Comparison",
      description: "Analyzing family trees and identifying shared members...",
    });

    // Simulate comparison process
    setTimeout(() => {
      toast({
        title: "Comparison Complete!",
        description: "Found 12 shared members and 3 potential new connections",
      });
    }, 2000);
  };

  const filteredCousins = cousins.filter(cousin =>
    cousin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cousin.relation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitCompare className="w-5 h-5" />
            Compare Family Trees
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="text-center bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-2">Compare Your Tree with Family Members</h3>
            <p className="text-sm text-muted-foreground">
              Find shared ancestors, discover missing connections, and merge family information
            </p>
          </div>

          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <Input
                placeholder="Search for family members to compare with..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <Button variant="outline">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredCousins.map((cousin) => (
              <Card 
                key={cousin.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedCousin === cousin.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedCousin(cousin.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold">
                        {cousin.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{cousin.name}</h3>
                          <Badge variant="outline">{cousin.relation}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Common: {cousin.commonAncestor}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {cousin.location} • Updated {cousin.lastUpdated}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <p className="text-lg font-bold text-primary">{cousin.treeSize}</p>
                        <p className="text-xs text-muted-foreground">Total Members</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-green-600">{cousin.sharedMembers}</p>
                        <p className="text-xs text-muted-foreground">Shared Members</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedCousin && (
            <div className="bg-muted/50 p-4 rounded-lg space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Comparison Preview
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="text-center p-3 bg-background rounded-lg">
                  <p className="font-medium text-blue-600">Your Tree</p>
                  <p className="text-2xl font-bold">24</p>
                  <p className="text-muted-foreground">Members</p>
                </div>
                <div className="text-center p-3 bg-background rounded-lg">
                  <p className="font-medium text-green-600">Shared</p>
                  <p className="text-2xl font-bold">
                    {cousins.find(c => c.id === selectedCousin)?.sharedMembers}
                  </p>
                  <p className="text-muted-foreground">Common</p>
                </div>
                <div className="text-center p-3 bg-background rounded-lg">
                  <p className="font-medium text-orange-600">Their Tree</p>
                  <p className="text-2xl font-bold">
                    {cousins.find(c => c.id === selectedCousin)?.treeSize}
                  </p>
                  <p className="text-muted-foreground">Members</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button 
              onClick={handleStartComparison}
              disabled={!selectedCousin}
              className="flex-1"
            >
              <GitCompare className="w-4 h-4 mr-2" />
              Start Comparison
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950 p-4 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-amber-800 dark:text-amber-200">Privacy Notice</p>
                <p className="text-amber-700 dark:text-amber-300">
                  Tree comparison requires mutual consent. Both parties will be notified before sharing any family information.
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CompareTreeModal;