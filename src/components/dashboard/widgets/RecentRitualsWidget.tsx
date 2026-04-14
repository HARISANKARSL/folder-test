import { Clock, Activity, ArrowRight, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getRecentRitualsData, getReligionFromStorage } from "@/utils/religionData";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";

const RecentRitualsWidget = () => {
  const navigate = useNavigate();
  const religion = getReligionFromStorage();
  const ritualsData = getRecentRitualsData(religion);
  const { rituals = [] } = ritualsData || {};
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const duplicatedRituals = rituals.length > 0 ? [...rituals, ...rituals, ...rituals] : [];

  useEffect(() => {
    if (rituals.length === 0) return;

    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let lastTimestamp = 0;
    const scrollInterval = 50; 
    const scrollAmount = 0.8; 
    let animationFrameId: number;

    const smoothScroll = (timestamp: number) => {
      if (!scrollContainer) return;

      if (timestamp - lastTimestamp >= scrollInterval) {
        lastTimestamp = timestamp;

        if (!isPaused) {
          const { scrollTop, scrollHeight, clientHeight } = scrollContainer;

          if (scrollHeight > clientHeight) {
            const thirdHeight = scrollHeight / 3;

            scrollContainer.scrollTop += scrollAmount;

            if (scrollTop >= thirdHeight) {
              scrollContainer.scrollTop = 1;
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(smoothScroll);
    };

    const startDelay = setTimeout(() => {
      animationFrameId = requestAnimationFrame(smoothScroll);
    }, 500);

    return () => {
      clearTimeout(startDelay);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [rituals.length, isPaused]);

  const handleViewAllRituals = () => {
    navigate('/my-rituals');
  };

  const handleRitualClick = (ritualId: string) => {
    navigate('/my-rituals');
  };

  return (
    <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="read">
    <Card className="h-[480px] flex flex-col rounded-3xl border-2 overflow-hidden bg-gradient-to-br from-white via-primary/[0.02] to-accent/[0.03]">
      <CardHeader className="pb-3 flex-shrink-0 border-b bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div className="leading-none">
              <CardTitle className="text-lg font-bold leading-none mb-0">Recent Rituals</CardTitle>
              <p className="text-xs text-muted-foreground leading-none">{rituals.length} completed rituals</p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-green-100 text-green-700 font-semibold px-3 py-1 flex items-center gap-1">
            <Activity className="h-3 w-3" />
            Live
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-4 overflow-hidden">
        {rituals.length > 0 ? (
          <>
            <div
              ref={scrollContainerRef}
              className="flex-1 flex flex-col gap-2 min-h-0 overflow-y-auto"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch'
              }}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <style>{`
                .flex-1::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
              {duplicatedRituals.map((ritual, index) => (
                <div
                  key={index}
                  className="group flex items-center gap-3 p-2.5 rounded-xl bg-white border border-border/50 hover:border-primary/30 hover:shadow-md transition-all duration-200 cursor-pointer flex-shrink-0"
                  onClick={() => handleRitualClick(ritual.id || `ritual-${index}`)}
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0 border-2 border-primary/30">
                    <Clock className="h-4 w-4 text-primary" />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <p className="text-sm font-semibold truncate text-foreground transition-colors">
                      {ritual.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {ritual.date}
                    </p>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center hover:bg-primary/20">
                      <ArrowRight className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 mt-2 border-t flex-shrink-0">
              <Button
                variant="default"
                size="sm"
                className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white shadow-md text-xs sm:text-sm flex items-center justify-center"
                onClick={handleViewAllRituals}
              >
                <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="truncate">View All Rituals</span>
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2 flex-shrink-0" />
              </Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-4">
              <Calendar className="h-8 w-8 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground mb-1">No rituals yet</p>
            <p className="text-xs text-muted-foreground">Your completed rituals will appear here</p>
          </div>
        )}
      </CardContent>
    </Card>
    </PermissionGate>
  );
};

export default RecentRitualsWidget;
