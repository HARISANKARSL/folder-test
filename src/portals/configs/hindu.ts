// Hindu portal configuration — config-driven pages with widget/section stubs
// NOTE: Some widgetIds are NEW-* placeholders pending registry entries; see docs/gaps.md

export const hinduPortalConfig = {
  schemaVersion: "1.0.0",
  identity: "hindu",
  pages: [
    {
      id: "login",
      route: "/",
      layout: { columns: { base: 1, md: 1, lg: 1 }, maxWidth: 960 },
      sections: [
        {
          widgetId: "NEW-hero-banner",
          props: {
            headline: "Welcome to Your Heritage",
            subtext: "Continue your family journey",
            backgroundImage: "/pu-uploads/ea2e5921-f069-4737-aa6a-07da74cc6be8.png"
          }
        },
        {
          widgetId: "NEW-login-form",
          props: {
            fields: { emailLabel: "Email or Mobile", passwordLabel: "Password", roleLabel: "I am a" },
            validators: { emailRegex: "^[^\\\s@]+@[^\\\s@]+\\\.[^\\\s@]+$|^[+]?[\\\d\\\s-()]+$", minPassword: 8 },
            demo: { "user@familyaconnect.com": "password123" },
            languageToggle: true,
            postLoginRoutes: { user: "/user", "heritage-guide": "/heritage-guide", "service-provider": "/service-provider/dashboard" },
            copy: { heading: "Welcome to Your Heritage", subtext: "Continue your spiritual and cultural journey", toasts: { success: "Welcome back! Redirecting...", error: "Invalid credentials. Please try again." } }
          }
        }
      ],
      seo: { title: "Login | FamilyaConnect", description: "Sign in to continue", canonical: "/", index: false }
    },
    {
      id: "user-dashboard",
      route: "/user",
      layout: { columns: { base: 1, md: 2, lg: 3 }, maxWidth: 1440 },
      sections: [
        {
          widgetId: "hero-section",
          props: { isNewUser: false, userName: "Devotee" }
        }
      ],
      widgets: [
        { widgetId: "family-tree-widget", spans: { base: 1, md: 1, lg: 1 }, props: { membersCount: 26, generations: 5 } },
        { widgetId: "vault-carousel-widget", spans: { base: 1, md: 1, lg: 1 }, props: { items: [] } },
        { widgetId: "recent-rituals-widget", spans: { base: 1, md: 1, lg: 1 }, props: { recent: [] } },
        { widgetId: "upcoming-ritual-widget", spans: { base: 1, md: 1, lg: 1 }, props: { next: null } },
        { widgetId: "community-widget", spans: { base: 1, md: 1, lg: 1 }, props: {} },
        { widgetId: "faith-tracker-widget", spans: { base: 1, md: 1, lg: 1 }, props: {} },
        { widgetId: "learning-widget", spans: { base: 1, md: 1, lg: 1 }, props: {} },
        { widgetId: "alerts-widget", spans: { base: 1, md: 1, lg: 1 }, props: {} }
      ],
      seo: { title: "Hindu Family Dashboard | Purvaj", description: "Tree, rituals and vault", canonical: "/user", index: false }
    },
    {
      id: "explore-my-roots",
      route: "/explore",
      layout: { columns: { base: 1, md: 2, lg: 3 }, maxWidth: 1440 },
      sections: [
        { widgetId: "explore-page", props: {} }
      ],
      seo: { title: "Explore My Roots (Hindu Family Tree) | Purvaj", description: "Discover and build your family tree", canonical: "/explore", index: false }
    },
    {
      id: "preserve-my-family",
      route: "/vault",
      layout: { columns: { base: 1, md: 1, lg: 1 }, maxWidth: 1440 },
      sections: [
        { widgetId: "vault-page", props: {} }
      ],
      seo: { title: "Preserve My Family (Vault) | Purvaj", description: "Save memories, rituals and records", canonical: "/vault", index: false }
    },
    {
      id: "celebrate-culture",
      route: "/celebrates-culture",
      layout: { columns: { base: 1, md: 1, lg: 1 }, maxWidth: 1440 },
      sections: [
        { widgetId: "celebrates-culture-page", props: {} }
      ],
      seo: { title: "Celebrate Culture | Purvaj", description: "Temples, rituals, heroes and guidance", canonical: "/celebrates-culture", index: false }
    },
    {
      id: "knowledge-hub",
      route: "/knowledge-hub",
      layout: { columns: { base: 1, md: 1, lg: 1 }, maxWidth: 1440 },
      sections: [
        { widgetId: "knowledge-hub-page", props: {} }
      ],
      seo: { title: "Knowledge Hub | Purvaj", description: "Educational resources and cultural knowledge", canonical: "/knowledge-hub", index: false }
    },
    {
      id: "user-rituals",
      route: "/my-rituals",
      layout: { columns: { base: 1, md: 1, lg: 1 } },
      sections: [ { widgetId: "my-rituals-page", props: {} } ],
      seo: { title: "My Rituals | Purvaj", description: "Track ritual bookings", canonical: "/my-rituals", index: false }
    },
    {
      id: "ritual-confirmation",
      route: "/ritual-confirmation",
      layout: { columns: { base: 1, md: 1, lg: 1 } },
      sections: [ { widgetId: "ritual-confirmation-page", props: {} } ],
      seo: { title: "Ritual Confirmation | Purvaj", description: "Booking confirmation details", canonical: "/ritual-confirmation", index: false }
    },
    {
      id: "heritage-guide",
      route: "/heritage-guide",
      layout: { columns: { base: 1, md: 1, lg: 1 }, maxWidth: 1440 },
      sections: [ { widgetId: "heritage-guide-tabs", props: {} } ],
      seo: { title: "Heritage Guide Portal | Purvaj", description: "KPIs and tools", canonical: "/heritage-guide", index: false }
    },
    {
      id: "sp-dashboard",
      route: "/service-provider/dashboard",
      layout: { columns: { base: 1, md: 2, lg: 3 }, maxWidth: 1440 },
      sections: [ { widgetId: "NEW-sp-dashboard", props: {} } ],
      seo: { title: "Service Provider Dashboard | Purvaj", description: "Overview and actions", canonical: "/service-provider/dashboard", index: false }
    },
    {
      id: "sp-services",
      route: "/service-provider/my-services",
      layout: { columns: { base: 1, md: 2, lg: 3 }, maxWidth: 1440 },
      sections: [ { widgetId: "NEW-sp-services", props: {} } ],
      seo: { title: "My Services | Purvaj", description: "Manage offerings", canonical: "/service-provider/my-services", index: false }
    },
    {
      id: "sp-bookings",
      route: "/service-provider/bookings",
      layout: { columns: { base: 1, md: 1, lg: 1 }, maxWidth: 1440 },
      sections: [ { widgetId: "NEW-sp-bookings", props: {} } ],
      seo: { title: "Bookings | Purvaj", description: "Orders and calendar", canonical: "/service-provider/bookings", index: false }
    },
    {
      id: "sp-ratings",
      route: "/service-provider/ratings",
      layout: { columns: { base: 1, md: 1, lg: 1 }, maxWidth: 1440 },
      sections: [ { widgetId: "NEW-sp-ratings", props: {} } ],
      seo: { title: "Ratings | Purvaj", description: "Reviews and feedback", canonical: "/service-provider/ratings", index: false }
    },
    {
      id: "sp-earnings",
      route: "/service-provider/earnings",
      layout: { columns: { base: 1, md: 1, lg: 1 }, maxWidth: 1440 },
      sections: [ { widgetId: "NEW-sp-earnings", props: {} } ],
      seo: { title: "Earnings | Purvaj", description: "Payouts and analytics", canonical: "/service-provider/earnings", index: false }
    }
  ]
} as const;
