
// import React, { memo } from 'react';
// import { Handle, Position, NodeProps } from 'reactflow';

// const UnionNode: React.FC<NodeProps> = () => {
//   return (
//     <>
//       <Handle
//         type="target"
//         position={Position.Top}
//         className="!bg-gray-400"
//         style={{
//           width: 8,
//           height: 8,
//           borderRadius: '50%',
//         }}
//         isConnectable={false}
//       />

//       <div className="px-1 py-1 rounded-full bg-gradient-to-r from-blue-400 to-sky-400 shadow-md border border-blue-300">
//         <div className="h-1 w-1 rounded-full bg-white opacity-80" />
//       </div>

//       <Handle
//         type="source"
//         position={Position.Bottom}
//         className="!bg-gray-400"
//         style={{
//           width: 8,
//           height: 8,
//           borderRadius: '50%',
//         }}
//         isConnectable={false}
//       />
//     </>
//   );
// };

// export default memo(UnionNode);

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

const UnionNode: React.FC<NodeProps> = () => {
  return (
    <>
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-gray-400"
        style={{ width: 8, height: 8, borderRadius: '50%' }}
        isConnectable={false}
      />
      <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-400 to-sky-400 shadow-md border border-blue-300" />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-gray-400"
        style={{ width: 8, height: 8, borderRadius: '50%' }}
        isConnectable={false}
      />
    </>
  );
};

export default memo(UnionNode);
