import { Sun, Book, Heart, DollarSign, Moon, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getFaithTrackerData, getReligionFromStorage } from "@/utils/religionData";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";

const FaithTrackerWidget = () => {
  const religion = getReligionFromStorage();
  const faithData = getFaithTrackerData(religion);
  const {
    practices = [],
    title = "Faith Tracker"
  } = faithData || {};

  // Map icon strings to actual icon components
  const iconMap = {
    sun: Sun,
    book: Book,
    heart: Heart,
    "dollar-sign": DollarSign,
    moon: Moon
  };

  const practicesWithIcons = practices.map(practice => ({
    ...practice,
    icon: iconMap[practice.icon as keyof typeof iconMap] || Heart
  }));

  const completedCount = practicesWithIcons.filter(p => p.completed).length;
  const progressPercentage = (completedCount / practicesWithIcons.length) * 100;

  return (
    <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="read">
    <Card className="opacity-60 relative rounded-3xl border-2">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* <div className="w-10 h-10 spiritual-gradient rounded-lg flex items-center justify-center">
              <Heart className="h-5 w-5 text-primary-foreground" />
            </div> */}
            <CardTitle className="text-primary">{title}</CardTitle>
          </div>
          <Badge variant="secondary" className="bg-orange-100 text-orange-700 hover:bg-orange-100">
            Coming Soon
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pointer-events-none">
        {/* Progress Circle */}
        <div className="text-center p-4 hero-gradient rounded-lg">
          <div className="w-16 h-16 mx-auto mb-2 relative">
            <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                className="text-primary/20"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                strokeDasharray={`${progressPercentage * 1.76} 176`}
                className="text-primary"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">{completedCount}/5</span>
            </div>
          </div>
          <p className="text-sm text-text-secondary">Daily Spiritual Progress</p>
        </div>

        <div className="space-y-2">
          {practicesWithIcons.map((practice, index) => (
            <div key={index} className="flex items-center gap-3 p-2 rounded-lg hover:bg-primary/5 transition-colors">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                practice.completed ? 'bg-primary text-primary-foreground' : 'bg-secondary text-sidebar-primary-foreground'
              }`}>
                {practice.completed ? '✓' : <practice.icon className="h-3 w-3" />}
              </div>
              <span className={`text-sm ${practice.completed ? 'text-text-primary' : 'text-text-muted'}`}>
                {practice.name}
              </span>
              {practice.completed && (
                <div className="ml-auto w-2 h-2 bg-primary rounded-full tasbih-pulse"></div>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-2 border-t border-border/50">
          <Button variant="default" size="sm" className="flex-1">
            Update Now
          </Button>
          <Button variant="outline" size="sm">
            <TrendingUp className="h-3 w-3 mr-1" />
            Progress
          </Button>
        </div>
      </CardContent>
    </Card>
    </PermissionGate>
  );
};

export default FaithTrackerWidget;