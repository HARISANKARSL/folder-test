import { Button } from "@/components/ui/button";
import { Image, Video, ChevronLeft, ChevronRight } from "lucide-react";

const VaultPreviewCarousel = () => {
  const memories = [
    {
      id: 1,
      type: "photo",
      title: "Diwali 2023",
      relative: "Uncle Ravi",
      thumbnail: "/placeholder.svg",
    },
    {
      id: 2,
      type: "video",
      title: "Wedding Ceremony",
      relative: "Aunt Priya",
      thumbnail: "/placeholder.svg",
    },
    {
      id: 3,
      type: "photo",
      title: "Family Reunion",
      relative: "Cousin Maya",
      thumbnail: "/placeholder.svg",
    },
  ];

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Recent Memories</h4>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <ChevronLeft className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <ChevronRight className="h-3 w-3" />
          </Button>
        </div>
      </div>
      
      <div className="flex gap-3 overflow-x-auto pb-2">
        {memories.map((memory) => (
          <div key={memory.id} className="flex-shrink-0 w-20 text-center">
            <div className="relative w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mb-1 mx-auto">
              {memory.type === "photo" ? (
                <Image className="h-6 w-6 text-gray-400" />
              ) : (
                <Video className="h-6 w-6 text-gray-400" />
              )}
            </div>
            <div className="text-xs">
              <p className="font-medium truncate">{memory.title}</p>
              <p className="text-muted-foreground truncate">{memory.relative}</p>
            </div>
          </div>
        ))}
      </div>
      
      <Button variant="outline" size="sm" className="w-full text-xs">
        View All Memories
      </Button>
    </div>
  );
};

export default VaultPreviewCarousel;