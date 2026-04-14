import React from "react";
import { Node } from "reactflow";
import { AppNodeData } from "./types"; // Adjust the import path as needed

interface LineagePathProps {
  path: Node<AppNodeData>[];
}

export const LineagePath: React.FC<LineagePathProps> = ({ path }) => {
  return (
    <div className="p-3 bg-gray-50 rounded-lg shadow-sm">
      <h2 className="text-xs font-semibold text-gray-600 mb-1">Current Lineage Path</h2>
      <div className="flex items-center space-x-1.5 flex-wrap">
        {path.map((node, index) => (
          <React.Fragment key={node.id}>
            <span className="text-sm font-medium text-gray-900">
              {node.data.name}
            </span>
            {index < path.length - 1 && (
              <span className="text-xs text-gray-400">→</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
