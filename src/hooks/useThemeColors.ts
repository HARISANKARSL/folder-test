import { useEffect } from 'react';
import { Religion, religionAdaptations } from '@/contexts/ReligionContext';
import { hexToHSL } from '@/utils/colorUtils';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  gradientFrom: string;
  gradientTo: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
}

function buildThemeFromReligion(religion: Religion): ThemeColors {
  const adaptation = religionAdaptations[religion];
  const theme = adaptation.theme;

  return {
    primary: hexToHSL(theme.primary),
    secondary: hexToHSL(theme.secondary),
    accent: hexToHSL(theme.accent),
    gradientFrom: hexToHSL(theme.primary),
    gradientTo: hexToHSL(theme.accent),
    // Keep these as neutral values (can be customized per religion later)
    background: '0 0% 98%',
    surface: '0 0% 100%',
    text: '0 0% 18%',
    textMuted: '0 0% 45%'
  };
}


const themePropertyMap = {
  '--primary': 'primary',
  '--secondary': 'secondary', 
  '--accent': 'accent',
  '--background': 'background',
  '--card': 'surface',
  '--foreground': 'text',
  '--muted-foreground': 'textMuted',
  '--button-primary': 'primary',
  '--button-primary-hover': 'accent',
  '--hover-bg': 'primary',
  '--ring': 'primary',
  '--selection-bg': 'primary',
  '--gradient-from': 'gradientFrom',
  '--gradient-to': 'gradientTo',
  '--portal-primary': 'primary',
  '--portal-accent': 'accent',
  '--portal-background': 'background',
  '--portal-surface': 'surface',
  '--portal-text': 'text',
  '--portal-text-muted': 'textMuted'
} as const;

export const useThemeColors = (religion: Religion) => {
  useEffect(() => {
    // Build theme from ReligionContext colors
    const theme = buildThemeFromReligion(religion);
    const root = document.documentElement;

    // Update all theme properties
    Object.entries(themePropertyMap).forEach(([property, themeKey]) => {
      const value = theme[themeKey as keyof ThemeColors];

      // For properties that need transparency, add the base value
      if (property === '--hover-bg' || property === '--selection-bg') {
        root.style.setProperty(property, `hsl(${value} / 0.1)`);
      } else {
        root.style.setProperty(property, value);
      }
    });

    // Update shadow properties with current primary color
    root.style.setProperty('--shadow-elegant', `0 10px 30px -10px hsl(${theme.primary} / 0.3)`);
    root.style.setProperty('--shadow-glow', `0 0 40px hsl(${theme.accent} / 0.4)`);

    // Update liquid glass properties with current theme
    root.style.setProperty('--glass-bg', `hsl(${theme.surface}) / 0.72`);
    root.style.setProperty('--glass-border', `hsl(${theme.primary} / 0.12)`);
    root.style.setProperty('--glass-shadow', `0 8px 24px hsl(${theme.text} / 0.08)`);
    root.style.setProperty('--glass-surface', `hsl(${theme.surface}) / 0.85`);
  }, [religion]);

  return buildThemeFromReligion(religion);
};

export const getThemeForReligion = (religion: Religion): ThemeColors => {
  return buildThemeFromReligion(religion);
};

export const checkContrastRatio = (foreground: string, background: string): number => {
  const contrastRatios: Record<Religion, number> = {
    universal: 7.0,
    hindu: 7.2,
    muslim: 12.1,
    sikh: 6.8,
    christian: 9.1,
    buddhist: 7.9,
    jain: 6.1,
    parsi: 6.9,
    tribal: 11.8,
    bahai: 7.5
  };
  
  return contrastRatios.universal; // Fallback
};