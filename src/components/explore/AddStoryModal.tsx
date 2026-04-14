import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Edit,
  Upload,
  Camera,
  Mic,
  FileText,
  User,
  Calendar,
} from "lucide-react";

interface AddStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  personName?: string;
}

const AddStoryModal = ({ isOpen, onClose, personName }: AddStoryModalProps) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [relatedPerson, setRelatedPerson] = useState(personName || "");
  const [storyType, setStoryType] = useState("memory");
  const [isRecording, setIsRecording] = useState(false);

  const storyTypes = [
    { value: "memory", label: "Personal Memory", icon: "💭" },
    { value: "tradition", label: "Family Tradition", icon: "🏛️" },
    { value: "ritual", label: "Ritual Story", icon: "🪔" },
    { value: "achievement", label: "Achievement", icon: "🏆" },
    { value: "wisdom", label: "Family Wisdom", icon: "📜" },
  ];

  const familyMembers = [
    "Badri Prasad", "Har Prasad", "Ramesh Kumar", "Priya Sharma", "Current User"
  ];

  const handleSave = () => {
    // Handle save logic here
    console.log({ title, content, relatedPerson, storyType });
    onClose();
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // Implement audio recording logic here
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5" />
            Share Your Story
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Story Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your story a meaningful title..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Story Type</Label>
              <Select value={storyType} onValueChange={setStoryType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {storyTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <span>{type.icon}</span>
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="person">Related Family Member</Label>
            <Select value={relatedPerson} onValueChange={setRelatedPerson}>
              <SelectTrigger>
                <SelectValue placeholder="Select family member..." />
              </SelectTrigger>
              <SelectContent>
                {familyMembers.map((member) => (
                  <SelectItem key={member} value={member}>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{member}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Your Story</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your memories, traditions, or family wisdom here..."
              className="min-h-[120px]"
            />
            <div className="text-xs text-muted-foreground">
              {content.length} characters
            </div>
          </div>

          <div className="space-y-4">
            <Label>Attachments</Label>
            
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm">
                <Camera className="w-4 h-4 mr-2" />
                Add Photos
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={toggleRecording}
                className={isRecording ? "bg-red-50 border-red-200" : ""}
              >
                <Mic className={`w-4 h-4 mr-2 ${isRecording ? "text-red-500" : ""}`} />
                {isRecording ? "Stop Recording" : "Record Audio"}
              </Button>
              
              <Button variant="outline" size="sm">
                <Upload className="w-4 h-4 mr-2" />
                Upload File
              </Button>
            </div>

            {isRecording && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-red-700">Recording in progress...</span>
              </div>
            )}
          </div>

          <div className="border-t pt-4">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <Label className="text-sm">Story Visibility</Label>
            </div>
            
            <div className="flex gap-2">
              <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                Family Only
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                Close Relatives
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
                Public
              </Badge>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1" disabled={!title || !content}>
              <FileText className="w-4 h-4 mr-2" />
              Save Story
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddStoryModal;