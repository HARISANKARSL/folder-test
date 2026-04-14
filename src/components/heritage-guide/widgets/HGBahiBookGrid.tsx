import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Upload, Download, Search, Eye } from 'lucide-react';

interface BahiBook {
  id: string;
  name: string;
  family: string;
  pages: number;
  status: 'completed' | 'scanning' | 'pending';
  lastUpdated: string;
  thumbnail?: string;
}

const HGBahiBookGrid: React.FC = () => {
  const bahiBooks: BahiBook[] = [
    {
      id: '1',
      name: 'Sharma Family Ledger',
      family: 'Sharma',
      pages: 156,
      status: 'completed',
      lastUpdated: '2 days ago'
    },
    {
      id: '2',
      name: 'Gupta Vansh Records',
      family: 'Gupta',
      pages: 203,
      status: 'scanning',
      lastUpdated: '1 hour ago'
    },
    {
      id: '3',
      name: 'Verma Heritage Book',
      family: 'Verma',
      pages: 89,
      status: 'pending',
      lastUpdated: '1 week ago'
    },
    {
      id: '4',
      name: 'Singh Ancestral Records',
      family: 'Singh',
      pages: 267,
      status: 'completed',
      lastUpdated: '3 days ago'
    }
  ];

  const getStatusColor = (status: BahiBook['status']) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'scanning':
        return 'secondary';
      case 'pending':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Bahi Books Collection
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          {bahiBooks.map((book) => (
            <div
              key={book.id}
              className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">{book.name}</h4>
                  <p className="text-sm text-muted-foreground">{book.family} Family</p>
                </div>
                <Badge variant={getStatusColor(book.status)} className="text-xs">
                  {book.status}
                </Badge>
              </div>
              
              <div className="flex justify-between items-center text-xs text-muted-foreground mb-3">
                <span>{book.pages} pages</span>
                <span>Updated {book.lastUpdated}</span>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  <Eye className="h-3 w-3 mr-1" />
                  View
                </Button>
                <Button size="sm" variant="outline">
                  <Download className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="outline">
                  <Search className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t">
          <Button className="w-full">
            <Upload className="h-4 w-4 mr-2" />
            Upload New Bahi Book
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGBahiBookGrid;