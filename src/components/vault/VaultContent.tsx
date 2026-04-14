import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MemoryCard from "@/components/vault/MemoryCard";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";
import {
  Search,
  Plus,
  ImageIcon,
  FileText,
  Users,
  Camera,
  Video,
  Mic,
  Award,
  Grid,
  List,
  Calendar,
  SlidersHorizontal,
  UserCheck,
  X,
} from "lucide-react";

interface VaultContentProps {
  filteredMemories: any[];
  isLoadingFiles: boolean;
  isLoadingTagged: boolean;
  tagFilter: "all" | "tagged-me" | "tagged-others";
  sharedFilter: "none" | "shared-with-me" | "shared-by-me";
  activeTab: string;
  setActiveTab: (tab: string) => void;
  viewMode: "grid" | "list";
  setViewMode: (mode: "grid" | "list") => void;
  searchInput: string;
  setSearchInput: (value: string) => void;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  handleSearch: () => void;
  handleSearchKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  showFilters: boolean;
  setShowFilters: (value: boolean) => void;
  filters: { relation: string; year: string; event: string; tag: string };
  setFilters: (filters: { relation: string; year: string; event: string; tag: string }) => void;
  onOpenStoryModal: () => void;
  onViewMemory: (memory: any) => void;
  onEditMemory: (memory: any) => void;
  onDeleteMemory: (id: string, title: string, fileCount: number) => void;
  onShareMemory: (memory: any) => void;
  onManageShares?: (memory: any) => void;
}

const MemoryCardSkeleton = () => (
  <Card className="overflow-hidden">
    <Skeleton className="h-48 w-full" />
    <CardContent className="p-4 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-16" />
      </div>
    </CardContent>
  </Card>
);

