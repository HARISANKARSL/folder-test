


import React from 'react';
import { EdgeProps, getBezierPath } from 'reactflow';

const SpouseEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  style,
  type,
}) => {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
  });

  return (
    <path
      id={id}
      d={edgePath}
      stroke={style?.stroke || '#6B7280'}
      strokeWidth={style?.strokeWidth || 1.5}
      strokeDasharray={type === 'dotted' ? '5,5' : 'none'}
      fill="none"
    />
  );
};

export default SpouseEdge;
