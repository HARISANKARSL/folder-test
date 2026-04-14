import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  X, 
  User, 
  Calendar, 
  Clock,
  Eye,
  Plus,
  History
} from 'lucide-react';
import type { Highlight } from './BahiViewerLayout';

interface EntrySidebarProps {
  selectedEntry: Highlight | null;
  onShowToYajman: () => void;
  onClose: () => void;
}

export const EntrySidebar: React.FC<EntrySidebarProps> = ({
  selectedEntry,
  onShowToYajman,
  onClose
}) => {
  if (!selectedEntry) {
    return (
      <div></div>
      // <div className="w-80 border-l bg-muted/20 flex items-center justify-center">
      //   <div className="text-center text-muted-foreground p-6">
      //     <User className="h-12 w-12 mx-auto mb-3 opacity-50" />
      //     <p className="text-sm">Click on a highlighted entry in the page to view details</p>
      //   </div>
      // </div>
    );
  }

  return (
    <div className="w-80 border-l bg-card overflow-y-auto">
      <Card className="border-0 shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-serif">Entry Details</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Person Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-serif text-xl">{selectedEntry.name}</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {selectedEntry.lineage}
            </p>
          </div>

          <Separator />

          {/* Ritual History */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-medium">Past Rituals</h4>
            </div>
            <div className="space-y-2">
              {selectedEntry.rituals.map((ritual, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="flex items-center gap-2 p-2 justify-start w-full"
                >
                  <Calendar className="h-3 w-3" />
                  {ritual}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Quick Actions */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              Quick Actions
            </h4>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Ritual Record
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                size="sm"
              >
                <History className="h-4 w-4 mr-2" />
                View Complete History
              </Button>
            </div>
          </div>

          <Separator />

          {/* Family Timeline */}
          <div className="space-y-3">
            <h4 className="font-medium">Family Timeline</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium">1989 - Shraddh Ceremony</p>
                  <p className="text-muted-foreground">Performed by Pandit Raghunath</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium">2005 - Pitru Paksha</p>
                  <p className="text-muted-foreground">Annual ancestor worship</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-muted rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-muted-foreground">Present Day</p>
                  <p className="text-muted-foreground">Ready for new ritual</p>
                </div>
              </div>
            </div>
          </div>

          {/* Show to Yajman Button */}
          <div className="pt-4">
            <Button 
              onClick={onShowToYajman}
              className="w-full h-12 text-base font-medium"
              size="lg"
            >
              <Eye className="h-5 w-5 mr-2" />
              Show Entry to Yajman
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-2">
              Opens full-screen proof mode for yajman verification
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};