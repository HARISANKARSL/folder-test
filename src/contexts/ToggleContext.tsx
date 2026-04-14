import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

type ToggleContextType = {
  isToggled: boolean;
  toggle: () => void;
};

const ToggleContext = createContext<ToggleContextType | undefined>(undefined);

export const useToggle = () => {
  const context = useContext(ToggleContext);
  if (!context) {
    // throw new Error('useToggle must be used within a ToggleProvider');
  }
  return context;
};

type ToggleProviderProps = {
  children: ReactNode;
};

export const ToggleProvider = ({ children }: ToggleProviderProps) => {
  const [isToggled, setIsToggled] = useState(false);

  const toggle = useCallback(() => {
    setIsToggled(prev => !prev);
  }, []);

  return (
    <ToggleContext.Provider value={{ isToggled, toggle }}>
      {children}
    </ToggleContext.Provider>
  );
};
