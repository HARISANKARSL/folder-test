import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LucideIcon } from 'lucide-react';

// Base Card Interface
export interface BaseCardData {
  id: string;
  type: 'stats' | 'list' | 'gallery' | 'timeline' | 'status' | 'info';
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<any>;
}

// Stats Card
export interface StatsCardData extends BaseCardData {
  type: 'stats';
  mainStat: { value: string | number; label: string; };
  secondaryStat?: { value: string | number; label: string; };
  footer?: { text: string; action?: string; };
  buttons?: Array<{ text: string; variant: 'primary' | 'secondary'; onClick?: () => void; }>;
}

export const StatsCard: React.FC<StatsCardData> = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  mainStat, 
  secondaryStat, 
  footer, 
  buttons 
}) => (
  <Card className="hover:shadow-lg transition-all duration-300 hover-primary">
    <CardHeader className="pb-2">
      <div className="flex items-center space-x-2">
        {Icon && <Icon className="w-5 h-5 text-primary" />}
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="text-center">
        <div className="text-3xl font-bold text-foreground" aria-label={`${mainStat.label}: ${mainStat.value}`}>
          {mainStat.value}
        </div>
        <p className="text-sm text-muted-foreground">{mainStat.label}</p>
      </div>
      {secondaryStat && (
        <div className="text-center">
          <div className="text-lg font-semibold text-primary">{secondaryStat.value}</div>
          <p className="text-xs text-muted-foreground">{secondaryStat.label}</p>
        </div>
      )}
      {footer && (
        <div className="text-center">
          <p className="text-sm text-muted-foreground">{footer.text}</p>
        </div>
      )}
    </CardContent>
    {buttons && buttons.length > 0 && (
      <CardFooter className="flex gap-2">
        {buttons.map((button, idx) => (
          <Button 
            key={idx} 
            variant={button.variant === 'primary' ? 'default' : 'outline'} 
            size="sm" 
            className="flex-1"
            onClick={button.onClick}
          >
            {button.text}
          </Button>
        ))}
      </CardFooter>
    )}
  </Card>
);

// List Card
export interface ListCardData extends BaseCardData {
  type: 'list';
  count?: string;
  items: Array<{
    title: string;
    subtitle?: string;
    date?: string;
    action?: string;
    badge?: { text: string; variant: 'default' | 'secondary' | 'outline'; };
    onClick?: () => void;
  }>;
  viewAllAction?: string;
  onViewAll?: () => void;
}

export const ListCard: React.FC<ListCardData> = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  count, 
  items, 
  viewAllAction,
  onViewAll 
}) => (
  <Card className="hover:shadow-lg transition-all duration-300">
    <CardHeader className="pb-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {Icon && <Icon className="w-5 h-5 text-primary" />}
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {count && <Badge variant="secondary">{count}</Badge>}
      </div>
    </CardHeader>
    <CardContent className="space-y-2">
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">No items to display</p>
      ) : (
        items.map((item, idx) => (
          <div 
            key={idx} 
            className="flex items-center justify-between p-2 rounded-lg hover:bg-white hover:border hover:border-border/20 cursor-pointer transition-colors"
            onClick={item.onClick}
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
              {item.subtitle && <p className="text-xs text-muted-foreground">{item.subtitle}</p>}
              {item.date && <p className="text-xs text-muted-foreground">{item.date}</p>}
            </div>
            {item.badge && (
              <Badge variant={item.badge.variant} className="ml-2">
                {item.badge.text}
              </Badge>
            )}
          </div>
        ))
      )}
    </CardContent>
    {viewAllAction && (
      <CardFooter>
        <Button variant="outline" size="sm" className="w-full" onClick={onViewAll}>
          {viewAllAction}
        </Button>
      </CardFooter>
    )}
  </Card>
);

// Gallery Card
export interface GalleryCardData extends BaseCardData {
  type: 'gallery';
  count?: string;
  items: Array<{
    title: string;
    image?: string;
    type: 'photo' | 'video' | 'document';
    onClick?: () => void;
  }>;
  actions?: Array<{
    text: string;
    icon?: React.ComponentType<any>;
    variant: 'primary' | 'secondary';
    onClick?: () => void;
  }>;
}

