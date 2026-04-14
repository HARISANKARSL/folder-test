import React from "react";

interface ProfileCompletionRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  children: React.ReactNode;
  className?: string;
}

const ProfileCompletionRing: React.FC<ProfileCompletionRingProps> = ({
  percentage,
  size = 60,
  strokeWidth = 3.5,
  children,
  className = "",
}) => {
  const ringGap = 0.3; // Gap between image and ring
  const padding = strokeWidth + ringGap;
  const totalSize = size + (padding * 2);

  // Ring should be outside the image, so radius is larger
  const ringRadius = (size / 2) + ringGap + (strokeWidth / 2);
  const circumference = 2 * Math.PI * ringRadius;
  const progressLength = (percentage / 100) * circumference;
  const progressStrokeDasharray = `${progressLength} ${circumference}`;

  return (
    <div className={`relative inline-block ${className}`} style={{ width: totalSize, height: totalSize }}>
      {/* Content (Avatar/User Icon) - centered */}
      <div className="absolute z-10 rounded-full overflow-hidden" style={{
        left: padding,
        top: padding,
        width: size,
        height: size
      }}>
        {children}
      </div>

      {/* Progress Ring - positioned around the avatar */}
      <svg
        width={totalSize}
        height={totalSize}
        className="absolute inset-0 z-20 pointer-events-none"
        viewBox={`0 0 ${totalSize} ${totalSize}`}
      >
        {/* Progress arc - primary color stroke only, around the image */}
        <circle
          cx={totalSize / 2}
          cy={totalSize / 2}
          r={ringRadius}
          stroke="hsl(var(--primary))"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={progressStrokeDasharray}
          strokeDashoffset="0"
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
          transform={`rotate(-270 ${totalSize / 2} ${totalSize / 2})`}
        />
      </svg>

      {/* Percentage Badge - positioned at bottom center */}
      <div
        className="absolute -bottom-2 left-1/2 -translate-x-1/2
             bg-white text-primary text-[10px] font-bold
             px-1.5 py-0.5 rounded-md shadow-md z-30
             flex items-center justify-center border border-primary/20"
      >
        {percentage}%
      </div>
    </div>
  );
};

export default ProfileCompletionRing;
