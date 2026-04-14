import React from 'react';
import { BentoBox } from '@/components/ui/BentoBox';

interface WidgetRendererProps {
  widgetComponent: React.ComponentType<any>;
  widgetKey: string;
  index: number;
  props?: any;
}

/**
 * Universal widget renderer that wraps all widgets in BentoBox
 * with coordinated gradient variants for visual rhythm
 */
export const WidgetRenderer: React.FC<WidgetRendererProps> = ({ 
  widgetComponent: WidgetComponent, 
  widgetKey, 
  index, 
  props = {} 
}) => {
  // Cycle through bento variants for visual rhythm
  const bentoVariants = ['bento-1', 'bento-2', 'bento-3', 'bento-4', 'bento-5', 'bento-6'] as const;
  const variant = bentoVariants[index % bentoVariants.length];

  return (
    <BentoBox variant={variant} key={widgetKey}>
      <WidgetComponent {...props} />
    </BentoBox>
  );
};

export default WidgetRenderer;