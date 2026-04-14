import React from "react";
import { Badge } from "@/components/ui/badge";

interface Stat {
  label: string;
  value: string;
}

interface DashboardStatsProps {
  stats?: Stat[];
}

const defaultStats: Stat[] = [
  { label: "Members", value: "24" },
  { label: "Generations", value: "5" },
  { label: "Rituals", value: "12" },
  { label: "Memories", value: "47" },
];

const DashboardStats: React.FC<DashboardStatsProps> = React.memo(({ stats = defaultStats }) => {
  return (
    <div className="flex flex-wrap gap-2 mb-3">
      {stats.map((stat, index) => (
        <Badge key={`${stat.label}-${stat.value}`} variant="secondary" className="text-xs px-2 py-1">
          {stat.value} {stat.label}
        </Badge>
      ))}
    </div>
  );
});

DashboardStats.displayName = 'DashboardStats';

export default DashboardStats;