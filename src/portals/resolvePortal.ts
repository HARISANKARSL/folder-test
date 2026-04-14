export interface PortalConfig {
  readonly schemaVersion: string;
  readonly identity: string;
  readonly pages: readonly PortalPage[];
}

export interface PortalPage {
  readonly id: string;
  readonly route: string;
  readonly layout: LayoutConfig;
  readonly sections?: readonly PortalSection[];
  readonly widgets?: readonly PortalWidget[];
  readonly seo: SEOConfig;
}

export interface PortalSection {
  readonly widgetId: string;
  readonly props?: Record<string, any>;
  readonly fallbacks?: Record<string, any>;
}

export interface PortalWidget {
  readonly widgetId: string;
  readonly spans: ResponsiveSpans;
  readonly props?: Record<string, any>;
  readonly fallbacks?: Record<string, any>;
}

export interface LayoutConfig {
  columns: ResponsiveColumns;
  maxWidth?: number;
}

export interface ResponsiveColumns {
  base: number;
  md: number;
  lg: number;
}

export interface ResponsiveSpans {
  base: number;
  md: number;
  lg: number;
}

export interface SEOConfig {
  title: string;
  description: string;
  canonical: string;
  index: boolean;
}

export interface ResolvedPortal {
  role: UserRole;
  community: string;
  config: PortalConfig;
  theme: ThemeConfig;
}

export interface ThemeConfig {
  primary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
}

export type UserRole = 'user' | 'heritage-guide' | 'service-provider';
export type Community = 'hindu' | 'muslim' | 'sikh' | 'christian' | 'buddhist' | 'jain' | 'parsi' | 'tribal';

// Theme configurations for each role
const roleThemes: Record<UserRole, ThemeConfig> = {
  user: {
    primary: '#4C5C3F',
    accent: '#C66C2C',
    background: '#F3EFE9',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    textMuted: '#6B7280'
  },
  'heritage-guide': {
    primary: '#5C3D2E',
    accent: '#DD7230',
    background: '#aae0aaff',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    textMuted: '#6B7280'
  },
  'service-provider': {
    primary: '#468b78',
    accent: '#468b78',
    background: '#F4F4F4',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    textMuted: '#6B7280'
  }
};

/**
 * Resolves portal configuration based on user role and community
 * @param identity - User identity (e.g., "user@hindu", "heritage@hindu")
 * @returns Promise<ResolvedPortal>
 */
export const resolvePortal = async (identity: string): Promise<ResolvedPortal> => {
  // Parse identity to extract role and community
  const [role, community] = identity.split('@') as [UserRole, Community];
  
  if (!role || !community) {
    throw new Error(`Invalid identity format: ${identity}. Expected format: role@community`);
  }

  // Dynamically import the appropriate config
  let config: PortalConfig;
  
  try {
    switch (community) {
      case 'hindu':
        const hinduConfig = await import('./configs/hindu');
        config = hinduConfig.hinduPortalConfig;
        break;
      default:
        throw new Error(`Unsupported community: ${community}`);
    }
  } catch (error) {
    console.error(`Failed to load portal config for ${community}:`, error);
    throw new Error(`Portal configuration not found for ${community}`);
  }

  // Get theme for the role
  const theme = roleThemes[role];
  if (!theme) {
    throw new Error(`Theme not found for role: ${role}`);
  }

  return {
    role,
    community,
    config,
    theme
  };
};

/**
 * Get page configuration by route
 * @param config - Portal configuration
 * @param route - Current route
 * @returns PortalPage | null
 */
export const getPageByRoute = (config: PortalConfig, route: string): PortalPage | null => {
  return config.pages.find(page => page.route === route) || null;
};

/**
 * Apply role-based filtering to page configurations
 * @param pages - Array of portal pages
 * @param role - User role
 * @returns Filtered array of pages
 */
export const filterPagesByRole = (pages: PortalPage[], role: UserRole): PortalPage[] => {
  // Define role-specific route patterns
  const roleRoutePatterns: Record<UserRole, RegExp[]> = {
    user: [
      /^\/$/,
      /^\/user$/,
      /^\/explore$/,
      /^\/vault$/,
      /^\/celebrates-culture$/,
      /^\/celebrates-culture$/,
      /^\/my-rituals$/,
      /^\/knowledge-hub$/
    ],
    'heritage-guide': [
      /^\/heritage-guide$/
    ],
    'service-provider': [
      /^\/service-provider/
    ]
  };

  const patterns = roleRoutePatterns[role] || [];
  
  return pages.filter(page => 
    patterns.some(pattern => pattern.test(page.route))
  );
};

/**
 * Validate portal configuration
 * @param config - Portal configuration to validate
 * @returns boolean
 */
export const validatePortalConfig = (config: PortalConfig): boolean => {
  if (!config.schemaVersion || !config.identity || !Array.isArray(config.pages)) {
    return false;
  }

  return config.pages.every(page => 
    page.id && 
    page.route && 
    page.layout && 
    page.seo &&
    typeof page.layout.columns === 'object' &&
    typeof page.seo.title === 'string'
  );
};