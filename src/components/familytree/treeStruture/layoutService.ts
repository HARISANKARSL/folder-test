import ELK, { ElkNode, ElkEdge } from 'elkjs/lib/elk.bundled.js';
import { Node, Edge } from 'reactflow';
import { AppNodeData, FamilyNodeData } from './types';


const elk = new ELK();

// const defaultOptions = {
//   'elk.algorithm': 'layered',
//   'elk.direction': 'DOWN',

//   'elk.edgeRouting': 'POLYLINE',

//   'elk.layered.mergeEdges': 'true',
//   'elk.layered.unnecessaryBendpoints': 'true',

//   'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
//   'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',

//   'elk.spacing.nodeNode': '100',
//   'elk.layered.spacing.nodeNodeBetweenLayers': '270',
// };
// const defaultOptions = {
//   'elk.algorithm': 'layered',
//   'elk.direction': 'DOWN',

//   'elk.edgeRouting': 'POLYLINE',

//   'elk.partitioning.activate': 'true',

//   'elk.spacing.componentComponent': '300',
//   'elk.spacing.nodeNode': '100',
//   'elk.layered.spacing.nodeNodeBetweenLayers': '270',

//   'elk.layered.mergeEdges': 'false',
//   'elk.layered.unnecessaryBendpoints': 'true',

//   'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
//   'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
// };

const defaultOptions = {
  'elk.algorithm': 'layered',
  'elk.direction': 'DOWN',
  'elk.edgeRouting': 'POLYLINE',

  'elk.spacing.nodeNode': '120',
  'elk.layered.spacing.nodeNodeBetweenLayers': '260',

  'elk.layered.mergeEdges': 'true',
  'elk.layered.unnecessaryBendpoints': 'true',

  'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
  'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
};




export const getLayoutedElements = async (
  nodes: Node<AppNodeData>[],
  edges: Edge[],
   options: { familyKey?: string } = {}
): Promise<{ nodes: Node[]; edges: Edge[] }> => {
  const elkNodes: ElkNode[] = nodes.map((node) => {
    const elkNode: ElkNode = {
      id: node.id,
      width: node.data.width ?? 0,
      height: node.data.height ?? 0,
    };

  
    //    if (node.type === 'familyNode') {
    //   const data = node.data as FamilyNodeData;
    //   if (data.generation !== undefined) {
    //     elkNode.layoutOptions = {
    //       'elk.partition': data.isOrphan ? 0 : data.generation,
    //     };
    //   }
    // }
    if (node.type === 'familyNode') {
      const data = node.data as FamilyNodeData;

      elkNode.layoutOptions = {
        'elk.partition': data.isShadow ? -1 : data.generation ?? 1,
      };
    }

    return elkNode;
  });

  const elkEdges: ElkEdge[] = edges.map((edge) => ({
    id: edge.id,
    sources: [edge.source],
    targets: [edge.target],
  }));

  const graph: ElkNode = {
    id: 'root',
    layoutOptions: { ...defaultOptions, ...options },
  children: elkNodes,
    edges: elkEdges,
  };

  const layoutedGraph = await elk.layout(graph);
  
  const layoutedNodes = nodes.map((node) => {
    const elkNode = layoutedGraph.children?.find((n) => n.id === node.id);
    if (elkNode && elkNode.x != null && elkNode.y != null) {
      node.position = { x: elkNode.x, y: elkNode.y };
    }
    return node;
  });
  //   const layoutedEdges = edges.map((edge) => ({
  //   ...edge,
  //   type: edge.type === 'dotted' ? 'step' : 'step',
  //   style: edge.type === 'dotted' ? { stroke: '#6B7280', strokeWidth: 1.5, strokeDasharray: '5,5' } : { stroke: '#6B7280', strokeWidth: 1.5 },
  // }));
  const layoutedEdges = edges.map(edge => ({
    ...edge,
    type: 'step',
    style:
      edge.type === 'dotted'
        ? { stroke: '#6B7280', strokeDasharray: '5,5', strokeWidth: 1.5 }
        : { stroke: '#6B7280', strokeWidth: 1.5 },
  }));
  
 

  return { nodes: layoutedNodes, edges: layoutedEdges };
};

