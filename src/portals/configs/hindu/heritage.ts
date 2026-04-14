export const heritageGuideConfig = {
  schemaVersion: "1.0.0",
  identity: "heritage-guide",
  pages: [
    {
      id: "heritage-dashboard",
      route: "/heritage-guide",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGStatsOverview", span: 6 },
        { widgetId: "HGRecentActivity", span: 6 },
        { widgetId: "HGUpcomingEvents", span: 6 },
        { widgetId: "HGQuickActions", span: 6 },
        { widgetId: "HGRitualsToday", span: 4 },
        { widgetId: "HGEarnings", span: 4 },
        { widgetId: "HGEngagementInsights", span: 4 }
      ],
      seo: {
        title: "Heritage Guide Dashboard - Manage Community Heritage",
        description: "Heritage guide portal for managing community traditions, rituals, and cultural preservation.",
        keywords: "heritage guide, traditions, rituals, community, cultural preservation"
      }
    },
    {
      id: "bahi-books",
      route: "/heritage-guide?tab=bahi-books",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGBahiBookGrid", span: 8 },
        { widgetId: "HGBahiActions", span: 4 },
        { widgetId: "HGBahiOCRStatus", span: 12 }
      ],
      seo: {
        title: "Bahi Books - Heritage Ledger Management",
        description: "Manage and digitize traditional heritage ledgers and family records.",
        keywords: "bahi books, heritage ledger, family records, digitization"
      }
    },
    {
      id: "rituals",
      route: "/heritage-guide?tab=rituals",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGRitualsUpcoming", span: 4 },
        { widgetId: "HGRitualsActive", span: 4 },
        { widgetId: "HGRitualsCompleted", span: 4 }
      ],
      seo: {
        title: "Ritual Management - Heritage Guide",
        description: "Manage and oversee community rituals and ceremonial activities.",
        keywords: "rituals, ceremonies, heritage management, community events"
      }
    },
    {
      id: "stories",
      route: "/heritage-guide?tab=stories",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGStoriesPending", span: 4 },
        { widgetId: "HGStoriesPublished", span: 4 },
        { widgetId: "HGStoriesDraft", span: 4 }
      ],
      seo: {
        title: "Stories Management - Heritage Guide",
        description: "Review, publish and manage community heritage stories and narratives.",
        keywords: "heritage stories, narratives, community history, publishing"
      }
    },
    {
      id: "trees",
      route: "/heritage-guide?tab=trees",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGVerifiedTrees", span: 4 },
        { widgetId: "HGPendingTrees", span: 4 },
        { widgetId: "HGMerges", span: 4 }
      ],
      seo: {
        title: "Family Trees - Heritage Guide",
        description: "Verify and manage family tree submissions and genealogical data.",
        keywords: "family trees, genealogy, heritage verification, family history"
      }
    },
    {
      id: "services",
      route: "/heritage-guide?tab=services",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGServiceCatalog", span: 4 },
        { widgetId: "HGAvailability", span: 4 },
        { widgetId: "HGPricing", span: 4 }
      ],
      seo: {
        title: "Services Management - Heritage Guide",
        description: "Manage heritage guidance services and consultation offerings.",
        keywords: "heritage services, consultation, guidance, cultural advisory"
      }
    },
    {
      id: "earnings",
      route: "/heritage-guide?tab=earnings",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGEarningsSummary", span: 4 },
        { widgetId: "HGEarningsBreakdown", span: 4 },
        { widgetId: "HGEarningsTransactions", span: 4 }
      ],
      seo: {
        title: "Earnings Overview - Heritage Guide",
        description: "Track and manage earnings from heritage guidance services.",
        keywords: "earnings, revenue, heritage services, financial tracking"
      }
    },
    {
      id: "alerts",
      route: "/heritage-guide?tab=alerts",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGSystemAlerts", span: 4 },
        { widgetId: "HGFestivalAlerts", span: 4 },
        { widgetId: "HGActionItems", span: 4 }
      ],
      seo: {
        title: "Alerts & Notifications - Heritage Guide",
        description: "Manage system alerts, festival notifications and action items.",
        keywords: "alerts, notifications, festivals, heritage management"
      }
    },
    {
      id: "search",
      route: "/heritage-guide?tab=search",
      layout: {
        columns: 12,
        maxWidth: "7xl"
      },
      widgets: [
        { widgetId: "HGGlobalSearch", span: 6 },
        { widgetId: "HGAdvancedFilters", span: 3 },
        { widgetId: "HGBulkOps", span: 3 }
      ],
      seo: {
        title: "Heritage Search - Heritage Guide",
        description: "Search and manage heritage records, stories and family data.",
        keywords: "heritage search, records, family data, genealogy search"
      }
    }
  ]
};