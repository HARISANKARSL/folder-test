import React from 'react';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table';
import { ResponsiveCard } from './ResponsiveCard';

interface Column {
  key: string;
  label: string;
  className?: string;
  responsive?: 'always' | 'sm' | 'md' | 'lg' | 'xl';
}

interface ResponsiveTableProps {
  columns: Column[];
  data: Record<string, any>[];
  className?: string;
  cardView?: boolean;
  onRowClick?: (row: Record<string, any>) => void;
  renderCard?: (row: Record<string, any>) => React.ReactNode;
}

export const ResponsiveTable = ({ 
  columns,
  data,
  className,
  cardView = false,
  onRowClick,
  renderCard
}: ResponsiveTableProps) => {
  if (cardView) {
    return (
      <div className="block md:hidden space-y-4">
        {data.map((row, index) => (
          <ResponsiveCard 
            key={index}
            interactive={!!onRowClick}
            className={onRowClick ? "cursor-pointer" : ""}
            onClick={() => onRowClick?.(row)}
          >
            {renderCard ? renderCard(row) : (
              <div className="space-y-2">
                {columns.map((column) => (
                  <div key={column.key} className="flex justify-between">
                    <span className="font-medium text-sm text-muted-foreground">
                      {column.label}:
                    </span>
                    <span className="text-sm">{row[column.key]}</span>
                  </div>
                ))}
              </div>
            )}
          </ResponsiveCard>
        ))}
      </div>
    );
  }

  const getColumnClasses = (responsive?: Column['responsive']) => {
    switch (responsive) {
      case 'sm': return 'hidden sm:table-cell';
      case 'md': return 'hidden md:table-cell';
      case 'lg': return 'hidden lg:table-cell';
      case 'xl': return 'hidden xl:table-cell';
      default: return '';
    }
  };

  return (
    <div className="hidden md:block">
      <Table className={className}>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead 
                key={column.key}
                className={cn(
                  getColumnClasses(column.responsive),
                  column.className
                )}
              >
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, index) => (
            <TableRow 
              key={index}
              className={onRowClick ? "cursor-pointer hover:bg-muted/50" : ""}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((column) => (
                <TableCell 
                  key={column.key}
                  className={cn(
                    getColumnClasses(column.responsive),
                    column.className
                  )}
                >
                  {row[column.key]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ResponsiveTable;