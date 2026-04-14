import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  User,
  Calendar,
  FileText,
  Image,
  Upload,
  Edit,
  Camera,
  Paperclip,
  BookOpen,
  Heart,
  Phone,
  MapPin,
  Briefcase,
} from "lucide-react";

interface PersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: {
    id: string;
    name: string;
    birth?: string;
    death?: string;
    spouse?: string;
    occupation?: string;
    location?: string;
  } | null;
}

const PersonModal = ({ isOpen, onClose, person }: PersonModalProps) => {
  const [activeTab, setActiveTab] = useState("details");

  if (!person) return null;

  const rituals = [
    {
      id: 1,
      type: "Shraddh Ceremony",
      date: "Oct 15, 2024",
      pandit: "Rajesh Mishra",
      location: "Haridwar",
    },
    {
      id: 2,
      type: "Tripindi Ritual",
      date: "Sep 20, 2024",
      pandit: "Anil Sharma",
      location: "Varanasi",
    },
  ];

  const stories = [
    {
      id: 1,
      title: "Wedding Day Memories",
      author: "Family",
      date: "Added 2 months ago",
      content: "A beautiful celebration that brought the whole family together...",
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
              {person.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold">{person.name}</h2>
              <p className="text-sm text-muted-foreground">
                {person.birth} - {person.death || "Present"}
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="rituals">Rituals</TabsTrigger>
            <TabsTrigger value="stories">Stories</TabsTrigger>
            <TabsTrigger value="bahi">Bahi Record</TabsTrigger>
            <TabsTrigger value="photos">Photos</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <Label>Full Name</Label>
                </div>
                <Input value={person.name} readOnly />
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-muted-foreground" />
                  <Label>Spouse</Label>
                </div>
                <Input value={person.spouse || "Not specified"} readOnly />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-muted-foreground" />
                  <Label>Occupation</Label>
                </div>
                <Input value={person.occupation || "Not specified"} readOnly />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <Label>Location</Label>
                </div>
                <Input value={person.location || "Not specified"} readOnly />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" className="flex-1">
                <Edit className="w-4 h-4 mr-2" />
                Edit Details
              </Button>
              <Button variant="outline" className="flex-1">
                <Camera className="w-4 h-4 mr-2" />
                Upload Photo
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="rituals" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Connected Rituals</h3>
              <Button size="sm">
                <Calendar className="w-4 h-4 mr-2" />
                Link New Ritual
              </Button>
            </div>

            <div className="space-y-3">
              {rituals.map((ritual) => (
                <div key={ritual.id} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{ritual.type}</h4>
                      <p className="text-sm text-muted-foreground">{ritual.date}</p>
                      <p className="text-sm">Pandit: {ritual.pandit}</p>
                      <p className="text-sm">Location: {ritual.location}</p>
                    </div>
                    <Badge variant="secondary">Completed</Badge>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      <FileText className="w-4 h-4 mr-1" />
                      Bahi Record
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="stories" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Family Stories</h3>
              <Button size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Add Story
              </Button>
            </div>

            <div className="space-y-3">
              {stories.map((story) => (
                <div key={story.id} className="p-4 border rounded-lg">
                  <h4 className="font-medium">{story.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    By {story.author} • {story.date}
                  </p>
                  <p className="text-sm mt-2">{story.content}</p>
                  <Button variant="outline" size="sm" className="mt-3">
                    <BookOpen className="w-4 h-4 mr-1" />
                    Read Full Story
                  </Button>
                </div>
              ))}
            </div>

            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <FileText className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground mb-3">
                Share a memory or story about {person.name}
              </p>
              <Button variant="outline">
                <Edit className="w-4 h-4 mr-2" />
                Write Story
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="bahi" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Bahi Records</h3>
              <Button size="sm">
                <Upload className="w-4 h-4 mr-2" />
                Upload Bahi Page
              </Button>
            </div>

            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Paperclip className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h4 className="font-medium mb-2">No Bahi Records Found</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Upload Bahi pages or documents related to {person.name}
              </p>
              <Button>
                <Upload className="w-4 h-4 mr-2" />
                Upload First Record
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="photos" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Photos & Memories</h3>
              <Button size="sm">
                <Camera className="w-4 h-4 mr-2" />
                Add Photos
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {/* Placeholder photos */}
              <div className="aspect-square bg-secondary rounded-lg flex items-center justify-center">
                <Image className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="aspect-square bg-secondary rounded-lg flex items-center justify-center">
                <Image className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="aspect-square border-2 border-dashed border-border rounded-lg flex items-center justify-center cursor-pointer hover:bg-white hover:border-solid">
                <div className="text-center">
                  <Camera className="w-6 h-6 mx-auto text-muted-foreground mb-1" />
                  <p className="text-xs text-muted-foreground">Add Photo</p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default PersonModal;