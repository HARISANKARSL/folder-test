import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Download, FileText, Table as TableIcon, BarChart3 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface SPEarningsExportsProps {
  onExport: (format: string, dateRange: string, reportType: string) => void;
}

const SPEarningsExports: React.FC<SPEarningsExportsProps> = ({ onExport }) => {
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('csv');
  const [dateRange, setDateRange] = useState('last-month');
  const [reportType, setReportType] = useState('transactions');

  const handleExport = () => {
    onExport(exportFormat, dateRange, reportType);
    toast({
      title: "Export started",
      description: `Your ${reportType} report is being prepared for download.`
    });
    setExportModalOpen(false);
  };

  const getReportDescription = (type: string) => {
    switch (type) {
      case 'transactions': return 'Detailed transaction history with customer info and dates';
      case 'summary': return 'Monthly earnings summary with growth analysis';
      case 'breakdown': return 'Service-wise earnings breakdown with performance metrics';
      case 'tax': return 'Tax-ready report with all required business information';
      default: return '';
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'csv': return <TableIcon className="h-4 w-4" />;
      case 'excel': return <TableIcon className="h-4 w-4" />;
      case 'pdf': return <FileText className="h-4 w-4" />;
      default: return <Download className="h-4 w-4" />;
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {/* Quick Export Buttons */}
            <div className="space-y-3">
              <h4 className="font-medium">Quick Exports</h4>
              
              <Button
                variant="outline"
                onClick={() => {
                  onExport('csv', 'last-month', 'transactions');
                  toast({ title: "Export started", description: "Last month's transactions are being prepared." });
                }}
                className="w-full justify-start gap-2"
              >
                <TableIcon className="h-4 w-4" />
                Last Month Transactions (CSV)
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  onExport('pdf', 'last-quarter', 'summary');
                  toast({ title: "Export started", description: "Quarterly summary report is being prepared." });
                }}
                className="w-full justify-start gap-2"
              >
                <FileText className="h-4 w-4" />
                Quarterly Summary (PDF)
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  onExport('excel', 'current-year', 'tax');
                  toast({ title: "Export started", description: "Annual tax report is being prepared." });
                }}
                className="w-full justify-start gap-2"
              >
                <BarChart3 className="h-4 w-4" />
                Annual Tax Report (Excel)
              </Button>
            </div>

            {/* Custom Export */}
            <div className="space-y-3">
              <h4 className="font-medium">Custom Export</h4>
              <p className="text-sm text-muted-foreground">
                Generate custom reports with specific date ranges and formats
              </p>
              
              <Button
                onClick={() => setExportModalOpen(true)}
                className="w-full"
              >
                <Download className="h-4 w-4 mr-2" />
                Custom Export
              </Button>
            </div>
          </div>

          {/* Export Info */}
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">Export Information</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• All exports include transaction fees and net amounts</p>
              <p>• PDF reports include charts and visual summaries</p>
              <p>• Tax reports are GST-compliant and audit-ready</p>
              <p>• Large exports may take a few minutes to process</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Custom Export Modal */}
      <Dialog open={exportModalOpen} onOpenChange={setExportModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Custom Export
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Report Type */}
            <div className="space-y-2">
              <Label htmlFor="report-type">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="transactions">Transaction History</SelectItem>
                  <SelectItem value="summary">Earnings Summary</SelectItem>
                  <SelectItem value="breakdown">Service Breakdown</SelectItem>
                  <SelectItem value="tax">Tax Report</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {getReportDescription(reportType)}
              </p>
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <Label htmlFor="date-range">Date Range</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last-week">Last Week</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="last-quarter">Last Quarter</SelectItem>
                  <SelectItem value="current-year">Current Year</SelectItem>
                  <SelectItem value="last-year">Last Year</SelectItem>
                  <SelectItem value="all-time">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Export Format */}
            <div className="space-y-2">
              <Label htmlFor="export-format">Export Format</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">
                    <div className="flex items-center gap-2">
                      <TableIcon className="h-4 w-4" />
                      CSV (Comma Separated)
                    </div>
                  </SelectItem>
                  <SelectItem value="excel">
                    <div className="flex items-center gap-2">
                      <TableIcon className="h-4 w-4" />
                      Excel (.xlsx)
                    </div>
                  </SelectItem>
                  <SelectItem value="pdf">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      PDF Report
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Preview Info */}
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                {getFormatIcon(exportFormat)}
                <span className="font-medium">
                  {reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report
                </span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground capitalize">
                  {dateRange.replace('-', ' ')}
                </span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground uppercase">
                  {exportFormat}
                </span>
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setExportModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Generate Export
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SPEarningsExports;