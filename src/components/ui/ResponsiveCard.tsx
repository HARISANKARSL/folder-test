import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';

interface ResponsiveCardProps {
  children?: React.ReactNode;
  title?: string;
  description?: string;
  className?: string;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onClick?: () => void;
}

export const ResponsiveCard = ({ 
  children,
  title,
  description,
  className, 
  variant = 'default',
  size = 'md',
  interactive = false,
  onClick
}: ResponsiveCardProps) => {
  const variants = {
    default: "border border-border bg-card",
    elevated: "border-0 shadow-md hover:shadow-lg transition-shadow duration-200 bg-card",
    outlined: "border-2 border-border bg-card",
    filled: "border-0 bg-muted/50"
  };

  const sizes = {
    sm: "p-3 sm:p-4",
    md: "p-4 sm:p-6",
    lg: "p-6 sm:p-8"
  };

  const interactiveClasses = interactive 
    ? "cursor-pointer hover:scale-[1.02] transition-transform duration-200" 
    : "";

  return (
    <Card className={cn(
      variants[variant],
      sizes[size],
      interactiveClasses,
      "rounded-lg w-full",
      className
    )}
    onClick={onClick}
    >
      {(title || description) && (
        <CardHeader className="pb-3">
          {title && <CardTitle className="text-lg sm:text-xl">{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      {children && (
        <CardContent className={title || description ? "pt-0" : ""}>
          {children}
        </CardContent>
      )}
    </Card>
  );
};

export default ResponsiveCard;