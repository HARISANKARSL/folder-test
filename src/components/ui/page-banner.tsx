import React from 'react';
import { useReligion } from '@/contexts/ReligionContext';

interface BannerStat {
  value: string | number;
  label: string;
}

interface PageBannerProps {
  heading: string;
  caption: string;
  stats?: BannerStat[];
}

export const PageBanner: React.FC<PageBannerProps> = ({
  heading,
  caption,
  stats = []
}) => {
  const { adaptation } = useReligion();

  // Create gradient with smooth color transitions
  const gradientStyle = {
    background: `linear-gradient(135deg,
      ${adaptation.theme.primary}f0 0%,
      ${adaptation.theme.primary} 15%,
      ${adaptation.theme.secondary} 40%,
      ${adaptation.theme.secondary}f5 60%,
      ${adaptation.theme.primary} 85%,
      ${adaptation.theme.primary}f0 100%
    )`
  };

  return (
    <div className="px-4 md:px-6 pt-4 md:pt-6 pb-1">
      <div
        className="rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 shadow-md"
        style={gradientStyle}
      >
        <div className="flex flex-col md:flex-row items-start md:items-start justify-between gap-4 md:gap-0">
          <div className="flex-1">
            <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-white mb-2">{heading}</h1>
            <p className="text-white/90 text-xs md:text-sm">{caption}</p>
          </div>

          {stats && stats.length > 0 && (
            <div className="flex gap-6 md:gap-8 lg:gap-12 text-white">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
                  <div className="text-[10px] md:text-xs uppercase tracking-wide opacity-90">{stat.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageBanner;
