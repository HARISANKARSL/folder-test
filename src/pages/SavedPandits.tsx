import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Star, MapPin, Phone, Mail, Heart, BookOpen, Calendar, Filter, X } from "lucide-react";
import { useReligion } from "@/contexts/ReligionContext";
import { toast } from "sonner";

interface SavedGuide {
  id: string;
  name: string;
  role: string;
  rating: number;
  reviews: number;
  location: string;
  specialization: string[];
  phone: string;
  email: string;
  distance: string;
  experience: string;
  image: string;
  isSaved: boolean;
}

const SavedPandits = () => {
  const { adaptation, religion } = useReligion();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSpecialization, setFilterSpecialization] = useState("all");
  const [filterRating, setFilterRating] = useState("all");

  // Dynamic terminology based on religion
  const getGuideTerminology = () => {
    if (religion === 'christian') return 'Priest';
    if (religion === 'muslim') return 'Imam';
    if (religion === 'sikh') return 'Granthi';
    if (religion === 'buddhist') return 'Monk';
    if (religion === 'jain') return 'Acharya';
    if (religion === 'parsi') return 'Mobed';
    if (religion === 'bahai') return 'Teacher';
    return adaptation?.terminology?.religiousGuide || 'Pandit';
  };

  const guideTerminology = getGuideTerminology();

  // Sample data for saved pandits/religious guides
  const [savedGuides, setSavedGuides] = useState<SavedGuide[]>([
    {
      id: "1",
      name: `${guideTerminology} Rajesh Kumar`,
      role: guideTerminology,
      rating: 4.8,
      reviews: 156,
      location: "Varanasi, Uttar Pradesh",
      specialization: ["Weddings", "Puja Ceremonies", "Housewarming"],
      phone: "+91 98765 43210",
      email: "rajesh.kumar@example.com",
      distance: "2.5 km away",
      experience: "15 years",
      image: "",
      isSaved: true
    },
    {
      id: "2",
      name: `${guideTerminology} Manoj Sharma`,
      role: guideTerminology,
      rating: 4.9,
      reviews: 203,
      location: "Delhi",
      specialization: ["Astrology", "Rituals", "Spiritual Guidance"],
      phone: "+91 98765 43211",
      email: "manoj.sharma@example.com",
      distance: "5 km away",
      experience: "20 years",
      image: "",
      isSaved: true
    },
    {
      id: "3",
      name: `${guideTerminology} Suresh Patel`,
      role: guideTerminology,
      rating: 4.7,
      reviews: 128,
      location: "Mumbai, Maharashtra",
      specialization: ["Death Rituals", "Annual Ceremonies", "Blessings"],
      phone: "+91 98765 43212",
      email: "suresh.patel@example.com",
      distance: "8 km away",
      experience: "12 years",
      image: "",
      isSaved: true
    },
    {
      id: "4",
      name: `${guideTerminology} Anand Mishra`,
      role: guideTerminology,
      rating: 4.6,
      reviews: 95,
      location: "Bangalore, Karnataka",
      specialization: ["Heritage Consultation", "Family Tree", "Genealogy"],
      phone: "+91 98765 43213",
      email: "anand.mishra@example.com",
      distance: "12 km away",
      experience: "10 years",
      image: "",
      isSaved: true
    }
  ]);

  const handleRemove = (id: string, name: string) => {
    setSavedGuides(savedGuides.filter(guide => guide.id !== id));
    toast.success(`${name} removed from saved ${guideTerminology.toLowerCase()}s`);
  };

  const handleContact = (guide: SavedGuide) => {
    toast.info(`Contacting ${guide.name}...`);
  };

  const handleBookRitual = (guide: SavedGuide) => {
    toast.info(`Opening booking form for ${guide.name}...`);
  };

  const filteredGuides = savedGuides.filter(guide => {
    const matchesSearch = guide.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         guide.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialization = filterSpecialization === "all" ||
                                  guide.specialization.some(s => s.toLowerCase() === filterSpecialization.toLowerCase());
    const matchesRating = filterRating === "all" ||
                         (filterRating === "4+" && guide.rating >= 4) ||
                         (filterRating === "4.5+" && guide.rating >= 4.5);

    return matchesSearch && matchesSpecialization && matchesRating;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Saved {guideTerminology}s
          </h1>
          <p className="text-muted-foreground">
            Your trusted {guideTerminology.toLowerCase()}s for spiritual guidance and ceremonies
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={`Search ${guideTerminology.toLowerCase()}s by name or location...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Specialization Filter */}
              <Select value={filterSpecialization} onValueChange={setFilterSpecialization}>
                <SelectTrigger>
                  <SelectValue placeholder="Specialization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specializations</SelectItem>
                  <SelectItem value="weddings">Weddings</SelectItem>
                  <SelectItem value="puja ceremonies">Puja Ceremonies</SelectItem>
                  <SelectItem value="astrology">Astrology</SelectItem>
                  <SelectItem value="death rituals">Death Rituals</SelectItem>
                  <SelectItem value="heritage consultation">Heritage Consultation</SelectItem>
                </SelectContent>
              </Select>

              {/* Rating Filter */}
              <Select value={filterRating} onValueChange={setFilterRating}>
                <SelectTrigger>
                  <SelectValue placeholder="Rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ratings</SelectItem>
                  <SelectItem value="4.5+">4.5+ Stars</SelectItem>
                  <SelectItem value="4+">4+ Stars</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Active Filters */}
            {(searchQuery || filterSpecialization !== "all" || filterRating !== "all") && (
              <div className="flex items-center gap-2 mt-4">
                <span className="text-sm text-muted-foreground">Active filters:</span>
                {searchQuery && (
                  <Badge variant="secondary" className="gap-1">
                    Search: {searchQuery}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => setSearchQuery("")} />
                  </Badge>
                )}
                {filterSpecialization !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {filterSpecialization}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterSpecialization("all")} />
                  </Badge>
                )}
                {filterRating !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {filterRating} Rating
                    <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterRating("all")} />
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">
            Showing {filteredGuides.length} of {savedGuides.length} saved {guideTerminology.toLowerCase()}s
          </p>
        </div>

        {/* Saved Guides Grid */}
        {filteredGuides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGuides.map((guide) => (
              <Card key={guide.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="relative pb-0">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{guide.name}</h3>
                      <p className="text-sm text-muted-foreground">{guide.role}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(guide.id, guide.name)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <Heart className="h-5 w-5 fill-current" />
                    </Button>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{guide.rating}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      ({guide.reviews} reviews)
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Location & Distance */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{guide.location}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {guide.distance}
                    </Badge>
                  </div>

                  {/* Experience */}
                  <div className="flex items-center gap-2 text-sm">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span>{guide.experience} experience</span>
                  </div>

                  {/* Specializations */}
                  <div>
                    <p className="text-sm font-medium mb-2">Specializations:</p>
                    <div className="flex flex-wrap gap-1">
                      {guide.specialization.map((spec, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-1 pt-2 border-t">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      <span>{guide.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      <span className="truncate">{guide.email}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleContact(guide)}
                    >
                      <Phone className="h-4 w-4 mr-1" />
                      Contact
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleBookRitual(guide)}
                    >
                      <Calendar className="h-4 w-4 mr-1" />
                      Book
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No {guideTerminology.toLowerCase()}s found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search or filters
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setFilterSpecialization("all");
                  setFilterRating("all");
                }}
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SavedPandits;
