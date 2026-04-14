import React from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { MessageCircle, Phone } from 'lucide-react';

interface WhatsAppButtonProps {
  phoneNumber: string;
  message?: string;
  type?: 'chat' | 'call';
  variant?: 'default' | 'outline' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  tooltipText?: string;
  showIcon?: boolean;
  children?: React.ReactNode;
}

const WhatsAppButton = ({
  phoneNumber,
  message = '',
  type = 'chat',
  variant = 'outline',
  size = 'sm',
  className = '',
  tooltipText,
  showIcon = true,
  children
}: WhatsAppButtonProps) => {
  const formatPhoneNumber = (phone: string) => {
    // Remove any non-digit characters and ensure it starts with 91 for India
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.startsWith('91') ? cleaned : `91${cleaned}`;
  };

  const generateWhatsAppUrl = () => {
    const formattedPhone = formatPhoneNumber(phoneNumber);
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${formattedPhone}${encodedMessage ? `?text=${encodedMessage}` : ''}`;
  };

  const handleClick = () => {
    const url = generateWhatsAppUrl();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getIcon = () => {
    if (!showIcon) return null;
    return type === 'call' ? (
      <Phone className="w-4 h-4" />
    ) : (
      <MessageCircle className="w-4 h-4" />
    );
  };

  const getDefaultTooltip = () => {
    if (tooltipText) return tooltipText;
    return type === 'call' 
      ? "Opens WhatsApp app for calling" 
      : "Opens WhatsApp chat";
  };

  const defaultText = type === 'call' ? 'WhatsApp Call' : 'Chat';

  const buttonContent = (
    <Button
      variant={variant}
      size={size}
      onClick={handleClick}
      className={`text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200 ${className}`}
    >
      {getIcon()}
      {children || (size !== 'icon' && (
        <span className={showIcon ? 'ml-2' : ''}>{defaultText}</span>
      ))}
    </Button>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {buttonContent}
        </TooltipTrigger>
        <TooltipContent>
          <p>{getDefaultTooltip()}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default WhatsAppButton;