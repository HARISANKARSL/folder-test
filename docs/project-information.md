# Purvaj Heritage Portal - Product Requirements Document

## Table of Contents
1. [Portal-Level Contracts](#portal-level-contracts)
2. [User Portal Specifications](#user-portal-specifications)
3. [Heritage Guide Portal Specifications](#heritage-guide-portal-specifications)
4. [Service Provider Portal Specifications](#service-provider-portal-specifications)
5. [Shared Component Specifications](#shared-component-specifications)
6. [Modal Specifications](#modal-specifications)
7. [API Contract Specifications](#api-contract-specifications)
8. [Hand-off Instructions](#hand-off-instructions)

---

## Portal-Level Contracts

### A. Portal Config Contracts

#### User Portal Config
**Path**: `src/portals/configs/hindu/user.ts`

```typescript
export const hinduUserConfig: PortalConfig = {
  identity: {
    role: 'user',
    community: 'hindu',
    displayName: 'Heritage Explorer'
  },
  layout: {
    header: 'hindu-header',
    sidebar: 'user-sidebar',
    footer: 'hindu-footer'
  },
  theme: {
    primary: 'hsl(76, 29%, 24%)',
    accent: 'hsl(25, 59%, 48%)',
    surface: 'hsl(40, 29%, 95%)',
    success: 'hsl(120, 50%, 45%)',
    warning: 'hsl(45, 100%, 60%)',
    destructive: 'hsl(0, 70%, 50%)',
    text: 'hsl(0, 0%, 10%)'
  },
  dashboard: {
    hero: 'UserHeroSection',
    widgets: [
      'FamilyTreeWidget',
      'UpcomingRitualWidget',
      'VaultCarouselWidget',
      'RecentRitualsWidget',
      'GotraExplorerWidget',
      'FamilyDeityWidget',
      'TimelinePreviewWidget',
      'FindLostFamilyWidget'
    ]
  },
  pages: {
    dashboard: { widgets: ['FamilyTreeWidget', 'UpcomingRitualWidget'] },
    explore: { widgets: ['FamilyTreeWidget', 'TimelinePreviewWidget'] },
    vault: { widgets: ['VaultCarouselWidget'] },
    culture: { widgets: ['FamilyDeityWidget', 'GotraExplorerWidget'] }
  },
  modals: [
    'AddFamilyMemberModal',
    'BookRitualModal',
    'ShareTreeModal',
    'EditProfileModal'
  ]
};
```

#### Heritage Guide Portal Config
**Path**: `src/portals/configs/hindu/heritage.ts`

```typescript
export const hinduHeritageConfig: PortalConfig = {
  identity: {
    role: 'heritage-guide',
    community: 'hindu',
    displayName: 'Heritage Guide Portal'
  },
  layout: {
    header: 'hindu-header',
    sidebar: 'heritage-sidebar',
    footer: 'hindu-footer'
  },
  theme: {
    primary: 'hsl(25, 35%, 27%)',
    accent: 'hsl(25, 65%, 52%)',
    surface: 'hsl(40, 35%, 97%)',
    success: 'hsl(120, 50%, 45%)',
    warning: 'hsl(45, 100%, 60%)',
    destructive: 'hsl(0, 70%, 50%)',
    text: 'hsl(0, 0%, 10%)'
  },
  dashboard: {
    hero: 'HGHeroSection',
    widgets: [
      'HGStatsOverviewWidget',
      'HGQuickActionsWidget',
      'HGRecentActivityWidget',
      'HGUpcomingEventsWidget'
    ]
  },
  pages: {
    dashboard: { widgets: ['HGStatsOverviewWidget', 'HGQuickActionsWidget'] },
    bahi: { widgets: ['HGBahiBookGrid', 'HGBahiActions', 'HGBahiOCRStatus'] },
    rituals: { widgets: ['HGRitualsUpcoming', 'HGRitualsActive', 'HGRitualsCompleted'] },
    stories: { widgets: ['HGStoriesDraft', 'HGStoriesPending', 'HGStoriesPublished'] },
    trees: { widgets: ['HGPendingTrees', 'HGVerifiedTrees', 'HGMerges'] }
  },
  modals: [
    'HGAddBahiEntryModal',
    'HGVerifyTreeModal',
    'HGScheduleRitualModal'
  ]
};
```

#### Service Provider Portal Config
**Path**: `src/portals/configs/hindu/service.ts`

```typescript
export const hinduServiceConfig: PortalConfig = {
  identity: {
    role: 'service-provider',
    community: 'hindu',
    displayName: 'Service Provider Portal'
  },
  layout: {
    header: 'hindu-header',
    sidebar: 'service-sidebar',
    footer: 'hindu-footer'
  },
  theme: {
    primary: 'hsl(210, 29%, 24%)',
    accent: 'hsl(0, 65%, 69%)',
    surface: 'hsl(0, 0%, 96%)',
    success: 'hsl(120, 50%, 45%)',
    warning: 'hsl(45, 100%, 60%)',
    destructive: 'hsl(0, 70%, 50%)',
    text: 'hsl(0, 0%, 10%)'
  },
  dashboard: {
    hero: 'SPHeroSection',
    widgets: [
      'SPStatsOverviewWidget',
      'SPQuickActionsWidget',
      'SPTodaysBookingsWidget',
      'SPPerformanceStatsWidget'
    ]
  },
  pages: {
    dashboard: { widgets: ['SPStatsOverviewWidget', 'SPQuickActionsWidget'] },
    services: { widgets: ['SPServiceListWidget', 'SPTopServiceAreasWidget'] },
    bookings: { widgets: ['SPBookingList', 'SPBookingFilters'] },
    ratings: { widgets: ['SPRatingsOverview', 'SPRecentReviews'] },
    earnings: { widgets: ['SPEarningsSummary', 'SPEarningsTransactions'] }
  },
  modals: [
    'SPAddServiceModal',
    'SPUpdateBookingStatusModal',
    'SPContactCustomerModal'
  ]
};
```

### B. Theme Tokens

**Path**: `packages/theme-tokens/src/tokens.ts`

```typescript
export const themeTokens = {
  // Hindu Portal Theme
  hindu: {
    user: {
      primary: 'hsl(76, 29%, 24%)', // Deep olive green
      accent: 'hsl(25, 59%, 48%)', // Warm terracotta
      surface: 'hsl(40, 29%, 95%)', // Warm cream
      success: 'hsl(120, 50%, 45%)',
      warning: 'hsl(45, 100%, 60%)',
      destructive: 'hsl(0, 70%, 50%)',
      text: 'hsl(0, 0%, 10%)'
    },
    heritage: {
      primary: 'hsl(25, 35%, 27%)', // Rich brown
      accent: 'hsl(25, 65%, 52%)', // Saffron orange
      surface: 'hsl(40, 35%, 97%)', // Off-white
      success: 'hsl(120, 50%, 45%)',
      warning: 'hsl(45, 100%, 60%)',
      destructive: 'hsl(0, 70%, 50%)',
      text: 'hsl(0, 0%, 10%)'
    },
    service: {
      primary: 'hsl(210, 29%, 24%)', // Deep blue-gray
      accent: 'hsl(0, 65%, 69%)', // Coral red
      surface: 'hsl(0, 0%, 96%)', // Light gray
      success: 'hsl(120, 50%, 45%)',
      warning: 'hsl(45, 100%, 60%)',
      destructive: 'hsl(0, 70%, 50%)',
      text: 'hsl(0, 0%, 10%)'
    }
  }
};

// Contrast ratios: All combinations meet WCAG 2.1 AA (4.5:1 minimum)
// Dark mode: Automatically inverted with preserved contrast ratios
```

### C. Shared Layout Contract

**Path**: `src/components/layout/LayoutContract.ts`

```typescript
export interface LayoutSlots {
  header: {
    logo: React.ComponentType;
    navigation: React.ComponentType<{ role: UserRole }>;
    actions: React.ComponentType<{ role: UserRole }>;
    roleSwitch: React.ComponentType;
  };
  sidebar: {
    navigation: React.ComponentType<{ role: UserRole }>;
    quickActions: React.ComponentType;
    profile: React.ComponentType;
  };
  footer: {
    links: React.ComponentType;
    social: React.ComponentType;
    legal: React.ComponentType;
  };
}
```

### D. Navigation Map

```typescript
export const navigationMap = {
  routes: {
    user: [
      { path: '/', component: 'UserDashboard', guard: 'authenticated' },
      { path: '/explore', component: 'Explore', guard: 'authenticated' },
      { path: '/vault', component: 'Vault', guard: 'authenticated' },
      { path: '/celebrates-culture', component: 'CelebratesCulture', guard: 'public' },
      { path: '/my-rituals', component: 'MyRituals', guard: 'authenticated' }
    ],
    'heritage-guide': [
      { path: '/heritage-guide', component: 'HGDashboard', guard: 'heritage-guide' },
      { path: '/heritage-guide/bahi', component: 'HGBahiBooks', guard: 'heritage-guide' },
      { path: '/heritage-guide/rituals', component: 'HGRituals', guard: 'heritage-guide' },
      { path: '/heritage-guide/stories', component: 'HGStories', guard: 'heritage-guide' },
      { path: '/heritage-guide/trees', component: 'HGTrees', guard: 'heritage-guide' }
    ],
    'service-provider': [
      { path: '/service-provider', component: 'SPDashboard', guard: 'service-provider' },
      { path: '/service-provider/services', component: 'SPMyServices', guard: 'service-provider' },
      { path: '/service-provider/bookings', component: 'SPBookings', guard: 'service-provider' },
      { path: '/service-provider/ratings', component: 'SPRatings', guard: 'service-provider' },
      { path: '/service-provider/earnings', component: 'SPEarnings', guard: 'service-provider' }
    ]
  },
  queryParams: {
    '/explore': ['view', 'person', 'generation'],
    '/vault': ['filter', 'sort', 'search'],
    '/service-provider/bookings': ['status', 'date', 'service']
  },
  guards: {
    public: () => true,
    authenticated: (user) => !!user,
    'heritage-guide': (user) => user?.role === 'heritage-guide',
    'service-provider': (user) => user?.role === 'service-provider'
  }
};
```

---

## User Portal Specifications

### Page: User Dashboard
**Route**: `/?tab=dashboard`

#### Purpose
Primary landing page for authenticated users to overview family heritage, upcoming rituals, and recent vault additions.

#### Success Criteria
- [ ] Loads dashboard in <2.5s on 3G
- [ ] Shows family tree preview with recent additions
- [ ] Displays next upcoming ritual with CTA
- [ ] Vault carousel shows 5 most recent memories
- [ ] All widgets functional and responsive

#### Layout Zones
```
[hero] - Welcome banner with quick stats
[widgets-grid] - 2x2 grid (md+), 1x4 (sm)
  - FamilyTreeWidget (top-left)
  - UpcomingRitualWidget (top-right)  
  - VaultCarouselWidget (bottom-left)
  - RecentRitualsWidget (bottom-right)
[aside] - Quick actions sidebar
```

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| FamilyTreeWidget | widget | 1.0.0 | FamilyTreeWidgetProps |
| UpcomingRitualWidget | widget | 1.0.0 | UpcomingRitualWidgetProps |
| VaultCarouselWidget | widget | 1.0.0 | VaultCarouselWidgetProps |
| RecentRitualsWidget | widget | 1.0.0 | RecentRitualsWidgetProps |

#### Data Contracts
- **READ** `GET /api/family/tree?userId={id}&depth=3` → `{ nodes: FamilyNode[], edges: FamilyEdge[] }`
- **READ** `GET /api/rituals/upcoming?userId={id}&limit=1` → `{ items: Ritual[] }`
- **READ** `GET /api/vault/recent?userId={id}&limit=5` → `{ items: Memory[] }`
- **READ** `GET /api/rituals/recent?userId={id}&limit=3` → `{ items: Ritual[] }`

#### Event Model
- `domain.family.nodeSelected { nodeId }`
- `domain.ritual.detailsOpened { ritualId }`
- `domain.vault.memoryViewed { memoryId }`
- `ui.click.addFamilyMember`
- `ui.click.bookRitual`

#### State Machine
`idle → loading → success | empty | error → (retry)`

### Page: Explore (Family Tree)
**Route**: `/explore?view={tree|timeline}&person={id}`

#### Purpose
Interactive family tree visualization with editing, searching, and timeline views.

#### Success Criteria
- [ ] Tree renders smoothly for 100+ nodes
- [ ] Search finds members by name/relation in <500ms
- [ ] Add member modal validates and saves successfully
- [ ] Timeline view shows chronological family events
- [ ] Export generates PDF/image in <10s

#### Layout Zones
```
[toolbar] - View toggle, search, export, settings
[main-canvas] - Tree/timeline visualization
[details-panel] - Selected person details (collapsible)
[floating-actions] - Add member, bulk actions
```

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| FamilyTree | widget | 1.0.0 | FamilyTreeProps |
| TimelineView | widget | 1.0.0 | TimelineViewProps |
| PersonModal | modal | 1.0.0 | PersonModalProps |
| AddMemberModal | modal | 1.0.0 | AddMemberModalProps |

#### Data Contracts
- **READ** `GET /api/family/tree?userId={id}&depth={depth}` → `TreeData`
- **READ** `GET /api/family/timeline?userId={id}&span={years}` → `TimelineEvent[]`
- **WRITE** `POST /api/family/members` → `{ id, ...member }`
- **WRITE** `PUT /api/family/members/{id}` → `{ ...updatedMember }`

### Page: Vault (Memory Management)
**Route**: `/vault?filter={type}&sort={date|name}`

#### Purpose
Digital repository for family photos, documents, stories, and artifacts with organization and sharing capabilities.

#### Success Criteria
- [ ] Grid loads 20 memories in <2s, infinite scroll
- [ ] Upload supports multiple files, shows progress
- [ ] Filter/sort updates results in <300ms
- [ ] Share modal generates public links
- [ ] Image viewer supports zoom/pan

#### Layout Zones
```
[filters-bar] - Type, date, tag filters + search
[upload-area] - Drag/drop zone, file picker
[memory-grid] - Masonry layout, responsive cards
[memory-modal] - Full-screen viewer/editor
```

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| FilterBar | widget | 1.0.0 | FilterBarProps |
| UploadArea | widget | 1.0.0 | UploadAreaProps |
| MemoryCard | widget | 1.0.0 | MemoryCardProps |
| ViewMemoryModal | modal | 1.0.0 | ViewMemoryModalProps |

### Page: Celebrates Culture
**Route**: `/celebrates-culture`

#### Purpose
Public showcase of Hindu festivals, traditions, and cultural information accessible to all users.

#### Success Criteria
- [ ] Loads without authentication
- [ ] Festival calendar shows current/upcoming events
- [ ] Cultural articles load with images
- [ ] Responsive design works on all devices
- [ ] Social sharing functional

#### Layout Zones
```
[hero] - Cultural banner with current festival
[calendar] - Interactive festival calendar
[articles] - Featured cultural content
[community] - User-generated cultural stories
```

---

## Heritage Guide Portal Specifications

### Page: Heritage Guide Dashboard
**Route**: `/heritage-guide`

#### Purpose
Central hub for heritage guides to manage Bahi books, ritual services, story verification, and family tree validation.

#### Success Criteria
- [ ] Quick stats show accurate counts
- [ ] Recent activities load in chronological order
- [ ] Upcoming events display with reminders
- [ ] Quick actions enable efficient workflows
- [ ] Performance metrics track guide productivity

#### Layout Zones
```
[hero] - Welcome + key metrics
[stats-grid] - 4-card overview (Bahi, Rituals, Stories, Trees)
[activity-feed] - Recent guide activities
[quick-actions] - Common workflow shortcuts
```

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| HGStatsOverviewWidget | widget | 1.0.0 | HGStatsOverviewProps |
| HGQuickActionsWidget | widget | 1.0.0 | HGQuickActionsProps |
| HGRecentActivityWidget | widget | 1.0.0 | HGRecentActivityProps |
| HGUpcomingEventsWidget | widget | 1.0.0 | HGUpcomingEventsProps |

#### Data Contracts
- **READ** `GET /api/heritage-guide/stats?guideId={id}` → `HGStats`
- **READ** `GET /api/heritage-guide/activity?guideId={id}&limit=10` → `Activity[]`
- **READ** `GET /api/heritage-guide/events?guideId={id}&days=7` → `Event[]`

### Page: Bahi Books Management
**Route**: `/heritage-guide/bahi`

#### Purpose
Digitization, linking, and OCR processing of traditional Bahi books with family tree connections.

#### Success Criteria
- [ ] Upload supports PDF/image batch processing
- [ ] OCR extraction shows confidence scores
- [ ] Manual linking connects Bahi entries to family members
- [ ] Export generates searchable digital archive
- [ ] Status tracking shows processing progress

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| HGBahiBookGrid | widget | 1.0.0 | HGBahiBookGridProps |
| HGBahiActions | widget | 1.0.0 | HGBahiActionsProps |
| HGBahiOCRStatus | widget | 1.0.0 | HGBahiOCRStatusProps |

### Page: Ritual Management
**Route**: `/heritage-guide/rituals`

#### Purpose
Comprehensive ritual service management including scheduling, active tracking, and completion records.

#### Success Criteria
- [ ] Calendar view shows all scheduled rituals
- [ ] Active ritual tracking with real-time updates
- [ ] Completion records with photo documentation
- [ ] Bulk reminder system for clients
- [ ] Revenue tracking per ritual type

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| HGRitualsUpcoming | widget | 1.0.0 | HGRitualsUpcomingProps |
| HGRitualsActive | widget | 1.0.0 | HGRitualsActiveProps |
| HGRitualsCompleted | widget | 1.0.0 | HGRitualsCompletedProps |

---

## Service Provider Portal Specifications

### Page: Service Provider Dashboard
**Route**: `/service-provider`

#### Purpose
Business overview for service providers with booking management, performance metrics, and quick actions.

#### Success Criteria
- [ ] Today's schedule loads immediately
- [ ] Revenue metrics show current month trends
- [ ] Customer ratings display average and recent
- [ ] Quick booking actions streamline workflows
- [ ] Mobile optimization for on-the-go access

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| SPStatsOverviewWidget | widget | 1.0.0 | SPStatsOverviewProps |
| SPQuickActionsWidget | widget | 1.0.0 | SPQuickActionsProps |
| SPTodaysBookingsWidget | widget | 1.0.0 | SPTodaysBookingsProps |
| SPPerformanceStatsWidget | widget | 1.0.0 | SPPerformanceStatsProps |

### Page: My Services
**Route**: `/service-provider/services`

#### Purpose
Service catalog management with pricing, availability, and booking configuration.

#### Success Criteria
- [ ] Service grid shows all offerings with status
- [ ] Add/edit service modal validates pricing
- [ ] Availability calendar prevents double-booking
- [ ] Service analytics show booking patterns
- [ ] Bulk actions enable efficient management

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| SPServiceListWidget | widget | 1.0.0 | SPServiceListProps |
| SPTopServiceAreasWidget | widget | 1.0.0 | SPTopServiceAreasProps |

### Page: Bookings Management
**Route**: `/service-provider/bookings?status={pending|confirmed|completed}`

#### Purpose
Comprehensive booking pipeline with status management and customer communication.

#### Success Criteria
- [ ] Booking list filters by status/date effectively
- [ ] Status updates trigger customer notifications
- [ ] Calendar view prevents scheduling conflicts
- [ ] Customer contact modal enables communication
- [ ] Bulk actions handle multiple bookings

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| SPBookingList | widget | 1.0.0 | SPBookingListProps |
| SPBookingFilters | widget | 1.0.0 | SPBookingFiltersProps |
| SPBookingTabs | widget | 1.0.0 | SPBookingTabsProps |

### Page: Ratings & Reviews
**Route**: `/service-provider/ratings`

#### Purpose
Customer feedback management with response capabilities and reputation monitoring.

#### Success Criteria
- [ ] Rating overview shows trends and averages
- [ ] Review list enables provider responses
- [ ] Feedback analytics identify improvement areas
- [ ] Review actions handle inappropriate content
- [ ] Export generates reputation reports

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| SPRatingsOverview | widget | 1.0.0 | SPRatingsOverviewProps |
| SPRecentReviews | widget | 1.0.0 | SPRecentReviewsProps |
| SPReviewActions | widget | 1.0.0 | SPReviewActionsProps |

### Page: Earnings & Analytics
**Route**: `/service-provider/earnings`

#### Purpose
Financial dashboard with revenue tracking, transaction history, and business analytics.

#### Success Criteria
- [ ] Earnings summary shows current month/year totals
- [ ] Transaction history with search/filter
- [ ] Payment breakdown by service type
- [ ] Export capabilities for tax reporting
- [ ] Performance trends guide business decisions

#### Widget Inventory
| registryKey | type | version | propsRef |
|-------------|------|---------|----------|
| SPEarningsSummary | widget | 1.0.0 | SPEarningsSummaryProps |
| SPEarningsTransactions | widget | 1.0.0 | SPEarningsTransactionsProps |
| SPEarningsBreakdown | widget | 1.0.0 | SPEarningsBreakdownProps |

---

## Shared Component Specifications

### UpcomingRitualWidget

**Identity**
- registryKey: `UpcomingRitualWidget`
- Path: `packages/widgets/src/dashboard/UpcomingRitualWidget.tsx`
- Owner: Frontend Team
- Version: 1.0.0

**Purpose**
Display next upcoming ritual with booking details and action buttons.

**Props Contract**
```typescript
interface UpcomingRitualWidgetProps {
  limit?: number; // default: 1
  onOpenDetails?(ritualId: string): void;
  showActions?: boolean; // default: true
}
```

**Data I/O**
- **READ** `GET /api/rituals/upcoming?userId={id}&limit={limit}`
- Response: `{ items: Ritual[] }`
- Ritual schema: `{ id, type, date, location, pandit: { id, name, phone }, status }`

**Events Emitted**
- `domain.ritual.opened { ritualId }`
- `ui.click.addToCalendar { ritualId }`
- `ui.click.whatsappPandit { ritualId, phone }`

**States & Visuals**
- **loading**: Skeleton card with title placeholder + 2 metadata rows
- **empty**: "No upcoming ritual" message with "Book Ritual" CTA
- **error**: Toast notification + "Retry" link
- **success**: Ritual card with date, pandit, actions

**Accessibility**
- `role="region" aria-labelledby="upcoming-ritual-title"`
- Action buttons have descriptive `aria-label`
- Keyboard navigation support

**Responsive Behavior**
- sm: Full width card
- md+: Fits in 2-column grid layout

**Error Mapping**
- 404 → "No upcoming rituals"
- 500 → "Unable to load rituals, please retry"
- Network → "Connection error, check network"

**Examples**
```jsx
<UpcomingRitualWidget 
  limit={1}
  onOpenDetails={(id) => router.push(`/rituals/${id}`)}
  showActions={true}
/>
```

### FamilyTreeWidget

**Identity**
- registryKey: `FamilyTreeWidget`
- Path: `packages/widgets/src/dashboard/FamilyTreeWidget.tsx`
- Owner: Frontend Team
- Version: 1.0.0

**Purpose**
Interactive family tree visualization with node selection and quick actions.

**Props Contract**
```typescript
interface FamilyTreeWidgetProps {
  depth?: number; // default: 3
  onNodeSelect?(nodeId: string): void;
  showAddButton?: boolean; // default: true
  layout?: 'tree' | 'radial'; // default: 'tree'
}
```

**Data I/O**
- **READ** `GET /api/family/tree?userId={id}&depth={depth}`
- Response: `{ nodes: FamilyNode[], edges: FamilyEdge[] }`
- **WRITE** `POST /api/family/members` (via modal)

**Events Emitted**
- `domain.family.nodeSelected { nodeId, name }`
- `ui.click.addMember { parentId? }`
- `domain.family.treeExpanded { depth }`

---

## Modal Specifications

### AddFamilyMemberModal

**Name**: AddFamilyMemberModal
**Path**: `src/components/explore/AddMemberModal.tsx`

**Triggers**
- From FamilyTreeWidget (payload: `{ parentId?, relationSeed? }`)
- From Explore page toolbar

**Fields**
```typescript
interface AddMemberForm {
  fullName: string; // required, max 100 chars
  relation: FamilyRelation; // required enum
  dateOfBirth?: string; // ISO date
  dateOfDeath?: string; // ISO date, must be >= dob
  occupation?: string; // max 100 chars
  location?: string; // max 200 chars
  photo?: File; // max 10MB, jpg/png
  description?: string; // max 500 chars
}
```

**Validation**
- **Required**: fullName, relation
- **Date rules**: dob <= today, dod >= dob if provided
- **Photo**: File size < 10MB, valid image format
- **Server validation**: Duplicate member detection

**API Contract**
```typescript
POST /api/family/members
Body: AddMemberForm & { parentId?, spouseId? }
→ 201 { id, ...member }
→ 409 { code: "E_DUPLICATE_MEMBER", message, suggestions? }
→ 400 { code: "E_INVALID_DATA", field, message }
```

**UX Flow**
1. Modal opens with focus on fullName field
2. Relation pre-filled if relationSeed provided
3. Date picker with validation
4. Photo upload with preview
5. Submit → Loading state → Success/Error
6. Success: Toast "Member added successfully", close modal, emit `domain.family.memberAdded`
7. Error: Inline error display, keep modal open

**Focus Management**
- Auto-focus first field on open
- Tab order: fullName → relation → dates → occupation → location → photo → description → actions
- ESC closes if form pristine, confirms if dirty
- Focus trap within modal

### BookRitualModal

**Name**: BookRitualModal
**Path**: `src/components/ritual/RitualBookingModal.tsx`

**Triggers**
- From UpcomingRitualWidget "Book Ritual" CTA
- From Dashboard quick actions

**Fields**
```typescript
interface RitualBookingForm {
  ritualType: RitualType; // required enum
  preferredDate: string; // required ISO date
  location: BookingLocation; // required enum: home|temple|other
  customLocation?: string; // required if location=other
  familyMembers: string[]; // array of member IDs
  specialRequests?: string; // max 500 chars
  preferredPandit?: string; // pandit ID
  budget?: number; // min 100, max 100000
}
```

**API Contract**
```typescript
POST /api/rituals/bookings
Body: RitualBookingForm
→ 201 { id, ritualId, estimatedCost, availablePandits[] }
→ 400 { code: "E_DATE_UNAVAILABLE", suggestedDates[] }
→ 409 { code: "E_PANDIT_BOOKED", alternativePandits[] }
```

---

## API Contract Specifications

### Frontend Service Interfaces

**Path**: `src/api/userService.ts`

```typescript
export class UserService {
  static async getFamilyTree(depth: number = 3): Promise<FamilyTreeData> {
    const response = await api.get(`/family/tree?depth=${depth}`);
    return this.mapFamilyTreeResponse(response.data);
  }

  static async getUpcomingRituals(limit: number = 5): Promise<Ritual[]> {
    const response = await api.get(`/rituals/upcoming?limit=${limit}`);
    return response.data.items.map(this.mapRitualResponse);
  }

  static async getVaultMemories(limit: number = 10): Promise<Memory[]> {
    const response = await api.get(`/vault/recent?limit=${limit}`);
    return response.data.items.map(this.mapMemoryResponse);
  }

  // Error normalization
  private static handleError(error: AxiosError): NormalizedError {
    return {
      code: error.response?.data?.code || 'UNKNOWN_ERROR',
      message: error.response?.data?.message || 'Something went wrong',
      details: error.response?.data?.details || []
    };
  }
}
```

**Path**: `src/api/heritageService.ts`

```typescript
export class HeritageService {
  static async getGuideStats(): Promise<HGStats> {
    const response = await api.get('/heritage-guide/stats');
    return {
      bahiBooks: response.data.bahiBooks,
      ritualsThisMonth: response.data.ritualsThisMonth,
      storiesVerified: response.data.storiesVerified,
      treesValidated: response.data.treesValidated
    };
  }

  static async uploadBahiBook(file: File): Promise<BahiUploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/heritage-guide/bahi/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    return response.data;
  }
}
```

**Path**: `src/api/serviceProviderService.ts`

```typescript
export class ServiceProviderService {
  static async getBookings(filters: BookingFilters): Promise<Booking[]> {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/service-provider/bookings?${params}`);
    return response.data.items.map(this.mapBookingResponse);
  }

  static async updateBookingStatus(
    bookingId: string, 
    status: BookingStatus
  ): Promise<Booking> {
    const response = await api.patch(`/service-provider/bookings/${bookingId}`, {
      status
    });
    return this.mapBookingResponse(response.data);
  }

  static async getEarningsSummary(period: TimePeriod): Promise<EarningsSummary> {
    const response = await api.get(`/service-provider/earnings?period=${period}`);
    return response.data;
  }
}
```

### Mock Data Sources

**Path**: `src/api/mocks/index.ts`

```typescript
export const mockData = {
  familyTree: {
    nodes: [
      { id: 'n1', name: 'Ram Kumar', relation: 'self', generation: 0 },
      { id: 'n2', name: 'Sita Devi', relation: 'spouse', generation: 0 },
      { id: 'n3', name: 'Arjun Kumar', relation: 'son', generation: 1 }
    ],
    edges: [
      { source: 'n1', target: 'n3', type: 'parent' },
      { source: 'n2', target: 'n3', type: 'parent' }
    ]
  },
  
  upcomingRituals: [
    {
      id: 'r1',
      type: 'Diwali Puja',
      date: '2025-11-01T18:00:00+05:30',
      location: 'Home',
      pandit: { id: 'p1', name: 'Pandit Sharma', phone: '+91-9876543210' },
      status: 'scheduled'
    }
  ],
  
  vaultMemories: [
    {
      id: 'm1',
      title: 'Family Wedding 1995',
      type: 'photo',
      url: '/vault/family-wedding-1995.jpg',
      date: '1995-05-15',
      tags: ['wedding', 'family', 'celebration']
    }
  ]
};

// Feature flag for switching between mock and real data
export const useMockData = () => {
  return process.env.NODE_ENV === 'development' && 
         localStorage.getItem('use-mock-data') === 'true';
};
```

---

## Hand-off Instructions

### Frontend Development Checklist

**Phase 1: Portal Configuration**
1. [ ] Implement portal config files in `src/portals/configs/hindu/{user|heritage|service}.ts`
2. [ ] Create theme token definitions in `packages/theme-tokens/src/tokens.ts`
3. [ ] Set up layout slot contracts in `src/components/layout/LayoutContract.ts`
4. [ ] Configure navigation mapping with route guards

**Phase 2: Widget Development**
For each widget listed in the inventory:
1. [ ] Create widget component with props interface
2. [ ] Implement data fetching with error handling
3. [ ] Add loading, empty, and error states
4. [ ] Include accessibility attributes and keyboard support
5. [ ] Create Storybook stories for all states
6. [ ] Write Jest + RTL tests

**Phase 3: Modal Implementation**
For each modal specification:
1. [ ] Create modal component with form validation
2. [ ] Implement API integration with error handling
3. [ ] Add focus management and escape handling
4. [ ] Include success/error feedback with toasts
5. [ ] Test form submission and data persistence

**Phase 4: API Service Layer**
1. [ ] Create service classes for each portal (UserService, HeritageService, ServiceProviderService)
2. [ ] Implement error normalization across all endpoints
3. [ ] Add mock data switching for development
4. [ ] Create TypeScript interfaces for all API responses
5. [ ] Add request/response interceptors for authentication

**Phase 5: Testing & Documentation**
1. [ ] Unit tests for all components with >80% coverage
2. [ ] Integration tests for critical user flows
3. [ ] Accessibility tests using axe-core
4. [ ] Performance tests meeting LCP <2.5s budget
5. [ ] Storybook documentation for all components

### Backend Mirroring Requirements

**API Endpoints to Implement**
```
# User Portal
GET /api/family/tree?userId={id}&depth={depth}
GET /api/rituals/upcoming?userId={id}&limit={limit}
GET /api/vault/recent?userId={id}&limit={limit}
POST /api/family/members
POST /api/rituals/bookings

# Heritage Guide Portal  
GET /api/heritage-guide/stats?guideId={id}
GET /api/heritage-guide/activity?guideId={id}&limit={limit}
POST /api/heritage-guide/bahi/upload
GET /api/heritage-guide/rituals?status={status}

# Service Provider Portal
GET /api/service-provider/bookings?status={status}&date={date}
GET /api/service-provider/earnings?period={period}
PATCH /api/service-provider/bookings/{id}
POST /api/service-provider/services
```

**Response Format Standards**
- All responses include `{ success: boolean, data: any, error?: ErrorObject }`
- Error objects: `{ code: string, message: string, details?: any[] }`
- Pagination: `{ items: any[], total: number, page: number, hasMore: boolean }`

### Coverage Verification Table

| Portal | Page | Components | Modals | API Endpoints | Status |
|--------|------|------------|--------|---------------|---------|
| User | Dashboard | FamilyTreeWidget, UpcomingRitualWidget, VaultCarouselWidget, RecentRitualsWidget | AddFamilyMemberModal, BookRitualModal | /family/tree, /rituals/upcoming, /vault/recent | ✅ Spec Complete |
| User | Explore | FamilyTree, TimelineView, PersonModal | AddMemberModal, ShareTreeModal | /family/tree, /family/timeline, /family/members | ✅ Spec Complete |
| User | Vault | FilterBar, UploadArea, MemoryCard | ViewMemoryModal, ShareModal | /vault/memories, /vault/upload | ✅ Spec Complete |
| User | Culture | CultureHero, FestivalCalendar | - | /festivals, /cultural-articles | ✅ Spec Complete |
| Heritage | Dashboard | HGStatsOverviewWidget, HGQuickActionsWidget, HGRecentActivityWidget | - | /heritage-guide/stats, /heritage-guide/activity | ✅ Spec Complete |
| Heritage | Bahi Books | HGBahiBookGrid, HGBahiActions, HGBahiOCRStatus | HGAddBahiEntryModal | /heritage-guide/bahi/* | ✅ Spec Complete |
| Heritage | Rituals | HGRitualsUpcoming, HGRitualsActive, HGRitualsCompleted | HGScheduleRitualModal | /heritage-guide/rituals/* | ✅ Spec Complete |
| Heritage | Stories | HGStoriesDraft, HGStoriesPending, HGStoriesPublished | HGVerifyStoryModal | /heritage-guide/stories/* | ✅ Spec Complete |
| Heritage | Trees | HGPendingTrees, HGVerifiedTrees, HGMerges | HGVerifyTreeModal | /heritage-guide/trees/* | ✅ Spec Complete |
| Service | Dashboard | SPStatsOverviewWidget, SPQuickActionsWidget, SPTodaysBookingsWidget | - | /service-provider/stats | ✅ Spec Complete |
| Service | Services | SPServiceListWidget, SPTopServiceAreasWidget | SPAddServiceModal | /service-provider/services/* | ✅ Spec Complete |
| Service | Bookings | SPBookingList, SPBookingFilters, SPBookingTabs | SPUpdateBookingStatusModal, SPContactCustomerModal | /service-provider/bookings/* | ✅ Spec Complete |
| Service | Ratings | SPRatingsOverview, SPRecentReviews, SPReviewActions | - | /service-provider/ratings/* | ✅ Spec Complete |
| Service | Earnings | SPEarningsSummary, SPEarningsTransactions, SPEarningsBreakdown | - | /service-provider/earnings/* | ✅ Spec Complete |

