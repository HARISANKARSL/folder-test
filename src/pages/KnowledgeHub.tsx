import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Search,
  Mic,
  BarChart3,
  Download,
  Upload,
  Grid3x3,
  List,
  Camera,
  FileText,
  Video,
  Music,
  CircleUserRound,
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
  Calendar
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const KnowledgeHub = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedTab, setSelectedTab] = useState('all');

  // Statistics data
  const stats = [
    { label: 'Total Items', value: '1,247' },
    { label: 'Stories Written', value: '189' },
    { label: 'Family Members', value: '42' },
    { label: 'Storage Used', value: '8.4 GB' }
  ];

  // Content type counts
  const contentTypes = [
    { id: 'all', label: 'All Types', count: 1247, icon: Grid3x3 },
    { id: 'photos', label: 'Photos', count: 847, icon: Camera },
    { id: 'documents', label: 'Documents', count: 123, icon: FileText },
    { id: 'audio', label: 'Audio', count: 56, icon: Music },
    { id: 'videos', label: 'Videos', count: 34, icon: Video }
  ];

  // Sample content items
  const contentItems = [
    {
      id: 1,
      title: 'Marriage Ceremony - 1995',
      date: 'March 15, 1995',
      location: 'Mumbai',
      type: 'photos',
      icon: Camera,
      tags: ['wedding', 'family', 'ceremony'],
      privacy: 'Family',
      status: 'verified'
    },
    {
      id: 2,
      title: 'Birth Certificate - John Doe',
      date: 'January 12, 1970',
      location: 'Delhi',
      type: 'documents',
      icon: FileText,
      tags: ['document', 'birth', 'official'],
      privacy: 'Private',
      status: 'pending'
    },
    {
      id: 3,
      title: "Grandfather's Stories",
      date: 'June 8, 2023',
      duration: '45min',
      type: 'audio',
      icon: Music,
      tags: ['audio', 'stories', 'grandfather'],
      privacy: 'Family',
      status: 'review'
    },
    {
      id: 4,
      title: 'Family Gathering Video',
      date: 'December 25, 2022',
      location: 'Bangalore',
      type: 'videos',
      icon: Video,
      tags: ['video', 'family', 'celebration'],
      privacy: 'Family',
      status: 'verified'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return (
          <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Verified
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-100">
            <Clock className="w-3 h-3 mr-1" />
            Pending Review
          </Badge>
        );
      case 'review':
        return (
          <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100">
            <AlertCircle className="w-3 h-3 mr-1" />
            Needs Review
          </Badge>
        );
      default:
        return null;
    }
  };

  const getPrivacyBadge = (privacy: string) => {
    return (
      <Badge variant="outline" className="text-xs">
        <CircleUserRound className="w-3 h-3 mr-1" />
        {privacy}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Knowledge Hub</h1>

            <div className="flex items-center gap-3 flex-1 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search your heritage collection..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-gray-300"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Mic className="h-4 w-4" />
                Voice
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Analytics
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
              <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700">
                <Upload className="h-4 w-4" />
                Upload Content
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
          {/* Main Content */}
          <main>
            {/* Statistics Cards */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              {stats.map((stat, index) => (
                <Card key={index} className="border-dashed">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">{stat.value}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Results Header */}
            <Card className="mb-6 border-dashed">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-sm">
                      <span className="text-blue-600 font-semibold">1,247 results</span> found • Showing 1-12 of 1,247
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Select defaultValue="newest">
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest First</SelectItem>
                        <SelectItem value="oldest">Oldest First</SelectItem>
                        <SelectItem value="name">Name A-Z</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="flex border rounded-md">
                      <Button
                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('grid')}
                        className="rounded-r-none"
                      >
                        <Grid3x3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('list')}
                        className="rounded-l-none"
                      >
                        <List className="h-4 w-4" />
                      </Button>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox />
                      <span className="text-sm font-medium">Select All</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Content Type Tabs */}
            <div className="flex gap-3 mb-6 pb-4 border-b overflow-x-auto">
              {contentTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setSelectedTab(type.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border whitespace-nowrap transition-colors ${
                      selectedTab === type.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="font-medium">{type.label}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      selectedTab === type.id
                        ? 'bg-blue-700 text-white'
                        : 'bg-gray-200 text-gray-700'
                    }`}>
                      {type.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contentItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow border-dashed group">
                    <CardContent className="p-0">
                      {/* Status Badge */}
                      <div className="p-3 border-b">
                        {getStatusBadge(item.status)}
                      </div>

                      {/* Icon/Thumbnail */}
                      <div className="bg-gray-100 h-40 flex items-center justify-center">
                        <Icon className="h-16 w-16 text-gray-400" />
                      </div>

                      {/* Content Details */}
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 mb-3">{item.title}</h3>

                        <div className="space-y-2 mb-3">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Calendar className="h-3 w-3" />
                            <span>{item.date}</span>
                            {item.location && (
                              <>
                                <span>•</span>
                                <MapPin className="h-3 w-3" />
                                <span>{item.location}</span>
                              </>
                            )}
                            {item.duration && (
                              <>
                                <span>•</span>
                                <Clock className="h-3 w-3" />
                                <span>{item.duration}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {item.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-3 border-t">
                          {getPrivacyBadge(item.privacy)}
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </main>
      </div>
    </div>
  );
};

export default KnowledgeHub;
