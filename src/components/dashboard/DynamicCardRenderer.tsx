import React from 'react';
import { 
  StatsCard, 
  ListCard, 
  GalleryCard, 
  InfoCard, 
  StatusCard, 
  TimelineCard,
  DashboardCardData 
} from './CardTemplates';

interface DynamicCardRendererProps {
  card: DashboardCardData;
  className?: string;
}

const DynamicCardRenderer: React.FC<DynamicCardRendererProps> = ({ card, className = '' }) => {
  // Remove className from card props to avoid conflicts
  const { className: _, ...cardProps } = card as any;

  switch (card.type) {
    case 'stats':
      return <StatsCard {...(cardProps as any)} className={`${className} animate-fade-in`} />;
    case 'list':
      return <ListCard {...(cardProps as any)} className={`${className} animate-fade-in`} />;
    case 'gallery':
      return <GalleryCard {...(cardProps as any)} className={`${className} animate-fade-in`} />;
    case 'info':
      return <InfoCard {...(cardProps as any)} className={`${className} animate-fade-in`} />;
    case 'status':
      return <StatusCard {...(cardProps as any)} className={`${className} animate-fade-in`} />;
    case 'timeline':
      return <TimelineCard {...(cardProps as any)} className={`${className} animate-fade-in`} />;
    default:
      console.warn(`Unknown card type: ${(card as any).type}`);
      return (
        <div className={`p-4 bg-muted rounded-lg ${className}`}>
          <p className="text-sm text-muted-foreground">
            Unsupported card type: {(card as any).type}
          </p>
        </div>
      );
  }
};

export default React.memo(DynamicCardRenderer);