export type ColumnSpan = 1 | 2 | 3;

export interface WidgetPref {
  key: string;        // Registry key
  order: number;      // 0..N ordering
  hidden: boolean;
  colSpan: ColumnSpan; // density hint at lg breakpoint
}

export interface DashboardLayoutPref {
  portal: string;     // e.g., 'user@hindu'
  userId: string;
  version: number;    // for migrations
  widgets: WidgetPref[];
}