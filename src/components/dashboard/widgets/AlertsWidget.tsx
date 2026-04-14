import { Bell, Clock, Users, Heart, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAlertsData, getReligionFromStorage } from "@/utils/religionData";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";

const AlertsWidget = () => {
  const religion = getReligionFromStorage();
  const alertsData = getAlertsData(religion);
  const {
    alerts = [],
    notificationCount = 0
  } = alertsData || {};

  // Map icon strings to actual icon components
  const iconMap = {
    clock: Clock,
    users: Users,
    heart: Heart
  };

  const alertsWithIcons = alerts.map(alert => ({
    ...alert,
    icon: iconMap[alert.icon as keyof typeof iconMap] || Clock
  }));

  return (
    <PermissionGate featureCode={FEATURES.DASHBOARD_VIEW} action="read">
    <Card className="opacity-60 relative rounded-3xl border-2">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* <div className="w-10 h-10 spiritual-gradient rounded-lg flex items-center justify-center">
              <Bell className="h-5 w-5 text-primary-foreground" />
            </div> */}
            <CardTitle className="text-primary">Alerts & Notifications</CardTitle>
          </div>
          <Badge variant="secondary" className="bg-orange-100 text-orange-700 hover:bg-orange-100">
            Coming Soon
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pointer-events-none">
        {alertsWithIcons.map((alert, index) => (
          <div key={index} className={`group p-4 rounded-lg border transition-all duration-200 hover:bg-primary/5 ${
            alert.type === 'urgent' ? 'border-destructive/30 bg-destructive/5' :
            alert.type === 'positive' ? 'border-primary/30 bg-primary/5' :
            'border-border/50'
          }`}>
            <div className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                alert.type === 'urgent' ? 'bg-destructive/20' :
                alert.type === 'positive' ? 'bg-primary/20' :
                'bg-secondary'
              }`}>
                <alert.icon className={`h-4 w-4 ${
                  alert.type === 'urgent' ? 'text-destructive' :
                  alert.type === 'positive' ? 'text-primary' :
                  'text-sidebar-primary-foreground'
                }`} />
              </div>

              <div className="flex-1">
                <h4 className="font-medium text-foreground group-hover:text-primary transition-colors mb-1">
                  {alert.title}
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  {alert.message}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{alert.time}</span>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" className="h-6 text-xs px-2">
                      View
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 text-xs px-2">
                      Dismiss
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="flex justify-between items-center pt-2 border-t border-border/50">
          <span className="text-sm text-muted-foreground">{notificationCount} new notifications</span>
          <Button variant="outline" size="sm">
            Mark All Read
          </Button>
        </div>
      </CardContent>
    </Card>
    </PermissionGate>
  );
};

export default AlertsWidget;