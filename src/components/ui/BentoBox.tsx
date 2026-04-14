import * as React from "react";
import { cn } from "@/lib/utils";

// New: Define a specific props interface for BentoBox
interface BentoBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean; // Define the custom 'interactive' prop
}

const BentoBox = React.forwardRef<
  HTMLDivElement,
  BentoBoxProps // Use the new props interface
>(({ className, children, interactive, ...props }, ref) => { // Destructure 'interactive'
  return (
    <div
      className={cn(
        "relative flex flex-col justify-between p-6 rounded-2xl overflow-hidden",
        "bg-gradient-to-br from-card/80 to-card/60",
        "border border-white/10 shadow-lg transition-all duration-300",
        // Conditionally apply styles based on the 'interactive' prop
        interactive && "cursor-pointer hover:shadow-xl hover:border-white/20",
        className
      )}
      ref={ref}
      {...props} // 'interactive' is no longer in props, so it won't be passed to the div
    >
      {children}
    </div>
  );
});
BentoBox.displayName = "BentoBox";

const BentoBoxHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div
      className={cn("flex items-center justify-between", className)}
      ref={ref}
      {...props}
    >
      {children}
    </div>
  );
});
BentoBoxHeader.displayName = "BentoBoxHeader";

const BentoBoxTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, children, ...props }, ref) => {
  return (
    <h3
      className={cn("text-lg font-semibold leading-tight", className)}
      ref={ref}
      {...props}
    >
      {children}
    </h3>
  );
});
BentoBoxTitle.displayName = "BentoBoxTitle";

const BentoBoxContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div
      className={cn("mt-4 text-sm text-neutral-700 dark:text-neutral-300", className)}
      ref={ref}
      {...props}
    >
      {children}
    </div>
  );
});
BentoBoxContent.displayName = "BentoBoxContent";

const BentoBoxFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div
      className={cn("mt-4 flex items-center justify-between", className)}
      ref={ref}
      {...props}
    >
      {children}
    </div>
  );
});
BentoBoxFooter.displayName = "BentoBoxFooter";

export { BentoBox, BentoBoxHeader, BentoBoxTitle, BentoBoxContent, BentoBoxFooter };