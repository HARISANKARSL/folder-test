import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { 
  Search, Filter, Eye, Crop, Link, Flag, CheckCircle, Upload, 
  StickyNote, History, Settings, Download, ChevronDown, ChevronUp,
  MoreHorizontal, MessageSquare, Keyboard, Info, Target, Calendar,
  Users, FileText, BookOpen, Activity, AlertCircle
} from 'lucide-react';

const ParishRecords = () => {
  const [activeTab, setActiveTab] = useState('baptism');
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [linkTreeModalOpen, setLinkTreeModalOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [selectedRegister, setSelectedRegister] = useState(null);
  const [advancedFiltersExpanded, setAdvancedFiltersExpanded] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedEntries, setSelectedEntries] = useState([]);
  const [ocrEntries, setOcrEntries] = useState([
    { id: 1, name: "Maria Santos", confidence: 92, position: { x: 10, y: 15 } },
    { id: 2, name: "João Silva", confidence: 78, position: { x: 10, y: 45 } },
    { id: 3, name: "Ana Costa", confidence: 95, position: { x: 10, y: 75 } }
  ]);

  const registerData = {
    baptism: [
      { id: 1, name: "St. Mary's Parish - Baptism 1952", pages: 156, year: 1952, language: "English", verified: 142, ocrAccuracy: 89 },
      { id: 2, name: "Sacred Heart Church - Baptism 1963", pages: 98, year: 1963, language: "Malayalam", verified: 76, ocrAccuracy: 91 },
      { id: 3, name: "St. Joseph's Parish - Baptism 1975", pages: 203, year: 1975, language: "English", verified: 198, ocrAccuracy: 87 }
    ],
    marriage: [
      { id: 4, name: "St. Mary's Parish - Marriage 1955", pages: 87, year: 1955, language: "English", verified: 82, ocrAccuracy: 93 },
      { id: 5, name: "Sacred Heart Church - Marriage 1968", pages: 124, year: 1968, language: "Malayalam", verified: 101, ocrAccuracy: 85 }
    ],
    burial: [
      { id: 6, name: "St. Mary's Parish - Burial 1960", pages: 45, year: 1960, language: "English", verified: 41, ocrAccuracy: 88 }
    ],
    confirmation: [
      { id: 7, name: "St. Mary's Parish - Confirmation 1965", pages: 78, year: 1965, language: "English", verified: 65, ocrAccuracy: 90 }
    ],
    membership: [
      { id: 8, name: "St. Mary's Parish - Membership 1950", pages: 234, year: 1950, language: "English", verified: 201, ocrAccuracy: 86 }
    ]
  };

  const parishStats = {
    registersScanned: 312,
    recordsVerified: 4560,
    linkedToTrees: 2840,
    certificatesIssued: 1234,
    avgOcrMatch: 87
  };

  const getConfidenceColor = (confidence) => {
    if (confidence > 85) return "text-green-600 bg-green-50";
    if (confidence >= 60) return "text-amber-600 bg-amber-50";
    return "text-red-600 bg-red-50";
  };

  const currentRecords = registerData[activeTab] || [];

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Banner Header */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <h1 className="text-2xl font-bold text-blue-900 mb-2">Parish Records</h1>
            <p className="text-blue-700">Explore and validate sacrament records of your church community.</p>
            <p className="text-sm text-blue-600 mt-2">312 scanned registers available</p>
          </CardContent>
        </Card>

        {/* Parish Statistics Card */}
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-green-900 flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Parish Records Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-800">{parishStats.registersScanned}</div>
                <div className="text-sm text-green-600">Registers Scanned</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-800">{parishStats.recordsVerified.toLocaleString()}</div>
                <div className="text-sm text-blue-600">Records Verified</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-800">{parishStats.linkedToTrees.toLocaleString()}</div>
                <div className="text-sm text-purple-600">Linked to Trees</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-800">{parishStats.certificatesIssued.toLocaleString()}</div>
                <div className="text-sm text-orange-600">Certificates Issued</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-800">{parishStats.avgOcrMatch}%</div>
                <div className="text-sm text-indigo-600">Avg. OCR Match</div>
              </div>
            </div>
          </CardContent>
        </Card>

      {/* Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input placeholder="Search by name..." className="w-full" />
            </div>
            <Input placeholder="Parents' names" className="md:w-48" />
            <Select>
              <SelectTrigger className="md:w-32">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1950-1960">1950-1960</SelectItem>
                <SelectItem value="1960-1970">1960-1970</SelectItem>
                <SelectItem value="1970-1980">1970-1980</SelectItem>
              </SelectContent>
            </Select>
            <Button className="md:w-32">
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Filters & Register List */}
        <div className="lg:col-span-1 space-y-4">
          {/* Sacrament Tabs */}
          <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); setSelectedRegister(null); }}>
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-1 lg:flex lg:flex-col lg:h-auto gap-1">
              <TabsTrigger value="baptism" className="text-blue-600 data-[state=active]:bg-blue-100">
                💧 Baptism
              </TabsTrigger>
              <TabsTrigger value="marriage" className="text-yellow-600 data-[state=active]:bg-yellow-100">
                💍 Marriage
              </TabsTrigger>
              <TabsTrigger value="burial" className="text-gray-600 data-[state=active]:bg-gray-100">
                ⚰️ Burial
              </TabsTrigger>
              <TabsTrigger value="confirmation" className="text-green-600 data-[state=active]:bg-green-100">
                ✝️ Confirmation
              </TabsTrigger>
              <TabsTrigger value="membership" className="text-purple-600 data-[state=active]:bg-purple-100">
                👥 Membership
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Diocese" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kochi">Kochi Archdiocese</SelectItem>
                  <SelectItem value="trivandrum">Trivandrum</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="malayalam">Malayalam</SelectItem>
                  <SelectItem value="tamil">Tamil</SelectItem>
                  <SelectItem value="latin">Latin</SelectItem>
                </SelectContent>
              </Select>
              
              {/* Advanced Filters */}
              <Accordion type="single" collapsible>
                <AccordionItem value="advanced-filters">
                  <AccordionTrigger className="text-sm font-medium">
                    Advanced Filters
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3">
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Event Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="first-communion">First Communion</SelectItem>
                        <SelectItem value="confirmation">Confirmation</SelectItem>
                        <SelectItem value="marriage-blessing">Marriage Blessing</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Priest Name" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fr-thomas">Fr. Thomas</SelectItem>
                        <SelectItem value="fr-john">Fr. John</SelectItem>
                        <SelectItem value="fr-maria">Fr. Maria</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Page Range</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input placeholder="From" type="number" />
                        <Input placeholder="To" type="number" />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">Save Preset</Button>
                      <Select>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Load Preset" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="burials-1950s">Burials 1950s</SelectItem>
                          <SelectItem value="marriages-recent">Recent Marriages</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

          {/* Register List */}
          <div className="space-y-2">
            {currentRecords.map((register) => (
              <Card 
                key={register.id} 
                className={`cursor-pointer hover:shadow-md transition-shadow ${selectedRegister?.id === register.id ? 'ring-2 ring-blue-500' : ''}`}
                onClick={() => setSelectedRegister(register)}
              >
                <CardContent className="p-3">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-sm">{register.name}</h4>
                    <div className="flex gap-1">
                      <Tooltip>
                        <TooltipTrigger>
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={(e) => {
                            e.stopPropagation();
                            setNotesModalOpen(true);
                          }}>
                            <StickyNote className="h-3 w-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>View/Edit Notes</TooltipContent>
                      </Tooltip>
                      <Select>
                        <SelectTrigger className="h-6 w-6 p-0 border-none" onClick={(e) => e.stopPropagation()}>
                          <MoreHorizontal className="h-3 w-3" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bulk-verify">Bulk Verify</SelectItem>
                          <SelectItem value="export-all">Export All to Vault</SelectItem>
                          <SelectItem value="assign-diocese">Assign to Diocese</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">{register.pages} pages</span>
                      <Badge variant="outline" className="text-xs">{register.language}</Badge>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-green-600">{register.verified} verified</span>
                      <Badge className={`text-xs ${getConfidenceColor(register.ocrAccuracy)}`}>
                        {register.ocrAccuracy}% OCR
                      </Badge>
                    </div>
                    <Progress value={(register.verified / register.pages) * 100} className="h-1" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Panel - Viewer */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="h-[600px]">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <CardTitle>Register Viewer</CardTitle>
                  {selectedRegister && (
                    <Badge className={getConfidenceColor(92)}>
                      92% OCR Confidence
                    </Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <Tooltip>
                    <TooltipTrigger>
                      <Button size="sm" variant="outline" onClick={() => setAuditModalOpen(true)}>
                        <History className="h-4 w-4 mr-1" />
                        History
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>View Edit History</TooltipContent>
                  </Tooltip>
                  <Button size="sm" variant="outline" onClick={() => setCropModalOpen(true)}>
                    <Crop className="h-4 w-4 mr-1" />
                    Crop & Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setLinkTreeModalOpen(true)}>
                    <Link className="h-4 w-4 mr-1" />
                    Link to Tree
                  </Button>
                  <Button size="sm" variant="outline">
                    <Flag className="h-4 w-4 mr-1" />
                    Flag Duplicate
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setVerifyModalOpen(true)}>
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Verify
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="h-full flex">
              <div className="flex-1 bg-gray-100 rounded-lg flex items-center justify-center relative">
                {selectedRegister ? (
                  <div className="relative w-full h-full">
                    <div className="absolute inset-4 bg-white rounded shadow-lg flex items-center justify-center">
                      <div className="text-center">
                        <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">{selectedRegister.name}</p>
                        <p className="text-sm text-gray-500">High-resolution scan with OCR overlay</p>
                        {/* OCR entries overlay */}
                        {ocrEntries.map((entry) => (
                          <div
                            key={entry.id}
                            className={`absolute bg-blue-500/20 border-2 border-blue-500 rounded p-1 ${getConfidenceColor(entry.confidence)}`}
                            style={{
                              top: `${entry.position.y}%`,
                              left: `${entry.position.x}%`,
                              transform: 'translate(-50%, -50%)'
                            }}
                          >
                            <span className="text-xs font-medium">{entry.name}</span>
                            <div className="text-xs">{entry.confidence}%</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* User feedback indicator */}
                    <Button
                      size="sm"
                      variant="outline"
                      className="absolute top-2 right-2 bg-orange-50 border-orange-200"
                      onClick={() => setFeedbackModalOpen(true)}
                    >
                      <MessageSquare className="h-4 w-4 mr-1" />
                      Feedback (2)
                    </Button>
                  </div>
                ) : (
                  <div className="w-full h-full p-4 overflow-auto">
                    <div className="bg-white rounded-lg shadow-sm border">
                      <div className="p-3 border-b flex items-center justify-between">
                        <h4 className="font-medium text-sm">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Registers</h4>
                        <Badge variant="outline" className="text-xs">{currentRecords.length} items</Badge>
                      </div>
                      <div className="w-full overflow-x-auto">
                        <table className="min-w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="text-left px-3 py-2 font-medium text-gray-600">Name</th>
                              <th className="text-left px-3 py-2 font-medium text-gray-600">Year</th>
                              <th className="text-left px-3 py-2 font-medium text-gray-600">Pages</th>
                              <th className="text-left px-3 py-2 font-medium text-gray-600">Language</th>
                              <th className="text-left px-3 py-2 font-medium text-gray-600">Verified</th>
                              <th className="text-left px-3 py-2 font-medium text-gray-600">OCR</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentRecords.map((r) => (
                              <tr 
                                key={r.id} 
                                className="hover:bg-gray-50 cursor-pointer"
                                onClick={() => setSelectedRegister(r)}
                              >
                                <td className="px-3 py-2 text-gray-800">{r.name}</td>
                                <td className="px-3 py-2 text-gray-600">{r.year}</td>
                                <td className="px-3 py-2 text-gray-600">{r.pages}</td>
                                <td className="px-3 py-2"><Badge variant="outline" className="text-xs">{r.language}</Badge></td>
                                <td className="px-3 py-2 text-green-700">{r.verified}</td>
                                <td className="px-3 py-2">
                                  <Badge className={`text-xs ${getConfidenceColor(r.ocrAccuracy)}`}>{r.ocrAccuracy}%</Badge>
                                </td>
                              </tr>
                            ))}
                            {currentRecords.length === 0 && (
                              <tr>
                                <td className="px-3 py-6 text-center text-gray-500" colSpan={6}>
                                  No registers found for this category
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* OCR Entry Navigator */}
              {selectedRegister && (
                <div className="w-48 ml-4 space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Detected Entries
                  </h4>
                  <div className="space-y-1 max-h-96 overflow-y-auto">
                    {ocrEntries.map((entry) => (
                      <Card
                        key={entry.id}
                        className={`p-2 cursor-pointer hover:bg-gray-50 ${getConfidenceColor(entry.confidence)}`}
                        onClick={() => {
                          // Scroll to entry logic would go here
                        }}
                      >
                        <div className="text-xs font-medium">{entry.name}</div>
                        <div className="text-xs text-gray-500">{entry.confidence}% confidence</div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Keyboard Shortcuts Button */}
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={() => setShortcutsModalOpen(true)}>
              <Keyboard className="h-4 w-4 mr-1" />
              Shortcuts
            </Button>
          </div>
        </div>
      </div>

      {/* Crop Modal */}
      <Dialog open={cropModalOpen} onOpenChange={setCropModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Crop & Save Entry</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input placeholder="Full name" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Parents</label>
              <Input placeholder="Parents' names" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Date of Sacrament</label>
              <Input type="date" className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Sacrament Type</label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="baptism">Baptism</SelectItem>
                  <SelectItem value="marriage">Marriage</SelectItem>
                  <SelectItem value="burial">Burial</SelectItem>
                  <SelectItem value="confirmation">Confirmation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setCropModalOpen(false)}>Cancel</Button>
            <Button>Save Crop</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Link Tree Modal */}
      <Dialog open={linkTreeModalOpen} onOpenChange={setLinkTreeModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Link to Family Tree</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Search user by name or email" />
            <div className="bg-gray-100 h-48 rounded-lg flex items-center justify-center">
              <p className="text-gray-600">Tree Mini-Map Preview</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium">Match Suggestion</p>
              <p className="text-sm text-blue-700">Anna Thomas (b.1952) in Tree ID #921 - 89% confidence</p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setLinkTreeModalOpen(false)}>Cancel</Button>
            <Button>Attach to Lineage</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Verify Certificate Modal */}
      <Dialog open={verifyModalOpen} onOpenChange={setVerifyModalOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Verify Certificate</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Parish Register</h4>
              <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center">
                <p className="text-gray-600">Scanned register image</p>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">User Certificate</h4>
              <div className="bg-gray-100 h-64 rounded-lg flex items-center justify-center">
                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                <p className="text-gray-600">Upload certificate</p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="p-3 bg-green-50 rounded-lg mb-4">
              <p className="text-sm font-medium text-green-800">OCR Confidence Score: 93% Match</p>
            </div>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Trust Name field</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Trust Date field</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">Trust Sacrament Type</span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setVerifyModalOpen(false)}>Cancel</Button>
            <Button>Approve & Sign</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Notes Modal */}
      <Dialog open={notesModalOpen} onOpenChange={setNotesModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Parish Record Notes</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Record Notes</label>
              <Textarea 
                placeholder="Add notes about this record (e.g., illegible names, corrections needed...)" 
                className="mt-1 min-h-24"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Tags</label>
                <Input placeholder="illegible, corrected, reviewed" className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Annotated by</label>
                <Input value="Fr. Thomas" disabled className="mt-1" />
              </div>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800">Suggested Clarification from User</h4>
              <p className="text-sm text-blue-700 mt-1">"The name appears to be 'Maria' not 'Mario' based on family records"</p>
              <div className="flex gap-2 mt-2">
                <Button size="sm" variant="outline">Accept Suggestion</Button>
                <Button size="sm" variant="outline">Request More Info</Button>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setNotesModalOpen(false)}>Cancel</Button>
            <Button>Save Notes</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Audit Log Modal */}
      <Dialog open={auditModalOpen} onOpenChange={setAuditModalOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Edit History & Audit Log</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="border rounded-lg">
              <div className="p-4 border-b bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium">Name field updated</h4>
                    <p className="text-sm text-gray-600">Changed from "Mario" to "Maria"</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div>Fr. Thomas</div>
                    <div>2 hours ago</div>
                  </div>
                </div>
              </div>
              <div className="p-4 border-b">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium">Record verified</h4>
                    <p className="text-sm text-gray-600">OCR confidence approved at 92%</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div>Fr. John</div>
                    <div>1 day ago</div>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium">Record created</h4>
                    <p className="text-sm text-gray-600">Initial OCR scan completed</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div>System</div>
                    <div>3 days ago</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" size="sm">
                <History className="h-4 w-4 mr-1" />
                Revert to Previous Version
              </Button>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAuditModalOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* User Feedback Modal */}
      <Dialog open={feedbackModalOpen} onOpenChange={setFeedbackModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>User Feedback on Record Accuracy</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="border rounded-lg p-4 bg-yellow-50">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-medium text-yellow-800">Maria Santos (Family Member)</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    "The baptism date should be July 15, 1952, not July 5th. I have the original certificate."
                  </p>
                  <p className="text-xs text-yellow-600 mt-2">Submitted 2 hours ago</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">Approve & Edit</Button>
                  <Button size="sm" variant="outline">Request Photo</Button>
                  <Button size="sm" variant="outline">Forward to Diocese</Button>
                </div>
              </div>
            </div>
            <div className="border rounded-lg p-4 bg-blue-50">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-medium text-blue-800">João Silva (Descendant)</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    "This record is for my great-grandfather. The surname spelling is correct."
                  </p>
                  <p className="text-xs text-blue-600 mt-2">Submitted 1 day ago</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">Mark as Verified</Button>
                  <Button size="sm" variant="outline">Thank User</Button>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setFeedbackModalOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Keyboard Shortcuts Modal */}
      <Dialog open={shortcutsModalOpen} onOpenChange={setShortcutsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Keyboard Shortcuts</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Verify entry</span>
              <Badge variant="outline">V</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Crop & Save</span>
              <Badge variant="outline">C</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Link to Tree</span>
              <Badge variant="outline">L</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Flag Duplicate</span>
              <Badge variant="outline">F</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Scroll through entries</span>
              <Badge variant="outline">↑↓</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Open shortcuts</span>
              <Badge variant="outline">?</Badge>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShortcutsModalOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </TooltipProvider>
  );
};

export default ParishRecords;