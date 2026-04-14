import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bell, X } from "lucide-react";

const AIRitualSuggestion = () => {
  return (
    <Card className="w-full bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 mb-8">
      <CardContent className="flex items-center justify-between p-6">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0">
            <Bell className="h-6 w-6 text-amber-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">
              Is your father's Punyatithi approaching?
            </h3>
            <p className="text-sm text-gray-600">
              Book early to secure your preferred date and Pandit.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button className="bg-amber-600 hover:bg-amber-700 text-white">
            Book Now
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AIRitualSuggestion;