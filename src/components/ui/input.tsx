import * as React from "react"
import { usePortalTheme } from "@/contexts/PortalThemeContext"
import { cn } from "@/lib/utils"

export interface InputProps extends React.ComponentProps<"input"> {
  label?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, ...props }, ref) => {
    const theme = usePortalTheme()
    
    const inputElement = (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm transition-colors",
          className
        )}
        style={{
          borderColor: props.disabled ? undefined : `${theme.primary}30`,
          '--tw-ring-color': theme.primary
        } as React.CSSProperties}
        ref={ref}
        {...props}
      />
    )

    if (label) {
      return (
        <div className="flex flex-col gap-1.5">
          <label 
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            style={{ color: theme.primary }}
          >
            {label}
          </label>
          {inputElement}
        </div>
      )
    }

    return inputElement
  }
)
Input.displayName = "Input"

export { Input }
