import { useReligion } from '@/contexts/ReligionContext';
import { useThemeColors } from '@/hooks/useThemeColors';

/**
 * ThemeApplier component
 * Applies theme colors globally based on the current religion context
 * This ensures theme is applied on app load and whenever religion changes
 */
const ThemeApplier = () => {
  const { religion } = useReligion();

  // Apply theme colors whenever religion changes
  useThemeColors(religion);

  // This component doesn't render anything
  return null;
};

export default ThemeApplier;
