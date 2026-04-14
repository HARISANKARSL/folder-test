import { Users, ArrowRight, Plus, TrendingUp, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getFamilyTreeData, getReligionFromStorage } from "@/utils/religionData";
import { useNavigate } from "react-router-dom";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";
import { useState, useEffect } from "react";
import { heritageService } from "@/api/heritageService";
import { Loader2 } from "lucide-react";

const FamilyTreeWidget = () => {
  const navigate = useNavigate();
  const religion = getReligionFromStorage();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await heritageService.getDashboardStats();
        // The user provided structure shows the data under a 'stats' key
        if (response.success && response.stats) {
          setStats(response.stats);
        } else if (response.success && response.data?.stats) {
          setStats(response.data.stats);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const {
    totalMembers = 0,
    totalGenerations = 0,
    verifiedCount = 0,
    latestMembers = []
  } = (stats ? {
    totalMembers: stats.totalMembers,
    totalGenerations: stats.generations?.totalGenerations,
    verifiedCount: stats.verifiedRecords || 0,
    latestMembers: stats.latestMembers?.slice(0, 3) || []
  } : {}) as any;

  const handleExploreTree = () => {
    navigate('/explore');
  };

  const handleAddMember = () => {
    navigate('/explore');
  };

  return (
    <PermissionGate featureCode={FEATURES.USER_FAMILY_TREE} action="read">
      <Card className="h-[480px] flex flex-col rounded-3xl border-2 overflow-hidden bg-gradient-to-br from-white via-primary/[0.02] to-accent/[0.03]">
        {/* Header with gradient */}
        <CardHeader className="pb-3 flex-shrink-0 border-b bg-gradient-to-r from-primary/5 to-accent/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                <Users className="h-5 w-5 text-white" />
              </div>
              <div className="leading-none">
                <CardTitle className="text-lg font-bold leading-none mb-0">Your Spiritual Lineage</CardTitle>
                <p className="text-xs text-muted-foreground leading-none">Family heritage tracker</p>
              </div>
            </div>
            {/* <Badge variant="secondary" className="bg-primary/10 text-primary font-semibold px-3 py-1">
              {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : `${totalMembers} Members`}
            </Badge> */}
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-4 overflow-hidden">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="p-2 rounded-xl bg-white border border-border/50 text-center">
              <div className="w-7 h-7 mx-auto mb-1.5 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                <Users className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="text-lg font-bold text-foreground">
                {loading ? <Loader2 className="h-4 w-4 mx-auto animate-spin" /> : totalMembers}
              </div>
              <div className="text-xs text-muted-foreground">Members</div>
            </div>
            <div className="p-2 rounded-xl bg-white border border-border/50 text-center">
              <div className="w-7 h-7 mx-auto mb-1.5 rounded-lg bg-gradient-to-br from-secondary/10 to-accent/10 flex items-center justify-center">
                <TrendingUp className="h-3.5 w-3.5 text-secondary" />
              </div>
              <div className="text-lg font-bold text-foreground">
                {loading ? <Loader2 className="h-4 w-4 mx-auto animate-spin" /> : totalGenerations}
              </div>
              <div className="text-xs text-muted-foreground">Generations</div>
            </div>
            {/* <div className="p-2 rounded-xl bg-white border border-border/50 text-center">
              <div className="w-7 h-7 mx-auto mb-1.5 rounded-lg bg-gradient-to-br from-accent/10 to-accent/20 flex items-center justify-center">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
              </div>
              <div className="text-lg font-bold text-foreground">
                {loading ? <Loader2 className="h-4 w-4 mx-auto animate-spin" /> : verifiedCount}
              </div>
              <div className="text-xs text-muted-foreground">Verified</div>
            </div> */}
          </div>

          {/* Latest Additions List */}
          <div className="flex-1 flex flex-col gap-2 overflow-y-auto min-h-0">
            <div className="flex items-center gap-2 px-1 mb-1">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">Latest Additions</span>
            </div>

            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
              </div>
            ) : latestMembers.length > 0 ? (
              <div className="space-y-2">
                {latestMembers.map((member: any) => (
                  <div key={member.id} className="p-3 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10 flex items-center justify-between hover:border-primary/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white border border-primary/20 flex items-center justify-center shadow-sm">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div className="leading-tight">
                        <p className="text-sm font-semibold text-foreground">{member.name}</p>
                        <p className="text-[10px] text-muted-foreground capitalize">{member.gender}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] h-5 text-grey">New</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4 rounded-xl bg-muted/5 border border-dashed">
                <Users className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No recent additions</p>
              </div>
            )}
          </div>

          {/* Bottom Buttons */}
          <div className="pt-3 border-t flex-shrink-0 flex gap-2">
            <Button
              variant="default"
              size="sm"
              className="flex-1 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white shadow-md text-xs sm:text-sm"
              onClick={handleExploreTree}
            >
              <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="truncate">Explore Tree</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2" />
            </Button>
            {/* <PermissionGate featureCode={FEATURES.USER_FAMILY_TREE} action="create">
            <Button
              variant="primary"
              size="sm"
              className="px-2 sm:px-3 border-2 hover:bg-primary/5 flex-shrink-0"
              onClick={handleAddMember}
            >
              <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </PermissionGate> */}
          </div>
        </CardContent>
      </Card>
    </PermissionGate>
  );
};

export default FamilyTreeWidget;
