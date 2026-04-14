import React from 'react';

interface LoaderProps {
  size?: number;
  color?: string;
  className?: string;
  fullPage?: boolean;
  message?: string;
}

/**
 * Common loader component with rotating animation
 * Can be used throughout the app for loading states
 * Matches the green theme (#468b78)
 */
export const Loader: React.FC<LoaderProps> = ({
  size = 80,
  color = '#468b78',
  className = '',
  fullPage = true,
  message
}) => {
  const loaderElement = (
    <>
      <div
        className="loader"
        style={{
          ['--loader-size' as any]: `${size}px`,
          ['--loader-color' as any]: color,
          ['--loader-border' as any]: `${Math.max(8, size / 6)}px`
        }}
      />
      {message && (
        <p className="loader-message" style={{ color: '#5d5d5d' }}>
          {message}
        </p>
      )}
      <style>{`
        .loader-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          gap: 24px;
        }

        .loader-full-page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
        }

        .loader {
          width: var(--loader-size, 80px);
          --b: var(--loader-border, 8px);
          aspect-ratio: 1;
          border-radius: 50%;
          padding: 1px;
          background: conic-gradient(#0000 10%, var(--loader-color, #468b78)) content-box;
          -webkit-mask:
            repeating-conic-gradient(#0000 0deg, #000 1deg 20deg, #0000 21deg 36deg),
            radial-gradient(farthest-side, #0000 calc(100% - var(--b) - 1px), #000 calc(100% - var(--b)));
          -webkit-mask-composite: destination-in;
          mask-composite: intersect;
          animation: l4 1s infinite steps(10);
        }

        .loader-message {
          margin-top: 24px;
          font-size: 16px;
          font-weight: 500;
          letter-spacing: 0.5px;
          animation: loader-fade 2s ease-in-out infinite;
        }

        @keyframes l4 {
          to {
            transform: rotate(1turn);
          }
        }

        @keyframes loader-fade {
          0%, 100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </>
  );

  if (fullPage) {
    return (
      <div className={`loader-full-page ${className}`}>
        {loaderElement}
      </div>
    );
  }

  return (
    <div className={`loader-container ${className}`}>
      {loaderElement}
    </div>
  );
};

/**
 * Full page loader component (legacy support)
 * Used for authentication and major page transitions
 * @deprecated Use <Loader fullPage message="..." /> instead
 */
export const FullPageLoader: React.FC<{ message?: string }> = ({ message }) => {
  return <Loader fullPage size={100} message={message} />;
};

export default Loader;
