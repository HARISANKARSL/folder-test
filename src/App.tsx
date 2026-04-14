import React, { Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { PermissionsProvider } from "@/contexts/PermissionsContext";
import { ReligionProvider } from "@/contexts/ReligionContext";
import { PortalProvider } from "@/portals/PortalProvider";
import { initializeApiServices } from "@/api";
import { clearAllTUSData, getTUSStorageUsage } from "@/services/tusUploadService";
import AuthGuard from "@/guards/AuthGuard";
import RoleGuard from "@/guards/RoleGuard";
import PermissionGuard from "@/guards/PermissionGuard";
import UserLayout from "@/layouts/UserLayout";
import HeritageGuideLayout from "@/layouts/HeritageGuideLayout";
import ServiceProviderLayout from "@/layouts/ServiceProviderLayout";
import DelayedFallback from "@/components/ui/DelayedFallback";
import ScrollToTop from "@/components/ui/ScrollToTop";
import RootRedirect from "@/components/common/RootRedirect";
import ProfileCompletionWrapper from "@/components/common/ProfileCompletionWrapper";
import ThemeApplier from "@/components/common/ThemeApplier";

// Core pages - Eager loaded for instant access
import Dashboard from "@/components/portals/Dashboard"; // Config-driven dashboard
import ModalManager from "@/components/portals/ModalManager"; // Global modal system
import TreeStruture from "./components/familytree/treeStruture/TreeStruture";
import Header from "./components/layout/Header";
import { ToggleProvider } from "./contexts/ToggleContext";
import { SearchProvider } from "./contexts/SearchContext";

// Secondary pages - Lazy loaded with delayed spinner
const ServiceProvider = React.lazy(() => import("./pages/ServiceProvider"));
const Explore = React.lazy(() => import("./pages/Explore"));
const MyRituals = React.lazy(() => import("./components/ritual/MyRituals"));
const RitualConfirmation = React.lazy(() => import("./components/ritual/RitualConfirmation"));
const KnowledgeHub = React.lazy(() => import("./pages/KnowledgeHub"));
const SavedPandits = React.lazy(() => import("./pages/SavedPandits"));
const FamilyMembers = React.lazy(() => import("./pages/FamilyMembers"));
const NotificationsPreferences = React.lazy(() => import("./pages/NotificationsPreferences"));
const LanguageSettings = React.lazy(() => import("./pages/LanguageSettings"));

// Rarely visited pages - Lazy loaded with delayed spinner
const Vault = React.lazy(() => import("./pages/Vault"));
const Timeline = React.lazy(() => import("./pages/Timeline"));
const CelebratesCulture = React.lazy(() => import("./pages/CelebratesCulture"));
const AdvancedSearch = React.lazy(() => import("./pages/AdvancedSearch"));
const AddNewBahi = React.lazy(() => import("./pages/AddNewBahi"));
const NotFound = React.lazy(() => import("./pages/NotFound"));

// Service Provider pages - Lazy loaded
const SPDashboard = React.lazy(() => import("./components/service-provider/Dashboard"));
const SPBookingsPage = React.lazy(() => import("./components/service-provider/widgets/SPBookingsPage"));
const SPRatingsPage = React.lazy(() => import("./components/service-provider/widgets/SPRatingsPage"));
const SPEarningsPage = React.lazy(() => import("./components/service-provider/widgets/SPEarningsPage"));
const SPMyServicesPage = React.lazy(() => import("./components/service-provider/widgets/SPMyServicesPage"));
const ServiceRequests = React.lazy(() => import("./components/service-provider/ServiceRequests"));
const ServiceAvailability = React.lazy(() => import("./components/service-provider/ServiceAvailability"));

const queryClient = new QueryClient();

// Initialize API services
initializeApiServices();

const App = () => {
  useEffect(() => {
    const usage = getTUSStorageUsage();
    if (usage.count > 0) {
      console.log(`[TUS] App startup - Found ${usage.count} stale upload sessions (${(usage.sizeBytes / 1024).toFixed(2)}KB), cleaning up...`);
      clearAllTUSData();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollToTop />
        <ReligionProvider>
          <AuthProvider>
            <PermissionsProvider>
              <SearchProvider>
                <ToggleProvider>
                  <ProfileCompletionWrapper>
                    <PortalProvider>
              <TooltipProvider>
                <ThemeApplier />
                <Toaster />
                <Sonner />
                <ModalManager />
                <Routes>
            {/* Root Route - Redirects to dashboard if authenticated, otherwise shows login */}
            <Route path="/" element={<RootRedirect />} />

            {/* User Portal Routes - All share same persistent UserLayout */}
            <Route element={
              <AuthGuard requiresAuth={true}>
                <RoleGuard allowedRoles={['user']}>
                  <PermissionGuard>
                    <UserLayout>
                      <Outlet />
                    </UserLayout>
                  </PermissionGuard>
                </RoleGuard>
              </AuthGuard>
            }>
              <Route path="/user" element={<Dashboard />} />
              <Route path="/explore" element={<Dashboard />} />
              <Route path="/vault" element={
                <Suspense fallback={<DelayedFallback />}>
                  <Vault />
                </Suspense>
              } />
              <Route path="/timeline" element={
                <Suspense fallback={<DelayedFallback />}>
                  <Timeline />
                </Suspense>
              } />
              <Route path="/celebrates-culture" element={<Dashboard />} />
              <Route path="/knowledge-hub" element={
                <Suspense fallback={<DelayedFallback />}>
                  <KnowledgeHub />
                </Suspense>
              } />
              <Route path="/my-rituals" element={
                <Suspense fallback={<DelayedFallback />}>
                  <MyRituals />
                </Suspense>
              } />
              <Route path="/ritual-confirmation" element={<Dashboard />} />
              <Route path="/saved-pandits" element={
                <Suspense fallback={<DelayedFallback />}>
                  <SavedPandits />
                </Suspense>
              } />
              <Route path="/family-members" element={
                <Suspense fallback={<DelayedFallback />}>
                  <FamilyMembers />
                </Suspense>
              } />
              <Route path="/notifications" element={
                <Suspense fallback={<DelayedFallback />}>
                  <NotificationsPreferences />
                </Suspense>
              } />
              <Route path="/language-settings" element={
                <Suspense fallback={<DelayedFallback />}>
                  <LanguageSettings />
                </Suspense>
              } />
            </Route>

            {/* Heritage Guide Portal Routes - All share same persistent HeritageGuideLayout */}
            <Route element={
              <AuthGuard requiresAuth={true}>
                <RoleGuard allowedRoles={['heritage-guide']}>
                  <PermissionGuard>
                    <HeritageGuideLayout>
                      <Outlet />
                    </HeritageGuideLayout>
                  </PermissionGuard>
                </RoleGuard>
              </AuthGuard>
            }>
              <Route path="/heritage-guide" element={<Dashboard />} />
              <Route path="/heritage-guide/advanced-search" element={
                <Suspense fallback={<DelayedFallback />}>
                  <AdvancedSearch />
                </Suspense>
              } />
              <Route path="/heritage-guide/add-new-bahi" element={
                <Suspense fallback={<DelayedFallback />}>
                  <AddNewBahi />
                </Suspense>
              } />
            </Route>

            {/* Family Tree Route - No layout (standalone) */}
            <Route path="/family-tree" element={
              <AuthGuard requiresAuth={true}>
                <TreeStruture />
              </AuthGuard>
            } />

            {/* Service Provider Portal Routes - All share same persistent ServiceProviderLayout */}
            <Route element={
              <AuthGuard requiresAuth={true}>
                <RoleGuard allowedRoles={['service-provider']}>
                  <PermissionGuard>
                    <ServiceProviderLayout>
                      <Outlet />
                    </ServiceProviderLayout>
                  </PermissionGuard>
                </RoleGuard>
              </AuthGuard>
            }>
              <Route path="/service-provider" element={
                <Suspense fallback={<DelayedFallback />}>
                  <SPDashboard />
                </Suspense>
              } />
              <Route path="/service-provider/dashboard" element={
                <Suspense fallback={<DelayedFallback />}>
                  <SPDashboard />
                </Suspense>
              } />
              <Route path="/service-provider/add-on-services" element={
                <Suspense fallback={<DelayedFallback />}>
                  <SPMyServicesPage />
                </Suspense>
              } />
              <Route path="/service-provider/add-on-services/requests" element={
                <Suspense fallback={<DelayedFallback />}>
                  <ServiceRequests />
                </Suspense>
              } />
              <Route path="/service-provider/add-on-services/availability" element={
                <Suspense fallback={<DelayedFallback />}>
                  <ServiceAvailability />
                </Suspense>
              } />
              <Route path="/service-provider/bookings" element={
                <Suspense fallback={<DelayedFallback />}>
                  <SPBookingsPage />
                </Suspense>
              } />
              <Route path="/service-provider/ratings" element={
                <Suspense fallback={<DelayedFallback />}>
                  <SPRatingsPage />
                </Suspense>
              } />
              <Route path="/service-provider/payments" element={
                <Suspense fallback={<DelayedFallback />}>
                  <SPEarningsPage />
                </Suspense>
              } />
            </Route>

            {/* Catch-all redirect for undefined routes */}
            <Route path="*" element={
              <Suspense fallback={<DelayedFallback delay={300} />}>
                <NotFound />
              </Suspense>
            } />
                </Routes>
              </TooltipProvider>
            </PortalProvider>
          </ProfileCompletionWrapper>
                </ToggleProvider>
              </SearchProvider>
            </PermissionsProvider>
          </AuthProvider>
        </ReligionProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
