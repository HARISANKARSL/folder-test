// export interface FamilyNodeData {
//   name: string;
//   generation: number;
//   gender: string;
//   width?: number;
//   height?: number;
// }

export interface UnionNodeData {
  width?: number;
  height?: number;
}

export interface FamilyNodeData {
  familyKey: string;
  name: string;
  gender: 'male' | 'female' | 'पुरुष' | 'महिला';
  birthYear?: number | null;
  deathYear?: number | null;
  isSelf?: boolean;

  width: number;
  height: number;

  // 🔥 NEW
  isShadow?: boolean;
  isOrphan?: boolean;
  isHighlighted?: boolean;
}


export type AppNodeData = FamilyNodeData | UnionNodeData;