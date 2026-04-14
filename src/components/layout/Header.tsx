import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, Calendar, User, BookOpen, Users, Settings, LogOut, Search, TreePine, TrendingUp, Bell, BarChart3, Star, Library } from "lucide-react";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent } from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import NotificationsDropdown from "@/components/dashboard/NotificationsDropdown";
import BookRitualModal from "@/components/ritual/RitualBookingModal";
import EditProfileModal from "@/components/profile/EditProfileModal";
import ProfileCompletionRing from "@/components/ui/ProfileCompletionRing";
import { useHeaderNavigation } from "./hooks/useHeaderNavigation";
import { useReligion } from "@/contexts/ReligionContext";
import { usePermissions } from "@/contexts/PermissionsContext";


const Header = () => {
 const location = useLocation();
 const navigate = useNavigate();
 const { religion, adaptation } = useReligion();
 const {
   isMenuOpen,
   setIsMenuOpen,
   isBookRitualModalOpen,
   setIsBookRitualModalOpen,
   isEditProfileModalOpen,
   setIsEditProfileModalOpen,
   activeTab,
   handleTabChange,
   handleLogout,
   currentRole,
   user,
   isLoggingOut,
   isUser,
   isHeritageGuide,
   isServiceProvider,
 } = useHeaderNavigation();

 const { profileData: contextProfileData, hasFeatureAccess } = usePermissions();

 const [isDropdownOpen, setIsDropdownOpen] = useState(false);
 const [profileData, setProfileData] = useState<any>(null);
 const [profileImageUrl, setProfileImageUrl] = useState<string>("");

 const getDisplayName = (userData: any) => {
   if (!userData) return '';

   const firstName = userData.firstName;
   const lastName = userData.lastName;
   const username = userData.username;


   const nameParts = [firstName, lastName].filter(Boolean);
   return nameParts.length > 0 ? nameParts.join(' ').trim() : username || '';
 };

 useEffect(() => {
   if (contextProfileData) {
     setProfileData(contextProfileData);

     const profilePictureUrl =
       contextProfileData.profilePicPresignedUrl ||
       contextProfileData.profilePicThumbnailPresignedUrl ||
       contextProfileData.attributes?.profilePictureUrl?.[0] ||
       contextProfileData.profilePictureUrl;

     if (profilePictureUrl && profilePictureUrl.trim() !== '') {
       setProfileImageUrl(profilePictureUrl.trim());
     } else {
       setProfileImageUrl('');
     }
   }
 }, [contextProfileData]);


 const handleDropdownNavigation = (path: string) => {
   navigate(path);
   setIsDropdownOpen(false);
 };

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

 const getNavItems = () => {
   if (isUser()) {
     const items = [
       {
         label: "Dashboard",
         href: "/user",
         active: location.pathname === "/user",
         featureCode: FEATURES.DASHBOARD_VIEW
       },
       {
         label: "Explore my roots",
         href: "/explore",
         active: location.pathname === "/explore",
         featureCode: FEATURES.USER_FAMILY_TREE
       },
       {
         label: "Preserve my family",
         href: "/vault",
         active: location.pathname === "/vault",
         featureCode: FEATURES.VAULT_MANAGEMENT
       },
       {
         label: "Timeline",
         href: "/timeline",
         active: location.pathname === "/timeline",
         featureCode: FEATURES.TIMELINE_VIEW
       },
       {
         label: "Celebrate culture",
         href: "/celebrates-culture",
         active: location.pathname === "/celebrates-culture",
        featureCode: FEATURES.RITUAL_BOOKING
       }
     ];
     return items.filter(item => !item.featureCode || hasFeatureAccess(item.featureCode));
   } else if (isHeritageGuide()) {
     const items = [
       {
         label: "Dashboard",
         key: "dashboard",
         featureCode: FEATURES.HERITAGE_GUIDE
       },
       {
         label: religion === 'christian' ? "Parish Record" : "Bahi Books",
         key: "bahi-books-dropdown",
         isDropdown: true,
         featureCode: FEATURES.BAHI_BOOKS,
         subItems: [
           { label: "All Books", key: "bahi-books" },
           { label: "Advanced Search", href: "/heritage-guide/advanced-search", isLink: true },
           { label: "Add New Bahi Entry", href: "/heritage-guide/add-new-bahi", isLink: true }
         ]
       },
       {
         label: "Family tree",
         key: "family-tree"
       },
       {
         label: "Rituals",
         key: "rituals-dropdown",
         isDropdown: true,
         subItems: [
           { label: "View Rituals", key: "rituals" },
           { label: "My Services", key: "services" },
           { label: "Earnings", key: "earnings" }
         ]
       }
     ];
     return items.filter(item => !item.featureCode || hasFeatureAccess(item.featureCode));
   } else if (isServiceProvider()) {
     return [
       { label: "Dashboard", href: "/service-provider/dashboard", active: location.pathname === "/service-provider/dashboard" || location.pathname === "/service-provider" },
       {
         label: "Add on Service",
         key: "add-on-services-dropdown",
         isDropdown: true,
         subItems: [
           { label: "Requests", href: "/service-provider/add-on-services/requests", isLink: true },
           { label: "Availability", href: "/service-provider/add-on-services/availability", isLink: true }
         ]
       },
       { label: "My Bookings", href: "/service-provider/bookings", active: location.pathname === "/service-provider/bookings" },
       { label: "Payments", href: "/service-provider/payments", active: location.pathname === "/service-provider/payments" }
     ];
   }
   return [];
 };


 const renderNavigation = () => {
   const navItems = getNavItems();


   return (
     <nav className="hidden md:flex items-center space-x-2 lg:space-x-6">
       {navItems.map((item, index) => {
         if (isHeritageGuide() || isServiceProvider()) {
           if (item.isLink) {
             return (
               <Link
                 key={item.href}
                 to={item.href}
                 className={`text-sm font-medium transition-all duration-200 px-3 md:px-4 lg:px-5 py-2 rounded-full text-center ${
                   location.pathname === item.href
                     ? "bg-accent text-white hover:bg-accent/90"
                     : "text-muted-foreground hover:text-accent"
                 }`}
               >
                 {item.label}
               </Link>
             );
           }
           if (item.isDropdown) {
             const isActive = item.subItems?.some((sub: any) =>
               sub.isLink ? location.pathname === sub.href : activeTab === sub.key
             );
             const activeSubItem = item.subItems?.find((sub: any) =>
               sub.isLink ? location.pathname === sub.href : activeTab === sub.key
             );
             const displayLabel = activeSubItem ? activeSubItem.label : item.label;
             return (
               <DropdownMenu key={item.key}>
                 <DropdownMenuTrigger asChild>
                   <button
                     className={`text-sm font-medium transition-all duration-200 px-3 md:px-4 lg:px-5 py-2 rounded-full text-center flex items-center gap-1 ${
                       isActive
                         ? "bg-accent text-white hover:bg-accent/90"
                         : "text-muted-foreground hover:text-accent"
                     }`}
                   >
                     {displayLabel}
                     <ChevronDown className="h-4 w-4" />
                   </button>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent
                  align="start"
                  className="min-w-[180px] bg-white border border-gray-200 rounded-2xl p-1.5 shadow-xl"
                  sideOffset={8}
                >
                   {item.subItems?.map((subItem: any, subIndex: number) => (
                     subItem.isLink ? (
                       <DropdownMenuItem
                         key={subItem.href}
                         asChild
                         className={`cursor-pointer rounded-xl px-4 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                           location.pathname === subItem.href
                             ? 'bg-[hsl(var(--accent))] text-white hover:bg-[hsl(var(--accent))]/90 hover:text-white focus:bg-[hsl(var(--accent))] focus:text-white'
                             : 'text-gray-700 hover:bg-orange-50 hover:text-[hsl(var(--accent))] focus:bg-orange-50 focus:text-[hsl(var(--accent))]'
                         }`}
                       >
                         <Link to={subItem.href}>
                           {subItem.label}
                         </Link>
                       </DropdownMenuItem>
                     ) : (
                       <DropdownMenuItem
                         key={subItem.key}
                         onClick={() => handleTabChange(subItem.key)}
                         className={`cursor-pointer rounded-xl px-4 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                           activeTab === subItem.key
                             ? 'bg-[hsl(var(--accent))] text-white hover:bg-[hsl(var(--accent))]/90 hover:text-white focus:bg-[hsl(var(--accent))] focus:text-white'
                             : 'text-gray-700 hover:bg-orange-50 hover:text-[hsl(var(--accent))] focus:bg-orange-50 focus:text-[hsl(var(--accent))]'
                         }`}
                       >
                         {subItem.label}
                       </DropdownMenuItem>
                     )
                   ))}
                 </DropdownMenuContent>
               </DropdownMenu>
             );
           }
           // Handle regular link items for service provider
           if (item.href) {
             return (
               <Link
                 key={item.href}
                 to={item.href}
                 className={`text-sm font-medium transition-all duration-200 px-3 md:px-4 lg:px-5 py-2 rounded-full text-center ${
                   item.active
                     ? "bg-accent text-white hover:bg-accent/90"
                     : "text-muted-foreground hover:text-accent"
                 }`}
               >
                 {item.label}
               </Link>
             );
           }
           return (
             <button
               key={item.key}
               onClick={() => handleTabChange(item.key)}
               className={`text-sm font-medium transition-all duration-200 px-3 md:px-4 lg:px-5 py-2 rounded-full text-center ${
                 activeTab === item.key
                   ? "bg-accent text-white hover:bg-accent/90"
                   : "text-muted-foreground hover:text-accent"
               }`}
             >
               {item.label}
             </button>
           );
         } else {
           return (
             <Link
               key={item.href}
               to={item.href}
               className={`text-sm font-medium transition-all duration-200 px-3 md:px-4 lg:px-5 py-2 rounded-full text-center ${
                 item.active
                   ? "bg-accent text-white hover:bg-accent/90"
                   : "text-muted-foreground hover:text-accent"
               }`}
             >
               {item.label}
             </Link>
           );
         }
       })}
     </nav>
   );
 };


 const renderMobileNavigation = () => {
   const navItems = getNavItems();


   return (
     <nav className="flex flex-col space-y-1">
       {navItems.map((item, index) => {
         if (isHeritageGuide() || isServiceProvider()) {
           if (item.isLink) {
             return (
               <Link
                 key={item.href}
                 to={item.href}
                 onClick={() => setIsMenuOpen(false)}
                 className={`w-full text-left px-4 py-3 text-sm font-medium transition-all duration-200 rounded-lg ${
                   location.pathname === item.href
                     ? "bg-[#468b78]/20 text-[#468b78] border-l-4 border-[#468b78] hover:bg-[#468b78]/30"
                     : "text-muted-foreground hover:bg-[#468b78]/10 hover:text-[#468b78] hover:border-l-4 hover:border-[#468b78]/50"
                 }`}
               >
                 {item.label}
               </Link>
             );
           }
           if (item.isDropdown) {
             const isActive = item.subItems?.some((sub: any) =>
               sub.isLink ? location.pathname === sub.href : activeTab === sub.key
             );
             return (
               <div key={item.key} className="space-y-1">
                 <div className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider ${isActive ? 'text-[#468b78]' : 'text-muted-foreground'}`}>
                   {item.label}
                 </div>
                 {item.subItems?.map((subItem: any) => (
                   subItem.isLink ? (
                     <Link
                       key={subItem.href}
                       to={subItem.href}
                       onClick={() => setIsMenuOpen(false)}
                       className={`w-full block text-left px-6 py-2 text-sm font-medium transition-colors duration-200 rounded-lg ${
                         location.pathname === subItem.href
                           ? "bg-[#468b78]/20 text-primary border-l-4 border-[#468b78]"
                           : "text-muted-foreground hover:bg-[#468b78]/10 hover:text-[#468b78]"
                       }`}
                     >
                       {subItem.label}
                     </Link>
                   ) : (
                     <button
                       key={subItem.key}
                       onClick={() => {
                         handleTabChange(subItem.key);
                         setIsMenuOpen(false);
                       }}
                       className={`w-full text-left px-6 py-2 text-sm font-medium transition-colors duration-200 rounded-lg ${
                         activeTab === subItem.key
                           ? "bg-[#468b78]/20 text-primary border-l-4 border-[#468b78]"
                           : "text-muted-foreground hover:bg-[#468b78]/10 hover:text-[#468b78]"
                       }`}
                     >
                       {subItem.label}
                     </button>
                   )
                 ))}
               </div>
             );
           }
           // Handle regular link items for service provider
           if (item.href) {
             return (
               <Link
                 key={item.href}
                 to={item.href}
                 onClick={() => setIsMenuOpen(false)}
                 className={`w-full text-left px-4 py-3 text-sm font-medium transition-all duration-200 rounded-lg ${
                   item.active
                     ? "bg-[#468b78]/20 text-[#468b78] border-l-4 border-[#468b78] hover:bg-[#468b78]/30"
                     : "text-muted-foreground hover:bg-[#468b78]/10 hover:text-[#468b78] hover:border-l-4 hover:border-[#468b78]/50"
                 }`}
               >
                 {item.label}
               </Link>
             );
           }
           return (
             <button
               key={item.key}
               onClick={() => {
                 handleTabChange(item.key);
                 setIsMenuOpen(false);
               }}
               className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors duration-200 rounded-lg ${
                 activeTab === item.key
                   ? "bg-[#468b78]/20 text-primary border-l-4 border-[#468b78]"
                   : "text-muted-foreground hover:bg-[#468b78]/10 hover:text-[#468b78]"
               }`}
             >
               {item.label}
             </button>
           );
         } else {
           return (
             <Link
               key={item.href}
               to={item.href}
               onClick={() => setIsMenuOpen(false)}
               className={`w-full px-4 py-3 text-sm font-medium transition-colors duration-200 rounded-lg ${
                 item.active
                   ? "bg-primary/20 text-primary border-l-4 border-primary"
                   : "text-muted-foreground hover:bg-[#468b78] hover:text-[#468b78]"
               }`}
             >
               {item.label}
             </Link>
           );
         }
       })}
     </nav>
   );
 };


 return (
   <>
     <nav className="w-full sticky top-0 z-50 border-b border-white/20 bg-white/70 backdrop-blur-lg shadow-lg shadow-black/5">
       <div className="container mx-auto px-4 lg:px-6 py-4">
         <div className="flex items-center justify-between gap-4">
           <div className="flex items-center">
             <Link to="/" className="flex items-center">
               <img
                 src={`${import.meta.env.BASE_URL}pu-uploads/07 2.svg`}
                 alt="FamilyaConnect - Connecting the Roots"
                 style={{ maxWidth: '180px', maxHeight: '50px', width: 'auto', height: 'auto' }}
               />
             </Link>
           </div>


           {renderNavigation()}


           <div className="flex items-center space-x-2 md:space-x-3 lg:space-x-4">
             {/* Search Icon - Hidden for now */}
             {/* {!isHeritageGuide() && (
               <Button
                 variant="ghost"
                 size="icon"
                 className="hidden md:flex w-10 h-10 rounded-full hover:bg-primary/10 transition-colors duration-200"
               >
                 <Search className="h-4 w-4 text-muted-foreground" />
               </Button>
             )} */}


             {/* Notification Bell - Hidden for now */}
             {/* <div className="relative">
               <NotificationsDropdown userRole={
                 isHeritageGuide() ? "heritage_guide" :
                 isServiceProvider() ? "service_provider" :
                 "user"
               } />
             </div> */}


             <div className="flex items-center gap-3">
               <div className="hidden md:block text-right">
                 <p className="text-sm font-medium text-foreground">
                   Hey! <b>{profileData?.firstName || user?.name?.split(' ')[0] || 'User'}</b>
                 </p>
               </div>


               <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
                 <DropdownMenuTrigger asChild>
                   <div className="cursor-pointer">
                       {profileImageUrl ? (
                         <img
                           src={profileImageUrl}
                           alt="Profile"
                           className="w-12 h-12 rounded-full object-cover transition-all duration-200 border-2 border-primary/20"
                           style={{ objectFit: 'cover' }}
                           onError={() => setProfileImageUrl('')}
                         />
                       ) : (
                         <Button
                           variant="ghost"
                           size="icon"
                           className="w-12 h-12 rounded-full bg-primary/5 hover:bg-primary/10 transition-all duration-200"
                         >
                           <User className="h-5 w-5 text-muted-foreground" />
                         </Button>
                       )}
                   </div>
                 </DropdownMenuTrigger>
               <DropdownMenuContent
                 align="end"
                 className="w-64 bg-white border border-gray-200/80 rounded-2xl p-0 shadow-xl shadow-black/10"
                 sideOffset={8}
               >
                <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-br from-primary/5 to-transparent rounded-t-2xl">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {profileData?.firstName || user?.name?.split(' ')[0] || 'User'} {profileData?.lastName || ''}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {profileData?.email || user?.email || ''}
                  </p>
                </div>
                 <div className="p-2 space-y-1">
                   {isHeritageGuide() ? (
                     <>
                       <DropdownMenuItem
                         className="cursor-pointer rounded-xl hover:bg-primary/10 px-3 py-2.5 transition-all duration-200 text-gray-700 hover:text-primary focus:bg-primary/10 focus:text-primary"
                         onClick={() => {
                           setIsEditProfileModalOpen(true);
                           setIsDropdownOpen(false);
                         }}
                       >
                         <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mr-3">
                           <User className="h-4 w-4 text-primary" />
                         </div>
                         <span className="font-medium">View/Edit Profile</span>
                       </DropdownMenuItem>
                       <DropdownMenuItem
                         className="cursor-pointer rounded-xl hover:bg-amber-50 px-3 py-2.5 transition-all duration-200 text-gray-700 hover:text-amber-600 focus:bg-amber-50 focus:text-amber-600"
                         onClick={() => {
                           setIsDropdownOpen(false);
                         }}
                       >
                         <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center mr-3">
                           <Star className="h-4 w-4 text-amber-500" />
                         </div>
                         <span className="font-medium">My Ratings</span>
                       </DropdownMenuItem>
                     </>
                   ) : isServiceProvider() ? (
                     <>
                       <DropdownMenuItem
                         className="cursor-pointer rounded-xl hover:bg-primary/10 px-3 py-2.5 transition-all duration-200 text-gray-700 hover:text-primary focus:bg-primary/10 focus:text-primary"
                         onClick={() => {
                           setIsEditProfileModalOpen(true);
                           setIsDropdownOpen(false);
                         }}
                       >
                         <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mr-3">
                           <User className="h-4 w-4 text-primary" />
                         </div>
                         <span className="font-medium">View/Edit Profile</span>
                       </DropdownMenuItem>
                       <DropdownMenuItem
                         className={`cursor-pointer rounded-xl px-3 py-2.5 transition-all duration-200 focus:bg-primary/10 focus:text-primary ${
                           location.pathname === '/service-provider/ratings'
                             ? 'bg-primary/10 text-primary'
                             : 'text-gray-700 hover:bg-amber-50 hover:text-amber-600'
                         }`}
                         onClick={() => handleDropdownNavigation('/service-provider/ratings')}
                       >
                         <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                           location.pathname === '/service-provider/ratings' ? 'bg-primary/20' : 'bg-amber-50'
                         }`}>
                           <Star className={`h-4 w-4 ${
                             location.pathname === '/service-provider/ratings' ? 'text-primary' : 'text-amber-500'
                           }`} />
                         </div>
                         <span className="font-medium">My Ratings</span>
                       </DropdownMenuItem>
                     </>
                   ) : (
                     <>
                       <DropdownMenuItem
                         className="cursor-pointer rounded-xl hover:bg-primary/10 px-3 py-2.5 transition-all duration-200 text-gray-700 hover:text-primary focus:bg-primary/10 focus:text-primary"
                         onClick={() => {
                           setIsEditProfileModalOpen(true);
                           setIsDropdownOpen(false);
                         }}
                       >
                         <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mr-3">
                           <User className="h-4 w-4 text-primary" />
                         </div>
                         <span className="font-medium">View/Edit Profile</span>
                       </DropdownMenuItem>
                       <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="read">
                         <DropdownMenuItem
                           className={`cursor-pointer rounded-xl px-3 py-2.5 transition-all duration-200 focus:bg-primary/10 focus:text-primary ${
                             location.pathname === '/my-rituals'
                               ? 'bg-primary/10 text-primary'
                               : 'text-gray-700 hover:bg-primary/10 hover:text-primary'
                           }`}
                           onClick={() => handleDropdownNavigation('/my-rituals')}
                         >
                           <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                             location.pathname === '/my-rituals' ? 'bg-primary/20' : 'bg-orange-50'
                           }`}>
                             <Calendar className={`h-4 w-4 ${
                               location.pathname === '/my-rituals' ? 'text-primary' : 'text-orange-500'
                             }`} />
                           </div>
                           <span className="font-medium">My Rituals</span>
                         </DropdownMenuItem>
                       </PermissionGate>
                       {/* Hidden for now - To be implemented */}
                       {/* <DropdownMenuItem
                         className={`cursor-pointer rounded-lg px-3 py-2 transition-colors ${
                           location.pathname === '/saved-pandits'
                             ? 'bg-primary/20 text-primary'
                             : 'hover:bg-primary/10'
                         }`}
                         onClick={() => handleDropdownNavigation('/saved-pandits')}
                       >
                         <BookOpen className={`mr-3 h-4 w-4 ${
                           location.pathname === '/saved-pandits' ? 'text-primary' : 'text-muted-foreground'
                         }`} />
                         Saved {guideTerminology}s
                       </DropdownMenuItem> */}
                       {/* <DropdownMenuItem
                         className={`cursor-pointer rounded-lg px-3 py-2 transition-colors ${
                           location.pathname === '/family-members'
                             ? 'bg-primary/20 text-primary'
                             : 'hover:bg-primary/10'
                         }`}
                         onClick={() => handleDropdownNavigation('/family-members')}
                       >
                         <Users className={`mr-3 h-4 w-4 ${
                           location.pathname === '/family-members' ? 'text-primary' : 'text-muted-foreground'
                         }`} />
                         My Family Members
                       </DropdownMenuItem> */}
                       {/* <DropdownMenuItem
                         className={`cursor-pointer rounded-lg px-3 py-2 transition-colors ${
                           location.pathname === '/knowledge-hub'
                             ? 'bg-primary/20 text-primary'
                             : 'hover:bg-primary/10'
                         }`}
                         onClick={() => handleDropdownNavigation('/knowledge-hub')}
                       >
                         <Library className={`mr-3 h-4 w-4 ${
                           location.pathname === '/knowledge-hub' ? 'text-primary' : 'text-muted-foreground'
                         }`} />
                         Knowledge Hub
                       </DropdownMenuItem> */}
                       {/* <DropdownMenuItem
                         className={`cursor-pointer rounded-lg px-3 py-2 transition-colors ${
                           location.pathname === '/notifications'
                             ? 'bg-primary/20 text-primary'
                             : 'hover:bg-primary/10'
                         }`}
                         onClick={() => handleDropdownNavigation('/notifications')}
                       >
                         <Bell className={`mr-3 h-4 w-4 ${
                           location.pathname === '/notifications' ? 'text-primary' : 'text-muted-foreground'
                         }`} />
                         Notifications & Preferences
                       </DropdownMenuItem> */}
                       {/* <DropdownMenuItem
                         className={`cursor-pointer rounded-lg px-3 py-2 transition-colors ${
                           location.pathname === '/language-settings'
                             ? 'bg-primary/20 text-primary'
                             : 'hover:bg-primary/10'
                         }`}
                         onClick={() => handleDropdownNavigation('/language-settings')}
                       >
                         <Settings className={`mr-3 h-4 w-4 ${
                           location.pathname === '/language-settings' ? 'text-primary' : 'text-muted-foreground'
                         }`} />
                         Language Setting
                       </DropdownMenuItem> */}
                     </>
                   )}
                 </div>


                 <div className="p-2 border-t border-gray-100">
                   <DropdownMenuItem
                     onClick={async () => {
                       setIsDropdownOpen(false);
                       await handleLogout();
                     }}
                     disabled={isLoggingOut}
                     className="cursor-pointer rounded-xl px-3 py-2.5 transition-all duration-200 text-red-600 hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700"
                   >
                     <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center mr-3">
                       <LogOut className="h-4 w-4 text-red-500" />
                     </div>
                     <span className="font-medium">{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
                   </DropdownMenuItem>
                 </div>
               </DropdownMenuContent>
             </DropdownMenu>
             </div>


             <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
               <SheetTrigger asChild>
                 <Button variant="ghost" size="icon" className="md:hidden w-10 h-10 rounded-full">
                   <Menu className="h-5 w-5" />
                 </Button>
               </SheetTrigger>
               <SheetContent side="right" className="w-[300px] sm:w-[400px] p-0 bg-background">
                 <div className="flex flex-col h-full">
                   <div className="flex items-center justify-between p-6 border-b border-border/20">
                     <h2 className="text-lg font-semibold text-foreground">Navigation</h2>
                     {/* Notifications - Hidden for now */}
                     {/* <NotificationsDropdown userRole={
                       isHeritageGuide() ? "heritage_guide" :
                       isServiceProvider() ? "service_provider" :
                       "user"
                     } /> */}
                   </div>


                   {/* Mobile Navigation */}
                   <div className="flex-1 p-6">
                     {renderMobileNavigation()}
                   </div>


                   {/* Mobile User Info */}
                   <div className="p-6 border-t border-border/20">
                     <div className="flex items-center space-x-3 mb-4">
                       {/* Profile Completion Ring - Hidden for now */}
                       {/* <ProfileCompletionRing percentage={75} size={48} strokeWidth={3}> */}
                         {profileImageUrl ? (
                           <img
                             src={profileImageUrl}
                             alt="Profile"
                             className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                             style={{ objectFit: 'cover' }}
                             onError={() => setProfileImageUrl('')}
                           />
                         ) : (
                           <div className="w-12 h-12 bg-primary rounded-full text-center">
                             <User className="h-5 w-5 text-primary-foreground" />
                           </div>
                         )}
                       {/* </ProfileCompletionRing> */}
                       <div>
                         <p className="font-medium text-foreground">
                           {getDisplayName(profileData) || user?.name || (isHeritageGuide() ? "Heritage Guide" : isServiceProvider() ? "Service Provider" : "User")}
                         </p>
                         <p className="text-sm text-muted-foreground break-all leading-relaxed">
                           {profileData?.email || user?.email || ""}
                         </p>
                       </div>
                     </div>
                     <Button
                       onClick={async () => {
                         await handleLogout(); // CRITICAL FIX: Add await
                       }}
                       variant="outline"
                       className="w-full border-red-200 text-red-600 hover:bg-red-50"
                       disabled={isLoggingOut}
                     >
                       <LogOut className="mr-2 h-4 w-4" />
                       {isLoggingOut ? 'Logging out...' : 'Logout'}
                     </Button>
                   </div>
                 </div>
               </SheetContent>
             </Sheet>
           </div>
         </div>
       </div>
     </nav>


     {/* Book Ritual floating button - hidden on Vault page which has its own Add Memory button */}
     {isUser() && location.pathname !== '/vault' && (
       <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="create">
         <div className="fixed bottom-4 right-4 z-50">
           <Button
             size="sm"
             variant="cultural"
             className="rounded-full shadow-lg hover:shadow-xl transition-all duration-300 h-10 px-4 text-sm transform hover:-translate-y-1"
             onClick={() => setIsBookRitualModalOpen(true)}
           >
             <Calendar className="h-4 w-4 mr-1.5" />
             Book Ritual
           </Button>
         </div>
       </PermissionGate>
     )}


     {isUser() && (
       <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="create">
         <BookRitualModal
           isOpen={isBookRitualModalOpen}
           onClose={() => setIsBookRitualModalOpen(false)}
           triggerSource="calendar"
         />
       </PermissionGate>
     )}


     <EditProfileModal
       isOpen={isEditProfileModalOpen}
       onClose={() => setIsEditProfileModalOpen(false)}
     />
   </>
 );
};


export default Header;

