import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Flame, Sparkles } from "lucide-react";

interface Temple {
  id: number;
  name: string;
  city: string;
  state: string;
  deity: string;
  category: string;
  bestTime: string;
  rituals: string[];
  distance: string;
  coordinates: [number, number];
  icon: string;
  gotra_association: string[];
  kuldevta_linked: boolean;
  timings: string;
  contact: string;
  description: string;
  photo: string;
  religion: string;
}

interface TempleCardProps {
  temple: Temple;
  onClick: (temple: Temple) => void;
  className?: string;
}

export const TempleCard: React.FC<TempleCardProps> = ({ temple, onClick, className = "" }) => {
  return (
    <Card
      className={`overflow-hidden hover:shadow-lg transition-all cursor-pointer group ${className}`}
      onClick={() => onClick(temple)}
    >
      {/* Temple Image */}
      <div className="relative h-48 overflow-hidden rounded-t-lg">
        <img
          src={temple.photo}
          alt={temple.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        {/* Icon Badge */}
        <div className={`absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
          temple.kuldevta_linked ? 'bg-accent' :
          temple.category === 'Shiva Temples' ? 'bg-purple-600' :
          temple.category === 'Shraddh Rituals' ? 'bg-orange-500' :
          'bg-blue-500'
        }`}>
          {temple.kuldevta_linked ? (
            <Flame className="w-5 h-5 text-white" />
          ) : temple.category === 'Shiva Temples' ? (
            <Sparkles className="w-5 h-5 text-white" />
          ) : (
            <Flame className="w-5 h-5 text-white" />
          )}
        </div>
        {/* Category Badge */}
        <Badge className={`absolute top-3 right-3 ${
          temple.kuldevta_linked ? 'bg-accent' :
          temple.category === 'Shiva Temples' ? 'bg-purple-600' :
          temple.category === 'Shraddh Rituals' ? 'bg-orange-500' :
          'bg-accent'
        }`}>
          {temple.kuldevta_linked ? 'Kuldevta' : temple.category.split(' ')[0]}
        </Badge>
      </div>

      {/* Temple Info */}
      <div className="p-4">
        <h3 className="font-semibold text-base mb-3">{temple.name}</h3>
        <div className="space-y-2 text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{temple.distance}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{temple.bestTime}</span>
          </div>
        </div>
        <Badge
          variant="secondary"
          className={`${
            temple.kuldevta_linked ? 'bg-accent/10 text-accent border-accent/20' :
            temple.category === 'Shiva Temples' ? 'bg-purple-100 text-purple-700 border-purple-200' :
            temple.category === 'Shraddh Rituals' ? 'bg-orange-100 text-orange-700 border-orange-200' :
            'bg-blue-100 text-blue-700 border-blue-200'
          } border`}
        >
          {temple.kuldevta_linked ? 'Kuldevta' : temple.category.split(' ')[0]}
        </Badge>
      </div>
    </Card>
  );
};
