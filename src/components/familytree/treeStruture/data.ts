

import { Node, Edge } from 'reactflow';
import { AppNodeData } from './types';

const NODE_WIDTH = 100;
const NODE_HEIGHT = 120;

export const initialNodes: Node<AppNodeData>[] = [
  // 🧓 Generation 1 - Great Great Grandparents
       {
    id: "रीवा|अग्रवाल|शंकरलाल|पुरुष|GROUP538",
    type: "familyNode",
    position: {
      x: 0,
      y: 0,
    },
    data: {
      name: "शंकरलाल",
      gender: "पुरुष",
      width: 100,
      height: 120,
    },
  },
  {
    id: "रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
    type: "familyNode",
    position: {
      x: 0,
      y: 0,
    },
    data: {
      name: "भूरेलाल",
      gender: "पुरुष",
      width: 100,
      height: 120,
    },
  },
  {
    id: "रीवा|अग्रवाल|मोहनलाल|पुरुष|GROUP538",
    type: "familyNode",
    position: {
      x: 0,
      y: 0,
    },
    data: {
      name: "मोहनलाल",
      gender: "पुरुष",
      width: 100,
      height: 120,
    },
  },
  {
    id: "रीवा|अग्रवाल|दमड़ीलाल|पुरुष|GROUP538",
    type: "familyNode",
    position: {
      x: 0,
      y: 0,
    },
    data: {
      name: "दमड़ीलाल",
      gender: "पुरुष",
      width: 100,
      height: 120,
    },
  },
  {
    id: "रीवा|अग्रवाल|श्यामसुंदर|पुरुष|GROUP538",
    type: "familyNode",
    position: {
      x: 0,
      y: 0,
    },
    data: {
      name: "श्यामसुंदर",
      gender: "पुरुष",
      width: 100,
      height: 120,
    },
  },
  {
    id: "रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538",
    type: "familyNode",
    position: {
      x: 0,
      y: 0,
    },
    data: {
      name: "रामप्यारे",
      gender: "पुरुष",
      width: 100,
      height: 120,
    },
  },
  {
    id: "union_रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538__रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
    type: "unionNode",
    position: {
      x: 0,
      y: 0,
    },
    data: {
      name: "Union",
      gender: "",
      width: 1,
      height: 1,
    },
  },
  {
    id: "union_रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538__रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538",
    type: "unionNode",
    position: {
      x: 0,
      y: 0,
    },
    data: {
      name: "Union",
      gender: "",
      width: 1,
      height: 1,
    },
  },

  { id: 'you', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'You', width: NODE_WIDTH, height: NODE_HEIGHT } },
  { id: 'brother', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Brother', width: NODE_WIDTH, height: NODE_HEIGHT } },
  { id: 'sister', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Sister', width: NODE_WIDTH, height: NODE_HEIGHT } },
  { id: 'cousin1', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Cousin 1', width: NODE_WIDTH, height: NODE_HEIGHT } },
  { id: 'cousin2', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Cousin 2', width: NODE_WIDTH, height: NODE_HEIGHT } },

  { id: 'your_son', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Your Son', generation: 6, width: NODE_WIDTH, height: NODE_HEIGHT } },
  { id: 'your_daughter', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Your Daughter', generation: 6, width: NODE_WIDTH, height: NODE_HEIGHT } },
  { id: 'cousin1_son', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Cousin 1 Son', generation: 6, width: NODE_WIDTH, height: NODE_HEIGHT } },
];

export const initialEdges: Edge[] = [
  // Gen1 → Gen2
 {
    id: "parent_union_0",
    source: "रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
    target:
      "union_रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538__रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
  },
  {
    id: "union_child_0",
    source:
      "union_रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538__रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
    target: "रीवा|अग्रवाल|शंकरलाल|पुरुष|GROUP538",
  },
  {
    id: "parent_union_1",
    source: "रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538",
    target:
      "union_रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538__रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538",
  },
  {
    id: "union_child_1",
    source:
      "union_रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538__रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538",
    target: "रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
  },
  {
    id: "parent_union_2",
    source: "रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
    target:
      "union_रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538__रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
  },
  {
    id: "union_child_2",
    source:
      "union_रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538__रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
    target: "रीवा|अग्रवाल|मोहनलाल|पुरुष|GROUP538",
  },
  {
    id: "parent_union_3",
    source: "रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538",
    target:
      "union_रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538__रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538",
  },
  {
    id: "union_child_3",
    source:
      "union_रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538__रीवा|अग्रवाल|रामप्यारे|पुरुष|GROUP538",
    target: "रीवा|अग्रवाल|दमड़ीलाल|पुरुष|GROUP538",
  },
  {
    id: "parent_union_4",
    source: "रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
    target:
      "union_रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538__रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
  },
  {
    id: "union_child_4",
    source:
      "union_रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538__रीवा|अग्रवाल|भूरेलाल|पुरुष|GROUP538",
    target: "रीवा|अग्रवाल|श्यामसुंदर|पुरुष|GROUP538",
  },

  { id: 'e_union_you', source: 'union_parent', target: 'you' },
  { id: 'e_union_bro', source: 'union_parent', target: 'brother' },
  { id: 'e_union_sis', source: 'union_parent', target: 'sister' },
  { id: 'e_union_c1', source: 'union_uncle', target: 'cousin1' },
  { id: 'e_union_c2', source: 'union_uncle', target: 'cousin2' },

  { id: 'e_you_son', source: 'you', target: 'your_son' },
  { id: 'e_you_daughter', source: 'you', target: 'your_daughter' },
  { id: 'e_c1_son', source: 'cousin1', target: 'cousin1_son' },
];

export const APIDATA = {
  "success": true,
  "familyKey": "FAMILY_ROOT_12345",
  "nodes": [
    // Generation 1 (Grandparents)
    {
      "id": "FAMILY_ROOT_12345_रामप्रसाद|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "रामप्रसाद",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 1
      }
    },
    {
      "id": "FAMILY_ROOT_12345_सीता|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "सीता",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 1
      }
    },
    {
      "id": "UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता",
      "type": "unionNode",
      "position": { "x": 0, "y": 0 },
      "data": { "width": 40, "height": 40 }
    },

    // Generation 2 (Parents and Uncles/Aunts)
    {
      "id": "FAMILY_ROOT_12345_गोपाल|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "गोपाल",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 2
      }
    },
    {
      "id": "FAMILY_ROOT_12345_गोपाल_पत्नी1|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "गीता",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 2
      }
    },
    {
      "id": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी1",
      "type": "unionNode",
      "position": { "x": 0, "y": 0 },
      "data": { "width": 40, "height": 40 }
    },
    {
      "id": "FAMILY_ROOT_12345_गोपाल_पत्नी2|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "राधा",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 2
      }
    },
    {
      "id": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी2",
      "type": "unionNode",
      "position": { "x": 0, "y": 0 },
      "data": { "width": 40, "height": 40 }
    },
    {
      "id": "FAMILY_ROOT_12345_श्याम|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "श्याम",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 2
      }
    },
    {
      "id": "FAMILY_ROOT_12345_श्याम_पत्नी|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "राधा",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 2
      }
    },
    {
      "id": "UNION_FAMILY_ROOT_12345_श्याम_श्याम_पत्नी",
      "type": "unionNode",
      "position": { "x": 0, "y": 0 },
      "data": { "width": 40, "height": 40 }
    },
    {
      "id": "FAMILY_ROOT_12345_लक्ष्मी|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "लक्ष्मी",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 2
      }
    },
    {
      "id": "FAMILY_ROOT_12345_लक्ष्मी_पति1|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "मोहन",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 2
      }
    },
    {
      "id": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति1",
      "type": "unionNode",
      "position": { "x": 0, "y": 0 },
      "data": { "width": 40, "height": 40 }
    },
    {
      "id": "FAMILY_ROOT_12345_लक्ष्मी_पति2|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "सूरज",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 2
      }
    },
    {
      "id": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति2",
      "type": "unionNode",
      "position": { "x": 0, "y": 0 },
      "data": { "width": 40, "height": 40 }
    },

    // Generation 3 (Children of गोपाल and गोपाल_पत्नी1)
    {
      "id": "FAMILY_ROOT_12345_राहुल|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "राहुल",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },
    {
      "id": "FAMILY_ROOT_12345_राहुल_पत्नी|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "प्रिया",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },
    {
      "id": "UNION_FAMILY_ROOT_12345_राहुल_राहुल_पत्नी",
      "type": "unionNode",
      "position": { "x": 0, "y": 0 },
      "data": { "width": 40, "height": 40 }
    },
    {
      "id": "FAMILY_ROOT_12345_अंजली|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "अंजली",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },
    {
      "id": "FAMILY_ROOT_12345_अंजली_पति|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "विजय",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },
    {
      "id": "UNION_FAMILY_ROOT_12345_अंजली_अंजली_पति",
      "type": "unionNode",
      "position": { "x": 0, "y": 0 },
      "data": { "width": 40, "height": 40 }
    },

    // Generation 3 (Children of गोपाल and गोपाल_पत्नी2)
    {
      "id": "FAMILY_ROOT_12345_सुमित|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "सुमित",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },
    {
      "id": "FAMILY_ROOT_12345_अमित|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "अमित",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },

    // Generation 3 (Children of श्याम and श्याम_पत्नी)
    {
      "id": "FAMILY_ROOT_12345_श्याम_संतान1|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "संतान1",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },

    // Generation 3 (Children of लक्ष्मी and लक्ष्मी_पति1)
    {
      "id": "FAMILY_ROOT_12345_राजीव|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "राजीव",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },
    {
      "id": "FAMILY_ROOT_12345_संगीता|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "संगीता",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },

    // Generation 3 (Children of लक्ष्मी and लक्ष्मी_पति2)
    {
      "id": "FAMILY_ROOT_12345_रोहित|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "रोहित",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 3
      }
    },

    // Generation 4 (Children of राहुल)
    {
      "id": "FAMILY_ROOT_12345_आराव|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "आराव",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 4
      }
    },
    {
      "id": "FAMILY_ROOT_12345_माही|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "माही",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 4
      }
    },

    // Generation 4 (Children of अंजली)
    {
      "id": "FAMILY_ROOT_12345_अर्नव|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "अर्नव",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 4
      }
    },

    // Orphan Nodes (Generation Unknown)
    {
      "id": "FAMILY_ROOT_12345_अनाथ1|पुरुष",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "अनाथ1",
        "gender": "पुरुष",
        "width": 100,
        "height": 120,
        "generation": 0,
        "isOrphan": true
      }
    },
    {
      "id": "FAMILY_ROOT_12345_अनाथ2|महिला",
      "type": "familyNode",
      "position": { "x": 0, "y": 0 },
      "data": {
        "name": "अनाथ2",
        "gender": "महिला",
        "width": 100,
        "height": 120,
        "generation": 0,
        "isOrphan": true
      }
    }
  ],
  "edges": [
    // रामप्रसाद and सीता union
    {
      "id": "spouse_FAMILY_ROOT_12345_रामप्रसाद_सीता_1",
      "source": "FAMILY_ROOT_12345_रामप्रसाद|पुरुष",
      "target": "UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता"
    },
    {
      "id": "spouse_FAMILY_ROOT_12345_सीता_रामप्रसाद_1",
      "source": "FAMILY_ROOT_12345_सीता|महिला",
      "target": "UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता"
    },

    // गोपाल and गोपाल_पत्नी1 union
    {
      "id": "spouse_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी1",
      "source": "FAMILY_ROOT_12345_गोपाल|पुरुष",
      "target": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी1"
    },
    {
      "id": "spouse_FAMILY_ROOT_12345_गोपाल_पत्नी1_गोपाल",
      "source": "FAMILY_ROOT_12345_गोपाल_पत्नी1|महिला",
      "target": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी1"
    },

    // गोपाल and गोपाल_पत्नी2 union
    {
      "id": "spouse_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी2",
      "source": "FAMILY_ROOT_12345_गोपाल|पुरुष",
      "target": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी2"
    },
    {
      "id": "spouse_FAMILY_ROOT_12345_गोपाल_पत्नी2_गोपाल",
      "source": "FAMILY_ROOT_12345_गोपाल_पत्नी2|महिला",
      "target": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी2"
    },

    // श्याम and श्याम_पत्नी union
    {
      "id": "spouse_FAMILY_ROOT_12345_श्याम_श्याम_पत्नी",
      "source": "FAMILY_ROOT_12345_श्याम|पुरुष",
      "target": "UNION_FAMILY_ROOT_12345_श्याम_श्याम_पत्नी"
    },
    {
      "id": "spouse_FAMILY_ROOT_12345_श्याम_पत्नी_श्याम",
      "source": "FAMILY_ROOT_12345_श्याम_पत्नी|महिला",
      "target": "UNION_FAMILY_ROOT_12345_श्याम_श्याम_पत्नी"
    },

    // लक्ष्मी and लक्ष्मी_पति1 union
    {
      "id": "spouse_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति1",
      "source": "FAMILY_ROOT_12345_लक्ष्मी|महिला",
      "target": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति1"
    },
    {
      "id": "spouse_FAMILY_ROOT_12345_लक्ष्मी_पति1_लक्ष्मी",
      "source": "FAMILY_ROOT_12345_लक्ष्मी_पति1|पुरुष",
      "target": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति1"
    },

    // लक्ष्मी and लक्ष्मी_पति2 union
    {
      "id": "spouse_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति2",
      "source": "FAMILY_ROOT_12345_लक्ष्मी|महिला",
      "target": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति2"
    },
    {
      "id": "spouse_FAMILY_ROOT_12345_लक्ष्मी_पति2_लक्ष्मी",
      "source": "FAMILY_ROOT_12345_लक्ष्मी_पति2|पुरुष",
      "target": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति2"
    },

    // राहुल and राहुल_पत्नी union
    {
      "id": "spouse_FAMILY_ROOT_12345_राहुल_राहुल_पत्नी",
      "source": "FAMILY_ROOT_12345_राहुल|पुरुष",
      "target": "UNION_FAMILY_ROOT_12345_राहुल_राहुल_पत्नी"
    },
    {
      "id": "spouse_FAMILY_ROOT_12345_राहुल_पत्नी_राहुल",
      "source": "FAMILY_ROOT_12345_राहुल_पत्नी|महिला",
      "target": "UNION_FAMILY_ROOT_12345_राहुल_राहुल_पत्नी"
    },

    // अंजली and अंजली_पति union
    {
      "id": "spouse_FAMILY_ROOT_12345_अंजली_अंजली_पति",
      "source": "FAMILY_ROOT_12345_अंजली|महिला",
      "target": "UNION_FAMILY_ROOT_12345_अंजली_अंजली_पति"
    },
    {
      "id": "spouse_FAMILY_ROOT_12345_अंजली_पति_अंजली",
      "source": "FAMILY_ROOT_12345_अंजली_पति|पुरुष",
      "target": "UNION_FAMILY_ROOT_12345_अंजली_अंजली_पति"
    },

    // Children of रामप्रसाद-सीता (Generation 2)
    {
      "id": "child_UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता_गोपाल",
      "source": "UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता",
      "target": "FAMILY_ROOT_12345_गोपाल|पुरुष"
    },
    {
      "id": "child_UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता_श्याम",
      "source": "UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता",
      "target": "FAMILY_ROOT_12345_श्याम|पुरुष"
    },
    {
      "id": "child_UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता_लक्ष्मी",
      "source": "UNION_FAMILY_ROOT_12345_रामप्रसाद_सीता",
      "target": "FAMILY_ROOT_12345_लक्ष्मी|महिला"
    },

    // Children of गोपाल-गोपाल_पत्नी1 (Generation 3)
    {
      "id": "child_UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी1_राहुल",
      "source": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी1",
      "target": "FAMILY_ROOT_12345_राहुल|पुरुष"
    },
    {
      "id": "child_UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी1_अंजली",
      "source": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी1",
      "target": "FAMILY_ROOT_12345_अंजली|महिला"
    },

    // Children of गोपाल-गोपाल_पत्नी2 (Generation 3)
    {
      "id": "child_UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी2_सुमित",
      "source": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी2",
      "target": "FAMILY_ROOT_12345_सुमित|पुरुष"
    },
    {
      "id": "child_UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी2_अमित",
      "source": "UNION_FAMILY_ROOT_12345_गोपाल_गोपाल_पत्नी2",
      "target": "FAMILY_ROOT_12345_अमित|पुरुष"
    },

    // Children of श्याम-श्याम_पत्नी (Generation 3)
    {
      "id": "child_UNION_FAMILY_ROOT_12345_श्याम_श्याम_पत्नी_संतान1",
      "source": "UNION_FAMILY_ROOT_12345_श्याम_श्याम_पत्नी",
      "target": "FAMILY_ROOT_12345_श्याम_संतान1|पुरुष"
    },

    // Children of लक्ष्मी-लक्ष्मी_पति1 (Generation 3)
    {
      "id": "child_UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति1_राजीव",
      "source": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति1",
      "target": "FAMILY_ROOT_12345_राजीव|पुरुष"
    },
    {
      "id": "child_UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति1_संगीता",
      "source": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति1",
      "target": "FAMILY_ROOT_12345_संगीता|महिला"
    },

    // Children of लक्ष्मी-लक्ष्मी_पति2 (Generation 3)
    {
      "id": "child_UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति2_रोहित",
      "source": "UNION_FAMILY_ROOT_12345_लक्ष्मी_लक्ष्मी_पति2",
      "target": "FAMILY_ROOT_12345_रोहित|पुरुष"
    },

    // Children of राहुल-राहुल_पत्नी (Generation 4)
    {
      "id": "child_UNION_FAMILY_ROOT_12345_राहुल_राहुल_पत्नी_आराव",
      "source": "UNION_FAMILY_ROOT_12345_राहुल_राहुल_पत्नी",
      "target": "FAMILY_ROOT_12345_आराव|पुरुष"
    },
    {
      "id": "child_UNION_FAMILY_ROOT_12345_राहुल_राहुल_पत्नी_माही",
      "source": "UNION_FAMILY_ROOT_12345_राहुल_राहुल_पत्नी",
      "target": "FAMILY_ROOT_12345_माही|महिला"
    },

    // Children of अंजली-अंजली_पति (Generation 4)
    {
      "id": "child_UNION_FAMILY_ROOT_12345_अंजली_अंजली_पति_अर्नव",
      "source": "UNION_FAMILY_ROOT_12345_अंजली_अंजली_पति",
      "target": "FAMILY_ROOT_12345_अर्नव|पुरुष"
    },

    // Dotted edges for orphan nodes
    {
      "id": "orphan_FAMILY_ROOT_12345_अनाथ1",
      "source": "FAMILY_ROOT_12345_रामप्रसाद|पुरुष",
      "target": "FAMILY_ROOT_12345_अनाथ1|पुरुष",
      "type": "dotted"
    },
    {
      "id": "orphan_FAMILY_ROOT_12345_अनाथ2",
      "source": "FAMILY_ROOT_12345_रामप्रसाद|पुरुष",
      "target": "FAMILY_ROOT_12345_अनाथ2|महिला",
      "type": "dotted"
    }
  ]
}





// export const initialNodes: Node<AppNodeData>[] = [
//   // 🧓 Generation 1 - Great Great Grandparents
//   { id: 'gg_grandpa', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Great Great Grandpa', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'gg_grandma', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Great Great Grandma', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'union_gggp', type: 'unionNode', position: { x: 0, y: 0 }, data: { width: 1, height: 1 } },

//   // 👴 Generation 2 - Great Grandparents
//   { id: 'g_grandpa1', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Great Grandpa 1', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'g_grandma1', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Great Grandma 1', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'union_g1', type: 'unionNode', position: { x: 0, y: 0 }, data: { width: 1, height: 1 } },

//   { id: 'g_grandpa2', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Great Grandpa 2', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'g_grandma2', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Great Grandma 2', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'union_g2', type: 'unionNode', position: { x: 0, y: 0 }, data: { width: 1, height: 1 } },

//   // 👨 Generation 3 - Grandparents
//   { id: 'grandpa1', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Grandpa 1', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'grandma1', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Grandma 1', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'union_gp1', type: 'unionNode', position: { x: 0, y: 0 }, data: { width: 1, height: 1 } },

//   { id: 'grandpa2', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Grandpa 2', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'grandma2', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Grandma 2', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'union_gp2', type: 'unionNode', position: { x: 0, y: 0 }, data: { width: 1, height: 1 } },

//   // 👩‍👩‍👦 Generation 4 - Parents
//   { id: 'father', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Father', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'mother', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Mother', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'union_parent', type: 'unionNode', position: { x: 0, y: 0 }, data: { width: 1, height: 1 } },

//   { id: 'uncle', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Uncle', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'aunt', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Aunt', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   { id: 'union_uncle', type: 'unionNode', position: { x: 0, y: 0 }, data: { width: 1, height: 1 } },

//   // 👧 Generation 5 - Children
//   // { id: 'you', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'You', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   // { id: 'brother', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Brother', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   // { id: 'sister', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Sister', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   // { id: 'cousin1', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Cousin 1', width: NODE_WIDTH, height: NODE_HEIGHT } },
//   // { id: 'cousin2', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Cousin 2', width: NODE_WIDTH, height: NODE_HEIGHT } },

//   // 🧒 Generation 6 - Next Generation
//   // { id: 'your_son', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Your Son', generation: 6, width: NODE_WIDTH, height: NODE_HEIGHT } },
//   // { id: 'your_daughter', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Your Daughter', generation: 6, width: NODE_WIDTH, height: NODE_HEIGHT } },
//   // { id: 'cousin1_son', type: 'familyNode', position: { x: 0, y: 0 }, data: { name: 'Cousin 1 Son', generation: 6, width: NODE_WIDTH, height: NODE_HEIGHT } },
// ];

// export const initialEdges: Edge[] = [
//   // Gen1 → Gen2
//   { id: 'e_gggp_union', source: 'gg_grandpa', target: 'union_gggp' },
//   { id: 'e_gggm_union', source: 'gg_grandma', target: 'union_gggp' },
//   { id: 'e_union_g1', source: 'union_gggp', target: 'g_grandpa1' },
//   { id: 'e_union_g2', source: 'union_gggp', target: 'g_grandpa2' },

//   // Gen2 couples
//   { id: 'e_g1_union', source: 'g_grandpa1', target: 'union_g1' },
//   { id: 'e_gg1_union', source: 'g_grandma1', target: 'union_g1' },
//   { id: 'e_g2_union', source: 'g_grandpa2', target: 'union_g2' },
//   { id: 'e_gg2_union', source: 'g_grandma2', target: 'union_g2' },

//   // Gen2 → Gen3
//   { id: 'e_union_gp1', source: 'union_g1', target: 'grandpa1' },
//   { id: 'e_union_gp2', source: 'union_g2', target: 'grandpa2' },

//   // Gen3 couples
//   { id: 'e_gp1_union', source: 'grandpa1', target: 'union_gp1' },
//   { id: 'e_gm1_union', source: 'grandma1', target: 'union_gp1' },
//   { id: 'e_gp2_union', source: 'grandpa2', target: 'union_gp2' },
//   { id: 'e_gm2_union', source: 'grandma2', target: 'union_gp2' },

//   // Gen3 → Gen4 - Group parents together
//   { id: 'e_union_father', source: 'union_gp1', target: 'father' },
//   { id: 'e_union_mother', source: 'union_gp2', target: 'mother' },
//   { id: 'e_union_uncle', source: 'union_gp1', target: 'uncle' },
//   { id: 'e_union_aunt', source: 'union_gp2', target: 'aunt' },

//   // Gen4 couples
//   { id: 'e_father_union', source: 'father', target: 'union_parent' },
//   { id: 'e_mother_union', source: 'mother', target: 'union_parent' },
//   { id: 'e_uncle_union', source: 'uncle', target: 'union_uncle' },
//   { id: 'e_aunt_union', source: 'aunt', target: 'union_uncle' },

//   // Gen4 → Gen5
//   // { id: 'e_union_you', source: 'union_parent', target: 'you' },
//   // { id: 'e_union_bro', source: 'union_parent', target: 'brother' },
//   // { id: 'e_union_sis', source: 'union_parent', target: 'sister' },
//   // { id: 'e_union_c1', source: 'union_uncle', target: 'cousin1' },
//   // { id: 'e_union_c2', source: 'union_uncle', target: 'cousin2' },

//   // Gen5 → Gen6
//   // { id: 'e_you_son', source: 'you', target: 'your_son' },
//   // { id: 'e_you_daughter', source: 'you', target: 'your_daughter' },
//   // { id: 'e_c1_son', source: 'cousin1', target: 'cousin1_son' },
// ];

