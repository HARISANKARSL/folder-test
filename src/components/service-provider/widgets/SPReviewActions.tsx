import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Download, MessageCircle, UserPlus, Flag, Star, Send } from 'lucide-react';
import { SPRating } from '@/types/service';
import { toast } from '@/hooks/use-toast';

interface SPReviewActionsProps {
  onRequestReview: (customerEmail: string, message: string) => void;
  onExportReviews: (format: string, dateRange: string) => void;
  selectedReview?: SPRating | null;
  onRespondToReview: (reviewId: number, response: string) => void;
  onReportReview: (reviewId: number, reason: string) => void;
}

const SPReviewActions: React.FC<SPReviewActionsProps> = ({
  onRequestReview,
  onExportReviews,
  selectedReview,
  onRespondToReview,
  onReportReview
}) => {
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [respondModalOpen, setRespondModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  
  const [customerEmail, setCustomerEmail] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [response, setResponse] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [exportFormat, setExportFormat] = useState('csv');
  const [exportDateRange, setExportDateRange] = useState('last-month');

  React.useEffect(() => {
    if (selectedReview) {
      setRespondModalOpen(true);
    }
  }, [selectedReview]);

  const handleRequestReview = () => {
    if (!customerEmail.trim()) {
      toast({
        title: "Email required",
        description: "Please enter a customer email address."
      });
      return;
    }

    onRequestReview(customerEmail, requestMessage);
    toast({
      title: "Review request sent",
      description: `A review request has been sent to ${customerEmail}.`
    });
    setRequestModalOpen(false);
    setCustomerEmail('');
    setRequestMessage('');
  };

  const handleRespondToReview = () => {
    if (!selectedReview || !response.trim()) {
      toast({
        title: "Response required",
        description: "Please enter a response to the review."
      });
      return;
    }

    onRespondToReview(selectedReview.id, response);
    toast({
      title: "Response posted",
      description: "Your response has been posted to the review."
    });
    setRespondModalOpen(false);
    setResponse('');
  };

  const handleReportReview = () => {
    if (!selectedReview || !reportReason.trim()) {
      toast({
        title: "Reason required",
        description: "Please select a reason for reporting this review."
      });
      return;
    }

    onReportReview(selectedReview.id, reportReason);
    toast({
      title: "Review reported",
      description: "The review has been reported for review by our team."
    });
    setReportModalOpen(false);
    setReportReason('');
  };

  const handleExportReviews = () => {
    onExportReviews(exportFormat, exportDateRange);
    toast({
      title: "Export started",
      description: "Your reviews export is being prepared for download."
    });
    setExportModalOpen(false);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'
          }`}
        />
      );
    }
    return stars;
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Review Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button
              onClick={() => setRequestModalOpen(true)}
              className="flex items-center gap-2"
            >
              <UserPlus className="h-4 w-4" />
              Request Review
            </Button>

            <Button
              variant="outline"
              onClick={() => setExportModalOpen(true)}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export Reviews
            </Button>

            <Button
              variant="outline"
              onClick={() => setReportModalOpen(true)}
              className="flex items-center gap-2"
            >
              <Flag className="h-4 w-4" />
              Report Issue
            </Button>

            <div className="flex items-center justify-center text-sm text-muted-foreground">
              More actions available per review
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Request Review Modal */}
      <Dialog open={requestModalOpen} onOpenChange={setRequestModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Request Customer Review
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="customer-email">Customer Email</Label>
              <Input
                id="customer-email"
                type="email"
                placeholder="customer@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="request-message">Custom Message (Optional)</Label>
              <Textarea
                id="request-message"
                placeholder="We'd love to hear about your experience..."
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setRequestModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleRequestReview}>
                <Send className="h-4 w-4 mr-2" />
                Send Request
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Respond to Review Modal */}
      <Dialog open={respondModalOpen} onOpenChange={setRespondModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Respond to Review
            </DialogTitle>
          </DialogHeader>

          {selectedReview && (
            <div className="space-y-4">
              {/* Review Summary */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium">{selectedReview.yajmanName}</span>
                  <div className="flex items-center gap-1">
                    {renderStars(selectedReview.rating)}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  {selectedReview.service}
                </p>
                <p className="text-sm">{selectedReview.review}</p>
              </div>

              <div>
                <Label htmlFor="response">Your Response</Label>
                <Textarea
                  id="response"
                  placeholder="Thank you for your feedback..."
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setRespondModalOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleRespondToReview}>
                  <Send className="h-4 w-4 mr-2" />
                  Post Response
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Export Reviews Modal */}
      <Dialog open={exportModalOpen} onOpenChange={setExportModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Reviews
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="export-format">Export Format</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="pdf">PDF Report</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="date-range">Date Range</Label>
              <Select value={exportDateRange} onValueChange={setExportDateRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last-week">Last Week</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="last-quarter">Last Quarter</SelectItem>
                  <SelectItem value="last-year">Last Year</SelectItem>
                  <SelectItem value="all-time">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setExportModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleExportReviews}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Report Review Modal */}
      <Dialog open={reportModalOpen} onOpenChange={setReportModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Flag className="h-5 w-5" />
              Report Review
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="report-reason">Reason for Reporting</Label>
              <Select value={reportReason} onValueChange={setReportReason}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spam">Spam or Fake Review</SelectItem>
                  <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                  <SelectItem value="harassment">Harassment or Abuse</SelectItem>
                  <SelectItem value="defamation">Defamatory Content</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setReportModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleReportReview} variant="destructive">
                <Flag className="h-4 w-4 mr-2" />
                Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SPReviewActions;