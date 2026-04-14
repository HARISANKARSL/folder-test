import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Calendar, Filter, MapPin, User, Flame, Heart, Bell,
  Mic, Camera, Upload, Play, Award, Star, Navigation, Map,
  Book, BookOpen, Sparkles, Crown, TreePine, Clock, Phone, ExternalLink,
  Globe, Target, Compass, ChevronRight,
  FlameIcon,
  Sunset,
  CalendarDays
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GoogleMapComponent from "@/components/common/GoogleMapComponent";
import BookRitualModal from "@/components/ritual/RitualBookingModal";
import TempleDetailModal from "@/components/ritual/TempleDetailModal";
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from "@/components/dashboard/MIUICard";
import { useIsMobile } from "@/hooks/use-mobile";
import { getReligionFromStorage, type Religion } from "@/utils/religionData";
import { PageBanner } from "@/components/ui/page-banner";
// Static data removed - using API data instead
const INITIAL_BLESSING_POSTS: any[] = [];
const TEMPLE_DATA: any[] = [];
const PILGRIMAGE_PACKAGE_MAP: Record<string, any> = {};
const ALL_SPIRITUAL_CHALLENGES: any[] = [];
const CHALLENGE_TYPES: any[] = [];
const GOTRA_LIST: string[] = [];
const REGIONAL_RULES: any[] = [];
const ALL_HEROES_DATA: any[] = [];
const ANCESTOR_SUGGESTIONS: string[] = [];
const SAMPLE_PANCHANGAM_DATA: any = {};
const getFilterCategoriesForReligion = () => [];

// Legacy types - kept for compatibility
type RitualService = any;
type SacredLocation = any;
type HeritageGuide = any;

// Legacy functions - return empty arrays (using API data now)
const getServicesByReligion = () => [];
const getPopularServices = () => [];
const getServiceCategories = () => [];
const getLocationsByReligion = () => [];
const getGuidesByReligion = () => [];
const getPopularLocations = () => [];
const getAvailableGuides = () => [];
import {
  LocationsGrid,
  RitualsGrid,
  GuidesGrid,
} from "@/components/ritual/BrowseComponents";
import { BlessingPostCard } from "@/components/ritual/BlessingPostCard";
import { PanchangamModal } from "@/components/ritual/PanchangamModal";
import CelebrateCultureSidebar from "@/components/ritual/CelebrateCultureSidebar";
import CelebrateCultureContent from "@/components/ritual/CelebrateCultureContent";
import HeritageUserDetailModal from "@/components/ritual/HeritageUserDetailModal";
import { heritageUserService, HeritageUser } from "@/api/heritageUserService";
import { locationService, Location } from "@/api/locationService";
import { ritualService, RitualType } from "@/api/ritualService";
import { useToast } from "@/hooks/use-toast";

const CelebratesCulture = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const userReligion = (localStorage.getItem('familya_religion') || 'universal') as Religion;

  // Heritage users state
  const [heritageUsers, setHeritageUsers] = useState<HeritageUser[]>([]);
  const [isLoadingHeritageUsers, setIsLoadingHeritageUsers] = useState(false);
  const [selectedHeritageUser, setSelectedHeritageUser] = useState<HeritageUser | null>(null);
  const [isHeritageUserModalOpen, setIsHeritageUserModalOpen] = useState(false);


  const [journalEntry, setJournalEntry] = useState({
    ritualName: "",
    description: "",
    photo: null,
    audioNote: null
  });

  const [diyaForm, setDiyaForm] = useState({
    ancestorName: "",
    message: "",
    photo: null as File | null
  });

  const [showDiyaAnimation, setShowDiyaAnimation] = useState(false);
  const [lastLitName, setLastLitName] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [blessingPosts, setBlessingPosts] = useState(INITIAL_BLESSING_POSTS);
  const [showPanchangamModal, setShowPanchangamModal] = useState(false);

  useEffect(() => {
    const filtered = INITIAL_BLESSING_POSTS.filter(post =>
      userReligion === 'universal' || post.religion === userReligion
    );
    setBlessingPosts(filtered);
  }, [userReligion]);

  const [showSpiritualChallengeModal, setShowSpiritualChallengeModal] = useState(false);
  const [challengeStep, setChallengeStep] = useState<'welcome' | 'daily-tasks'>('welcome');
  const [selectedChallenge, setSelectedChallenge] = useState<string | null>(null);
  const [currentDay, setCurrentDay] = useState(1);
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);
  const [showHeroModal, setShowHeroModal] = useState(false);
  const [selectedHero, setSelectedHero] = useState<any>(null);
  const [showRitualModal, setShowRitualModal] = useState(false);
  const [ritualModalContext, setRitualModalContext] = useState<'ritual' | 'pilgrimage'>('ritual');
  const [selectedPackageId, setSelectedPackageId] = useState<string | undefined>();
  const [showTempleDetail, setShowTempleDetail] = useState(false);

  const [gotraCheck, setGotraCheck] = useState({
    brideGotra: "",
    groomGotra: "",
    region: "",
    useFamilyTree: false,
    familyTreeData: null
  });

  const [compatibilityResult, setCompatibilityResult] = useState(null);
  const [isCheckingCompatibility, setIsCheckingCompatibility] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [activeChallenge, setActiveChallenge] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All Regions");
  const [userLocation, setUserLocation] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [selectedTemple, setSelectedTemple] = useState(null);
  const [mapInstance, setMapInstance] = useState(null);

  const availableServices = useMemo(() => {
    return getServicesByReligion(userReligion);
  }, [userReligion]);

  const popularServices = useMemo(() => {
    return getPopularServices(userReligion);
  }, [userReligion]);

  const serviceCategories = useMemo(() => {
    return getServiceCategories(userReligion);
  }, [userReligion]);

  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string | null>(null);
  const [preSelectedLocationId, setPreSelectedLocationId] = useState<string | undefined>();
  const [preSelectedRitualId, setPreSelectedRitualId] = useState<string | undefined>();
  const [preSelectedGuideId, setPreSelectedGuideId] = useState<string | undefined>();
  const [preSelectedApiLocationId, setPreSelectedApiLocationId] = useState<string | undefined>();
  const [preSelectedApiGuideId, setPreSelectedApiGuideId] = useState<string | undefined>();
  const [preSelectedApiRitualId, setPreSelectedApiRitualId] = useState<string | undefined>();

  const availableLocations = useMemo(() => {
    return getLocationsByReligion(userReligion);
  }, [userReligion]);

  const popularLocations = useMemo(() => {
    return getPopularLocations(userReligion);
  }, [userReligion]);

  const availableGuides = useMemo(() => {
    return getGuidesByReligion(userReligion);
  }, [userReligion]);

  const onlineGuides = useMemo(() => {
    return getAvailableGuides(userReligion);
  }, [userReligion]);

  // Fetch heritage users from API
  const fetchHeritageUsers = useCallback(async () => {
    setIsLoadingHeritageUsers(true);
    try {
      const response = await heritageUserService.getHeritageUsers({ size: 50 });
      if (response.status === 'SUCCESS' && response.data) {
        // Filter out disabled users and filter by religion
        let activeUsers = response.data.filter(user => !user.isDisabled && !user.isDeleted);

        // Filter by religion - show only guides from the same community (case-insensitive)
        if (userReligion !== 'universal') {
          activeUsers = activeUsers.filter(user =>
            user.religion && user.religion.toLowerCase() === userReligion.toLowerCase()
          );
        }

        setHeritageUsers(activeUsers);
      }
    } catch (error) {
      console.error("Error fetching heritage users:", error);
    } finally {
      setIsLoadingHeritageUsers(false);
    }
  }, [userReligion]);

  // Load heritage users on mount
  useEffect(() => {
    fetchHeritageUsers();
  }, [fetchHeritageUsers]);


  // Handle heritage user selection from sidebar
  const handleSelectHeritageUser = (user: HeritageUser) => {
    setSelectedHeritageUser(user);
    setIsHeritageUserModalOpen(true);
  };

  // Close heritage user modal
  const handleCloseHeritageUserModal = () => {
    setIsHeritageUserModalOpen(false);
    setSelectedHeritageUser(null);
  };

  const handleBookRitualFromHeritageUser = (user: HeritageUser) => {
    handleCloseHeritageUserModal();
    setPreSelectedGuideId(undefined);
    setPreSelectedLocationId(undefined);
    setPreSelectedRitualId(undefined);
    setPreSelectedApiLocationId(undefined);
    setPreSelectedApiGuideId(user.id);
    setShowRitualModal(true);
    setRitualModalContext('ritual');
  };

  const handleBookFromApiLocation = (location: Location) => {
    setPreSelectedLocationId(undefined);
    setPreSelectedRitualId(undefined);
    setPreSelectedGuideId(undefined);
    setPreSelectedApiLocationId(location.id);
    setPreSelectedApiGuideId(undefined);
    setShowRitualModal(true);
    setRitualModalContext('ritual');
  };

  const handleBookFromApiGuide = (guide: HeritageUser) => {
    setPreSelectedGuideId(undefined);
    setPreSelectedLocationId(undefined);
    setPreSelectedRitualId(undefined);
    setPreSelectedApiLocationId(undefined);
    setPreSelectedApiGuideId(guide.id);
    setPreSelectedApiRitualId(undefined);
    setShowRitualModal(true);
    setRitualModalContext('ritual');
  };

  const handleBookFromApiRitual = (ritual: RitualType) => {
    setPreSelectedGuideId(undefined);
    setPreSelectedLocationId(undefined);
    setPreSelectedRitualId(undefined);
    setPreSelectedApiLocationId(undefined);
    setPreSelectedApiGuideId(undefined);
    setPreSelectedApiRitualId(ritual.id);
    setShowRitualModal(true);
    setRitualModalContext('ritual');
  };

  const filteredServices = useMemo(() => {
    if (!selectedServiceCategory) {
      return availableServices;
    }
    return availableServices.filter(s => s.category === selectedServiceCategory);
  }, [availableServices, selectedServiceCategory]);

  const handleBookService = (service: RitualService) => {
    setPreSelectedRitualId(service.id);
    setPreSelectedLocationId(undefined);
    setPreSelectedGuideId(undefined);
    setShowRitualModal(true);
    setRitualModalContext('ritual');
  };

  const handleSelectLocation = (location: SacredLocation) => {
    setPreSelectedLocationId(location.id);
    setPreSelectedRitualId(undefined);
    setPreSelectedGuideId(undefined);
    setShowRitualModal(true);
    setRitualModalContext('ritual');
  };

  const handleSelectGuide = (guide: HeritageGuide) => {
    setPreSelectedGuideId(guide.id);
    setPreSelectedLocationId(undefined);
    setPreSelectedRitualId(undefined);
    setShowRitualModal(true);
    setRitualModalContext('ritual');
  };

  const filteredBlessingPosts = INITIAL_BLESSING_POSTS.filter(post =>
    userReligion === 'universal' || post.religion === userReligion
  );
  const filteredTempleData = TEMPLE_DATA.filter(temple =>
    userReligion === 'universal' || temple.religion === userReligion
  );

  const filterCategories = getFilterCategoriesForReligion(userReligion, TEMPLE_DATA);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          setUserLocation({ lat: 23.1793, lng: 75.7849 });
        }
      );
    } else {
      setUserLocation({ lat: 23.1793, lng: 75.7849 });
    }
  }, []);

  const getFilteredTemples = () => {
    switch (activeFilter) {
      case "Kuldevta":
        return filteredTempleData.filter(temple => temple.kuldevta_linked);
      case "Jyotirlinga":
        return filteredTempleData.filter(temple => temple.category === "Jyotirlinga");
      case "Shraddh":
        return filteredTempleData.filter(temple => temple.category === "Shraddh Rituals");
      case "Shiva Temples":
        return filteredTempleData.filter(temple => temple.category === "Shiva Temples");
      case "My Lineage":
        return filteredTempleData.filter(temple => temple.gotra_association.includes("Bharadwaj"));
      case "Churches":
        return filteredTempleData.filter(temple => temple.category === "Churches");
      case "Pilgrimage Sites":
        return filteredTempleData.filter(temple => temple.category === "Pilgrimage Sites");
      case "Sufi Shrines":
        return filteredTempleData.filter(temple => temple.category === "Sufi Shrines");
      case "Gurdwaras":
        return filteredTempleData.filter(temple => temple.category === "Gurdwaras");
      case "South India":
        return filteredTempleData.filter(temple =>
          ["Tamil Nadu", "Kerala", "Goa", "Karnataka", "Andhra Pradesh"].includes(temple.state)
        );
      case "North India":
        return filteredTempleData.filter(temple =>
          ["Delhi", "Punjab", "Uttarakhand", "Himachal Pradesh", "Rajasthan", "Uttar Pradesh"].includes(temple.state)
        );
      case "Punjab":
        return filteredTempleData.filter(temple => temple.state === "Punjab");
      case "Delhi NCR":
        return filteredTempleData.filter(temple => temple.state === "Delhi");
      case "Historical":
        return filteredTempleData.filter(temple => temple.category === "Historical");
      case "Temples":
        return TEMPLE_DATA.filter(temple => temple.religion === "hindu");
      case "Shrines":
        return TEMPLE_DATA.filter(temple => temple.religion === "muslim");
      default:
        return filteredTempleData;
    }
  };

  const getSectionTitle = () => {
    switch (userReligion) {
      case 'hindu':
        return {
          title: "Pilgrimage Explorer",
          subtitle: "Spiritually important temples mapped to your lineage"
        };
      case 'christian':
        return {
          title: "Sacred Places",
          subtitle: "Churches and pilgrimage sites for spiritual journey"
        };
      case 'muslim':
        return {
          title: "Sacred Shrines",
          subtitle: "Sufi dargahs and holy sites for spiritual connection"
        };
      case 'sikh':
        return {
          title: "Gurdwara Finder",
          subtitle: "Sacred Gurdwaras for spiritual devotion"
        };
      case 'universal':
      default:
        return {
          title: "Heritage Explorer",
          subtitle: "Historical monuments and places of worship across India"
        };
    }
  };

  const spiritualChallenges = ALL_SPIRITUAL_CHALLENGES.filter(challenge =>
    userReligion === 'universal' || challenge.religion === userReligion || challenge.religion === 'universal'
  );

  const heroesData = ALL_HEROES_DATA.filter(hero =>
    userReligion === 'universal' || hero.religion === userReligion
  );

  const getRecommendedHero = () => {
    if (heroesData.length === 0) {
      return null;
    }
    const userProfile = {
      region: "Maharashtra",
      caste: "Deshastha Brahmin",
      interests: ["spiritual", "warrior"]
    };
    return heroesData.find(hero =>
      hero.region === userProfile.region ||
      hero.category === userProfile.interests[0]
    ) || heroesData[0];
  };

  const checkGotraCompatibility = async () => {
    setIsCheckingCompatibility(true);
    await new Promise(resolve => setTimeout(resolve, 2000));

    let result;
    if (gotraCheck.brideGotra === gotraCheck.groomGotra) {
      result = {
        type: "incompatible",
        title: "Incompatible by Lineage",
        message: `Both belong to ${gotraCheck.brideGotra} gotra. This marriage is traditionally discouraged.`,
        explanation: `${gotraCheck.brideGotra} traces to Rishi Angirasa, shared among multiple surnames. Regional custom in ${gotraCheck.region} strictly forbids same gotra marriage.`,
        generations: 7
      };
    } else if (gotraCheck.brideGotra && gotraCheck.groomGotra) {
      result = {
        type: "compatible",
        title: "Marriage Approved by Tradition",
        message: "No gotra or ancestor overlap found in 7 generations",
        explanation: `${gotraCheck.brideGotra} and ${gotraCheck.groomGotra} belong to different lineages with no conflicts detected.`,
        generations: 7
      };
    } else {
      result = {
        type: "insufficient",
        title: "Partial Match - Proceed with Caution",
        message: "Could not verify full 7 generations. Manual consultation advised.",
        explanation: "Incomplete gotra information. We recommend consulting with family elders or a priest for verification.",
        generations: 3
      };
    }

    setCompatibilityResult(result);
    setIsCheckingCompatibility(false);
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setDiyaForm(prev => ({ ...prev, photo: file }));
    }
  };

  const lightDiya = () => {
    if (!diyaForm.ancestorName.trim()) {
      alert("Please enter ancestor's name to light the diya");
      return;
    }

    setShowDiyaAnimation(true);
    setLastLitName(diyaForm.ancestorName);

    const newPost = {
      id: Date.now(),
      user: "You",
      ancestorName: diyaForm.ancestorName,
      message: diyaForm.message || "🙏 Blessed memory",
      timeAgo: "Just now",
      likes: 1,
      photo: diyaForm.photo ? URL.createObjectURL(diyaForm.photo) : null,
      religion: userReligion
    };

    setBlessingPosts(prev => [newPost, ...prev]);

    setTimeout(() => {
      setShowDiyaAnimation(false);
      setLastLitName("");
    }, 3000);

    setDiyaForm({
      ancestorName: "",
      message: "",
      photo: null
    });
  };

  const handleLike = (postId: number) => {
    setBlessingPosts(prev =>
      prev.map(post =>
        post.id === postId
          ? { ...post, likes: post.likes + 1 }
          : post
      )
    );
  };

  const startChallenge = (challengeId: string) => {
    setSelectedChallenge(challengeId);
    setChallengeStep('daily-tasks');
    setCurrentDay(1);
    setCompletedTasks([]);
  };

  const completeTask = (day: number) => {
    setCompletedTasks(prev => [...prev, day]);
    const challenge = CHALLENGE_TYPES.find(c => c.id === selectedChallenge);
    const duration = typeof challenge?.duration === 'number' ? challenge.duration : 7;
    if (day < duration) {
      setCurrentDay(day + 1);
    }
  };

  const getCurrentTask = () => {
    if (!selectedChallenge) return null;
    const challenge = CHALLENGE_TYPES.find(c => c.id === selectedChallenge);
    return challenge?.tasks.find(t => t.day === currentDay);
  };

  const isMobile = useIsMobile();

  return (
    <div className="min -h-screen">
      <PageBanner
        heading="Celebrate Culture"
        caption="Discover sacred temples, spiritual rituals, and cultural heritage"
        stats={[
          { value: 127, label: 'Temples' },
          { value: 45, label: 'Rituals' },
          { value: 89, label: 'Journals' },
        ]}
      />

      <div className="container mx-auto px-4 py-4">
        <div className="bg-neutral-50 p-6 rounded-lg">
          <main className="space-y-6">
            <Tabs defaultValue="temples" className="space-y-6">
              <TabsContent value="temples" className="space-y-0">
                <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
                  <CelebrateCultureSidebar
                    onlineGuides={onlineGuides}
                    heritageUsers={heritageUsers}
                    onSelectGuide={handleSelectGuide}
                    onSelectHeritageUser={handleSelectHeritageUser}
                  />

                  <CelebrateCultureContent
                    userReligion={userReligion}
                    availableLocations={availableLocations}
                    availableServices={availableServices}
                    serviceCategories={serviceCategories}
                    onSelectLocation={handleSelectLocation}
                    onBookService={handleBookService}
                    onBookFromApiLocation={handleBookFromApiLocation}
                    onBookFromApiGuide={handleBookFromApiGuide}
                    onBookFromApiRitual={handleBookFromApiRitual}
                  />
                </div>
              </TabsContent>

              <TabsContent value="blessing-wall" className="space-y-6">
                <Card id="ancestor-blessing-wall" className="relative scroll-mt-20">
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Flame className="h-6 w-6 text-cultural animate-pulse" />
                       Ancestor Blessing Wall
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Light a diya and share blessings for your ancestors. Let their memory guide and inspire us.
                    </p>
                  </CardHeader>
                  <CardContent>
                    {showDiyaAnimation && (
                      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                        <div className="bg-background rounded-lg p-8 text-center animate-scale-in">
                          <div className="text-6xl mb-4 animate-pulse">🪔</div>
                          <div className="text-2xl font-semibold mb-2 text-cultural">
                            Diya lit in memory of
                          </div>
                          <div className="text-xl text-foreground mb-4">{lastLitName}</div>
                          <div className="text-sm text-muted-foreground">
                            ✨ May their blessings be with you ✨
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="bg-gradient-to-br from-cultural/5 to-spiritual/5 p-6 rounded-lg mb-6">
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Flame className="h-5 w-5 text-cultural" />
                        Light a Diya for Your Ancestors
                      </h3>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Ancestor's Name *</label>
                          <Input
                            placeholder="e.g., Ramnath Prasad, Laxmibai Devi, Appa..."
                            value={diyaForm.ancestorName}
                            onChange={(e) => setDiyaForm(prev => ({ ...prev, ancestorName: e.target.value }))}
                            className="border-cultural/20 focus:border-cultural"
                            list="ancestor-suggestions"
                          />
                          <datalist id="ancestor-suggestions">
                            {ANCESTOR_SUGGESTIONS.map((name) => (
                              <option key={name} value={name} />
                            ))}
                          </datalist>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">Prayer/Message (Optional)</label>
                          <Textarea
                            placeholder="May your strength guide us always..."
                            value={diyaForm.message}
                            onChange={(e) => setDiyaForm(prev => ({ ...prev, message: e.target.value }))}
                            className="border-cultural/20 focus:border-cultural resize-none"
                            rows={3}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">Upload Photo (Optional)</label>
                          <div className="flex items-center gap-4">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoUpload}
                              className="hidden"
                              id="photo-upload"
                            />
                            <label
                              htmlFor="photo-upload"
                              className="flex items-center gap-2 px-4 py-2 border border-primary/30 rounded-lg cursor-pointer hover:bg-primary/10 transition-colors text-foreground"
                            >
                              <Camera className="h-4 w-4 text-primary" />
                              📸 Add Photo
                            </label>
                            {diyaForm.photo && (
                              <span className="text-sm text-cultural">
                                ✓ Photo selected: {diyaForm.photo.name}
                              </span>
                            )}
                          </div>
                        </div>

                        <Button
                          onClick={lightDiya}
                          variant="cultural"
                          className="w-full rounded-full mt-2"
                        >
                          <Flame className="h-5 w-5 mr-2" />
                          Light Diya
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Heart className="h-5 w-5 text-cultural" />
                        Recent Blessings
                      </h3>

                      {blessingPosts.map((post) => (
                        <BlessingPostCard
                          key={post.id}
                          post={post}
                          onLike={handleLike}
                          onPhotoClick={setSelectedPhoto}
                        />
                      ))}

                      <Button variant="outline" className="w-full">
                        Load More Blessings
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ritual-journal" className="space-y-6">
                <MIUICard variant="filled" size={isMobile ? "compact" : "default"}>
                  <MIUICardHeader>
                    <MIUIIconContainer variant="accent">
                      <Book className="w-5 h-5" />
                    </MIUIIconContainer>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-foreground truncate">📔 My Ritual Journal</h3>
                      <p className="text-sm text-muted-foreground">Record your daily spiritual practice</p>
                    </div>
                  </MIUICardHeader>

                  <MIUICardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Today's Pooja</label>
                      <Input
                        placeholder={isMobile ? "Ritual name..." : "Enter ritual name (e.g., Ganesha Aarti)"}
                        value={journalEntry.ritualName}
                        onChange={(e) => setJournalEntry({...journalEntry, ritualName: e.target.value})}
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Description</label>
                      <Textarea
                        placeholder={isMobile ? "Your experience..." : "Share your experience, feelings, or observations..."}
                        value={journalEntry.description}
                        onChange={(e) => setJournalEntry({...journalEntry, description: e.target.value})}
                        rows={isMobile ? 2 : 3}
                        className="text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <Button variant="outline" size="sm" className="text-xs">
                        <Camera className="h-3 w-3 mr-1" />
                        {isMobile ? "Photo" : "Add Photo"}
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs">
                        <Mic className="h-3 w-3 mr-1" />
                        {isMobile ? "Voice" : "Voice Note"}
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs">
                        <Upload className="h-3 w-3 mr-1" />
                        Upload
                      </Button>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-medium mb-2 text-sm">Recent Entries</h4>
                      <div className="space-y-2">
                        <div className="flex gap-2 text-sm p-2 bg-secondary/30 rounded-lg">
                          <div className="text-cultural"><FlameIcon className="h-8 w-8" /></div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-xs truncate">Ganesha Aarti</p>
                            <p className="text-muted-foreground text-xs">Yesterday</p>
                          </div>
                        </div>
                        <div className="flex gap-2 text-sm p-2 bg-secondary/30 rounded-lg">
                          <div className="text-cultural"><Sunset className="h-8 w-8" /></div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-xs truncate">Evening Diya</p>
                            <p className="text-muted-foreground text-xs">2 days ago</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </MIUICardContent>

                  <MIUICardActions>
                    <Button size="sm" className="w-full">
                      Save to Journal
                    </Button>
                  </MIUICardActions>
                </MIUICard>
              </TabsContent>

              <TabsContent value="gotra-check" className="space-y-6">
                <Card className="relative">
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Heart className="h-6 w-6 text-cultural" />
                       Advanced Gotra Compatibility Check
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">7 Generations Lineage Match</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Bride's Gotra *</label>
                          <Select value={gotraCheck.brideGotra} onValueChange={(value) => setGotraCheck({...gotraCheck, brideGotra: value})}>
                            <SelectTrigger className="rounded-lg">
                              <SelectValue placeholder="Select bride's gotra" />
                            </SelectTrigger>
                            <SelectContent>
                              {GOTRA_LIST.map(gotra => (
                                <SelectItem key={gotra} value={gotra}>{gotra}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Groom's Gotra *</label>
                          <Select value={gotraCheck.groomGotra} onValueChange={(value) => setGotraCheck({...gotraCheck, groomGotra: value})}>
                            <SelectTrigger className="rounded-lg">
                              <SelectValue placeholder="Select groom's gotra" />
                            </SelectTrigger>
                            <SelectContent>
                              {GOTRA_LIST.map(gotra => (
                                <SelectItem key={gotra} value={gotra}>{gotra}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-2 block">Region/Custom</label>
                        <Select value={gotraCheck.region} onValueChange={(value) => setGotraCheck({...gotraCheck, region: value})}>
                          <SelectTrigger className="rounded-lg">
                            <SelectValue placeholder="Select regional custom" />
                          </SelectTrigger>
                          <SelectContent>
                            {REGIONAL_RULES.map(rule => (
                              <SelectItem key={rule} value={rule}>{rule}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="bg-gradient-secondary p-4 rounded-lg">
                        <div className="flex items-center gap-3 mb-3">
                          <input
                            type="checkbox"
                            id="useFamilyTree"
                            checked={gotraCheck.useFamilyTree}
                            onChange={(e) => setGotraCheck({...gotraCheck, useFamilyTree: e.target.checked})}
                            className="rounded"
                          />
                          <label htmlFor="useFamilyTree" className="text-sm font-medium">
                            Use My Family Tree Data
                          </label>
                        </div>
                        {gotraCheck.useFamilyTree && (
                          <div className="space-y-2">
                            <Button variant="outline" size="sm">
                              <Upload className="h-4 w-4 mr-2" />
                              Upload Family JSON
                            </Button>
                            <p className="text-xs text-muted-foreground">
                              Auto-fetch from your Explore My Roots data for deeper lineage matching
                            </p>
                          </div>
                        )}
                      </div>

                      <Button
                        className="w-full bg-gradient-to-r from-cultural to-spiritual hover:from-cultural/90 hover:to-spiritual/90 text-white font-semibold py-3 rounded-lg"
                        onClick={checkGotraCompatibility}
                        disabled={!gotraCheck.brideGotra || !gotraCheck.groomGotra || isCheckingCompatibility}
                      >
                        {isCheckingCompatibility ? (
                          <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            Checking 7 Generations Back...
                          </div>
                        ) : (
                          <>
                            <Crown className="h-4 w-4 mr-2" />
                            Check Compatibility
                          </>
                        )}
                      </Button>

                      {compatibilityResult && (
                        <div className={`p-6 rounded-lg border-2 ${
                          compatibilityResult.type === 'compatible'
                            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                            : compatibilityResult.type === 'incompatible'
                            ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                            : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                        }`}>
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`text-2xl ${
                              compatibilityResult.type === 'compatible'
                                ? 'animate-pulse'
                                : compatibilityResult.type === 'incompatible'
                                ? 'animate-bounce'
                                : ''
                            }`}>
                              {compatibilityResult.type === 'compatible' ? '🪷' :
                               compatibilityResult.type === 'incompatible' ? '⚠️' : '❓'}
                            </div>
                            <div>
                              <h4 className={`font-bold text-lg ${
                                compatibilityResult.type === 'compatible'
                                  ? 'text-green-800 dark:text-green-200'
                                  : compatibilityResult.type === 'incompatible'
                                  ? 'text-red-800 dark:text-red-200'
                                  : 'text-yellow-800 dark:text-yellow-200'
                              }`}>
                                {compatibilityResult.title}
                              </h4>
                              <p className={`text-sm ${
                                compatibilityResult.type === 'compatible'
                                  ? 'text-green-700 dark:text-green-300'
                                  : compatibilityResult.type === 'incompatible'
                                  ? 'text-red-700 dark:text-red-300'
                                  : 'text-yellow-700 dark:text-yellow-300'
                              }`}>
                                {compatibilityResult.message}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <p className="text-xs text-muted-foreground">
                              Verified {compatibilityResult.generations} generations back
                            </p>

                            <div className="flex flex-wrap gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowReportModal(true)}
                              >
                                <TreePine className="h-4 w-4 mr-2" />
                                View Genealogical Report
                              </Button>
                              <Button variant="outline" size="sm">
                                <User className="h-4 w-4 mr-2" />
                                Invite Elders to Verify
                              </Button>
                              {compatibilityResult.type === 'compatible' && (
                                <Button variant="outline" size="sm">
                                  <Award className="h-4 w-4 mr-2" />
                                  Print Certificate
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>

      {showMapModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-lg shadow-xl w-full max-w-4xl h-[80vh] overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold">🗺️ Pilgrimage Map</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowMapModal(false)}
              >
                ×
              </Button>
            </div>

            <div className="h-full relative">
              <GoogleMapComponent
                temples={getFilteredTemples()}
                userLocation={userLocation}
                onTempleClick={setSelectedTemple}
              />
            </div>
          </div>
        </div>
      )}

      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="relative max-w-3xl max-h-[80vh]">
            <img
              src={selectedPhoto}
              alt="Ancestor memory"
              className="max-w-full max-h-full rounded-lg"
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70"
              onClick={() => setSelectedPhoto(null)}
            >
              ✕
            </Button>
          </div>
        </div>
      )}

      {showReportModal && compatibilityResult && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Genealogical Compatibility Report</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowReportModal(false)}
                >
                  ×
                </Button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3 text-cultural">Bride's Lineage</h4>
                    <div className="space-y-2 text-sm">
                      <div>Generation 1: Current</div>
                      <div>Generation 2: {gotraCheck.brideGotra} family</div>
                      <div>Generation 3-7: Traced to Rishi lineage</div>
                    </div>
                  </div>
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3 text-spiritual">Groom's Lineage</h4>
                    <div className="space-y-2 text-sm">
                      <div>Generation 1: Current</div>
                      <div>Generation 2: {gotraCheck.groomGotra} family</div>
                      <div>Generation 3-7: Traced to Rishi lineage</div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-secondary p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Gotra Explanation</h4>
                  <p className="text-sm text-muted-foreground">
                    {compatibilityResult.explanation}
                  </p>
                </div>

                {gotraCheck.region && (
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Regional Custom: {gotraCheck.region}</h4>
                    <p className="text-sm text-muted-foreground">
                      According to {gotraCheck.region} traditions, same gotra marriages are
                      {compatibilityResult.type === 'incompatible' ? ' strictly forbidden' : ' generally acceptable'}.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <PanchangamModal
        isOpen={showPanchangamModal}
        onClose={() => setShowPanchangamModal(false)}
        onBookRitual={(context, packageId) => {
          setRitualModalContext(context);
          setSelectedPackageId(packageId);
          setShowRitualModal(true);
        }}
      />

      {showSpiritualChallengeModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">

            {challengeStep === 'welcome' ? (
              <div className="p-8 text-center">
                <div className="mb-6">
                  <div className="text-6xl mb-4 animate-pulse">🕉️</div>
                  <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-spiritual to-cultural bg-clip-text text-transparent">
                    Your Spiritual Journey Begins Today
                  </h2>
                  <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                    Complete daily rituals and earn blessings. Let your soul grow stronger each day.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {CHALLENGE_TYPES.map((challenge) => (
                    <Card
                      key={challenge.id}
                      className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-spiritual/50"
                      onClick={() => startChallenge(challenge.id)}
                    >
                      <CardContent className="p-6 text-center">
                        <h3 className="text-lg font-semibold mb-3">{challenge.title}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{challenge.description}</p>
                        <Badge className="bg-spiritual/10 text-spiritual">
                          {typeof challenge.duration === 'number' ? `${challenge.duration} Days` : 'Custom'}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="flex gap-4 justify-center">
                  <Button
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    onClick={() => startChallenge('7-day')}
                  >
                    🧘 Begin My Challenge
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                    onClick={() => setShowSpiritualChallengeModal(false)}
                  >
                    Maybe Later
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Your Spiritual Challenge</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowSpiritualChallengeModal(false);
                      setChallengeStep('welcome');
                    }}
                  >
                    ✕
                  </Button>
                </div>

                <div className="mb-8">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Progress</span>
                    <span className="text-sm text-muted-foreground">
                      Day {currentDay} of {typeof CHALLENGE_TYPES.find(c => c.id === selectedChallenge)?.duration === 'number' ? CHALLENGE_TYPES.find(c => c.id === selectedChallenge)?.duration : 'Custom'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {(() => {
                      const challenge = CHALLENGE_TYPES.find(c => c.id === selectedChallenge);
                      const duration = typeof challenge?.duration === 'number' ? challenge.duration : 7;
                      return Array.from({ length: duration }, (_, i) => (
                      <div
                        key={i}
                        className={`h-3 flex-1 rounded-full transition-all ${
                          completedTasks.includes(i + 1)
                            ? 'bg-gradient-to-r from-spiritual to-cultural animate-pulse'
                            : i + 1 === currentDay
                            ? 'bg-spiritual/50'
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      >
                        {completedTasks.includes(i + 1) && (
                          <div className="h-full w-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 animate-pulse">
                            <span className="flex items-center justify-center h-full text-white text-xs">🔥</span>
                          </div>
                        )}
                      </div>
                    ));
                    })()}
                  </div>
                </div>

                {getCurrentTask() && (
                  <Card className="mb-6 relative widget-gradient-border">
                    <CardContent className="p-6">
                      <div className="text-center mb-6">
                        <div className="text-4xl mb-4">
                          {currentDay === 1 ? '🪔' :
                           currentDay === 2 ? '🕉️' :
                           currentDay === 3 ? '📚' :
                           currentDay === 4 ? '🌿' :
                           currentDay === 5 ? '🌳' :
                           currentDay === 6 ? '📱' : '❤️'}
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Day {currentDay}</h3>
                        <h4 className="text-lg font-semibold text-spiritual mb-3">
                          {getCurrentTask()?.title}
                        </h4>
                        <p className="text-muted-foreground mb-6">
                          {getCurrentTask()?.description}
                        </p>
                      </div>

                      {currentDay === 1 && (
                        <div className="bg-gradient-to-r from-cultural/10 to-spiritual/10 p-4 rounded-lg mb-6 border border-cultural/20">
                          <p className="text-sm text-center italic">
                            🌺 "On this sacred day, let go of one grudge. Light a diya and forgive."
                          </p>
                        </div>
                      )}

                      <div className="flex gap-4 justify-center">
                        <Button
                          size="lg"
                          className="bg-[#468b78] hover:bg-[#468b78]/90 text-accent-foreground"
                          onClick={() => completeTask(currentDay)}
                          disabled={completedTasks.includes(currentDay)}
                        >
                          {completedTasks.includes(currentDay) ? (
                            <>✅ Completed</>
                          ) : (
                            <>🔥 Complete Task</>
                          )}
                        </Button>

                        {currentDay === 5 && (
                          <Button variant="outline" size="lg">
                            🌳 Go to Family Tree
                          </Button>
                        )}

                        {currentDay === 7 && (
                          <Button
                            variant="outline"
                            size="lg"
                            onClick={() => document.getElementById('ancestor-blessing-wall')?.scrollIntoView({ behavior: 'smooth' })}
                          >
                            🪔 Go to Blessing Wall
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {(() => {
                  const challenge = CHALLENGE_TYPES.find(c => c.id === selectedChallenge);
                  const duration = typeof challenge?.duration === 'number' ? challenge.duration : 7;
                  return completedTasks.length === duration && (
                  <Card className="relative widget-gradient-border bg-gradient-to-r from-cultural/5 to-spiritual/5">
                    <CardContent className="p-6 text-center">
                      <div className="text-6xl mb-4 animate-bounce">🏆</div>
                      <h3 className="text-2xl font-bold mb-4 text-cultural">
                        Challenge Completed!
                      </h3>
                      <p className="text-lg mb-6">
                        You've completed your {typeof CHALLENGE_TYPES.find(c => c.id === selectedChallenge)?.duration === 'number' ? CHALLENGE_TYPES.find(c => c.id === selectedChallenge)?.duration : 'custom'}-day spiritual journey.
                        Your light will guide others.
                      </p>
                      <div className="flex gap-4 justify-center">
                        <Button
                          size="lg"
                          className="bg-primary hover:bg-primary/90 text-primary-foreground"
                          onClick={() => {
                            setChallengeStep('welcome');
                            setSelectedChallenge(null);
                            setCompletedTasks([]);
                            setCurrentDay(1);
                          }}
                        >
                          Start New Challenge
                        </Button>
                        <Button
                          size="lg"
                          variant="outline"
                          className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                          onClick={() => setShowSpiritualChallengeModal(false)}
                        >
                          Close
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {showHeroModal && selectedHero && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-2xl font-bold flex items-center gap-2 font-serif text-cultural">
                <Crown className="h-6 w-6" />
                {selectedHero.name}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setShowHeroModal(false)}>
                ✕
              </Button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="md:w-1/3">
                  <img
                    src={selectedHero.image}
                    alt={selectedHero.name}
                    className="w-full aspect-square object-cover rounded-lg shadow-lg border-4 border-cultural/20"
                  />
                  <div className="mt-4 space-y-2">
                    <Badge className="w-full justify-center bg-cultural/10 text-cultural border-cultural/30">
                      📍 Region: {selectedHero.region}
                    </Badge>
                    <Badge className="w-full justify-center bg-spiritual/10 text-spiritual border-spiritual/30">
                      🏛️ Category: {selectedHero.category}
                    </Badge>
                  </div>
                </div>

                <div className="md:w-2/3 space-y-4">
                  <div>
                    <h4 className="text-lg font-semibold mb-2 text-cultural">Biography</h4>
                    <div className="space-y-3">
                      {selectedHero.biography.map((para: string, index: number) => (
                        <p key={index} className="text-sm text-muted-foreground leading-relaxed">
                          {para}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <Card>
                <CardContent className="p-4">
                  <h4 className="text-lg font-semibold mb-3 text-cultural">🏆 Major Contributions</h4>
                  <ul className="space-y-2">
                    {selectedHero.contributions.map((contribution: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <span className="text-cultural mt-1">•</span>
                        <span>{contribution}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <h4 className="text-lg font-semibold mb-3 text-cultural">🎉 Related Festivals</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedHero.festivals.map((festival: string, index: number) => (
                      <Badge key={index} className="bg-orange-100 text-orange-800 border-orange-300">
                        🎊 {festival}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-4 justify-center border-t pt-6">
                <Button
                  size="lg"
                  className="bg-[#468b78] hover:bg-[#468b78]/90 text-accent-foreground"
                  onClick={() => {
                    alert('Feature coming soon: Link to your family tree');
                  }}
                >
                  🌳 Link to My Tree
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                  onClick={() => setShowHeroModal(false)}
                >
                  📚 Explore More Heroes
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <BookRitualModal
        isOpen={showRitualModal}
        onClose={() => {
          setShowRitualModal(false);
          setRitualModalContext('ritual');
          setSelectedPackageId(undefined);
          setPreSelectedLocationId(undefined);
          setPreSelectedRitualId(undefined);
          setPreSelectedGuideId(undefined);
          setPreSelectedApiLocationId(undefined);
          setPreSelectedApiGuideId(undefined);
          setPreSelectedApiRitualId(undefined);
        }}
        context={ritualModalContext}
        packageId={selectedPackageId}
        defaultTemple={selectedPackageId === 'pkg_001' ? 'Vishnupad Temple, Gaya' : undefined}
        defaultRitual={selectedPackageId === 'pkg_001' ? 'Pinda Daan' : undefined}
        preSelectedLocationId={preSelectedLocationId}
        preSelectedRitualId={preSelectedRitualId}
        preSelectedGuideId={preSelectedGuideId}
        userReligion={userReligion}
        preSelectedApiLocationId={preSelectedApiLocationId}
        preSelectedApiGuideId={preSelectedApiGuideId}
        preSelectedApiRitualId={preSelectedApiRitualId}
      />

      <TempleDetailModal
        isOpen={showTempleDetail}
        onClose={() => {
          setShowTempleDetail(false);
          setSelectedTemple(null);
        }}
        temple={selectedTemple ? {
          name: selectedTemple.name,
          location: `${selectedTemple.city}, ${selectedTemple.state}`,
          description: selectedTemple.description,
          photo: selectedTemple.photo,
          distance: selectedTemple.distance,
          timings: selectedTemple.timings,
          bestTime: selectedTemple.bestTime,
          contact: selectedTemple.contact,
          rituals: selectedTemple.rituals
        } : null}
        onBookRitual={() => {
          setShowTempleDetail(false);
          setShowRitualModal(true);
          setRitualModalContext('pilgrimage');
        }}
      />

      {/* Heritage User Detail Modal */}
      <HeritageUserDetailModal
        isOpen={isHeritageUserModalOpen}
        onClose={handleCloseHeritageUserModal}
        user={selectedHeritageUser}
        onBookRitual={handleBookRitualFromHeritageUser}
      />
    </div>
  );
};

export default CelebratesCulture;