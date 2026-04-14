import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ResponsiveModal } from '@/components/ui/ResponsiveModal';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { 
  Camera, 
  Mic, 
  Edit, 
  Eye, 
  Download, 
  Share2, 
  Link2, 
  Plus, 
  Filter,
  Award,
  BookOpen,
  Users,
  Clock,
  MapPin,
  Tag,
  Heart,
  Trophy,
  Star,
  Volume2,
  FileText,
  Image,
  MoreHorizontal,
  Calendar,
  Settings,
  Lock,
  Globe,
  UserCheck,
  Target,
  Info,
  X,
  CheckCircle,
  AlertCircle,
  Trash2,
  Play,
  Music
} from 'lucide-react';
import { toast } from 'sonner';

const MyMemories = () => {
  const [isAddMemoryOpen, setIsAddMemoryOpen] = useState(false);
  const [selectedMemoryType, setSelectedMemoryType] = useState('photo');
  const [activeTab, setActiveTab] = useState('all');
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isViewMemoryOpen, setIsViewMemoryOpen] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<any>(null);
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<any>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    year: '',
    location: '',
    ritualType: '',
    tag: ''
  });

  const vaultRef = useRef<HTMLDivElement>(null);

  // Mock data
  const legacyStats = {
    totalMemories: 156,
    ritualsDocumented: 89,
    audioBlessings: 34,
    familyTreesHelped: 12,
    verifiedEntries: 145,
    badgeLevel: "Heritage Preserver",
    progressToNext: 75,
    nextMilestone: 200
  };

  const badges = [
    { 
      name: "Preserver of Legacy", 
      earned: true, 
      icon: BookOpen,
      requirement: "100+ memories",
      progress: "156/100",
      description: "Granted for preserving cultural heritage through memories"
    },
    { 
      name: "Voice of Ancestors", 
      earned: true, 
      icon: Volume2,
      requirement: "25+ audio notes",
      progress: "34/25",
      description: "Granted for sharing spiritual wisdom through voice"
    },
    { 
      name: "Awarded Pandit", 
      earned: false, 
      icon: Award,
      requirement: "3+ certificates",
      progress: "2/3",
      description: "Granted for achievements and recognitions"
    },
    { 
      name: "Community Builder", 
      earned: true, 
      icon: Users,
      requirement: "10+ public items",
      progress: "15/10",
      description: "Granted for sharing knowledge with the community"
    }
  ];

  const featuredMemory = {
    id: 'featured',
    title: "Sacred Shraddh at Gaya Dham",
    date: "2024-01-15",
    type: "Ritual Photo",
    views: 45,
    thumbnail: "/placeholder.svg",
    location: "Gaya Dham",
    ritualName: "Pitru Paksha Shraddh",
    yajmanName: "Raj Kumar Gupta",
    description: "A deeply spiritual ceremony performed during Pitru Paksha for ancestral blessings. The ritual was conducted with complete vedic procedures at the holy Vishnupad Temple.",
    visibility: "shared"
  };

  const memories = [
    {
      id: 1,
      title: "Pitru Paksha at Dashashwamedh",
      type: "Ritual Photo",
      year: "2024",
      location: "Varanasi",
      event: "Pitru Paksha",
      tags: ["Shraddh", "Ganga Aarti"],
      thumbnail: "/placeholder.svg",
      linkedYajman: "Raj Kumar Gupta",
      visibility: "shared",
      views: 23
    },
    {
      id: 2,
      title: "Wedding Blessing Audio",
      type: "Voice Note",
      year: "2024",
      location: "Allahabad",
      event: "Vivah Sanskar",
      tags: ["Wedding", "Blessing"],
      thumbnail: null,
      linkedYajman: "Sharma Family",
      visibility: "private",
      views: 8
    },
    {
      id: 3,
      title: "Sanskaras Certificate",
      type: "Certificate",
      year: "2023",
      location: "Haridwar",
      event: "Award Ceremony",
      tags: ["Achievement", "Recognition"],
      thumbnail: "/placeholder.svg",
      linkedYajman: null,
      visibility: "public",
      views: 67
    }
  ];

  const memoryTypes = [
    { value: 'photo', label: 'Ritual Photo', icon: Camera },
    { value: 'audio', label: 'Audio Blessing', icon: Mic },
    { value: 'certificate', label: 'Certificate', icon: Award },
    { value: 'personal', label: 'Personal Memory', icon: Heart }
  ];

  const handleQuickUpload = (type: string) => {
    setSelectedMemoryType(type);
    setIsAddMemoryOpen(true);
  };

  const scrollToVault = () => {
    setActiveTab('all');
    setFilters({ year: '', location: '', ritualType: '', tag: '' });
    vaultRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStatClick = (stat: string) => {
    switch (stat) {
      case 'totalMemories':
        setActiveTab('all');
        setFilters({ year: '', location: '', ritualType: '', tag: '' });
        break;
      case 'ritualsDocumented':
        setActiveTab('photos');
        setFilters({ year: '', location: '', ritualType: '', tag: 'Ritual' });
        break;
      case 'audioBlessings':
        setActiveTab('audio');
        setFilters({ year: '', location: '', ritualType: '', tag: 'Blessing' });
        break;
    }
    vaultRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleProgressClick = () => {
    setIsMilestoneModalOpen(true);
  };

  const handleBadgeClick = (badge: any) => {
    setSelectedBadge(badge);
    setIsBadgeModalOpen(true);
  };

  const handleViewMemory = (memory: any) => {
    setSelectedMemory(memory);
    setIsViewMemoryOpen(true);
  };

  const handleViewFeaturedMemory = () => {
    setSelectedMemory(featuredMemory);
    setIsViewMemoryOpen(true);
  };

  const handleMemoryAction = (action: string, memory: any) => {
    switch (action) {
      case 'view':
        handleViewMemory(memory);
        break;
      case 'edit':
        setSelectedMemory(memory);
        setIsAddMemoryOpen(true);
        break;
      case 'delete':
        toast.success(`Memory "${memory.title}" deleted`);
        break;
      case 'share':
        navigator.clipboard.writeText(`${window.location.origin}/memory/${memory.id}`);
        toast.success('Memory link copied to clipboard');
        break;
      case 'download':
        toast.success('Memory downloaded');
        break;
    }
  };

  const getFilteredMemories = () => {
    let filtered = memories;
    
    if (activeTab !== 'all') {
      const typeMap = {
        'photos': ['Ritual Photo', 'Personal Photo'],
        'audio': ['Voice Note', 'Audio Blessing'],
        'certificates': ['Certificate'],
        'personal': ['Personal Memory'],
        'awards': ['Award', 'Certificate']
      };
      filtered = filtered.filter(m => typeMap[activeTab as keyof typeof typeMap]?.includes(m.type));
    }

    if (filters.tag) {
      filtered = filtered.filter(m => m.tags.some(tag => 
        tag.toLowerCase().includes(filters.tag.toLowerCase())
      ));
    }

    return filtered;
  };

  const getBadgeVariant = (badge: any) => {
    if (badge.earned) return "default";
    return "secondary";
  };

  const getBadgeTooltip = (badge: any) => {
    if (badge.earned) {
      return `Earned by ${badge.requirement}`;
    }
    return `Locked – ${badge.requirement} to unlock`;
  };

  return (
    <TooltipProvider>
      <div className="space-y-8">
        {/* Top Section: Introduction & Quick Upload */}
        <Card className="relative widget-gradient-border bg-gradient-to-r from-heritage/5 to-cultural/5">
          <CardContent className="p-8">
            <div className="text-center space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-heritage mb-2">My Memories & Contributions</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Preserve your legacy. Add memories from your rituals, travels, and personal milestones.
                </p>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4">
                <Button 
                  onClick={() => handleQuickUpload('photo')}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  📷 Add Photo
                </Button>
                <Button 
                  onClick={() => handleQuickUpload('audio')}
                  variant="outline"
                  className="border-cultural text-cultural hover:bg-cultural/10"
                >
                  <Mic className="h-4 w-4 mr-2" />
                  🎤 Add Audio
                </Button>
                <Button 
                  onClick={() => setIsJournalOpen(true)}
                  variant="outline"
                  className="border-heritage text-heritage hover:bg-heritage/10"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  📝 Add Note
                </Button>
              </div>

              <Button 
                onClick={scrollToVault}
                variant="secondary"
                className="bg-heritage/10 text-heritage hover:bg-heritage/20"
              >
                📖 View My Legacy Wall
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Legacy Impact Tracker */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-cultural" />
              My Legacy Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveGrid cols={{ default: 1, sm: 2, lg: 3 }} gap="md">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div 
                    className="flex items-center gap-4 p-4 bg-primary/5 rounded-lg cursor-pointer hover:bg-primary/10 transition-colors"
                    onClick={() => handleStatClick('totalMemories')}
                  >
                    <div className="p-3 rounded-full bg-primary/10">
                      <Camera className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{legacyStats.totalMemories}</p>
                      <p className="text-sm text-muted-foreground">Total Memories</p>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Click to view all memories</p>
                </TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <div 
                    className="flex items-center gap-4 p-4 bg-cultural/5 rounded-lg cursor-pointer hover:bg-cultural/10 transition-colors"
                    onClick={() => handleStatClick('ritualsDocumented')}
                  >
                    <div className="p-3 rounded-full bg-cultural/10">
                      <BookOpen className="h-6 w-6 text-cultural" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{legacyStats.ritualsDocumented}</p>
                      <p className="text-sm text-muted-foreground">Rituals Documented</p>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Click to view ritual photos</p>
                </TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <div 
                    className="flex items-center gap-4 p-4 bg-heritage/5 rounded-lg cursor-pointer hover:bg-heritage/10 transition-colors"
                    onClick={() => handleStatClick('audioBlessings')}
                  >
                    <div className="p-3 rounded-full bg-heritage/10">
                      <Volume2 className="h-6 w-6 text-heritage" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{legacyStats.audioBlessings}</p>
                      <p className="text-sm text-muted-foreground">Audio Blessings</p>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Click to view audio blessings</p>
                </TooltipContent>
              </Tooltip>
            </ResponsiveGrid>

            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">Legacy Progress</span>
                <Badge variant="secondary" className="bg-heritage/10 text-heritage">
                  {legacyStats.badgeLevel}
                </Badge>
              </div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="cursor-pointer" onClick={handleProgressClick}>
                    <Progress value={legacyStats.progressToNext} className="mb-2" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add {legacyStats.nextMilestone - legacyStats.totalMemories} more to unlock your next badge: Legacy Master</p>
                </TooltipContent>
              </Tooltip>
              <p className="text-xs text-muted-foreground">{legacyStats.progressToNext}% to next milestone ({legacyStats.nextMilestone} memories)</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              {badges.map((badge, index) => (
                <Tooltip key={index}>
                  <TooltipTrigger asChild>
                    <div 
                      className={`text-center p-3 rounded-lg border cursor-pointer transition-all hover:scale-105 ${
                        badge.earned ? 'bg-heritage/5 border-heritage/20' : 'bg-muted/30 border-muted'
                      }`}
                      onClick={() => handleBadgeClick(badge)}
                    >
                      <badge.icon className={`h-6 w-6 mx-auto mb-2 ${
                        badge.earned ? 'text-heritage' : 'text-muted-foreground'
                      }`} />
                      <p className={`text-xs font-medium ${
                        badge.earned ? 'text-heritage' : 'text-muted-foreground'
                      }`}>
                        {badge.name}
                      </p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{getBadgeTooltip(badge)}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Featured Memory of the Month */}
        <Card className="bg-gradient-to-r from-cultural/5 to-heritage/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-cultural" />
              Featured Memory of the Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center">
                <Image className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-heritage">{featuredMemory.title}</h4>
                <p className="text-sm text-muted-foreground">{featuredMemory.type} • {featuredMemory.date}</p>
                <p className="text-xs text-muted-foreground mt-1">{featuredMemory.views} views</p>
                <Button size="sm" variant="outline" className="mt-2" onClick={handleViewFeaturedMemory}>
                  <Eye className="h-3 w-3 mr-1" />
                  View Memory
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Memory Grid Vault */}
        <div id="memory-vault" ref={vaultRef}>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Memory Vault
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setIsFilterOpen(true)}>
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                  <Button onClick={() => setIsAddMemoryOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Memory
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-6">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="photos">Photos</TabsTrigger>
                  <TabsTrigger value="audio">Voice Notes</TabsTrigger>
                  <TabsTrigger value="certificates">Certificates</TabsTrigger>
                  <TabsTrigger value="personal">Personal</TabsTrigger>
                  <TabsTrigger value="awards">Awards</TabsTrigger>
                </TabsList>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {getFilteredMemories().map((memory) => (
                    <Card key={memory.id} className="group hover:shadow-lg transition-all duration-200">
                      <CardContent className="p-4">
                        <div className="aspect-square bg-muted rounded-lg mb-3 flex items-center justify-center relative overflow-hidden">
                          {memory.thumbnail ? (
                            <Image className="h-8 w-8 text-muted-foreground" />
                          ) : (
                            <Volume2 className="h-8 w-8 text-muted-foreground" />
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  size="sm" 
                                  variant="secondary" 
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleMemoryAction('view', memory)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>View</p></TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  size="sm" 
                                  variant="secondary" 
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleMemoryAction('edit', memory)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>Edit</p></TooltipContent>
                            </Tooltip>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => handleMemoryAction('share', memory)}>
                                  <Share2 className="h-4 w-4 mr-2" />
                                  Share
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleMemoryAction('download', memory)}>
                                  <Download className="h-4 w-4 mr-2" />
                                  Download
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleMemoryAction('delete', memory)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Badge variant="secondary" className="text-xs">
                              {memory.type}
                            </Badge>
                            <div className="flex items-center gap-1">
                              {memory.visibility === 'private' && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Lock className="h-3 w-3 text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent><p>Private memory</p></TooltipContent>
                                </Tooltip>
                              )}
                              {memory.visibility === 'shared' && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <UserCheck className="h-3 w-3 text-cultural" />
                                  </TooltipTrigger>
                                  <TooltipContent><p>Shared with linked Yajman</p></TooltipContent>
                                </Tooltip>
                              )}
                              {memory.visibility === 'public' && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Globe className="h-3 w-3 text-heritage" />
                                  </TooltipTrigger>
                                  <TooltipContent><p>Publicly viewable</p></TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </div>
                          
                          <h4 className="font-medium text-sm leading-tight">{memory.title}</h4>
                          
                          <div className="text-xs text-muted-foreground space-y-1">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {memory.year}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {memory.location}
                            </div>
                            {memory.linkedYajman && (
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {memory.linkedYajman}
                              </div>
                            )}
                          </div>
                          
                          <div className="flex flex-wrap gap-1">
                            {memory.tags.slice(0, 2).map((tag, index) => (
                              <Badge key={index} variant="outline" className="text-xs px-1 py-0">
                                {tag}
                              </Badge>
                            ))}
                            {memory.tags.length > 2 && (
                              <Badge variant="outline" className="text-xs px-1 py-0">
                                +{memory.tags.length - 2}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Milestone Modal */}
        <ResponsiveModal
          isOpen={isMilestoneModalOpen}
          onClose={() => setIsMilestoneModalOpen(false)}
          title="How to Reach the Next Milestone"
          size="md"
        >
          <div className="space-y-6">
            <div className="text-center">
              <Target className="h-12 w-12 mx-auto text-heritage mb-4" />
              <h3 className="text-lg font-semibold mb-2">Legacy Master Badge</h3>
              <p className="text-muted-foreground">
                Add {legacyStats.nextMilestone - legacyStats.totalMemories} more memories to unlock this prestigious badge
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Suggested contributions:</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Mic className="h-5 w-5 text-cultural" />
                  <div>
                    <p className="font-medium">Upload 3 voice notes</p>
                    <p className="text-sm text-muted-foreground">Share your spiritual wisdom</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Award className="h-5 w-5 text-heritage" />
                  <div>
                    <p className="font-medium">Share a certificate</p>
                    <p className="text-sm text-muted-foreground">Document your achievements</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Camera className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Add ritual photos</p>
                    <p className="text-sm text-muted-foreground">Preserve sacred moments</p>
                  </div>
                </div>
              </div>
            </div>

            <Button className="w-full" onClick={() => {
              setIsMilestoneModalOpen(false);
              setIsAddMemoryOpen(true);
            }}>
              Add Memory Now
            </Button>
          </div>
        </ResponsiveModal>

        {/* Badge Details Modal */}
        <ResponsiveModal
          isOpen={isBadgeModalOpen}
          onClose={() => setIsBadgeModalOpen(false)}
          title="Badge Details"
          size="md"
        >
          {selectedBadge && (
            <div className="space-y-6">
              <div className="text-center">
                <selectedBadge.icon className={`h-16 w-16 mx-auto mb-4 ${
                  selectedBadge.earned ? 'text-heritage' : 'text-muted-foreground'
                }`} />
                <h3 className="text-lg font-semibold mb-2">{selectedBadge.name}</h3>
                <Badge variant={getBadgeVariant(selectedBadge)}>
                  {selectedBadge.earned ? 'Earned' : 'Locked'}
                </Badge>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="font-medium mb-2">Description</p>
                  <p className="text-muted-foreground">{selectedBadge.description}</p>
                </div>

                <div>
                  <p className="font-medium mb-2">Progress</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{selectedBadge.requirement}</span>
                    <Badge variant="outline">{selectedBadge.progress}</Badge>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setIsBadgeModalOpen(false);
                    // Apply filter based on badge type
                    const tagMap = {
                      'Voice of Ancestors': 'Blessing',
                      'Awarded Pandit': 'Achievement',
                      'Community Builder': '',
                      'Preserver of Legacy': ''
                    };
                    const tag = tagMap[selectedBadge.name as keyof typeof tagMap] || '';
                    setFilters({...filters, tag});
                    vaultRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  View Relevant Memories
                </Button>
                {!selectedBadge.earned && (
                  <Button className="flex-1" onClick={() => {
                    setIsBadgeModalOpen(false);
                    setIsAddMemoryOpen(true);
                  }}>
                    Add Memory
                  </Button>
                )}
              </div>
            </div>
          )}
        </ResponsiveModal>

        {/* View Memory Modal */}
        <ResponsiveModal
          isOpen={isViewMemoryOpen}
          onClose={() => setIsViewMemoryOpen(false)}
          title="Memory Details"
          size="lg"
        >
          {selectedMemory && (
            <div className="space-y-6">
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                {selectedMemory.type === 'Voice Note' ? (
                  <div className="text-center">
                    <Play className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Audio Recording</p>
                  </div>
                ) : (
                  <Image className="h-12 w-12 text-muted-foreground" />
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold">{selectedMemory.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                    <span>{selectedMemory.type}</span>
                    <span>{selectedMemory.date || selectedMemory.year}</span>
                    {selectedMemory.views && <span>{selectedMemory.views} views</span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-muted-foreground">{selectedMemory.location}</p>
                  </div>
                  {selectedMemory.ritualName && (
                    <div>
                      <p className="font-medium">Ritual</p>
                      <p className="text-muted-foreground">{selectedMemory.ritualName}</p>
                    </div>
                  )}
                  {selectedMemory.yajmanName && (
                    <div>
                      <p className="font-medium">Yajman</p>
                      <p className="text-muted-foreground">{selectedMemory.yajmanName}</p>
                    </div>
                  )}
                  {selectedMemory.linkedYajman && (
                    <div>
                      <p className="font-medium">Linked to</p>
                      <p className="text-muted-foreground">{selectedMemory.linkedYajman}</p>
                    </div>
                  )}
                </div>

                {selectedMemory.description && (
                  <div>
                    <p className="font-medium mb-2">Description</p>
                    <p className="text-muted-foreground">{selectedMemory.description}</p>
                  </div>
                )}

                {selectedMemory.tags && (
                  <div>
                    <p className="font-medium mb-2">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedMemory.tags.map((tag: string, index: number) => (
                        <Badge key={index} variant="outline">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => {
                  setIsViewMemoryOpen(false);
                  setIsAddMemoryOpen(true);
                }}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Details
                </Button>
                <Button variant="outline" onClick={() => handleMemoryAction('share', selectedMemory)}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button variant="outline" onClick={() => handleMemoryAction('download', selectedMemory)}>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline">
                  <Mic className="h-4 w-4 mr-2" />
                  Add Voice Note
                </Button>
              </div>
            </div>
          )}
        </ResponsiveModal>

        {/* Add/Edit Memory Modal */}
        <ResponsiveModal
          isOpen={isAddMemoryOpen}
          onClose={() => setIsAddMemoryOpen(false)}
          title={selectedMemory ? "Edit Memory" : "Add New Memory"}
          size="lg"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input id="title" placeholder="Memory title..." defaultValue={selectedMemory?.title} />
              </div>
              <div>
                <Label htmlFor="type">Type</Label>
                <Select value={selectedMemoryType} onValueChange={setSelectedMemoryType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {memoryTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className="h-4 w-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" defaultValue={selectedMemory?.date} />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input id="location" placeholder="Location..." defaultValue={selectedMemory?.location} />
              </div>
              <div>
                <Label htmlFor="event">Event</Label>
                <Input id="event" placeholder="Event name..." defaultValue={selectedMemory?.event} />
              </div>
            </div>

            <div>
              <Label htmlFor="tags">Tags</Label>
              <Input 
                id="tags" 
                placeholder="Add tags separated by commas..." 
                defaultValue={selectedMemory?.tags?.join(', ')}
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea 
                id="description" 
                placeholder="Add description or notes..." 
                rows={3}
                defaultValue={selectedMemory?.description}
              />
            </div>

            <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
              <Camera className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Drop files here or click to upload</p>
              <Button variant="outline" className="mt-2">Choose Files</Button>
            </div>

            <div className="space-y-4">
              <Label>Sharing Settings</Label>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Private (Only Me)</span>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-cultural" />
                    <span className="text-sm">Share with Linked Yajman</span>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-heritage" />
                    <span className="text-sm">Public Legacy</span>
                  </div>
                  <Switch />
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsAddMemoryOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                toast.success(selectedMemory ? 'Memory updated successfully' : 'Memory added successfully');
                setIsAddMemoryOpen(false);
                setSelectedMemory(null);
              }}>
                {selectedMemory ? 'Update Memory' : 'Save Memory'}
              </Button>
            </div>
          </div>
        </ResponsiveModal>

        {/* Memory Journal Modal */}
        <ResponsiveModal
          isOpen={isJournalOpen}
          onClose={() => setIsJournalOpen(false)}
          title="Memory Journal & Story Builder"
          size="lg"
        >
          <div className="space-y-6">
            <div>
              <Label htmlFor="journal-title">Story Title</Label>
              <Input id="journal-title" placeholder="Give your story a meaningful title..." />
            </div>

            <div>
              <Label htmlFor="journal-content">Your Story</Label>
              <Textarea 
                id="journal-content" 
                placeholder="Share your memories, experiences, and reflections..."
                rows={8}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Attach Images</Label>
                <div className="border-2 border-dashed border-muted rounded-lg p-4 text-center">
                  <Image className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
                  <p className="text-xs text-muted-foreground">Add photos</p>
                </div>
              </div>
              <div>
                <Label>Record Audio</Label>
                <div className="border-2 border-dashed border-muted rounded-lg p-4 text-center">
                  <Mic className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
                  <p className="text-xs text-muted-foreground">Record voice note</p>
                </div>
              </div>
            </div>

            <div>
              <Label>Link Yajmans</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select linked families..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gupta">Raj Kumar Gupta</SelectItem>
                  <SelectItem value="sharma">Sharma Family</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsJournalOpen(false)}>
                Cancel
              </Button>
              <Button variant="outline">
                Save as Draft
              </Button>
              <Button onClick={() => {
                toast.success('Story saved successfully');
                setIsJournalOpen(false);
              }}>
                Publish Story
              </Button>
            </div>
          </div>
        </ResponsiveModal>
      </div>
    </TooltipProvider>
  );
};

export default MyMemories;