export const VaultContent: React.FC<VaultContentProps> = ({
  filteredMemories,
  isLoadingFiles,
  isLoadingTagged,
  tagFilter,
  sharedFilter,
  activeTab,
  setActiveTab,
  viewMode,
  setViewMode,
  searchInput,
  setSearchInput,
  searchQuery,
  setSearchQuery,
  handleSearch,
  handleSearchKeyDown,
  showFilters,
  setShowFilters,
  filters,
  setFilters,
  onOpenStoryModal,
  onViewMemory,
  onEditMemory,
  onDeleteMemory,
  onShareMemory,
  onManageShares,
}) => {
  // Determine if current user is owner based on filter:
  // Owner if: no filter, or "by me" filters (tagged-others, shared-by-me)
  const isOwner = (tagFilter === 'all' && sharedFilter === 'none') ||
                  tagFilter === 'tagged-others' ||
                  sharedFilter === 'shared-by-me';

  // Determine share context for display purposes
  const shareContext: 'shared-with-me' | 'shared-by-me' | 'tagged-with-me' | 'tagged-by-me' | null =
    sharedFilter === 'shared-with-me' ? 'shared-with-me' :
    sharedFilter === 'shared-by-me' ? 'shared-by-me' :
    tagFilter === 'tagged-me' ? 'tagged-with-me' :
    tagFilter === 'tagged-others' ? 'tagged-by-me' :
    null;

  // Only show view-only mode for non-owner contexts
  const isViewOnly = !isOwner;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 lg:p-5">
      {/* Family Vault Heading */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Family Vault</h1>
          <p className="text-xs sm:text-sm text-gray-500">
            {filteredMemories.length} {filteredMemories.length === 1 ? "item" : "items"}
          </p>
        </div>

        {/* toggle button for grid and list view */}
        <div className="hidden md:flex gap-0.5 bg-gray-100 border border-gray-100 rounded-3xl px-1.5 py-1.5 shadow-sm">
          <Button
            variant="ghost"
            size="sm"
            className={`h-7 w-7 p-0 rounded-lg transition-all ${
              viewMode === "grid"
                ? "bg-gray-300 text-gray-900 hover:bg-gray-100"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={`h-7 w-7 p-0 rounded-lg transition-all ${
              viewMode === "list"
                ? "bg-gray-300 text-gray-900 hover:bg-gray-100"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Horizontal Divider */}
      <div className="border-t border-gray-200 mb-4"></div>

      {/* Search Bar with Filter Toggle */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
          <input
            type="text"
            placeholder="Search by title or tags..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            onBlur={handleSearch}
            className="pl-11 pr-4 py-2.5 w-full bg-white border border-gray-200 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-gray-200"
          />
        </div>

        {/* Search Button */}
        <Button
          onClick={handleSearch}
          size="default"
          className="h-10 px-4 bg-primary hover:bg-primary/70 rounded-lg border border-gray-200 text-white"
        >
          <Search className="h-4 w-4" />
        </Button>

        {/* Filter Toggle Button */}
        <Button
          variant={showFilters ? "default" : "outline"}
          size="default"
          onClick={() => setShowFilters(!showFilters)}
          className={`h-10 px-3 sm:px-4 focus-visible:ring-0 focus-visible:ring-offset-0 transition-all flex-shrink-0 ${
            showFilters
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-white hover:bg-gray-50 border border-gray-200"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4 sm:mr-2" />
          <span className="text-sm font-medium hidden sm:inline">
            {showFilters ? "Hide Filters" : "Show Filters"}
          </span>
          {(filters.relation || filters.event || filters.year || filters.tag) && !showFilters && (
            <span className="ml-1.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
          )}
        </Button>

        {/* Clear Button - shows when there are active filters or search */}
        {(searchQuery || searchInput || filters.year || filters.relation || filters.event || filters.tag) && (
          <Button
            variant="outline"
            size="default"
            onClick={() => {
              setSearchQuery("");
              setSearchInput("");
              setFilters({ relation: "", event: "", year: "", tag: "" });
            }}
            className="h-10 px-3 sm:px-4 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 hover:text-destructive hover:border-destructive transition-colors"
          >
            <X className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
        )}
      </div>

      {/* Filters Row - Below Search (Collapsible) */}
      {showFilters && (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 animate-in slide-in-from-top-2 duration-200 mb-4">
          <Select
            value={filters.year || "all"}
            onValueChange={(value) => setFilters({ ...filters, year: value === "all" ? "" : value })}
          >
            <SelectTrigger className="w-full sm:flex-1 h-10 bg-white hover:bg-gray-50 border border-gray-200 focus-visible:ring-0 focus-visible:ring-offset-0">
              <Calendar className="h-4 w-4 mr-2 text-gray-400" />
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              <SelectItem value="all">All Years</SelectItem>
              {Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.relation || "all"}
            onValueChange={(value) => setFilters({ ...filters, relation: value === "all" ? "" : value })}
          >
            <SelectTrigger className="w-full sm:flex-1 h-10 bg-white hover:bg-gray-50 border border-gray-200 focus-visible:ring-0 focus-visible:ring-offset-0">
              <Users className="h-4 w-4 mr-2 text-gray-400" />
              <SelectValue placeholder="Family Member" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              <SelectItem value="all">All Members</SelectItem>
              <SelectItem value="Self">Self</SelectItem>
              <SelectItem value="Father">Father</SelectItem>
              <SelectItem value="Mother">Mother</SelectItem>
              <SelectItem value="Grandfather">Grandfather</SelectItem>
              <SelectItem value="Grandmother">Grandmother</SelectItem>
              <SelectItem value="Son">Son</SelectItem>
              <SelectItem value="Daughter">Daughter</SelectItem>
              <SelectItem value="Brother">Brother</SelectItem>
              <SelectItem value="Sister">Sister</SelectItem>
              <SelectItem value="Uncle">Uncle</SelectItem>
              <SelectItem value="Aunt">Aunt</SelectItem>
              <SelectItem value="Cousin">Cousin</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.event || "all"}
            onValueChange={(value) => setFilters({ ...filters, event: value === "all" ? "" : value })}
          >
            <SelectTrigger className="w-full sm:flex-1 bg-white h-10 hover:bg-gray-50 border border-gray-200 focus-visible:ring-0 focus-visible:ring-offset-0">
              <Award className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Event Type" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              <SelectItem value="all">All Events</SelectItem>
              <SelectItem value="Birth">Birth</SelectItem>
              <SelectItem value="Wedding">Wedding</SelectItem>
              <SelectItem value="Upanayan">Upanayan</SelectItem>
              <SelectItem value="Shraddh">Shraddh</SelectItem>
              <SelectItem value="Tripindi">Tripindi</SelectItem>
              <SelectItem value="Graduation">Graduation</SelectItem>
              <SelectItem value="Achievement">Achievement</SelectItem>
              <SelectItem value="Festival">Festival</SelectItem>
              <SelectItem value="Celebration">Celebration</SelectItem>
              <SelectItem value="Travel">Travel</SelectItem>
              <SelectItem value="Ceremony">Ceremony</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Horizontal Divider */}
      <div className="border-t border-gray-200 mb-6"></div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6 sm:mb-8">
        <TabsList className="bg-transparent gap-2 p-0 h-auto flex-wrap justify-start pb-4 mb-4 border-b border-gray-200">
          <TabsTrigger
            value="all"
            className="rounded-full border shadow-sm data-[state=active]:bg-accent data-[state=active]:text-white data-[state=active]:border-accent data-[state=active]:shadow-md data-[state=inactive]:bg-white data-[state=inactive]:border-gray-300 data-[state=inactive]:text-gray-700 px-3 sm:px-4 py-2 transition-all text-sm hover:shadow-md"
          >
            <Grid className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">All</span>
          </TabsTrigger>

          <TabsTrigger
            value="photos"
            className="rounded-full border data-[state=active]:bg-accent data-[state=active]:text-white data-[state=active]:border-accent data-[state=inactive]:bg-white data-[state=inactive]:border-gray-300 data-[state=inactive]:text-gray-700 px-3 sm:px-4 py-2 transition-all text-sm"
          >
            <Camera className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Photos</span>
          </TabsTrigger>

          <TabsTrigger
            value="videos"
            className="rounded-full border data-[state=active]:bg-accent data-[state=active]:text-white data-[state=active]:border-accent data-[state=inactive]:bg-white data-[state=inactive]:border-gray-300 data-[state=inactive]:text-gray-700 px-3 sm:px-4 py-2 transition-all text-sm"
          >
            <Video className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Videos</span>
          </TabsTrigger>

          <TabsTrigger
            value="audios"
            className="rounded-full border data-[state=active]:bg-accent data-[state=active]:text-white data-[state=active]:border-accent data-[state=inactive]:bg-white data-[state=inactive]:border-gray-300 data-[state=inactive]:text-gray-700 px-3 sm:px-4 py-2 transition-all text-sm"
          >
            <Mic className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Audio</span>
          </TabsTrigger>

          <TabsTrigger
            value="documents"
            className="rounded-full border data-[state=active]:bg-accent data-[state=active]:text-white data-[state=active]:border-accent data-[state=inactive]:bg-white data-[state=inactive]:border-gray-300 data-[state=inactive]:text-gray-700 px-3 sm:px-4 py-2 transition-all text-sm"
          >
            <FileText className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Documents</span>
          </TabsTrigger>
        </TabsList>

        {["all", "photos", "videos", "audios", "documents"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            {isLoadingFiles || isLoadingTagged ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <MemoryCardSkeleton key={index} />
                ))}
              </div>
            ) : filteredMemories.length === 0 ? (
              <Card className="p-6 md:p-12 text-center">
                <CardContent className="space-y-4 flex flex-col items-center">
                  <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center">
                    {isViewOnly ? (
                      <UserCheck className="h-12 w-12 text-muted-foreground" />
                    ) : (
                      <ImageIcon className="h-12 w-12 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">
                      {tagFilter === "tagged-me"
                        ? "No tagged memories"
                        : tagFilter === "tagged-others"
                          ? "No tagged memories"
                          : sharedFilter === "shared-with-me"
                            ? "No shared memories"
                            : sharedFilter === "shared-by-me"
                              ? "No shared memories"
                              : "No memories yet"}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {tagFilter === "tagged-me"
                        ? "Memories tagged with you by others will appear here."
                        : tagFilter === "tagged-others"
                          ? "Memories you have tagged others in will appear here."
                          : sharedFilter === "shared-with-me"
                            ? "Memories shared with you by others will appear here."
                            : sharedFilter === "shared-by-me"
                              ? "Memories you have shared with others will appear here."
                              : "Start building your family vault by uploading your memories."}
                    </p>
                  </div>
                  {!isViewOnly && (
                    <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
                      <Button onClick={onOpenStoryModal} variant="outline">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Memories
                      </Button>
                    </PermissionGate>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    : "flex flex-col gap-3"
                }
              >
                {filteredMemories.map((memory) => (
                  <MemoryCard
                    key={memory.id}
                    memory={memory}
                    onView={() => onViewMemory(memory)}
                    onEdit={() => onEditMemory(memory)}
                    onDelete={() =>
                      onDeleteMemory(
                        memory.id,
                        memory.title,
                        memory.fileCount || memory.files?.length || 0
                      )
                    }
                    onShare={() => onShareMemory(memory)}
                    onManageShares={onManageShares}
                    viewMode={viewMode}
                    isViewOnly={isViewOnly}
                    isOwner={isOwner}
                    shareContext={shareContext}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default VaultContent;
