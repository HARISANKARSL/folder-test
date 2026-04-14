import { Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { BahiBook } from './Bookshelf';

interface BookTileProps {
  book: BahiBook;
  onClick: (book: BahiBook) => void;
}

export default function BookTile({ book, onClick }: BookTileProps) {
  // Extract additional details from documentData
  const uploadedDate = book.documentData?.createdAt
    ? new Date(book.documentData.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : '';

  // Get status display info
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return { label: 'Completed', className: 'bg-green-100 text-green-800' };
      case 'processing':
        return { label: 'Processing', className: 'bg-yellow-100 text-yellow-800' };
      case 'partial':
        return { label: 'Partial', className: 'bg-orange-100 text-orange-800' };
      default:
        return { label: status, className: 'bg-gray-100 text-gray-800' };
    }
  };

  const statusInfo = getStatusBadge(book.status);

  return (
    <Card className="border-2 border-white rounded-2xl bg-[#D4E8DC] hover:shadow-lg transition-all duration-200 min-h-[200px]">
      <CardContent className="p-5 space-y-3 flex flex-col h-full">
        {/* Title (document_name) */}
        <h3 className="text-base font-semibold text-gray-800 leading-tight">
          {book.title}
        </h3>

        {/* Status */}
        <Badge className={`w-fit ${statusInfo.className}`}>
          {statusInfo.label}
        </Badge>

        {/* Created Date (createdAt) */}
        {uploadedDate && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4 flex-shrink-0" />
            <span>{uploadedDate}</span>
          </div>
        )}

        {/* Spacer to push button to bottom */}
        <div className="flex-1" />

        {/* Open Button */}
        <Button
          onClick={() => onClick(book)}
          className="w-full h-11 text-sm font-medium bg-teal-700 hover:bg-teal-800 rounded-lg"
        >
          Open Bahi
        </Button>
      </CardContent>
    </Card>
  );
}