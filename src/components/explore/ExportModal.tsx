import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
  Download,
  FileText,
  Image,
  Users,
  Calendar,
  Camera,
  BookOpen,
} from "lucide-react";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ExportModal = ({ isOpen, onClose }: ExportModalProps) => {
  const [format, setFormat] = useState("pdf");
  const [generations, setGenerations] = useState("all");
  const [includePhotos, setIncludePhotos] = useState(true);
  const [includeStories, setIncludeStories] = useState(true);
  const [includeRituals, setIncludeRituals] = useState(true);
  const [includeDetails, setIncludeDetails] = useState(false);

  const formatOptions = [
    { value: "pdf", label: "PDF Document", icon: FileText, description: "High-quality document" },
    { value: "png", label: "PNG Image", icon: Image, description: "High-resolution image" },
    { value: "jpg", label: "JPG Image", icon: Image, description: "Compressed image" },
  ];

  const generationOptions = [
    { value: "3", label: "3 Generations", count: "12 members" },
    { value: "5", label: "5 Generations", count: "24 members" },
    { value: "all", label: "All Generations", count: "24 members" },
  ];

  const calculateFileSize = () => {
    let size = 2; // Base size in MB
    if (includePhotos) size += 5;
    if (includeStories) size += 1;
    if (includeRituals) size += 0.5;
    if (generations === "all") size *= 1.5;
    return size.toFixed(1);
  };

  const handleExport = () => {
    // Simulate export process
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Family Tree
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <Label className="text-sm font-medium mb-3 block">Export Format</Label>
            <RadioGroup value={format} onValueChange={setFormat}>
              {formatOptions.map((option) => {
                const IconComponent = option.icon;
                return (
                  <div key={option.value} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Label htmlFor={option.value} className="flex items-center gap-2 cursor-pointer flex-1">
                      <IconComponent className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{option.label}</div>
                        <div className="text-xs text-muted-foreground">{option.description}</div>
                      </div>
                    </Label>
                  </div>
                );
              })}
            </RadioGroup>
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">Generations to Include</Label>
            <Select value={generations} onValueChange={setGenerations}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {generationOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center justify-between w-full">
                      <span>{option.label}</span>
                      <Badge variant="secondary" className="ml-2 text-xs">
                        {option.count}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">Include Content</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="photos" 
                  checked={includePhotos} 
                  onCheckedChange={(checked) => setIncludePhotos(checked === true)}
                />
                <Label htmlFor="photos" className="flex items-center gap-2 cursor-pointer">
                  <Camera className="w-4 h-4 text-muted-foreground" />
                  Family Photos
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="stories" 
                  checked={includeStories} 
                  onCheckedChange={(checked) => setIncludeStories(checked === true)}
                />
                <Label htmlFor="stories" className="flex items-center gap-2 cursor-pointer">
                  <BookOpen className="w-4 h-4 text-muted-foreground" />
                  Family Stories
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="rituals" 
                  checked={includeRituals} 
                  onCheckedChange={(checked) => setIncludeRituals(checked === true)}
                />
                <Label htmlFor="rituals" className="flex items-center gap-2 cursor-pointer">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  Ritual History
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="details" 
                  checked={includeDetails} 
                  onCheckedChange={(checked) => setIncludeDetails(checked === true)}
                />
                <Label htmlFor="details" className="flex items-center gap-2 cursor-pointer">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  Detailed Information
                </Label>
              </div>
            </div>
          </div>

          <Card className="p-4 bg-secondary">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Estimated file size:</span>
              <Badge variant="outline">{calculateFileSize()} MB</Badge>
            </div>
            <div className="flex justify-between items-center text-sm mt-1">
              <span className="text-muted-foreground">Export time:</span>
              <span className="font-medium">~30 seconds</span>
            </div>
          </Card>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleExport} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExportModal;