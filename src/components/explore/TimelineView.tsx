import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Baby,
  Heart,
  Flower,
  Camera,
  FileText,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

interface TimelineEvent {
  id: string;
  type: "birth" | "death" | "ritual" | "marriage" | "photo";
  title: string;
  date: string;
  person: string;
  description?: string;
  icon: React.ComponentType<any>;
  color: string;
}

interface TimelineViewProps {
  isVisible: boolean;
  onClose: () => void;
}

const TimelineView = ({ isVisible, onClose }: TimelineViewProps) => {
  const [currentYear, setCurrentYear] = useState(2024);

  const events: TimelineEvent[] = [
    {
      id: "1",
      type: "birth",
      title: "Birth of Ramesh Kumar",
      date: "1970",
      person: "Ramesh Kumar",
      description: "Born in Delhi",
      icon: Baby,
      color: "bg-blue-500",
    },
    {
      id: "2",
      type: "marriage",
      title: "Marriage Ceremony",
      date: "1995",
      person: "Ramesh Kumar",
      description: "Married to Priya Sharma",
      icon: Heart,
      color: "bg-pink-500",
    },
    {
      id: "3",
      type: "ritual",
      title: "Tripindi Ritual",
      date: "2020",
      person: "Har Prasad",
      description: "Performed in Varanasi",
      icon: Flower,
      color: "bg-orange-500",
    },
    {
      id: "4",
      type: "photo",
      title: "Family Reunion Photo",
      date: "2022",
      person: "Family",
      description: "All generations together",
      icon: Camera,
      color: "bg-green-500",
    },
    {
      id: "5",
      type: "ritual",
      title: "Shraddh Ceremony",
      date: "2024",
      person: "Badri Prasad",
      description: "Annual remembrance",
      icon: Flower,
      color: "bg-orange-500",
    },
  ];

  const filteredEvents = events.filter((event) =>
    parseInt(event.date) >= currentYear - 2 && parseInt(event.date) <= currentYear + 2
  );

  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 bg-background z-10 animate-fade-in">
      <div className="p-6 h-full flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onClose}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Tree
            </Button>
            <h3 className="text-lg font-semibold">Family Timeline</h3>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentYear(currentYear - 5)}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <span className="px-3 py-1 bg-secondary rounded text-sm font-medium">
              {currentYear - 2} - {currentYear + 2}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentYear(currentYear + 5)}
            >
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto">
          <div className="relative min-w-[800px] h-full">
            {/* Timeline line */}
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-border transform -translate-y-1/2"></div>
            
            {/* Year markers */}
            <div className="absolute top-1/2 left-0 right-0 flex justify-between items-center transform -translate-y-1/2">
              {Array.from({ length: 5 }, (_, i) => currentYear - 2 + i).map((year) => (
                <div key={year} className="text-center">
                  <div className="w-2 h-2 bg-border rounded-full mb-2"></div>
                  <span className="text-xs text-muted-foreground">{year}</span>
                </div>
              ))}
            </div>

            {/* Events */}
            <div className="relative h-full pt-20 pb-20">
              {filteredEvents.map((event, index) => {
                const IconComponent = event.icon;
                const isAbove = index % 2 === 0;
                const year = parseInt(event.date);
                const position = ((year - (currentYear - 2)) / 4) * 100;

                return (
                  <div
                    key={event.id}
                    className={`absolute ${
                      isAbove ? "top-0" : "bottom-0"
                    } transform -translate-x-1/2 animate-fade-in`}
                    style={{
                      left: `${Math.max(10, Math.min(90, position))}%`,
                      animationDelay: `${index * 0.1}s`,
                    }}
                  >
                    <Card className="w-64 p-4 shadow-medium hover:shadow-strong transition-all">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 ${event.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                          <IconComponent className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm line-clamp-2">{event.title}</h4>
                          <p className="text-xs text-muted-foreground">{event.person}</p>
                          {event.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {event.description}
                            </p>
                          )}
                          <Badge variant="secondary" className="text-xs mt-2">
                            {event.date}
                          </Badge>
                        </div>
                      </div>
                    </Card>
                    
                    {/* Connector line */}
                    <div className={`w-0.5 bg-border ${isAbove ? "h-8 mt-4" : "h-8 mb-4"} mx-auto`}></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="text-center pt-4 border-t">
          <p className="text-sm text-muted-foreground">
            Scroll timeline or use arrows to navigate through family history
          </p>
        </div>
      </div>
    </div>
  );
};

export default TimelineView;