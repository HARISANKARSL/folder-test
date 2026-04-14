import { Node, Edge } from 'reactflow';
import { AppNodeData } from './types';

export function addShadowParents(
  nodes: Node<AppNodeData>[],
  edges: Edge[]
): { nodes: Node<AppNodeData>[]; edges: Edge[] } {
  const personNodes = nodes.filter(n => n.type === 'familyNode');
  const newNodes = [...nodes];
  const newEdges = [...edges];

  const hasParent = new Set<string>();

  edges.forEach(e => {
    if (e.target.startsWith('union_')) {
      hasParent.add(e.target);
    }
  });

  personNodes.forEach(person => {
    const hasIncoming = edges.some(
      e => e.target === person.id && e.source.startsWith('union_')
    );

    if (hasIncoming) return;

    const fatherId = `shadow_father_${person.id}`;
    const motherId = `shadow_mother_${person.id}`;
    const unionId = `shadow_union_${person.id}`;

    newNodes.push(
      {
        id: fatherId,
        type: 'familyNode',
        position: { x: 0, y: 0 },
        data: {
          familyKey: person.data.familyKey,
          name: 'Father',
          gender: 'male',
          isShadow: true,
          isOrphan: true,
          width: 100,
          height: 120,
        },
      },
      {
        id: motherId,
        type: 'familyNode',
        position: { x: 0, y: 0 },
        data: {
          familyKey: person.data.familyKey,
          name: 'Mother',
          gender: 'female',
          isShadow: true,
          isOrphan: true,
          width: 100,
          height: 120,
        },
      },
      {
        id: unionId,
        type: 'unionNode',
        position: { x: 10, y: 10 },
        data: {
          familyKey: person.data.familyKey,
          width: 1,
          height: 1,
        },
      }
    );

    newEdges.push(
      {
        id: `e_${fatherId}_${unionId}`,
        source: fatherId,
        target: unionId,
        type: 'dotted',
      },
      {
        id: `e_${motherId}_${unionId}`,
        source: motherId,
        target: unionId,
        type: 'dotted',
      },
      {
        id: `e_${unionId}_${person.id}`,
        source: unionId,
        target: person.id,
        type: 'dotted',
      }
    );
  });

  return { nodes: newNodes, edges: newEdges };
}
