import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Eye, AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface OCRJob {
  id: string;
  bookName: string;
  status: 'processing' | 'completed' | 'error' | 'queued';
  progress: number;
  pagesProcessed: number;
  totalPages: number;
  startTime: string;
  estimatedCompletion?: string;
  accuracy?: number;
}

const HGBahiOCRStatus: React.FC = () => {
  const ocrJobs: OCRJob[] = [
    {
      id: '1',
      bookName: 'Sharma Family Ledger',
      status: 'completed',
      progress: 100,
      pagesProcessed: 156,
      totalPages: 156,
      startTime: '2 hours ago',
      accuracy: 94
    },
    {
      id: '2',
      bookName: 'Gupta Vansh Records',
      status: 'processing',
      progress: 67,
      pagesProcessed: 136,
      totalPages: 203,
      startTime: '1 hour ago',
      estimatedCompletion: '25 minutes'
    },
    {
      id: '3',
      bookName: 'Verma Heritage Book',
      status: 'queued',
      progress: 0,
      pagesProcessed: 0,
      totalPages: 89,
      startTime: 'Pending'
    },
    {
      id: '4',
      bookName: 'Singh Ancestral Records',
      status: 'error',
      progress: 45,
      pagesProcessed: 120,
      totalPages: 267,
      startTime: '3 hours ago'
    }
  ];

  const getStatusIcon = (status: OCRJob['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'processing':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'queued':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: OCRJob['status']) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'processing':
        return 'secondary';
      case 'error':
        return 'destructive';
      case 'queued':
        return 'outline';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="h-5 w-5" />
          OCR Processing Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {ocrJobs.map((job) => (
            <div key={job.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {getStatusIcon(job.status)}
                  <span className="font-medium text-sm">{job.bookName}</span>
                </div>
                <Badge variant={getStatusColor(job.status)} className="text-xs">
                  {job.status}
                </Badge>
              </div>

              {job.status === 'processing' || job.status === 'completed' ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Progress</span>
                    <span>{job.pagesProcessed}/{job.totalPages} pages</span>
                  </div>
                  <Progress value={job.progress} className="h-2" />
                  
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Started: {job.startTime}</span>
                    {job.estimatedCompletion && (
                      <span>ETA: {job.estimatedCompletion}</span>
                    )}
                    {job.accuracy && (
                      <span>Accuracy: {job.accuracy}%</span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Pages: {job.totalPages}</span>
                    <span>Started: {job.startTime}</span>
                  </div>
                </div>
              )}

              {job.status === 'completed' && (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    <Eye className="h-3 w-3 mr-1" />
                    Review Results
                  </Button>
                  <Button size="sm" variant="outline">
                    Download
                  </Button>
                </div>
              )}

              {job.status === 'error' && (
                <div className="mt-3">
                  <Button size="sm" variant="outline" className="w-full">
                    Retry Processing
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default HGBahiOCRStatus;