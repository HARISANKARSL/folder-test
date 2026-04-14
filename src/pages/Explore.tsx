import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useReligion } from "@/contexts/ReligionContext";
import { RELIGION_BACKGROUNDS } from "@/utils/religionData";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Trees,
  Search,
  Plus,
  Download,
  Users,
  Calendar,
  Sparkles,
  FileText,
  Upload,
  Globe,
  Palette,
  HelpCircle,
  Printer,
  GitCompare,
  Share2,
  Filter,
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import heritageHero from "@/assets/heritage-hero.jpg";
import PersonModal from "@/components/explore/PersonModal";
import TimelineView from "@/components/explore/TimelineView";
import MergeTreeModal from "@/components/explore/MergeTreeModal";
import ExportModal from "@/components/explore/ExportModal";
import AddStoryModal from "@/components/explore/AddStoryModal";
import FamilyTree, { FamilyMember } from "@/components/explore/FamilyTree";
import AddMemberModal from "@/components/explore/AddMemberModal";
import PanditAssistanceModal from "@/components/explore/PanditAssistanceModal";
import CompareTreeModal from "@/components/explore/CompareTreeModal";
import ShareTreeModal from "@/components/explore/ShareTreeModal";
import AdvancedSearchModal from "@/components/explore/AdvancedSearchModal";
import {
  MIUICard,
  MIUICardHeader,
  MIUICardContent,
  MIUICardActions,
  MIUIIconContainer,
} from "@/components/dashboard/MIUICard";
import { useSearch } from "@/contexts/SearchContext";
import PageBanner from "@/components/ui/page-banner";

const Explore = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { religion } = useReligion();
  const [selectedPerson, setSelectedPerson] = useState<FamilyMember | null>(null);
  const {
    searchTerm,
    setSearchTerm,
    handleSearch,
    totalMembers,
    generationCount,
    searchResults,
    currentIndex,
    goToNext,
    goToPrevious,
    resetSearch
  } = useSearch();
  const [showTimeline, setShowTimeline] = useState(false);
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAddStoryModal, setShowAddStoryModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showPanditModal, setShowPanditModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState("default");
  const [addMemberContext, setAddMemberContext] = useState<{
    type: "parent" | "spouse" | "child";
    selectedMember?: FamilyMember;
  } | null>(null);

  const handleAddMember = (context: {
    type: "parent" | "spouse" | "child";
    selectedMember?: FamilyMember;
  }) => {
    setAddMemberContext(context);
    setShowAddMemberModal(true);
  };

  const handleMemberClick = (member: FamilyMember) => {
    setSelectedPerson(member);
  };

  const handleGenerateStoryVideo = () => {
    toast({
      title: "Generating Family Story Video",
      description:
        "AI is creating your family story video with photos and memories from your vault...",
    });
  };

  const handleTimelineToggle = () => {
    setShowTimeline(!showTimeline);
  };

  const handlePanditAssistance = () => {
    setShowPanditModal(true);
  };

  const handleExportPDF = () => {
    toast({
      title: "Exporting as PDF",
      description: "Your family tree is being exported as a PDF document...",
    });
  };

  const handleCompareTree = () => {
    setShowCompareModal(true);
  };

  const handleThemeChange = (theme: string) => {
    setSelectedTheme(theme);
    toast({
      title: "Theme Changed",
      description: `Family tree theme changed to ${theme}`,
    });
  };

  const handleShareTree = () => {
    setShowShareModal(true);
  };

  const handleAdvancedSearch = (criteria: any) => {
    toast({
      title: "Advanced Search",
      description: `Searching with ${Object.keys(criteria).length} criteria...`,
    });
  };

  const isMobile = useIsMobile();

  const handleFind = () => {
    handleSearch();
  };

  const currentReligion = religion || "universal";
  const backgroundImage = RELIGION_BACKGROUNDS[currentReligion];

  return (
    <div className="space-y-6">
      <PageBanner
        heading="Explore Your Roots"
        caption="Discover, connect, and celebrate your heritage with our interactive family tree explorer."
      />

      <div className="grid  grid-cols-12 lg:grid-cols-12 gap-4 lg:gap-8">
        {/* <div className="lg:col-span-2 space-y-4 lg:space-y-6">
          <MIUICard size={isMobile ? "compact" : "default"}>
            <MIUICardHeader>
              <MIUIIconContainer>
                <Search className="w-5 h-5" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-foreground truncate">
                  Smart Search
                </h3>
                <p className="text-sm text-muted-foreground">
                  Find family members
                </p>
              </div>
            </MIUICardHeader>
            <MIUICardContent className="space-y-3">
              <Input
                placeholder="Search by name, gotra, region..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-sm"
                disabled={totalMembers === 0}
              />
            </MIUICardContent>
            <MIUICardActions>
              {searchResults.length > 0 ? (
                <div className="flex flex-col w-full gap-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {currentIndex + 1} / {searchResults.length} matches
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                      onClick={resetSearch}
                    >
                      <RotateCcw className="w-3 h-3 mr-1" />
                      Reset
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-9"
                      onClick={goToPrevious}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-9"
                      onClick={goToNext}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="default"
                  size="sm"
                  className="flex-1"
                  onClick={handleFind}
                  disabled={!searchTerm || totalMembers === 0}
                >
                  <Search className="w-4 h-4 mr-1" />
                  Find
                </Button>
              )}
            </MIUICardActions>
          </MIUICard>

          <MIUICard size={isMobile ? "compact" : "default"}>
            <MIUICardHeader>
              <MIUIIconContainer>
                <Layers className="w-5 h-5" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-foreground truncate">
                  Family Stats
                </h3>
                <p className="text-sm text-muted-foreground">
                  Overview of your family tree
                </p>
              </div>
            </MIUICardHeader>
            <MIUICardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{generationCount}</span>
                  <span className="text-sm text-muted-foreground">Generations</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{totalMembers}</span>
                  <span className="text-sm text-muted-foreground">Members</span>
                </div>
              </div>
            </MIUICardContent>
          </MIUICard>



        </div> */}

        <div className="lg:col-span-12">
          <FamilyTree
            onAddMember={handleAddMember}
            onMemberClick={handleMemberClick}
            onGenerateStoryVideo={handleGenerateStoryVideo}
          />
          <TimelineView
            isVisible={showTimeline}
            onClose={() => setShowTimeline(false)}
          />
        </div>
      </div>

      <PersonModal
        isOpen={!!selectedPerson}
        onClose={() => setSelectedPerson(null)}
        person={selectedPerson}
      />
      <MergeTreeModal
        isOpen={showMergeModal}
        onClose={() => setShowMergeModal(false)}
      />
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
      <AddStoryModal
        isOpen={showAddStoryModal}
        onClose={() => setShowAddStoryModal(false)}
      />
      <AddMemberModal
        isOpen={showAddMemberModal}
        onClose={() => {
          setShowAddMemberModal(false);
          setAddMemberContext(null);
        }}
        context={addMemberContext}
      />
      <PanditAssistanceModal
        isOpen={showPanditModal}
        onClose={() => setShowPanditModal(false)}
      />
      <CompareTreeModal
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
      />
      <ShareTreeModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
      />
      <AdvancedSearchModal
        isOpen={showAdvancedSearch}
        onClose={() => setShowAdvancedSearch(false)}
        onSearch={handleAdvancedSearch}
      />
    </div>
  );
};

export default Explore;


