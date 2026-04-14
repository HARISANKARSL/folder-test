import { MapPin, User, Calendar, ArrowRight, Star, Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getUpcomingRitualData, getReligionFromStorage } from "@/utils/religionData";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";
import RitualBookingModal from "@/components/ritual/RitualBookingModal";

const UpcomingRitualWidget = () => {
  const navigate = useNavigate();
  const religion = getReligionFromStorage();
  const ritualData = getUpcomingRitualData(religion);
  const [isBookRitualModalOpen, setIsBookRitualModalOpen] = useState(false);
  const {
    title = "No upcoming events",
    daysUntil = 0,
    location = "TBD",
    locationDistance = "0 km",
    leader = "TBD",
    leaderTitle = "Event Organizer",
    date = "TBD",
    time = "TBD"
  } = ritualData || {};

  const handleViewDetails = () => {
    navigate('/my-rituals');
  };

  const handleBookRitual = () => {
    setIsBookRitualModalOpen(true);
  };

  return (
    <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="read">
    <Card className="h-[480px] flex flex-col rounded-3xl border-2 overflow-hidden bg-gradient-to-br from-white via-primary/[0.02] to-accent/[0.03]">
      {/* Header with gradient */}
      <CardHeader className="pb-3 flex-shrink-0 border-b bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center shadow-lg">
              <Star className="h-5 w-5 text-white" />
            </div>
            <div className="leading-none">
              <CardTitle className="text-lg font-bold leading-none mb-0">Upcoming Ritual</CardTitle>
              <p className="text-xs text-muted-foreground leading-none">{date}</p>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-4 overflow-hidden">
        {ritualData ? (
          <>
            {/* Ritual Details */}
            <div className="flex-1 space-y-3">
              {/* Ritual Title and Description */}
              <div className="text-center p-3 bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl border border-primary/20">
                <h3 className="text-lg font-bold text-foreground mb-1">{title}</h3>
                <p className="text-xs text-muted-foreground">Traditional ancestral ceremony</p>
              </div>

              {/* Time with Badge */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-border/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                    <Calendar className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-base font-semibold text-foreground">{time}</span>
                </div>
                <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 font-semibold px-2.5 py-0.5 text-xs">
                  UPCOMING
                </Badge>
              </div>

              {/* Location */}
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-border/50">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-secondary/20 to-accent/20 flex items-center justify-center">
                  <MapPin className="h-4 w-4 text-secondary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{location}</p>
                  <p className="text-xs text-muted-foreground">{locationDistance}</p>
                </div>
              </div>

              {/* Pandit */}
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-border/50">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{leader}</p>
                  <p className="text-xs text-muted-foreground">{leaderTitle}</p>
                </div>
              </div>
            </div>

            {/* Bottom Buttons */}
            <div className="pt-3 mt-2 border-t flex-shrink-0 flex gap-2">
              <Button
                variant="default"
                size="sm"
                className="flex-1 bg-gradient-to-r from-secondary to-accent hover:from-secondary/90 hover:to-accent/90 text-white shadow-md text-xs sm:text-sm flex items-center justify-center"
                onClick={handleViewDetails}
              >
                <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="truncate">View Details</span>
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2 flex-shrink-0" />
              </Button>
              <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="create">
                <Button
                  variant="primary"
                  size="sm"
                  className="px-2 sm:px-3 border-2 hover:bg-primary/5 flex-shrink-0"
                  onClick={handleBookRitual}
                  title="Book Next Ritual"
                >
                  <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
              </PermissionGate>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-secondary/10 to-accent/10 flex items-center justify-center mb-4">
              <Star className="h-8 w-8 text-secondary" />
            </div>
            <p className="text-sm font-medium text-foreground mb-1">No upcoming rituals</p>
            <p className="text-xs text-muted-foreground mb-4">Book a ritual to get started</p>
            <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="create">
              <Button
                variant="default"
                size="sm"
                className="bg-gradient-to-r from-secondary to-accent hover:from-secondary/90 hover:to-accent/90 text-white shadow-md"
                onClick={handleBookRitual}
              >
                <Plus className="h-4 w-4 mr-2" />
                Book Ritual
              </Button>
            </PermissionGate>
          </div>
        )}
      </CardContent>
    </Card>

    {/* Ritual Booking Modal */}
    <RitualBookingModal
      isOpen={isBookRitualModalOpen}
      onClose={() => setIsBookRitualModalOpen(false)}
    />
    </PermissionGate>
  );
};

export default UpcomingRitualWidget;
