import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Video, Music, Clock, FileText, Loader2, FolderOpenDot, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import vaultService, { FileType } from "@/api/vaultService";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";

interface VaultCarouselWidgetProps {
  colSpan?: number;
}

const VaultCarouselWidget = ({ colSpan = 3 }: VaultCarouselWidgetProps) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [totalMemories, setTotalMemories] = useState(0);
  const [recentMemories, setRecentMemories] = useState<any[]>([]);

  const getMemoryLimit = () => {
    if (colSpan === 1) return 4;  // Small - 1 column
    if (colSpan === 2) return 8;  // Medium - 2 columns
    return 12; // Large - 3 columns (default)
  };

  const memoryLimit = getMemoryLimit();

  useEffect(() => {
    loadVaultData();
  }, []);

  const loadVaultData = async () => {
    setIsLoading(true);
    try {
      const foldersRes = await vaultService.getFoldersWithCovers();

      if (foldersRes.success && foldersRes.data) {
        const folders = foldersRes.data;

        // Set total memories count
        setTotalMemories(folders.length);

        // Map folders to recent memories format
        const memoriesArray = folders.map((folder: any) => {
          // Determine file type from cover image or default to IMAGE
          const fileType = folder.coverImage?.fileType || FileType.IMAGE;

          // Get year from eventTime or updatedAt
          const year = folder.eventTime
            ? new Date(folder.eventTime).getFullYear().toString()
            : folder.updatedAt
            ? new Date(folder.updatedAt).getFullYear().toString()
            : new Date().getFullYear().toString();

          return {
            id: folder.id,
            title: folder.name || 'Untitled Memory', // Use folder name (memory title)
            year,
            fileType,
            fileCount: folder.totalCount || 0, // Use totalCount from API
            updatedAt: folder.updatedAt,
          };
        });

        setRecentMemories(memoriesArray);
      } else {
        setTotalMemories(0);
        setRecentMemories([]);
      }
    } catch (error) {
      console.error('[VaultCarouselWidget] Error loading vault data:', error);
      setTotalMemories(0);
      setRecentMemories([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Map file type to icon
  const getIconForFileType = (fileType: string) => {
    switch (fileType) {
      case FileType.IMAGE:
        return Camera;
      case FileType.VIDEO:
        return Video;
      case FileType.AUDIO:
        return Music;
      case FileType.DOCUMENT:
        return FileText;
      default:
        return Camera;
    }
  };

  const memoriesWithIcons = recentMemories.map(memory => ({
    ...memory,
    icon: getIconForFileType(memory.fileType)
  }));

  const handleExploreMemories = () => {
    navigate('/vault');
  };

  const handleMemoryClick = (memoryId: string) => {
    // Navigate to vault and potentially pass memory ID as state
    navigate('/vault', { state: { selectedMemoryId: memoryId } });
  };

  return (
    <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="read">
    <Card className="h-[480px] flex flex-col rounded-3xl border-2 overflow-hidden bg-gradient-to-br from-white via-primary/[0.02] to-accent/[0.03]">
      {/* Header with gradient */}
      <CardHeader className="pb-3 flex-shrink-0 border-b bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
              <Camera className="h-5 w-5 text-white" />
            </div>
            <div className="leading-none">
              <CardTitle className="text-lg font-bold leading-none mb-0">Family Vault</CardTitle>
              <p className="text-xs text-muted-foreground leading-none">Preserve your heritage</p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-primary/10 text-primary font-semibold px-3 py-1">
            {totalMemories} {totalMemories === 1 ? 'Memory' : 'Memories'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-4 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center flex-1">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {memoriesWithIcons.length > 0 ? (
              <div className={`flex-1 ${
                colSpan === 3
                  ? 'grid grid-cols-3 gap-3 overflow-auto' // Large: 3 columns with scroll
                  : colSpan === 2
                  ? 'grid grid-cols-2 gap-3 overflow-auto' // Medium: 2 columns with scroll
                  : 'flex flex-col gap-2'                  // Small: list view
              }`}>
                {memoriesWithIcons.slice(0, Math.min(memoryLimit, memoriesWithIcons.length)).map((memory, index) => (
                  <div
                    key={index}
                    className="group flex items-center gap-3 p-3 rounded-xl bg-white border border-border/50 hover:border-primary/30 hover:shadow-md transition-all duration-200 cursor-pointer"
                    onClick={() => handleMemoryClick(memory.id)}
                  >
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0">
                      <memory.icon className="h-5 w-5 text-primary" />
                    </div>

                    {/* Content - Centered */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <p className="text-sm font-semibold truncate text-foreground  transition-colors">
                        {memory.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {memory.year} • {memory.fileCount} {memory.fileCount === 1 ? 'file' : 'files'}
                      </p>
                    </div>

                    {/* Action Button */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center hover:bg-primary/20">
                        <ArrowRight className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-4">
                  <Camera className="h-8 w-8 text-primary/60" />
                </div>
                <p className="text-sm font-medium text-foreground mb-1">No memories yet</p>
                <p className="text-xs text-muted-foreground">Start preserving your family heritage</p>
              </div>
            )}

            {/* Bottom Button */}
            <div className="pt-3 mt-3 border-t flex-shrink-0">
              <Button
                variant="default"
                size="sm"
                className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white shadow-md text-xs sm:text-sm flex items-center justify-center"
                onClick={handleExploreMemories}
              >
                <FolderOpenDot className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="truncate">Explore All Memories</span>
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2 flex-shrink-0" />
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
    </PermissionGate>
  );
};

export default VaultCarouselWidget;