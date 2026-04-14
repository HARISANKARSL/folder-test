import { MessageCircle, Share2, Bookmark, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCommunityData, getReligionFromStorage } from "@/utils/religionData";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";

const CommunityWidget = () => {
  const religion = getReligionFromStorage();
  const communityData = getCommunityData(religion);
  const {
    discussions = [],
    activeMembers = 0,
    newTopics = 0,
  } = communityData || {};

  return (
    <PermissionGate featureCode={FEATURES.DASHBOARD_VIEW} action="read">
    <Card className="h-[520px] opacity-60 relative rounded-3xl border-2">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="text-primary">Heritage Community</CardTitle>
          </div>
          <Badge variant="secondary" className="bg-orange-100 text-orange-700 hover:bg-orange-100">
            Coming Soon
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pointer-events-none">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="p-3 bg-secondary/30 rounded-lg">
            <div className="text-xl font-bold text-primary">{activeMembers}</div>
            <div className="text-xs text-text-muted">Active Members</div>
          </div>
          <div className="p-3 bg-secondary/30 rounded-lg">
            <div className="text-xl font-bold text-primary">{newTopics}</div>
            <div className="text-xs text-text-muted">New Topics</div>
          </div>
        </div>

        <div className="space-y-3">
          {discussions.map((discussion, index) => (
            <div key={index} className="group p-3 rounded-lg border border-border/50 hover:border-primary/30 transition-all duration-200 hover:bg-primary/5">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <h4 className="font-medium text-foreground group-hover:text-primary transition-colors mb-1">
                    {discussion.title}
                  </h4>
                  <div className="flex items-center gap-4 text-xs text-text-muted">
                    <span className="bg-secondary px-2 py-1 rounded text-sidebar-primary-foreground">{discussion.category}</span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      {discussion.replies}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {discussion.likes}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <Share2 className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <Bookmark className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-2 border-t border-border/50">
          <Button variant="spiritual" size="sm" className="flex-1">
            Ask Elder
          </Button>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </div>
      </CardContent>
    </Card>
    </PermissionGate>
  );
};

export default CommunityWidget;