export const GalleryCard: React.FC<GalleryCardData> = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  count, 
  items, 
  actions 
}) => (
  <Card className="hover:shadow-lg transition-all duration-300">
    <CardHeader className="pb-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {Icon && <Icon className="w-5 h-5 text-primary" />}
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {count && <Badge variant="secondary">{count}</Badge>}
      </div>
    </CardHeader>
    <CardContent>
      <div className="grid grid-cols-3 gap-2">
        {items.slice(0, 3).map((item, idx) => (
          <div 
            key={idx} 
            className="aspect-square bg-muted rounded-lg relative group overflow-hidden cursor-pointer"
            onClick={item.onClick}
          >
            {item.image ? (
              <img 
                src={item.image} 
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-secondary">
                <span className="text-xs text-muted-foreground text-center p-1">{item.type}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
          </div>
        ))}
      </div>
    </CardContent>
    {actions && actions.length > 0 && (
      <CardFooter className="flex gap-2">
        {actions.map((action, idx) => (
          <Button 
            key={idx} 
            variant={action.variant === 'primary' ? 'default' : 'outline'} 
            size="sm" 
            className="flex-1"
            onClick={action.onClick}
          >
            {action.icon && <action.icon className="w-4 h-4 mr-1" />}
            {action.text}
          </Button>
        ))}
      </CardFooter>
    )}
  </Card>
);

// Info Card
export interface InfoCardData extends BaseCardData {
  type: 'info';
  mainInfo?: { label: string; value: string; highlight?: boolean; };
  details?: Array<{ label: string; value: string; }>;
  sections?: Array<{ title: string; value: string; action?: string; onClick?: () => void; }>;
  buttons?: Array<{ text: string; variant: 'primary' | 'secondary'; onClick?: () => void; }>;
}

export const InfoCard: React.FC<InfoCardData> = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  mainInfo, 
  details, 
  sections, 
  buttons 
}) => (
  <Card className="hover:shadow-lg transition-all duration-300">
    <CardHeader className="pb-2">
      <div className="flex items-center space-x-2">
        {Icon && <Icon className="w-5 h-5 text-primary" />}
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
    </CardHeader>
    <CardContent className="space-y-3">
      {mainInfo && (
        <div className="text-center p-3 bg-white rounded-lg border border-border/20">
          <p className="text-sm text-muted-foreground">{mainInfo.label}</p>
          <p className={`font-semibold ${mainInfo.highlight ? 'text-primary' : 'text-foreground'}`}>
            {mainInfo.value}
          </p>
        </div>
      )}
      {details && details.length > 0 && (
        <div className="space-y-2">
          {details.map((detail, idx) => (
            <div key={idx} className="flex justify-between">
              <span className="text-sm text-muted-foreground">{detail.label}:</span>
              <span className="text-sm font-medium">{detail.value}</span>
            </div>
          ))}
        </div>
      )}
      {sections && sections.length > 0 && (
        <div className="space-y-2">
          {sections.map((section, idx) => (
            <div key={idx} className="p-2 bg-card rounded-lg border">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium">{section.title}</p>
                  <p className="text-xs text-muted-foreground">{section.value}</p>
                </div>
                {section.action && (
                  <Button variant="ghost" size="sm" onClick={section.onClick}>
                    {section.action}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </CardContent>
    {buttons && buttons.length > 0 && (
      <CardFooter className="flex gap-2">
        {buttons.map((button, idx) => (
          <Button 
            key={idx} 
            variant={button.variant === 'primary' ? 'default' : 'outline'} 
            size="sm" 
            className="flex-1"
            onClick={button.onClick}
          >
            {button.text}
          </Button>
        ))}
      </CardFooter>
    )}
  </Card>
);

// Status Card
export interface StatusCardData extends BaseCardData {
  type: 'status';
  status: {
    text: string; 
    date?: string; 
    time?: string;
    location?: string; 
    contact?: string;
  };
  badge?: { text: string; color: 'green' | 'orange' | 'blue' | 'red'; };
  actions?: Array<{ text: string; variant: 'primary' | 'secondary' | 'outline'; onClick?: () => void; }>;
}

export const StatusCard: React.FC<StatusCardData> = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  status, 
  badge, 
  actions 
}) => (
  <Card className="hover:shadow-lg transition-all duration-300">
    <CardHeader className="pb-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {Icon && <Icon className="w-5 h-5 text-primary" />}
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {badge && (
          <Badge 
            variant={badge.color === 'green' ? 'default' : 'secondary'}
            className={`${
              badge.color === 'red' ? 'bg-destructive text-destructive-foreground' :
              badge.color === 'orange' ? 'bg-warning text-warning-foreground' :
              badge.color === 'blue' ? 'bg-primary text-primary-foreground' :
              'bg-success text-success-foreground'
            }`}
          >
            {badge.text}
          </Badge>
        )}
      </div>
    </CardHeader>
    <CardContent className="space-y-3">
      <div className="p-3 bg-white rounded-lg border border-border/20">
        <p className="font-medium text-foreground">{status.text}</p>
        {status.date && <p className="text-sm text-muted-foreground mt-1">Date: {status.date}</p>}
        {status.time && <p className="text-sm text-muted-foreground">Time: {status.time}</p>}
        {status.location && <p className="text-sm text-muted-foreground">Location: {status.location}</p>}
        {status.contact && <p className="text-sm text-muted-foreground">Contact: {status.contact}</p>}
      </div>
    </CardContent>
    {actions && actions.length > 0 && (
      <CardFooter className="flex gap-2">
        {actions.map((action, idx) => (
          <Button 
            key={idx} 
            variant={
              action.variant === 'primary' ? 'default' : 
              action.variant === 'outline' ? 'outline' : 
              'secondary'
            } 
            size="sm" 
            className="flex-1"
            onClick={action.onClick}
          >
            {action.text}
          </Button>
        ))}
      </CardFooter>
    )}
  </Card>
);

// Timeline Card
export interface TimelineCardData extends BaseCardData {
  type: 'timeline';
  items: Array<{
    title: string; 
    date: string;
    description?: string; 
    icon?: React.ComponentType<any>;
    onClick?: () => void;
  }>;
}

export const TimelineCard: React.FC<TimelineCardData> = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  items 
}) => (
  <Card className="hover:shadow-lg transition-all duration-300">
    <CardHeader className="pb-2">
      <div className="flex items-center space-x-2">
        {Icon && <Icon className="w-5 h-5 text-primary" />}
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No timeline events</p>
        ) : (
          items.map((item, idx) => (
            <div 
              key={idx} 
              className="flex space-x-3 cursor-pointer hover:bg-secondary/30 p-2 rounded-lg transition-colors"
              onClick={item.onClick}
            >
              <div className="flex-shrink-0">
                {item.icon ? (
                  <item.icon className="w-4 h-4 text-primary mt-1" />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.date}</p>
                {item.description && (
                  <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </CardContent>
  </Card>
);

// Union type for all card types
export type DashboardCardData = 
  | StatsCardData 
  | ListCardData 
  | GalleryCardData 
  | InfoCardData 
  | StatusCardData 
  | TimelineCardData;