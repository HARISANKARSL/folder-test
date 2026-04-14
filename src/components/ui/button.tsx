import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { usePortalTheme } from "@/contexts/PortalThemeContext"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-accent-foreground hover:bg-[hsl(var(--button-primary-hover))] rounded-sm shadow-sm hover:shadow-md transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300",
        secondary: "bg-transparent text-accent border border-primary hover:bg-[hsl(var(--button-primary-hover))] hover:text-primary-foreground rounded-sm transition-all duration-300",
        outline: "border border-muted bg-background text-foreground hover:bg-[hsl(var(--button-primary-hover))]/20 hover:text-secondary-foreground rounded-sm transition-all duration-300",
        ghost:  "bg-transparent text-foreground border border hover:bg-[hsl(var(--button-primary-hover))]/10 hover:text-secondary-foreground rounded-md transition-colors duration-200",
        link: "text-primary underline-offset-4 hover:underline bg-transparent transition-colors duration-200 h-auto p-0",
        success: "bg-success text-success-foreground hover:bg-success/90 rounded-sm shadow-sm hover:shadow-md transition-all duration-300",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-sm shadow-sm hover:shadow-md transition-all duration-300",
        warning: "bg-warning text-warning-foreground hover:bg-warning/90 rounded-sm shadow-sm hover:shadow-md transition-all duration-300",
        interactive: "bg-primary text-primary-foreground hover:bg-[hsl(var(--button-primary-hover))] rounded-sm shadow-sm hover:shadow-md transition-all duration-300",
        heritage: "bg-primary text-primary-foreground hover:bg-[hsl(var(--button-primary-hover))] rounded-sm shadow-sm hover:shadow-md transition-all duration-300",
        cultural: "bg-primary text-accent-foreground hover:bg-[hsl(var(--button-primary-hover))] rounded-sm shadow-sm hover:shadow-md transition-all duration-300",
        elegant: "bg-secondary text-secondary-foreground hover:bg-[hsl(var(--button-primary-hover))] rounded-sm shadow-sm hover:shadow-md transition-all duration-300",
        portal: "text-white rounded-sm shadow-sm hover:shadow-md hover:bg-[hsl(var(--button-primary-hover))] hover:opacity-90 transition-all duration-300",
        spiritual: "bg-gradient-to-r from-primary to-primary-light text-primary-foreground hover:from-[hsl(var(--button-primary-hover))] hover:to-primary rounded-sm shadow-sm hover:shadow-md transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300",
        primary: "bg-primary text-primary-foreground hover:bg-[hsl(var(--button-primary-hover))] rounded-sm shadow-sm hover:shadow-md transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300",
        glassmorphic: "bg-white/20 backdrop-blur-md border border-white/30 text-foreground hover:bg-white/30 hover:border-white/40 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.05] active:scale-[0.95] transition-all duration-300 ring-1 ring-white/20",
      },
      size: {
        default: "h-12 px-5 py-3 text-base",
        sm: "h-9 px-3 py-2 text-sm",
        lg: "h-14 px-8 py-4 text-lg",
        icon: "h-12 w-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, style, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    const theme = usePortalTheme()
    
    // Apply portal theme only for 'portal' variant
    const portalStyle = variant === 'portal' ? {
      backgroundColor: theme.primary,
      ...style
    } : style

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        style={portalStyle}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
